export type { AppTheme };

/**
 * The look of everything inside a `AppRoot`: the design language's tokens (`--ui-color-accent` is `colorAccent`), each
 * a CSS value. The app-kit package makes every package's theme from it (forms,
 * dialogs, toasts, the data table, the file upload, the app frame). Set once: what changes at run time (the accent, the
 * color scheme) is a custom property its values refer to (a UI library's, e.g. `var(--mantine-primary-color-filled)`,
 * or the app's own), never a new theme; `light-dark()` follows the color scheme.
 */
type AppTheme = {
  /** Focus rings, links, the selected tab, the primary button. */
  colorAccent: string;
  /** Text on the accent (the primary button). */
  colorOnAccent: string;
  /** A pressed button: a step beyond the hover. */
  colorActive: string;
  colorHover: string;
  /** The page's background. */
  colorBackground: string;
  /** The background of controls and popups: buttons, selects, lists. */
  colorField: string;
  colorFieldText: string;
  colorText: string;
  /** Secondary text: notes, labels of values, inactive tabs. */
  colorMuted: string;
  /** A light background that sets one item apart. */
  colorSubtle: string;
  colorBorder: string;
  /** Lines between areas, e.g. under the tabs. */
  colorDivider: string;
  /** Destructive actions and errors. */
  colorDanger: string;
  /** Information and work in progress: an info message, a running task. */
  colorInfo: string;
  /** Done and saved: a finished upload, a success message. */
  colorSuccess: string;
  /** Needs attention, but nothing is lost. */
  colorWarning: string;
  /** The thin focus ring inside popups (options). */
  colorFocusSubtle: string;
  fontSizeXs: string;
  /** The normal text. */
  fontSizeSm: string;
  fontSizeMd: string;
  /** The text. */
  fontSans: string;
  /** Code and results. */
  fontMono: string;
  /** Controls: inputs, selects, menus. */
  radiusSm: string;
  /** Buttons. */
  radiusMd: string;
  /** Larger surfaces: dialogs, popups. */
  radiusLg: string;
  /** A panel that sits in the page. */
  shadowSm: string;
  /** What floats above it: menus, popups. */
  shadowMd: string;
};
