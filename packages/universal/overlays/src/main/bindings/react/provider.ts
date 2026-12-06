// -------------------------------------------------------------------
// OverlaysProvider and its hooks.
// -------------------------------------------------------------------
//
// One provider owns both features: it builds the controllers, binds their adapters to a
// portal registry, and renders whatever those adapters describe. Dialogs and toasts then
// render inside your React tree — same context, same theme provider, same error
// boundary — even though the elements themselves live at the end of <body>, where a
// modal <dialog> and a fixed toast stack have to be.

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
import type { ReactContent, ReactToastContent } from "../../api/react/content.js";
import type { OverlaysProviderProps } from "../../api/react/provider.js";
import type { ToastsController, ToastsControllerOptions } from "../../api/toasts/toast.js";
import { createDialogsController } from "../../dialogs/dialogs.js";
import { createToastController } from "../../toasts/toasts.js";
import { createDialogAdapter } from "./dialog-adapter.js";
import type { PortalStore } from "./portals.js";
import { createPortalStore, usePortalEntries } from "./portals.js";
import { createToastAdapter } from "./toast-adapter.js";

export { OverlaysProvider, useDialogs, useToast };

interface Overlays {
  dialogs: DialogsController<ReactContent>;
  toasts: ToastsController<ReactToastContent>;
}

const OverlaysContext = createContext<Overlays | null>(null);


/**
 * Whether two toast configs would produce the same stack.
 *
 * This exists to stop a feedback loop, not as an optimisation: applying toast config
 * re-renders the stack, a stack render is a setState, and a setState is another commit —
 * so a provider that re-applied on every commit would never stop. Comparing by value
 * breaks it, and comparing *by value* is what makes an inline `config={{…}}` (a fresh
 * object every render) free.
 *
 * Functions compare equal regardless of identity, deliberately: an inline callback
 * is new on every render and would otherwise re-open the loop. The cost is that a
 * changed function alone reaches toasts already on screen only at their next render —
 * far cheaper than the alternative, and new toasts always read the current one. The i18n
 * adapter is the exception: the caller compares it by identity.
 */
function sameToastConfig(a: unknown, b: unknown, depth = 2): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a === "function" && typeof b === "function") return true;
  if (Array.isArray(a) && Array.isArray(b)) {
    return (
      a.length === b.length &&
      a.every((value, i) => sameToastConfig(value, b[i], depth - 1))
    );
  }
  if (depth > 0 && isPlainObject(a) && isPlainObject(b)) {
    const keys = Object.keys(a);
    return (
      keys.length === Object.keys(b).length &&
      keys.every((key) => sameToastConfig(a[key], b[key], depth - 1))
    );
  }
  return false;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * The toast controller is built on first use and rebuilt after a teardown, behind a
 * facade that never goes stale. Two reasons, both about matching React's lifecycle to an
 * imperative core that touches the document the moment it is created:
 *
 * - `createToastController` registers its document listeners right away, so building one
 *   in a render that React then throws away (StrictMode double-invokes every state
 *   initializer, exactly to surface this) would leak them. Deferring to the first *call*
 *   means a discarded render pays nothing — it never runs an event handler. (The stack
 *   itself goes into the provider's mount point with the first toast.)
 * - StrictMode also runs mount effects twice, setup → cleanup → setup. A cleanup that
 *   destroyed a controller nothing recreates would leave toasts dead in development;
 *   clearing the holder instead makes the next call build a fresh one.
 */
function createToastHolder(
  store: PortalStore,
  mountTarget: () => ParentNode | null,
): {
  facade: ToastsController<ReactToastContent>;
  configure: (
    options: Omit<ToastsControllerOptions<ReactToastContent>, "adapter">,
  ) => void;
  teardown: () => void;
} {
  let live: ToastsController<ReactToastContent> | null = null;
  let options: Omit<ToastsControllerOptions<ReactToastContent>, "adapter"> = {};

  const get = (): ToastsController<ReactToastContent> =>
    (live ??= createToastController<ReactToastContent>({
      mountTarget,
      ...options,
      adapter: createToastAdapter(store),
    }));

  return {
    // Written out rather than proxied: a Proxy would build the controller on any property
    // read, including a devtools inspection.
    facade: {
      show: (descriptor: never) => get().show(descriptor),
      info: (input: never) => get().info(input),
      success: (input: never) => get().success(input),
      warn: (input: never) => get().warn(input),
      error: (input: never) => get().error(input),
      loading: (input: never) => get().loading(input),
      promise: (promise, messages) => get().promise(promise, messages),
      clear: () => live?.clear(),
      configure: (next) => get().configure(next),
      destroy: () => {
        live?.destroy();
        live = null;
      },
    },
    // Held until the controller exists, then handed straight on. A stack that has never
    // been built has nothing to re-apply to, and building one just to configure it would
    // put an empty container in the document for an app that never toasts.
    configure: (next) => {
      // The adapter by identity: compared by value, a new one (an i18n that only exists inside React, after a
      // language switch) would count as the same, its functions being equal by the rule above.
      const changed = options.i18n !== next.i18n || !sameToastConfig(options, next);
      options = next;
      if (changed) {
        live?.configure({ mountTarget, ...next });
      }
    },
    teardown: () => {
      live?.destroy();
      live = null;
    },
  };
}

function OverlaysProvider({
  config,
  children,
}: OverlaysProviderProps): ReactElement {
  // Built once. The options are read when a controller is created, so changing them later
  // would silently do nothing — the same contract the vanilla API has, made explicit by
  // building in a state initializer rather than in an effect.
  //
  // `createDialogsController` is pure (it touches the document only once a dialog opens),
  // so it is safe to build here; the toast side is deferred, see createToastHolder.
  const [instance] = useState(() => {
    const store = createPortalStore();
    // The provider's own mount point (rendered after the children): dialogs and toasts
    // live there, so they are where the provider is - inside a shadow root too, with the
    // styles of that root. A caller's `mountTarget` in the config still wins.
    const mountPoint: { current: HTMLElement | null } = { current: null };
    const mountTarget = (): ParentNode | null => mountPoint.current;
    const holder = createToastHolder(store, mountTarget);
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
      configureToasts: holder.configure,
      teardown: () => {
        // Order matters only in that both must run: a dialog left open would otherwise
        // vanish from the page with its caller still awaiting a promise nobody can
        // answer, and the toast stack would outlive the tree that owns it.
        dialogs.abortAll();
        holder.teardown();
      },
      value: { dialogs, toasts: holder.facade } satisfies Overlays,
    };
  });

  // Push the current config into the live controllers after every commit. A layout effect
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
    Object.assign(target, { mountTarget: instance.mountTarget, i18n: config?.i18n }, config?.dialogs);

    instance.configureToasts({ ...config?.toasts, i18n: config?.i18n });
  });

  // Rebuild the spec of every dialog on screen when the adapter changes (an i18n that only exists inside React gives a
  // new one on a language switch), so the chrome follows. Runs after the effect above, so the fresh config is already
  // in place. The mount-time run is a no-op — nothing is on screen yet. A change the adapter reports itself
  // (`onChange`) is followed by the controller.
  useLayoutEffect(() => {
    instance.refreshDialogs();
  }, [instance, config?.i18n]);

  // Both features put DOM into the mount point, outside React's own rendering — a provider
  // that goes away has to take it with it, and settle anything its callers are still
  // waiting on.
  useEffect(() => instance.teardown, [instance]);

  const entries = usePortalEntries(instance.store);

  return createElement(
    OverlaysContext.Provider,
    { value: instance.value },
    children,
    // No box of its own: the dialogs are in the top layer, the toast stack is fixed.
    createElement("div", {
      ref: (element: HTMLDivElement | null) => {
        instance.mountPoint.current = element;
      },
      "data-overlays": "",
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

function useOverlays(hook: string): Overlays {
  const value = useContext(OverlaysContext);
  if (!value) {
    throw new Error(`${hook} must be used inside an <OverlaysProvider>.`);
  }
  return value;
}

/**
 * The dialogs controller for the surrounding provider. Stable for the provider's
 * lifetime, so it is safe in a dependency array.
 */
function useDialogs(): DialogsController<ReactContent> {
  return useOverlays("useDialogs()").dialogs;
}

/** The toast controller for the surrounding provider. Stable, like {@link useDialogs}. */
function useToast(): ToastsController<ReactToastContent> {
  return useOverlays("useToast()").toasts;
}
