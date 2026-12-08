import type { ReactNode } from "react";

import type { DialogsControllerConfig } from "../dialogs/dialog.js";
import type { ReactContent } from "./content.js";

export type { DialogsConfig, DialogsProviderProps };

/**
 * The set-up of the dialogs, minus the adapter — the provider supplies it.
 *
 * Live: change it and the change applies, with no remount and nothing on screen thrown
 * away. It is read when a dialog opens, so it takes effect from the *next* one — a dialog
 * already on screen keeps what it opened with, and whatever the user has typed into it
 * survives. Its `i18n` (the namespace `'dialogs'`): the provider is rendered by the app, so
 * the app builds it with its own hooks; a dialog on screen follows its `onChange`, and a new
 * adapter. Without it: English.
 *
 * There is no change detection behind this (the current values are simply written through
 * on every commit), so an inline `config={{…}}` — a fresh object on every render — is free
 * and safe.
 */
type DialogsConfig = Omit<DialogsControllerConfig<ReactContent>, "adapter">;

interface DialogsProviderProps {
  /** Optional: omit it entirely for the built-in defaults. */
  config?: DialogsConfig;
  children?: ReactNode;
}
