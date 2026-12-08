// -------------------------------------------------------------------
// Internal bridge types between the scope/controller and the dialog element.
// The controller produces a DialogSpec (see adapter.ts); the mount layer hands it to the
// bound adapter and gives back a DialogMount. Neither is part of the public API.
// -------------------------------------------------------------------

import type { DialogSpec } from "../api/dialogs/adapter.js";
import type { FormConfirm } from "../api/dialogs/dialog.js";

export type { DialogButtonView } from "../api/dialogs/adapter.js";
export type { DialogMount, ResolvedNote };

interface ResolvedNote {
  title?: string;
  message: string;
  /** See DialogNoteRender.tone. */
  tone: "error" | "question";
}

interface DialogMount<C extends object> {
  /**
   * Put a dialog on screen. Whatever is there already (the spinner placeholder, or the
   * previous dialog of a scope) fades out first and the new one grows in — without ever
   * closing the `<dialog>`, so the modal backdrop stays up for the whole scope.
   */
  show(spec: DialogSpec<C>): void;
  /**
   * Re-render in place: no entrance animation, no focus change. Whether that disturbs the
   * caller's content is the adapter's business — an unchanged slot is diffed, not rebuilt,
   * which is what keeps an <input> the user has typed into intact.
   */
  update(spec: DialogSpec<C>): void;
  close(): Promise<void>;
  /** The form element rendered inside the dialog, if any. */
  getForm(): HTMLFormElement | null;
  /** The confirmation the content registered with the adapter, if any. */
  getConfirm(): FormConfirm | undefined;
  /** Whether the content says it has changes (see DialogAdapter.isDirty). */
  isDirty(): boolean;
  /** Whether the content says its form is valid (see DialogAdapter.isValid). */
  isValid(): boolean;
  /**
   * Move focus to the form's first `aria-invalid="true"` control, falling back to
   * `[autofocus]`. Called when a validator turns a confirm click down; a no-op when the
   * form marks neither.
   */
  focusFirstInvalid(): void;
  /** The focus as on open (see Dialog.focusStart). */
  focusStart(): void;
}
