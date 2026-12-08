import type { ReactNode } from "react";

import type { ToastsControllerConfig } from "../toasts/toast.js";
import type { ReactToastContent } from "./content.js";

export type { ToastsConfig, ToastsProviderProps };

/**
 * The set-up of the toasts, minus the adapter — the provider supplies it.
 *
 * Live: change it and the change is applied to the running stack immediately, with no
 * remount and nothing on screen thrown away. Its `i18n` (the namespace `'toasts'`): the
 * provider is rendered by the app, so the app builds it with its own hooks; compared by
 * identity, a new adapter renders the stack again. Without it: English.
 *
 * The config is compared by value, so an inline `config={{…}}` — a fresh object on every
 * render — is free and safe.
 */
type ToastsConfig = Omit<ToastsControllerConfig<ReactToastContent>, "adapter">;

interface ToastsProviderProps {
  /** Optional: omit it entirely for the built-in defaults. */
  config?: ToastsConfig;
  children?: ReactNode;
}
