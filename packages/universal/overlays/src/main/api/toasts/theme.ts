export type { ToastTheme };

/**
 * The toasts' theme tokens, each a CSS value. A token left out takes the default's value (`createToastTheme()`).
 */
interface ToastTheme {
  /** The card's background. */
  backgroundColor?: string;
  textColor?: string;
  borderRadius?: string;
  boxShadow?: string;
  /** The type's color: the stripe, the icon, the action and the progress ring; the card of a solid toast. */
  infoAccentColor?: string;
  successAccentColor?: string;
  warnAccentColor?: string;
  errorAccentColor?: string;
  loadingAccentColor?: string;
  titleColor?: string;
  messageColor?: string;
  closeButtonColor?: string;
  closeButtonHoverColor?: string;
  closeButtonHoverBackgroundColor?: string;
  /** The text on a solid toast (`appearance: 'solid'`), for every type. */
  solidTextColor?: string;
  /** The card of a dark toast (`appearance: 'dark'`). */
  darkBackgroundColor?: string;
  darkTextColor?: string;
  darkCloseButtonColor?: string;
  /** The countdown ring; left out: the type's accent. */
  progressColor?: string;
  /** The icon; left out: the type's accent. */
  iconColor?: string;
  /** The actions' text; left out: the type's accent. */
  actionColor?: string;
}
