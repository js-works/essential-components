// -------------------------------------------------------------------
// Toast theme: the tokens the toast cards understand. Build one with createToastTheme()
// and pass it as `theme` to createToastController.
//
// The values are put straight into the toasts' stylesheets (see toasts/element.ts and
// toasts/styles.ts): the library defines no custom properties for them.
// -------------------------------------------------------------------

import type { ToastTheme } from "../api/toasts/theme.js";
import { constant } from "../internal/constant.js";
import { withoutUndefined } from "../themes/without-undefined.js";

export { createToastTheme, DEFAULT_TOAST_THEME };

/** Built-in toast defaults (light card; dark mode is opt-in via `appearance: "dark"`). */
const DEFAULT_TOAST_THEME: ToastTheme = constant({
  background: "#ffffff",
  text: "#111827",
  radius: "5px",
  // Kept tighter than the card gap on purpose. Toasts in a flat list sit TOAST_GAP_PX
  // apart, so a shadow reaching further than that lands on the neighbour below and the
  // stack reads as one shaded column instead of separate cards. Offset plus blur here
  // stay inside that gap; the slightly higher alpha keeps it from looking washed out.
  shadow: "0 4px 10px rgba(0, 0, 0, 0.10), 0 1px 2px rgba(0, 0, 0, 0.06)",
  infoAccent: "#2563eb",
  successAccent: "#16a34a",
  warnAccent: "#d97706",
  errorAccent: "#dc2626",
  // Deliberately the same blue as infoAccent: a gray spinner/stripe reads as disabled
  // rather than busy, and it also makes the promise() transition visible as a color
  // change (blue -> green on success, blue -> red on error). Still its own token, so a
  // theme can decouple the two.
  loadingAccent: "#2563eb",
  titleColor: "#111827",
  messageColor: "#374151",
  closeColor: "#9ca3af",
  closeHoverColor: "#374151",
  closeHoverBackground: "rgba(0, 0, 0, 0.06)",
  solidText: "#ffffff",
  darkBackground: "#1f2937",
  darkText: "#f9fafb",
  darkCloseColor: "#9ca3af",
});

/**
 * The default toast theme with the given tokens on top (an `undefined` token hides nothing): a new object each call.
 */
function createToastTheme(theme: Partial<ToastTheme> = {}): ToastTheme {
  return { ...DEFAULT_TOAST_THEME, ...withoutUndefined(theme) };
}
