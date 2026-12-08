// -------------------------------------------------------------------
// Toast theme: the tokens the toast cards understand. Build one with createToastTheme()
// and pass it as `theme` to createToastsController.
//
// The values are put straight into the toasts' stylesheets (see toasts/element.ts and
// toasts/styles.ts): the library defines no custom properties for them.
// -------------------------------------------------------------------

import type { ToastTheme } from "../api/toasts/theme.js";
import { constant } from "../internal/constant.js";
import { withoutUndefined } from "../themes/without-undefined.js";

export type { ResolvedToastTheme };
export { createToastTheme, DEFAULT_TOAST_THEME, resolveToastTheme };

/** A theme with every token the stylesheets need; the three optional ones fall back to the type's accent. */
type ResolvedToastTheme = Required<Omit<ToastTheme, "progressColor" | "iconColor" | "actionColor">> &
  Pick<ToastTheme, "progressColor" | "iconColor" | "actionColor">;

/** Built-in toast defaults (light card; dark mode is opt-in via `appearance: "dark"`). */
const DEFAULT_TOAST_THEME: ResolvedToastTheme = constant({
  backgroundColor: "#ffffff",
  textColor: "#111827",
  borderRadius: "5px",
  // Kept tighter than the card gap on purpose. Toasts in a flat list sit TOAST_GAP_PX
  // apart, so a shadow reaching further than that lands on the neighbour below and the
  // stack reads as one shaded column instead of separate cards. Offset plus blur here
  // stay inside that gap; the slightly higher alpha keeps it from looking washed out.
  boxShadow: "0 4px 10px rgba(0, 0, 0, 0.10), 0 1px 2px rgba(0, 0, 0, 0.06)",
  infoAccentColor: "#2563eb",
  successAccentColor: "#16a34a",
  warnAccentColor: "#d97706",
  errorAccentColor: "#dc2626",
  // Deliberately the same blue as infoAccentColor: a gray spinner/stripe reads as disabled
  // rather than busy, and it also makes the promise() transition visible as a color
  // change (blue -> green on success, blue -> red on error). Still its own token, so a
  // theme can decouple the two.
  loadingAccentColor: "#2563eb",
  titleColor: "#111827",
  messageColor: "#374151",
  closeButtonColor: "#9ca3af",
  closeButtonHoverColor: "#374151",
  closeButtonHoverBackgroundColor: "rgba(0, 0, 0, 0.06)",
  solidTextColor: "#ffffff",
  darkBackgroundColor: "#1f2937",
  darkTextColor: "#f9fafb",
  darkCloseButtonColor: "#9ca3af",
});

/**
 * The default toast theme with the given tokens on top (an `undefined` token hides nothing): a new object each call.
 */
function createToastTheme(theme?: ToastTheme): ToastTheme {
  return resolveToastTheme(theme);
}

/** The tokens over the defaults, for the stylesheets. */
function resolveToastTheme(theme: ToastTheme = {}): ResolvedToastTheme {
  return { ...DEFAULT_TOAST_THEME, ...withoutUndefined(theme) };
}
