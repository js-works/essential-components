// -------------------------------------------------------------------
// ToastsProvider and its hook.
// -------------------------------------------------------------------
//
// The provider builds the controller, binds its adapter to a portal registry, and renders
// whatever that adapter describes. Toasts then render inside your React tree — same
// context, same theme provider, same error boundary — even though the stack itself lives
// in the provider's mount point, fixed on the screen.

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

import type { ReactToastContent } from "../../api/react/content.js";
import type { ToastsProviderProps } from "../../api/react/provider.js";
import type { ToastsController, ToastsControllerConfig } from "../../api/toasts/toast.js";
import { createToastsController } from "../../toasts/toasts.js";
import type { PortalStore } from "./portals.js";
import { createPortalStore, usePortalEntries } from "./portals.js";
import { createToastAdapter } from "./toast-adapter.js";

export { ToastsProvider, useToasts };

const ToastsContext = createContext<ToastsController<ReactToastContent> | null>(null);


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
 * - `createToastsController` registers its document listeners right away, so building one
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
    options: Omit<ToastsControllerConfig<ReactToastContent>, "adapter">,
  ) => void;
  teardown: () => void;
} {
  let live: ToastsController<ReactToastContent> | null = null;
  let options: Omit<ToastsControllerConfig<ReactToastContent>, "adapter"> = {};

  const get = (): ToastsController<ReactToastContent> =>
    (live ??= createToastsController<ReactToastContent>({
      mountTarget,
      ...options,
      adapter: createToastAdapter(store),
    }));

  return {
    // Written out rather than proxied: a Proxy would build the controller on any property
    // read, including a devtools inspection.
    facade: {
      info: (input: never) => get().info(input),
      success: (input: never) => get().success(input),
      warn: (input: never) => get().warn(input),
      error: (input: never) => get().error(input),
      loading: (input: never) => get().loading(input),
      promise: (promise, messages) => get().promise(promise, messages),
      dismissAll: () => live?.dismissAll(),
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

function ToastsProvider({
  config,
  children,
}: ToastsProviderProps): ReactElement {
  // Built once, in a state initializer; the controller itself is deferred, see createToastHolder.
  const [instance] = useState(() => {
    const store = createPortalStore();
    // The provider's own mount point (rendered after the children): the toast stack lives
    // there, so it is where the provider is - inside a shadow root too, with the styles of
    // that root. A caller's `mountTarget` in the config still wins.
    const mountPoint: { current: HTMLElement | null } = { current: null };
    const holder = createToastHolder(store, () => mountPoint.current);
    return { store, mountPoint, holder };
  });

  // Push the current config into the live controller after every commit. A layout effect
  // rather than the render body because React can start a render and abandon it: only a
  // commit means these values are real.
  useLayoutEffect(() => {
    instance.holder.configure({ ...config });
  });

  // The stack is DOM in the mount point, outside React's own rendering — a provider that
  // goes away has to take it with it.
  useEffect(() => instance.holder.teardown, [instance]);

  const entries = usePortalEntries(instance.store);

  return createElement(
    ToastsContext.Provider,
    { value: instance.holder.facade },
    children,
    // No box of its own: the toast stack is fixed.
    createElement("div", {
      ref: (element: HTMLDivElement | null) => {
        instance.mountPoint.current = element;
      },
      "data-toasts": "",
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

/** The toast controller for the surrounding provider. Stable for the provider's lifetime. */
function useToasts(): ToastsController<ReactToastContent> {
  const toasts = useContext(ToastsContext);
  if (!toasts) {
    throw new Error("useToasts() must be used inside a <ToastsProvider>.");
  }
  return toasts;
}
