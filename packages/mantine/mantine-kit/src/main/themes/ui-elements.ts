import type { UiElementsTheme } from '@local/ui-elements';

import { constant, withoutUndefined } from './utils.js';

export { createMantineUiElementsTheme };

// The Mantine theme: the fields' values on Mantine's CSS variables, which follow Mantine's color scheme and the app's
// Mantine theme (its primary color, radius, font size). They reach the fields' shadow roots (custom properties
// inherit), so the fields sit anywhere inside a Mantine scope.
const MANTINE_THEME = constant<UiElementsTheme>({
  textColor: 'var(--mantine-color-text)',
  mutedTextColor: 'var(--mantine-color-dimmed)',
  backgroundColor: 'var(--mantine-color-body)',
  fieldBackgroundColor: 'var(--mantine-color-default)',
  fieldTextColor: 'var(--mantine-color-text)',
  borderColor: 'var(--mantine-color-default-border)',
  dividerColor: 'var(--mantine-color-default-border)',
  hoverBackgroundColor: 'var(--mantine-color-default-hover)',
  activeBackgroundColor: 'light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-5))',
  highlightBackgroundColor: 'light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-6))',
  accentColor: 'var(--mantine-primary-color-filled)',
  accentTextColor: 'var(--mantine-primary-color-contrast)',
  dangerColor: 'var(--mantine-color-error)',
  borderRadius: 'var(--mantine-radius-default)',
  buttonBorderRadius: 'var(--mantine-radius-default)',
  popupBorderRadius: 'var(--mantine-radius-default)',
  popupBoxShadow: 'var(--mantine-shadow-md)',
  fontSize: 'var(--mantine-font-size-sm)',
  smallFontSize: 'var(--mantine-font-size-xs)',
  largeFontSize: 'var(--mantine-font-size-md)',
});

/**
 * The theme of `@local/ui-elements`' fields and buttons in an app built on Mantine: Mantine's values with the given keys on
 * top (an `undefined` key hides nothing), a new object each call. `MicroApp` gives it to the fields inside.
 */
function createMantineUiElementsTheme(theme: Partial<UiElementsTheme> = {}): UiElementsTheme {
  return { ...MANTINE_THEME, ...withoutUndefined(theme) };
}
