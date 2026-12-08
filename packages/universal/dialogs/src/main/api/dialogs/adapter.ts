// -------------------------------------------------------------------
// The dialog rendering adapter.
// -------------------------------------------------------------------
//
// The adapter *describes* the dialog element, and the framework renders and reconciles
// it: the core never builds the content's DOM, nor asks the framework for a detached
// node.
//
// That is what makes an open dialog updatable. Describing it again hands Lit's
// ChildPart / React's reconciler the same tree with changed values, so DOM identity
// survives: an <input> the user has typed into is diffed, not rebuilt.
//
// It is also what lets React render the dialog element declaratively, with no portal and
// no synchronous `C -> Node` conversion (which React cannot do).

import type { DialogContent } from "./content.js";
import type {
  ButtonRole,
  DialogActionButtonRender,
  DialogButtonVariant,
  DialogRenderOverrides,
  DialogSurface,
  DialogType,
  DialogWidth,
  FormConfirm,
} from "./dialog.js";
import type { DialogTheme } from "./theme.js";

export type { DialogAdapter, DialogAdapterFactory, DialogButtonView, DialogProps, DialogSlots, DialogSpec };

/**
 * A footer button as an adapter gets it (see {@link DialogProps.buttons}): the adapter
 * draws it, or hands it to the caller's `render.actionButton`.
 */
interface DialogButtonView {
  /** A built-in button's role, or `"action"` for a button of the dialog's own. */
  role: ButtonRole | "action";
  /** The key of a button of the dialog's own (`role: "action"`). */
  action?: string;
  variant: DialogButtonVariant;
  /** Busy: the button shows a spinner. */
  loading: boolean;
  /** See {@link DialogActionButtonRender.disabled}. */
  disabled: boolean;
  /** See {@link DialogActionButtonRender.invalid}. */
  invalid: boolean;
  text: string;
  onClick: () => void;
}

/**
 * Data for the dialog element, as plain values. Framework content never appears here —
 * it goes in {@link DialogSlots}.
 *
 * Every key is always present, `null` for absent, never omitted. That's deliberate: it
 * lets an adapter use one fixed template with static bindings. In particular `lit-html`
 * has no spread directive, so a variable-shaped record would force one.
 */
interface DialogProps<C extends object> {
  dialogType: DialogType;
  /** See ConfirmDialogConfig.critical. */
  critical: boolean;
  surface: DialogSurface;
  /** The named width of the dialog or drawer. */
  width: DialogWidth;
  /** Whether the dialog has a Maximize/Restore button (see DialogConfig.maximizable). */
  maximizable: boolean;
  /**
   * Whether it fills the viewport now. Spec state, like the note: the controller owns it,
   * so a maximize-button override and the element render the same state.
   */
  maximized: boolean;
  /** The text of that button for its state, translated ("Maximize" or "Restore"). */
  maximizeLabel: string;
  /** The close button's name, translated ("Close"); also the loading placeholder's ("Loading"). */
  closeLabel: string;
  loadingLabel: string;
  /**
   * Whether the dialog has a close button and Escape cancels it: `false` only for a progress
   * dialog the user cannot stop (see ProgressDialogConfig.cancelable).
   */
  closable: boolean;
  /**
   * The bar of a progress dialog, `null` in the other dialogs; its `value` from 0 to 1, or
   * `null` while indeterminate, and its `status` line (see ProgressDialogViewConfig.status),
   * `""` for none.
   */
  progress: { value: number | null; status: string } | null;
  /**
   * The opt-out checkbox in the footer (see DialogOptOutConfig.optOutKey), or `null` when
   * the dialog has none: its text ("Don't ask again", "Don't show again") and its state,
   * which the controller holds (see DialogOptOutCheckboxRender).
   */
  optOut: { label: string; checked: boolean } | null;
  onOptOutChange: (checked: boolean) => void;
  /**
   * The "Create another" checkbox in the footer (see FormDialogConfig.createAnother), or
   * `null` when the dialog has none: its text and its state, which the controller holds
   * (see DialogCreateAnotherCheckboxRender). Never together with `optOut` (forms have none).
   */
  createAnother: { label: string; checked: boolean } | null;
  onCreateAnotherChange: (checked: boolean) => void;
  /**
   * The validity of the form by the browser's constraints changed, as the element reads it
   * (see FormDialogConfig.disableInvalidConfirm): after each render and on every input.
   */
  onValidityChange: (valid: boolean) => void;
  /** The text of the toggle of the details (see DialogViewConfig.details), translated ("Details"). */
  detailsLabel: string;
  /** The text of the details' copy button, translated ("Copy"), and after a copy ("Copied"). */
  copyLabel: string;
  copiedLabel: string;
  onToggleMaximize: () => void;
  /** The theme: the caller's tokens merged over the defaults. */
  theme: DialogTheme;
  /** Caller stylesheet text, scoped by the element to its own instance. */
  styles: string | null;
  /** Whether the content slot is wrapped in a <form> (form dialogs). */
  hasForm: boolean;
  /**
   * Whether that <form> runs the browser's own constraint validation. False puts
   * `novalidate` on it, which is what a caller whose schema owns the reporting asks for
   * (see FormDialogConfig.nativeValidation). Always present, `true` when there is no
   * form at all.
   */
  nativeValidation: boolean;
  buttons: readonly DialogButtonView[];
  /** Index of the button Enter triggers, or null (critical dialogs prime nothing). */
  defaultButtonIndex: number | null;
  /**
   * Render the round placeholder instead of a dialog: a scope that has nothing to show
   * yet puts this up, and swaps it for the first real dialog when one is ready. Every
   * slot is empty while it is set.
   *
   * It travels as a prop rather than as a separate mount path because it is the *same*
   * element and the same open `<dialog>` — that is what keeps the modal backdrop up
   * across the handoff. An adapter needs to do nothing about it beyond passing it on.
   */
  spinnerOnly: boolean;
  onClose: () => void;
  onCancel: () => void;
  /**
   * The note the library renders inside its own box, or null for none. Plain data, not a
   * slot: the box is shadow chrome (see DialogRenderOverrides.note for replacing it).
   */
  note: { title?: string; message: string; tone: "error" | "question" } | null;
  /**
   * Whether a question is asked (FormAttempt.ask): its text is the note (tone
   * "question", or "error" with `danger`), `buttons` are its two answers, and the body
   * cannot be edited.
   */
  asking: boolean;
  /** The header title shown in place of the dialog's own (FormAskConfig.title). */
  askTitle?: string;
  /**
   * The user dismissed the note (by typing, or by pressing a button). The note itself is
   * spec state — the controller drops it and re-renders. The element has already played
   * the collapse by the time this fires, so what it collapsed was still on screen for it.
   */
  onNoteDismiss: () => void;
  /**
   * Caller-supplied renderers for the library's own chrome (action buttons, close button,
   * note). They return framework content, so only an adapter can invoke them —
   * which is exactly why they travel here rather than to the element.
   *
   * The adapter renders overridden buttons into the `action` slot and leaves the default
   * ones to the element's shadow chrome. That split is deliberate: `::slotted()` loses to
   * any rule in the outer tree regardless of specificity, so anything the library needs to
   * style must live in the shadow root. Overridden buttons are the caller's own components
   * and the library styles nothing about them, so light DOM costs nothing there.
   */
  render?: DialogRenderOverrides<C>;
}

/**
 * The framework-owned regions. Same rule as {@link DialogProps}: every key present,
 * `null` for absent — so an adapter renders a fixed set of slots and lets the framework
 * diff their contents.
 */
interface DialogSlots<C extends object> {
  icon: DialogContent<C>;
  title: DialogContent<C>;
  subtitle: DialogContent<C>;
  intro: DialogContent<C>;
  content: DialogContent<C>;
  outro: DialogContent<C>;
  /** Collapsed below the body's parts (see DialogViewConfig.details); `null` in form dialogs. */
  details: DialogContent<C>;
  /**
   * A caller-supplied replacement for the note box (see DialogRenderOverrides.note), or
   * null when the library renders its own from {@link DialogProps.note}.
   */
  note: C | null;
}

/** Everything an adapter needs to render one dialog element. */
interface DialogSpec<C extends object> {
  props: DialogProps<C>;
  slots: DialogSlots<C>;
}

/**
 * A renderer bound to one container.
 *
 * Binding to a container rather than returning content is what lets a vanilla adapter
 * exist at all: for `C = string | Node` there is no virtual representation to hand back,
 * so a `spec -> C` signature would force it to build fresh DOM on every render and lose
 * exactly the state we are trying to preserve. Holding the container lets it diff instead
 * — and gives React somewhere to keep its root.
 */
type DialogAdapterFactory<C extends object> = (context: {
  container: HTMLElement;
  /** Tag the dialog element is registered under; unique per library load. */
  tag: string;
  /**
   * Ask the core for a fresh spec and render it. The adapter owns *when* — it knows its
   * framework's reactivity — and the core owns *what*: it rebuilds the spec, re-reading
   * the texts and `icons`. Use it when something outside the core changed the answers
   * those give, e.g. the app switched language. No-op when nothing is on screen.
   */
  requestRender(): void;
}) => DialogAdapter<C>;

interface DialogAdapter<C extends object> {
  /**
   * Render the spec into the bound container, reusing whatever is already there.
   *
   * Must be synchronous — the core reads layout and moves focus straight afterwards.
   * (React adapters need `flushSync`.)
   */
  render(spec: DialogSpec<C>): void;
  /** Optional teardown when the dialog goes away, e.g. unmounting a React root. */
  destroy?(): void;
  /**
   * The confirmation the dialog's content registered, if any (React: `<Form confirm>`).
   * Asked on every confirm click of a form dialog; with one, it replaces the dialog's own
   * validation (see {@link FormConfirm}).
   */
  getConfirm?(): FormConfirm | undefined;
  /**
   * Whether the dialog's content has changes, as it says itself (React: `<Form dirty>`);
   * `false` when it says nothing. Asked when a form dialog is about to close: with changes
   * it asks first ("Discard your changes?").
   */
  isDirty?(): boolean;
  /**
   * Whether the dialog's content says its form is valid (React: `<Form valid>`); `true`
   * when it says nothing. Asked on every render of a form dialog (see
   * FormDialogConfig.disableInvalidConfirm) and on a confirm click; when it changes, the
   * adapter calls `requestRender`.
   */
  isValid?(): boolean;
}
