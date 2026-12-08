// -------------------------------------------------------------------
// DialogsProvider and its hook.
// -------------------------------------------------------------------
//
// The provider builds the controller, binds its adapter to a portal registry, and renders
// whatever that adapter describes. Dialogs then render inside your React tree — same
// context, same theme provider, same error boundary — even though the elements themselves
// live in the provider's mount point, in the top layer.

import type { ReactElement } from "react";
import {
  createContext,
  createElement,
  Fragment,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
} from "react";
import { createPortal } from "react-dom";

import type { DialogsController, DialogsControllerConfig } from "../../api/dialogs/dialog.js";
import type { ReactContent } from "../../api/react/content.js";
import type { DialogsProviderProps } from "../../api/react/provider.js";
import { createDialogsController } from "../../dialogs/controller/controller.js";
import { createDialogAdapter } from "./dialog-adapter.js";
import { createPortalStore, usePortalEntries } from "./portals.js";

export { DialogsProvider, useDialogs };

const DialogsContext = createContext<DialogsController<ReactContent> | null>(null);

function DialogsProvider({
  config,
  children,
}: DialogsProviderProps): ReactElement {
  // Built once, in a state initializer. `createDialogsController` is pure (it touches the
  // document only once a dialog opens), so it is safe to build here.
  const [instance] = useState(() => {
    const store = createPortalStore();
    // The provider's own mount point (rendered after the children): the dialogs
    // live there, so they are where the provider is - inside a shadow root too, with the
    // styles of that root. A caller's `mountTarget` in the config still wins.
    const mountPoint: { current: HTMLElement | null } = { current: null };
    const mountTarget = (): ParentNode | null => mountPoint.current;
    // The object the dialogs controller reads from, kept and rewritten rather than
    // replaced: every field is read at the point of use (a theme when a scope opens, the
    // texts and icon policy per dialog), so refreshing it is all it takes for the *next*
    // dialog to see new config. Nothing on screen is touched — which is the whole point.
    // There is deliberately no change detection: the latest values are simply written on
    // every commit, so an inline `config={{…}}` object, new on every render, costs
    // nothing and triggers nothing.
    const dialogAdapter = createDialogAdapter(store);
    const liveDialogConfig: DialogsControllerConfig<ReactContent> = {
      adapter: dialogAdapter.factory,
      mountTarget,
    };
    const dialogs = createDialogsController<ReactContent>(liveDialogConfig);
    return {
      store,
      mountPoint,
      mountTarget,
      liveDialogConfig,
      refreshDialogs: dialogAdapter.refresh,
      // A dialog left open would otherwise vanish from the page with its caller still
      // awaiting a promise nobody can answer.
      teardown: () => dialogs.abortAll(),
      dialogs,
    };
  });

  // Push the current config into the live controller after every commit. A layout effect
  // rather than the render body because React can start a render and abandon it: only a
  // commit means these values are real.
  useLayoutEffect(() => {
    // Rewritten in place, so a key that disappears from `config` is genuinely gone rather
    // than lingering from an earlier render. `adapter` is the controller's, not the
    // caller's, and stays.
    // Double cast: `adapter` is required on the config, so a direct cast to an index
    // signature no longer overlaps. The loop below preserves it.
    const target = instance.liveDialogConfig as unknown as Record<string, unknown>;
    for (const key of Object.keys(target)) {
      if (key !== "adapter") delete target[key];
    }
    Object.assign(target, { mountTarget: instance.mountTarget }, config);
  });

  // Rebuild the spec of every dialog on screen when the adapter changes (an i18n that only exists inside React gives a
  // new one on a language switch), so the chrome follows. Runs after the effect above, so the fresh config is already
  // in place. The mount-time run is a no-op — nothing is on screen yet. A change the adapter reports itself
  // (`onChange`) is followed by the controller.
  useLayoutEffect(() => {
    instance.refreshDialogs();
  }, [instance, config?.i18n]);

  // The dialogs put DOM into the mount point, outside React's own rendering — a provider
  // that goes away has to take it with it, and settle anything its callers are still
  // waiting on.
  useEffect(() => instance.teardown, [instance]);

  const entries = usePortalEntries(instance.store);

  return createElement(
    DialogsContext.Provider,
    { value: instance.dialogs },
    children,
    // No box of its own: the dialogs are in the top layer.
    createElement("div", {
      ref: (element: HTMLDivElement | null) => {
        instance.mountPoint.current = element;
      },
      "data-dialogs": "",
      style: { display: "contents" },
    }),
    createElement(
      Fragment,
      null,
      ...entries.map((entry) =>
        createPortal(entry.node, entry.container, String(entry.id)),
      ),
    ),
  );
}

/**
 * The dialogs controller for the surrounding provider. Stable for the provider's
 * lifetime, so it is safe in a dependency array.
 */
function useDialogs(): DialogsController<ReactContent> {
  const dialogs = useContext(DialogsContext);
  if (!dialogs) {
    throw new Error("useDialogs() must be used inside a <DialogsProvider>.");
  }
  return dialogs;
}
