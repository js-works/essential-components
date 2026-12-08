// -------------------------------------------------------------------
// The dialogs controller and its scopes: pure orchestration over the presentational
// element (see element.ts). Turns caller config into DialogSpecs for the configured
// adapter, routes button clicks, aborts, and the form retry/interaction flow.
// -------------------------------------------------------------------


import type {
  DialogAdapterFactory,
  DialogSlots,
  DialogSpec,
} from "../../api/dialogs/adapter.js";
import type { DialogContent } from "../../api/dialogs/content.js";
import type {
  ButtonRole,
  ConfirmDialogResult,
  DecideDialogResult,
  DialogAborted,
  DialogAnswered,
  DialogButton,
  DialogConfig,
  DialogDismissed,
  DialogHandle,
  DialogScope,
  DialogsController,
  DialogsControllerConfig,
  DialogType,
  DialogViewConfig,
  FormAskConfig,
  FormAskResult,
  FormAttempt,
  FormCloseAttempt,
  FormConfirm,
  FormConfirmResult,
  FormDialogConfig,
  FormDialogHandle,
  FormDialogResult,
  MessageDialogResult,
} from "../../api/dialogs/dialog.js";
import type { DialogTheme } from "../../api/dialogs/theme.js";
import { textOf } from "../../i18n/texts.js";
import { mountDialog } from "../element/element.js";
import { defaultDialogIcon } from "../element/icons.js";
import { BUTTON_SPINNER_DELAY_MS, SPINNER_DIALOG_DELAY_MS } from "../element/styles.js";
import { FormDialogData } from "../form-data.js";
import type { TextKey } from "../texts.js";
import { DEFAULT_DIALOG_THEME } from "../theme.js";
import type {
  DialogButtonView,
  DialogMount,
  ResolvedNote,
} from "../view.js";
import type { ButtonConfig } from "./buttons.js";
import {
  cancelBtn,
  confirmBtn,
  confirmBtnDanger,
  noBtn,
  okBtn,
  okBtnDanger,
  symbolCancel,
  symbolConfirm,
  symbolDecline,
  symbolOk,
  withOwnButtons,
  yesBtn,
  yesBtnDanger,
} from "./buttons.js";

export { createDialogsController };

// Combine any number of (optional) signals into one. Returns undefined when none are
// present, the single signal when exactly one is, else an `AbortSignal.any` of all.
function combineSignals(
  ...signals: (AbortSignal | undefined)[]
): AbortSignal | undefined {
  const present = signals.filter((s): s is AbortSignal => s != null);
  if (present.length === 0) return undefined;
  if (present.length === 1) return present[0];
  return AbortSignal.any(present);
}

// Duck-typed rather than `instanceof Promise`: a validator may hand back a thenable from
// another realm or from a promise library, and both must take the async path.
function isPromiseLike<T>(value: T | PromiseLike<T>): value is PromiseLike<T> {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as PromiseLike<T>).then === "function"
  );
}

// What a form's loop can get: a submit, or with `guardClose` a request to close.
type AnyFormAttempt = FormAttempt<string> | FormCloseAttempt;

// A minimal single-consumer async queue: form submits (and, with `guardClose`, requests to
// close) are pushed in; the caller's `for await` pulls them out. `end()` completes the
// iteration (on accept or cancel).
interface AttemptQueue {
  push(attempt: AnyFormAttempt): void;
  end(): void;
  iterator(): AsyncIterator<AnyFormAttempt>;
}

function createAttemptQueue(): AttemptQueue {
  const buffer: AnyFormAttempt[] = [];
  let waiting: ((r: IteratorResult<AnyFormAttempt>) => void) | null = null;
  let ended = false;

  return {
    push(attempt) {
      if (ended) return;
      if (waiting) {
        const resolve = waiting;
        waiting = null;
        resolve({ value: attempt, done: false });
      } else {
        buffer.push(attempt);
      }
    },
    end() {
      ended = true;
      if (waiting) {
        const resolve = waiting;
        waiting = null;
        resolve({ value: undefined, done: true });
      }
    },
    iterator() {
      return {
        next() {
          if (buffer.length > 0) {
            return Promise.resolve({ value: buffer.shift()!, done: false });
          }
          if (ended) {
            return Promise.resolve({ value: undefined, done: true });
          }
          return new Promise<IteratorResult<AnyFormAttempt>>((resolve) => {
            waiting = resolve;
          });
        },
      };
    },
  };
}

// A question in place of the dialog's content (FormAttempt.ask), handed in like `raiseReject`:
// it is view state of the dialog that produced the attempt.
// `escapeConfirms` (internal, only the library's discard question so far): Escape answers
// with the confirm button; the close button stays the safe answer. The question says so.
interface AskConfig<A extends string> extends FormAskConfig<A> {
  escapeConfirms?: boolean;
}

type Ask = <A extends string = never>(config: AskConfig<A>) => Promise<FormAskResult<A>>;

// Flow used by form dialogs to route confirm/cancel/abort through the retry interaction.
// `raiseReject` is handed in per submit rather than taken from the handle: the note is
// view state of the dialog that produced this attempt, so it belongs to that dialog's
// spec builder.
interface FormFlow {
  submit(
    data: FormDialogData,
    raiseReject: (note: ResolvedNote) => void,
    stopSpinner: () => void,
    action: string,
    ask: Ask,
  ): void;
  cancel(stopSpinner: () => void, ask: Ask, isDirty: () => boolean): void;
  abort(): void;
}

// -------------------------------------------------------------------
// # Controller
// -------------------------------------------------------------------

function createDialogsController<C extends object>(
  config: DialogsControllerConfig<C>,
): DialogsController<C> {
  // Every live scope, so `abortAll()` can reach them. A scope takes itself out on dispose,
  // which is the common path — the set is normally empty.
  const scopes = new Set<DialogScope<C>>();

  const openScope = (signal?: AbortSignal): DialogScope<C> => {
    const scope: DialogScope<C> = createDialogScope(config, signal, () =>
      scopes.delete(scope),
    );
    scopes.add(scope);
    return scope;
  };

  // Direct (non-scoped) calls open a throwaway scope and dispose it once the dialog
  // settles. The handle is returned as-is — `.then()` would give back a bare promise and
  // drop `update`, `abort` and (for forms) the async iterator.
  const oneShot = <H extends PromiseLike<unknown>>(
    run: (scope: DialogScope<C>) => H,
  ): H => {
    const scope = openScope();
    const handle = run(scope);
    void Promise.resolve(handle).then(
      () => scope.dispose(),
      () => scope.dispose(),
    );
    return handle;
  };

  return {
    scope: openScope,
    abortAll: () => {
      // Copy first: disposing a scope removes it from the set as we iterate.
      for (const scope of [...scopes]) {
        scope.dispose();
      }
      scopes.clear();
    },
    info: (c) => oneShot((s) => s.info(c)),
    success: (c) => oneShot((s) => s.success(c)),
    warn: (c) => oneShot((s) => s.warn(c)),
    error: (c) => oneShot((s) => s.error(c)),
    confirm: (c) => oneShot((s) => s.confirm(c)),
    decide: (c) => oneShot((s) => s.decide(c)),
    form: (c) => oneShot((s) => s.form(c)),
  };
}

// -------------------------------------------------------------------
// # Scope
// -------------------------------------------------------------------

// Any result this code builds, for every kind of dialog; each method casts its handle to
// the precise result type of its kind.
type AnyDialogResult = DialogAnswered<string, unknown> | DialogDismissed | DialogAborted;

// A dialog's config as the controller reads it: `buttons` by any key (the types of the
// methods check the keys).
type AnyDialogConfig = Omit<DialogConfig<any>, "buttons"> & {
  buttons?: Readonly<Record<string, string | DialogButton | undefined>>;
};

interface OpenDialogSpec {
  dialogType: DialogType;
  /** See ConfirmDialogConfig.critical; `false` for the message dialogs. */
  critical: boolean;
  defaultTitle: TextKey;
  config: AnyDialogConfig;
  buttons: ButtonConfig[];
  allowsForm: boolean;
}

// Only form-bearing dialogs can turn it off; everything else has no form to validate, so
// the flag is true for them and the adapters never see a difference. The dialog's own
// value wins over the controller's (DialogsControllerConfig.nativeValidation).
function nativeValidation(spec: OpenDialogSpec, controllerDefault: boolean | undefined): boolean {
  if (!spec.allowsForm) {
    return true;
  }
  return ((spec.config as FormDialogConfig<any>).nativeValidation ?? controllerDefault) !== false;
}

// Monotonic, collision-free per-scope id (used as a DOM element id).
let dialogInstanceCounter = 0;

function createDialogScope<C extends object>(
  config: DialogsControllerConfig<C>,
  scopeSignal?: AbortSignal,
  onClosed?: () => void,
): DialogScope<C> {
  const dialogId = `internal-dialog-${++dialogInstanceCounter}`;

  // The caller's tokens merged over the defaults, once per scope: the element puts them
  // straight into its stylesheet (no custom properties). A missing token keeps its default.
  const theme: DialogTheme = { ...DEFAULT_DIALOG_THEME };
  if (config.theme) {
    for (const [key, value] of Object.entries(config.theme)) {
      if (value != null) {
        theme[key as keyof DialogTheme] = value;
      }
    }
  }

  // The adapter renders every dialog of this scope. Erased to `any` here — the public
  // API stays typed on `C`, only this internal plumbing is not (see content.ts).
  const adapterFactory = config.adapter as DialogAdapterFactory<any>;

  // One element for the whole scope: it's reused across every dialog so the modal stays
  // open and the backdrop never drops between dialogs.
  let handle: DialogMount | null = null;
  let realDialogShown = false;

  // Rebuilds the spec of whatever is on screen. Set when a dialog is shown, cleared when
  // it goes away — the adapter reaches it through `requestRender`.
  let currentRefresh: (() => void) | null = null;
  // The subscription to the adapter's `onChange` while the scope's element is mounted: a change of the language
  // rebuilds the dialog on screen, its content and what is typed into it stay.
  let stopI18n: (() => void) | undefined;

  const ensureHandle = (): DialogMount => {
    if (handle === null) {
      handle = mountDialog(
        dialogId,
        adapterFactory,
        () => currentRefresh?.(),
        config.mountTarget?.() ?? document.body,
      );
      stopI18n = config.i18n?.onChange?.(() => currentRefresh?.());
    }
    return handle;
  };

  const releaseI18n = (): void => {
    stopI18n?.();
    stopI18n = undefined;
  };

  const noop = (): void => {};

  const emptySlots = (): DialogSlots<any> => ({
    icon: null,
    title: null,
    subtitle: null,
    intro: null,
    content: null,
    outro: null,
    note: null,
  });

  // Clears the pending 150ms button spinner of whichever button most recently triggered
  // a transition (set on click, cleared on the next open / on dispose).
  let clearPendingSpinner: (() => void) | null = null;

  // The scope's own lifetime, aborted by close(). It is folded into every dialog's abort
  // signal, so tearing the scope down settles whatever is still on screen as
  // `{ canceled: true, aborted: true }` rather than leaving its caller awaiting a promise
  // that can no longer be answered — there is nothing left to click. It doubles as the
  // removal signal for the scope-level listener below.
  const scopeLifetime = new AbortController();

  // If nothing opens within the delay, show the round spinner dialog as a placeholder.
  // It goes through the adapter like any other dialog, so the element (and its open
  // <dialog>, and so the backdrop) carries straight on into the first real one.
  const spinnerTimer = setTimeout(() => {
    if (!realDialogShown && !handle) {
      ensureHandle().show({
        props: {
          dialogType: "info",
          critical: false,
          surface: "dialog",
          width: "default",
          maximizable: false,
          maximized: false,
          maximizeLabel: "",
          closeLabel: getText("labelClose"),
          loadingLabel: getText("loading"),
          onToggleMaximize: noop,
          theme,
          styles: null,
          hasForm: false,
          nativeValidation: true,
          buttons: [],
          defaultButtonIndex: null,
          spinnerOnly: true,
          render: config.render,
          onClose: noop,
          onCancel: noop,
          note: null,
          asking: false,
          onNoteDismiss: noop,
        },
        slots: emptySlots(),
      });
    }
  }, SPINNER_DIALOG_DELAY_MS);

  // Close whatever is currently on screen and forget it. Used by abort and dispose.
  const teardownCurrent = (): void => {
    clearTimeout(spinnerTimer);
    clearPendingSpinner?.();
    clearPendingSpinner = null;
    currentRefresh = null;
    releaseI18n();
    const current = handle;
    handle = null;
    void current?.close();
  };

  // A scope signal tears down the current dialog even when no call is pending (e.g. it
  // fires during async work *between* two dialogs, while one is still on screen). A
  // pending dialog additionally settles `aborted` via its own combined-signal listener.
  if (scopeSignal && !scopeSignal.aborted) {
    scopeSignal.addEventListener("abort", teardownCurrent, {
      once: true,
      signal: scopeLifetime.signal,
    });
  }

  // A caller's resolver still wins outright. Without one — or for a key it declines — the
  // bundled table for <html lang> answers, and English behind that.
  function getText(textKey: TextKey): string {
    return textOf(config.i18n, textKey);
  }

  // `true` -> the built-in icon for this type, `false` -> none, content -> as-is,
  // `undefined` -> not decided here (the caller of this defers to the next level).
  function resolveIcon(
    dialogType: DialogType,
    value: DialogContent<any> | boolean | undefined,
  ): DialogContent<any> | undefined {
    if (value === true) return defaultDialogIcon(dialogType);
    if (value === false) return null;
    return value;
  }

  // A per-dialog `icon` wins over the controller's `icons` policy; both speak the same
  // three-value language, so resolving them is the same step twice.
  function iconFor(spec: OpenDialogSpec): DialogContent<any> {
    const { dialogType } = spec;
    const perDialog = resolveIcon(dialogType, spec.config.icon);
    if (perDialog !== undefined) return perDialog;

    const policy = config.icons;
    const fromPolicy =
      typeof policy === "function"
        ? resolveIcon(dialogType, policy(dialogType, spec.critical))
        : resolveIcon(dialogType, policy);
    return fromPolicy ?? null;
  }

  // The texts of `buttons` (a string by key; a button of its own has its text already):
  // `update()` may change any of them.
  function resolveButtons(spec: OpenDialogSpec): ButtonConfig[] {
    const texts = spec.config.buttons;
    if (!texts) {
      return spec.buttons;
    }

    return spec.buttons.map((button) => {
      const text = texts[button.overrideKey ?? button.action ?? ""];
      return typeof text === "string" && text ? { ...button, text } : button;
    });
  }

  function getStyles(spec: OpenDialogSpec): string | null {
    return spec.config.styles ?? null;
  }

  function actionFor(id: symbol): string | null {
    if (id === symbolOk) return "ok";
    if (id === symbolConfirm) return "confirm";
    if (id === symbolDecline) return "decline";
    return null; // cancel
  }

  // Non-form dialogs only: forms route confirm/cancel through formFlow, so no form-data
  // path is needed here. `own` is the id of one of the dialog's own actions.
  function finish(
    id: symbol,
    resolve: (value: AnyDialogResult) => void,
    own?: string,
  ): void {
    const action = own ?? actionFor(id);
    if (action === null) {
      resolve({ canceled: true, aborted: false }); // cancel button / close / Esc
    } else {
      resolve({ canceled: false, action, data: undefined });
    }
  }

  // Returns a function that re-renders the live dialog after its config is patched.
  function showDialog(
    spec: OpenDialogSpec,
    resolve: (value: AnyDialogResult) => void,
    formFlow?: FormFlow,
    cleanupSignal?: AbortSignal,
    localAbort?: AbortSignal,
  ): (patch: Partial<DialogViewConfig<any>>) => void {
    clearTimeout(spinnerTimer);

    const userSignal = combineSignals(
      scopeLifetime.signal,
      scopeSignal,
      spec.config.abortSignal,
      localAbort,
    );

    const settleAborted = (): void => {
      teardownCurrent();
      if (formFlow) formFlow.abort();
      else resolve({ canceled: true, aborted: true });
    };

    if (userSignal?.aborted) {
      settleAborted();
      // Already aborted, so nothing was mounted and there is nothing to re-render.
      return () => {};
    }

    realDialogShown = true;

    // Reusing the current element (spinner placeholder or the previous dialog): just
    // stop the previous button's pending spinner. The element swaps its view in place.
    clearPendingSpinner?.();
    clearPendingSpinner = null;

    const buttons = resolveButtons(spec);
    const cfg = spec.config;

    // Set from the moment a validating button is clicked until its handler is done —
    // through native validation, a possibly async `validate()`, and the attempt that
    // follows. A second activation in that window would run validation twice and, on a
    // form dialog being iterated, queue a second attempt.
    //
    // The element also turns the buttons inert while busy, but that cannot be the guard:
    // it follows `loading`, which only becomes true after BUTTON_SPINNER_DELAY_MS, so the
    // first 150ms — where a double click actually lands — would be unprotected. The inert
    // is the affordance; this flag is the rule.
    //
    // Only validating buttons claim it. Cancel, Escape and the close button stay live, so
    // a slow validator or server cannot trap the user in the dialog.
    let busy = false;

    const onButtonClicked = (
      button: ButtonConfig,
      stopSpinner: () => void,
    ): void => {
      let form: HTMLFormElement | null = null;

      // Everything past a passed validation. Extracted because the async path reaches it
      // from a promise callback rather than by falling through.
      const proceed = (): void => {
        // Form dialogs route through the interaction flow (auto-accept or iterator).
        if (formFlow) {
          if (button.id === symbolConfirm || button.action !== undefined) {
            // An action without validation has not looked the form up yet.
            const source = form ?? handle?.getForm() ?? null;
            const data = source ? new FormDialogData(source) : new FormDialogData();
            formFlow.submit(data, raiseNote, stopSpinner, button.action ?? "confirm", ask);
          } else {
            formFlow.cancel(stopSpinner, ask, isDirty);
          }
          return;
        }

        finish(button.id, resolve, button.action);
      };

      if (spec.allowsForm && button.validate) {
        form = handle?.getForm() ?? null;

        // A form that confirms the dialog itself (see FormConfirm): it validates and does
        // the work, so the dialog's own validation is skipped and its outcome decides.
        const confirm = button.id === symbolConfirm ? handle?.getConfirm() : undefined;
        if (confirm) {
          runConfirm(confirm);
          return;
        }

        form?.requestSubmit();

        // Skipped entirely when the caller turned native validation off: the form carries
        // `novalidate`, so requestSubmit() above no longer gates on constraints either,
        // and the validator below is the only verdict.
        if (nativeValidation(spec, config.nativeValidation)) {
          const nativelyValid = form?.reportValidity() ?? true;

          if (!nativelyValid) {
            stopSpinner(); // keep the dialog open so the user can fix the form
            return;
          }
        }

        const validate = (cfg as FormDialogConfig<any>).validate;
        if (validate) {
          const verdict = validate(form!);

          if (isPromiseLike(verdict)) {
            // The spinner — and the busy flag with it — deliberately keep running into
            // proceed(): a form dialog hands stopSpinner() on to the attempt, so the
            // server round-trip continues the same spinner the validation started.
            Promise.resolve(verdict).then(
              (valid) => {
                // Cancel, Escape or an abort may have settled the dialog while we
                // waited. cleanupSignal is the one thing that fires on every
                // settlement, so a late verdict is dropped rather than submitting a
                // dialog the user already dismissed.
                if (cleanupSignal?.aborted || !valid) {
                  stopSpinner();
                  if (!cleanupSignal?.aborted) {
                    handle?.focusFirstInvalid();
                  }
                  return;
                }
                proceed();
              },
              (error: unknown) => {
                stopSpinner(); // as invalid: the dialog stays open
                // Not swallowed. A synchronous validator that throws propagates out of
                // the click handler; rethrowing from a fresh task gives the async one
                // the same visibility, instead of an unhandled rejection nobody sees.
                queueMicrotask(() => {
                  throw error;
                });
              },
            );
            return;
          }

          if (!verdict) {
            stopSpinner(); // caller's own validation failed; it owns showing why
            // ...but not where to look next: focus goes back to the marked field, so the
            // user can start fixing without hunting for it.
            handle?.focusFirstInvalid();
            return;
          }
        }
      }

      proceed();

      // Like an async validator (see above): the spinner keeps running while it works, a
      // late outcome after the dialog was settled is dropped, and a rejection is invalid
      // (the dialog stays open) and rethrown. Only the outcome differs: `ok` confirms,
      // an `error` becomes the note, anything else points at the first invalid field.
      function runConfirm(run: FormConfirm): void {
        const outcome = (result: FormConfirmResult): void => {
          if (cleanupSignal?.aborted) {
            return;
          }
          if (result.ok) {
            proceed();
            return;
          }
          stopSpinner();
          if (result.error !== undefined) {
            raiseNote({ message: result.error, tone: "error" });
          } else {
            handle?.focusFirstInvalid();
          }
        };

        const result = run();
        if (isPromiseLike(result)) {
          Promise.resolve(result).then(outcome, (error: unknown) => {
            stopSpinner();
            queueMicrotask(() => {
              throw error;
            });
          });
          return;
        }
        outcome(result);
      }
    };

    // Busy state lives here, not in the element: it is view state like any other, so it
    // travels in the spec and the adapter renders it — which is what lets a caller's own
    // action button show its own spinner.
    const setLoading = (index: number, loading: boolean): void => {
      const target = buttonViews[index];
      if (!target || target.loading === loading) {
        return;
      }
      target.loading = loading;
      rerender();
    };

    const buttonViews: DialogButtonView[] = buttons.map((button, index) => ({
      role: button.overrideKey ?? "action",
      action: button.action,
      variant: button.variant,
      loading: false,
      disabled: false,
      text: button.text ?? getText(button.defaultTextKey),
      onClick: () => {
        // Claimed before the spinner timer even starts, so the guard covers the window
        // the delayed `inert` cannot. A dropped click starts no timer either, so it
        // leaves no flash behind.
        // An action submits even without validation, so it claims the flag too.
        const claimsBusy =
          spec.allowsForm && (button.validate || button.action !== undefined);
        if (claimsBusy && busy) {
          return;
        }

        const timer = setTimeout(
          () => setLoading(index, true),
          BUTTON_SPINNER_DELAY_MS,
        );
        // Per click, so releasing is idempotent and a button that never claimed the flag
        // can't release someone else's.
        let holdsBusy = claimsBusy;
        busy ||= claimsBusy;

        const stopSpinner = () => {
          clearTimeout(timer);
          setLoading(index, false);
          if (holdsBusy) {
            holdsBusy = false;
            busy = false;
          }
        };
        clearPendingSpinner = () => clearTimeout(timer);
        onButtonClicked(button, stopSpinner);
      },
    }));

    // Escape and the close (X) button. If the dialog has a Cancel button, drive its exact
    // click path so the pending spinner shows on it, just like a real click.
    //
    // Otherwise the dialog is a message (info/success/warn/error — only an OK button), and
    // there is nothing to cancel: dismissing a message *is* acknowledging it, so Escape
    // resolves as "ok" rather than as canceled. A dialog can be canceled exactly when it
    // has a Cancel button; for the message dialogs the canceled branch is reachable only
    // by abort.
    const cancelIndex = buttons.findIndex(
      (button) => button.id === symbolCancel,
    );
    const closeAsCancel = () => {
      // While a question is asked, the close button cancels it (Escape too, unless the
      // question says otherwise: see `onCancel` below).
      if (question) {
        question.dismiss();
      } else if (cancelIndex >= 0) {
        buttonViews[cancelIndex].onClick();
      } else if (formFlow) {
        formFlow.cancel(noop, ask, isDirty);
      } else {
        finish(symbolOk, resolve);
      }
    };

    // The note (see FormAttempt.reject) is view state of this dialog, so it
    // lives here and is rendered from the spec like everything else. The element owns
    // only the box and its collapse; when the user dismisses it, it says so and this
    // drops it — which is what lets the *same* message be raised again afterwards.
    let note: ResolvedNote | null = null;

    const raiseNote = (value: ResolvedNote): void => {
      note = value;
      rerender();
    };

    const dismissNote = (): void => {
      if (!note) return;
      note = null;
      rerender();
    };

    // Maximized (see DialogConfig.maximizable): view state of this dialog like the note,
    // so the element and a maximize-button override render the same. A new dialog of the
    // scope starts unmaximized, since this lives per dialog.
    let maximized = false;

    // A question in the footer (FormAttempt.ask): view state of this dialog like the note.
    // While it is asked, its buttons replace the dialog's own. A newer question cancels the
    // older one, and the dialog settling meanwhile aborts it, so a caller awaiting it is
    // never left hanging.
    let question: {
      note: ResolvedNote;
      title?: string;
      views: DialogButtonView[];
      // The user's cancel: Escape, the close button, a newer question.
      dismiss: () => void;
      // The dialog goes away meanwhile.
      abort: () => void;
      // Escape: the cancel, or the confirm button (AskConfig.escapeConfirms).
      escape: () => void;
    } | null = null;

    const ask: Ask = <A extends string = never>(config: AskConfig<A>) =>
      new Promise<FormAskResult<A>>((resolve) => {
        question?.dismiss();
        const canceled: FormAskResult<A> = { canceled: true, aborted: false };
        const aborted: FormAskResult<A> = { canceled: true, aborted: true };
        const confirmed: FormAskResult<A> = { canceled: false, action: "confirm", data: undefined };
        // The answer first, the form back a task later: an answer that closes the dialog
        // (Discard) settles it meanwhile, and then the question stays until it is gone.
        // Rendering the form at once showed it for a moment before the dialog closed.
        const answer = (result: FormAskResult<A>): void => {
          if (question !== asked) return;
          question = null;
          resolve(result);
          setTimeout(() => {
            if (!cleanupSignal?.aborted) rerender();
          });
        };
        // The buttons of a confirm dialog, built and ordered the same way.
        const texts = config.buttons as Readonly<Record<string, string | DialogButton | undefined>> | undefined;
        const buttons = withOwnButtons([config.critical ? confirmBtnDanger : confirmBtn, cancelBtn], texts);
        const resultOf = (button: ButtonConfig): FormAskResult<A> =>
          button.action !== undefined
            ? { canceled: false, action: button.action as Exclude<A, ButtonRole>, data: undefined }
            : button.id === symbolCancel
            ? canceled
            : confirmed;
        const asked = {
          note: { message: config.content, tone: config.critical ? "error" : "question" } as const,
          dismiss: () => answer(canceled),
          abort: () => answer(aborted),
          escape: () => answer(config.escapeConfirms ? confirmed : canceled),
          title: config.title,
          views: buttons.map((button): DialogButtonView => ({
            role: button.overrideKey ?? "action",
            action: button.action,
            variant: button.variant,
            loading: false,
            disabled: false,
            text: button.text
              ?? (button.overrideKey ? texts?.[button.overrideKey] as string | undefined : undefined)
              ?? getText(button.defaultTextKey),
            onClick: () => answer(resultOf(button)),
          })),
        };
        if (cleanupSignal?.aborted) {
          resolve(aborted);
          return;
        }
        // A note shown before (a failed save) gives way to the question, and is gone after it.
        note = null;
        question = asked;
        rerender();
      });

    // Answered, but still on screen: a dialog of a scope stays until the next one or the
    // scope's end (e.g. a critical confirm while the app deletes). Its buttons, Escape and
    // the close button do nothing any more, so they say so: the buttons are disabled, but
    // the one with the spinner (the answer that is being worked on).
    let answered = false;

    cleanupSignal?.addEventListener(
      "abort",
      () => {
        question?.abort();
        answered = true;
        rerender();
      },
      { once: true },
    );

    // Whether the content says it has changes (React: `<Form dirty>`).
    const isDirty = (): boolean => handle?.isDirty() ?? false;

    const toggleMaximize = (): void => {
      maximized = !maximized;
      rerender();
    };

    // The built-in icons are fresh nodes per call, so resolving on every render would
    // hand the adapter a different value each time and defeat its identity check. Cache
    // against the config field the resolution actually depends on.
    let iconCache: { key: unknown; value: DialogContent<any> } | null = null;
    // Same reasoning as the icon cache below, for the same reason: buildSpec runs on every
    // update, and a wrapper that returns a fresh value each time would break the adapters'
    // identity check on the content slot (see dom/dialog-adapter.ts) - rebuilding the
    // caller's content, and whatever the user had typed into it, on every re-render.
    // Keyed on the config value being wrapped, so a patched `content` still gets a new one.
    let contentCache: { key: unknown; value: DialogContent<any> } | null = null;
    const resolveContent = (): DialogContent<any> => {
      const raw = spec.config.content;
      if (raw == null || !config.wrapContent) {
        return raw;
      }
      if (!contentCache || contentCache.key !== raw) {
        contentCache = {
          key: raw,
          value: config.wrapContent(raw, {
            dialogType: spec.dialogType,
            critical: spec.critical,
            hasForm: spec.allowsForm,
            surface: spec.config.surface ?? "dialog",
          }),
        };
      }
      return contentCache.value;
    };

    const resolveIcon = (): DialogContent<any> => {
      const key = spec.config.icon;
      if (!iconCache || iconCache.key !== key) {
        iconCache = { key, value: iconFor(spec) };
      }
      return iconCache.value;
    };

    // Reads spec.config fresh on every call, so an update() only has to mutate the config
    // and re-run this.
    const buildSpec = (): DialogSpec<any> => ({
      props: {
        dialogType: spec.dialogType,
        critical: spec.critical,
        surface: spec.config.surface ?? "dialog",
        width: spec.config.width ?? "default",
        maximizable: spec.config.maximizable ?? false,
        maximized,
        maximizeLabel: getText(maximized ? "labelRestore" : "labelMaximize"),
        closeLabel: getText("labelClose"),
        loadingLabel: getText("loading"),
        onToggleMaximize: toggleMaximize,
        theme,
        styles: getStyles(spec),
        hasForm: spec.allowsForm,
        nativeValidation: nativeValidation(spec, config.nativeValidation),
        buttons: question
          ? question.views
          : answered
            ? buttonViews.map((view) => ({ ...view, disabled: !view.loading }))
            : buttonViews,
        // Enter triggers the primary (first) button — except on critical dialogs, where
        // there's no default so a destructive action can't be confirmed by accident.
        // Nothing while asking: Enter must not answer a question like "Discard?".
        defaultButtonIndex:
          answered || question || spec.critical ? null : 0,
        spinnerOnly: false,
        // A question is shown in the note's box (and replaces a note shown before).
        note: question?.note ?? note,
        asking: question !== null,
        askTitle: question?.title,
        render: config.render,
        onClose: answered ? noop : closeAsCancel,
        onCancel: answered ? noop : () => (question ? question.escape() : closeAsCancel()),
        onNoteDismiss: dismissNote,
      },
      slots: {
        icon: resolveIcon(),
        title: spec.config.title ?? getText(spec.defaultTitle),
        subtitle: spec.config.subtitle,
        intro: spec.config.intro,
        content: resolveContent(),
        outro: spec.config.outro,
        note: null,
      },
    });

    const rerender = (): void => handle?.update(buildSpec());

    if (userSignal) {
      userSignal.addEventListener("abort", settleAborted, {
        once: true,
        signal: cleanupSignal,
      });
    }

    // Re-render from the current config — used both by the patch function below and by
    // the adapter's `requestRender`. Button *text* is refreshed in place rather than by
    // rebuilding buttonViews: that array is captured by closeAsCancel, the form flow and
    // every per-button onClick, so its identity has to survive. Slots whose value is
    // unchanged are diffed rather than rebuilt by the adapter, which is what keeps the
    // caller's content — and anything typed into it — intact.
    const refresh = (): void => {
      resolveButtons(spec).forEach((button, index) => {
        const target = buttonViews[index];
        if (target) {
          target.text = button.text ?? getText(button.defaultTextKey);
        }
      });
      rerender();
    };
    currentRefresh = refresh;

    // One call whether this is the scope's first dialog, a swap from the spinner
    // placeholder, or a swap from the previous dialog: the mount layer crossfades
    // whatever is already on screen and the element never closes.
    ensureHandle().show(buildSpec());

    // Re-render the live dialog from a patched config.
    return (patch: Partial<DialogViewConfig<any>>): void => {
      // `buttons` by key: a patch changes only the texts it gives.
      const buttons = patch.buttons ? { ...spec.config.buttons, ...patch.buttons } : spec.config.buttons;
      Object.assign(spec.config, patch, { buttons });
      refresh();
    };
  }

  function openDialog(spec: OpenDialogSpec): DialogHandle<any, any> {
    // `cleanup` fires on any settlement, removing the abort listener so a long-lived
    // config/scope signal doesn't leak listeners across many dialogs. `localAbort` is the
    // handle's own abort(), folded into the same signal the caller's would use.
    const cleanup = new AbortController();
    const localAbort = new AbortController();
    let settled = false;
    let resolveResult!: (value: AnyDialogResult) => void;
    const result = new Promise<AnyDialogResult>((resolve) => {
      resolveResult = resolve;
    });

    const settle = (value: AnyDialogResult): void => {
      if (settled) return;
      settled = true;
      cleanup.abort();
      resolveResult(value);
    };

    const rerender = showDialog(
      spec,
      settle,
      undefined,
      cleanup.signal,
      localAbort.signal,
    );

    // A plain object, not a Promise with properties attached: `PromiseLike` is all the
    // contract asks for, so everything here is checked by the compiler.
    return {
      get pending() {
        return !settled;
      },
      abort: () => localAbort.abort(),
      update: (patch) => {
        if (!settled) rerender(patch);
      },
      then: (onFulfilled, onRejected) =>
        result.then(onFulfilled as any, onRejected),
    };
  }

  // Form dialogs return a FormDialogHandle: awaiting it auto-accepts the first valid
  // submit; `for await` intercepts each submit so the caller can accept() or reject()
  // (the latter keeping the same dialog open and showing a note).
  function openForm(spec: OpenDialogSpec): FormDialogHandle<any, string, AnyFormAttempt> {
    const queue = createAttemptQueue();
    const cleanup = new AbortController();
    const localAbort = new AbortController();
    let iterating = false;
    let settled = false;
    // A request to close is in the loop and not answered yet (see guardClose).
    let closePending = false;
    let resolveResult!: (value: FormDialogResult<string>) => void;

    const resultPromise = new Promise<FormDialogResult<string>>((resolve) => {
      resolveResult = resolve;
    });

    const settle = (value: FormDialogResult<string>): void => {
      if (settled) return;
      settled = true;
      resolveResult(value);
      queue.end();
      cleanup.abort();
    };

    // The library's own discard question (FormAttempt.askDiscard, and the one a dirty
    // `<Form>` asks by itself).
    const askDiscard = (ask: Ask): Promise<boolean> =>
      // Escape answers Discard: a second Escape leaves the form. Said in a line below the
      // question, only where there is a keyboard.
      ask({
        content: matchMedia("(hover: hover)").matches
          ? `${getText("questionDiscard")}\n${getText("hintEscapeDiscards")}`
          : getText("questionDiscard"),
        buttons: { confirm: getText("buttonDiscard"), cancel: getText("buttonKeepEditing") },
        critical: true,
        title: getText("titleUnsavedChanges"),
        escapeConfirms: true,
      }).then((result) => !result.canceled);

    const formFlow: FormFlow = {
      submit(data, raiseReject, stopSpinner, action, ask) {
        if (iterating) {
          queue.push({
            kind: "submit",
            action,
            data,
            ask,
            askDiscard: () => askDiscard(ask),
            accept(replacement) {
              settle({
                canceled: false,
                action,
                data: replacement ?? data,
              });
            },
            reject(note) {
              stopSpinner();
              const { message, title } = typeof note === "string" ? { message: note, title: undefined } : note;
              raiseReject({ title, message, tone: "error" });
            },
          });
        } else {
          settle({ canceled: false, action, data });
        }
      },
      cancel(stopSpinner, ask, isDirty) {
        const guarded =
          iterating && (spec.config as FormDialogConfig<any>).guardClose === true;
        if (!guarded) {
          // The content says it has changes (`<Form dirty>`): ask first, in the footer.
          if (isDirty()) {
            stopSpinner();
            if (closePending) return;
            closePending = true;
            void askDiscard(ask).then((discard) => {
              closePending = false;
              if (discard) settle({ canceled: true, aborted: false });
            });
            return;
          }
          settle({ canceled: true, aborted: false });
          return;
        }
        // The caller decides (see FormDialogConfig.guardClose), maybe by asking in a
        // dialog of its own: no spinner on Cancel meanwhile, and one request at a time.
        stopSpinner();
        if (closePending) return;
        closePending = true;
        queue.push({
          kind: "close",
          accept() {
            settle({ canceled: true, aborted: false });
          },
          reject() {
            closePending = false;
          },
          ask,
          askDiscard: () => askDiscard(ask),
        });
      },
      abort() {
        settle({ canceled: true, aborted: true });
      },
    };

    const rerender = showDialog(
      spec,
      () => {},
      formFlow,
      cleanup.signal,
      localAbort.signal,
    );

    // Same plain-object shape as openDialog, plus the async iterator. `iterating` flips
    // only when someone actually starts a `for await`, which is what decides between
    // auto-accepting the first valid submit and handing each one to the caller.
    const interaction: FormDialogHandle<any, string, AnyFormAttempt> = {
      get pending() {
        return !settled;
      },
      abort: () => localAbort.abort(),
      update: (patch) => {
        if (!settled) rerender(patch);
      },
      then: (onFulfilled, onRejected) =>
        resultPromise.then(onFulfilled as any, onRejected),
      [Symbol.asyncIterator]: () => {
        iterating = true;
        return queue.iterator();
      },
    };
    return interaction;
  }

  // Every dialog type maps to its button row; the title key ("titleInfo", ...)
  // and form-ness derive from the type name, so one small spec builder replaces
  // ten hand-written openDialog/openForm blocks.
  // The buttons of each type: plain, and critical (only the dialogs that confirm something).
  const dialogButtons = (dialogType: DialogType, critical: boolean): ButtonConfig[] => {
    switch (dialogType) {
      case "info":
      case "success":
        return [okBtn];
      case "warn":
      case "error":
        return [okBtnDanger];
      case "confirm":
      case "form":
        return [critical ? confirmBtnDanger : confirmBtn, cancelBtn];
      case "decide":
        return [critical ? yesBtnDanger : yesBtn, noBtn, cancelBtn];
    }
  };

  const spec = (
    dialogType: DialogType,
    config: AnyDialogConfig & { critical?: boolean },
  ): OpenDialogSpec => {
    const critical = config.critical === true;
    return {
      dialogType,
      critical,
      defaultTitle:
        `title${dialogType[0].toUpperCase()}${dialogType.slice(1)}` as TextKey,
      config,
      buttons: withOwnButtons(dialogButtons(dialogType, critical), config.buttons),
      allowsForm: dialogType === "form",
    };
  };

  const scope = {
    info: (c) => openDialog(spec("info", c)) as DialogHandle<MessageDialogResult, C>,
    success: (c) =>
      openDialog(spec("success", c)) as DialogHandle<MessageDialogResult, C>,
    warn: (c) => openDialog(spec("warn", c)) as DialogHandle<MessageDialogResult, C>,
    error: (c) => openDialog(spec("error", c)) as DialogHandle<MessageDialogResult, C>,
    confirm: (c) =>
      openDialog(spec("confirm", c)) as DialogHandle<ConfirmDialogResult, C>,
    decide: (c) => openDialog(spec("decide", c)) as DialogHandle<DecideDialogResult, C>,
    form: (c) => openForm(spec("form", c)),

    dispose(): void {
      // Aborting first is what settles any dialog still pending (see scopeLifetime); its
      // listener tears the element down, so the close below is usually a no-op.
      scopeLifetime.abort();
      clearTimeout(spinnerTimer);
      clearPendingSpinner?.();
      clearPendingSpinner = null;
      releaseI18n();
      void handle?.close();
      handle = null;
      onClosed?.();
    },

    // So a scope works with `using`.
    [Symbol.dispose](): void {
      scope.dispose();
    },
  } as DialogScope<C>;

  return scope;
}
