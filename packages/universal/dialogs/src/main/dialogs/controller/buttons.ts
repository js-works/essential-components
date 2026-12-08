// -------------------------------------------------------------------
// # Button configs
// -------------------------------------------------------------------

import type { ButtonRole, DialogButton, DialogButtonVariant } from "../../api/dialogs/dialog.js";
import { constant } from "../../internal/constant.js";
import type { TextKey } from "../texts.js";

export type { ButtonRole } from "../../api/dialogs/dialog.js";
export type { ButtonConfig };
export {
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
};

interface ButtonConfig {
  /** Result identity. `cancel` resolves the canceled branch; the others map to actions. */
  id: symbol;
  /** Which `config.buttons.*` entry overrides this button's text; `null` for an action. */
  overrideKey: ButtonRole | null;
  variant: DialogButtonVariant;
  text?: string | null;
  defaultTextKey: TextKey;
  /** Whether pressing this button should submit + validate the (optional) form. */
  validate: boolean;
  /** The key of a button of the dialog's own (see DialogButtons). */
  action?: string;
}

const BUTTON_ROLES: readonly string[] = constant(["ok", "confirm", "decline", "cancel"] satisfies ButtonRole[]);

// The dialog's built-in buttons and its own (the keys of `buttons` that are no role). The
// footer is `row-reverse`, so the list runs from the primary button at the end to Cancel
// at the start: the built-in answers (Yes, No), the own ones (their keys' order reversed,
// so they read in that order from left to right), then Cancel.
function withOwnButtons(
  builtIn: ButtonConfig[],
  buttons: Readonly<Record<string, string | DialogButton | undefined>> | undefined,
): ButtonConfig[] {
  const own = Object.entries(buttons ?? {})
    .filter(([key, value]) => !BUTTON_ROLES.includes(key) && value !== undefined)
    .map(([key, value]): ButtonConfig => {
      const options = typeof value === "string" ? { text: value } : value!;
      return {
        id: Symbol(key),
        overrideKey: null,
        variant: options.variant ?? "secondary",
        text: options.text,
        defaultTextKey: "buttonOk",
        validate: options.validate ?? true,
        action: key,
      };
    });
  const answers = builtIn.filter((button) => button.overrideKey !== "cancel");
  const cancel = builtIn.filter((button) => button.overrideKey === "cancel");
  return [...answers, ...own.reverse(), ...cancel];
}

const symbolOk = Symbol("ok");
const symbolCancel = Symbol("cancel");
const symbolConfirm = Symbol("confirm");
const symbolDecline = Symbol("decline");

// All button configurations, built by one small factory: btn(id, overrideKey,
// type, defaultTextKey). Buttons that submit + validate the form are exactly the
// non-secondary ones, so `validate` is derived rather than repeated.
function btn(
  id: symbol,
  overrideKey: ButtonRole,
  variant: DialogButtonVariant,
  defaultTextKey: TextKey,
): ButtonConfig {
  return {
    id,
    overrideKey,
    variant,
    defaultTextKey,
    validate: variant !== "secondary",
  };
}

const okBtn = btn(symbolOk, "ok", "primary", "buttonOk");
const okBtnDanger = btn(symbolOk, "ok", "danger", "buttonOk");
const confirmBtn = btn(symbolConfirm, "confirm", "primary", "buttonOk");
const confirmBtnDanger = btn(symbolConfirm, "confirm", "danger", "buttonOk");
const cancelBtn = btn(symbolCancel, "cancel", "secondary", "buttonCancel");
const yesBtn = btn(symbolConfirm, "confirm", "primary", "buttonYes");
const yesBtnDanger = btn(symbolConfirm, "confirm", "danger", "buttonYes");
const noBtn = btn(symbolDecline, "decline", "secondary", "buttonNo");
