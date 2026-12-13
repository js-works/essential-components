import type { DatePickerTheme } from '@local/ui-elements/date-picker';

import { constant, withoutUndefined } from './utils.js';

export { createMantineDatePickerTheme };

const PRIMARY = 'var(--mantine-primary-color-filled)';
const PRIMARY_HOVER = 'var(--mantine-primary-color-filled-hover)';
const ON_PRIMARY = 'var(--mantine-primary-color-contrast)';
const HOVER = 'var(--mantine-color-default-hover)';
const TEXT = 'var(--mantine-color-text)';
const DIMMED = 'var(--mantine-color-dimmed)';

// The Mantine theme: the picker's values on Mantine's CSS variables, which follow Mantine's color scheme. They reach
// the picker's shadow root (custom properties inherit), so the picker sits anywhere inside a Mantine app.
const MANTINE_THEME = constant<DatePickerTheme>({
  backgroundColor: 'transparent',
  borderColor: 'var(--mantine-color-default-border)',
  buttonBorderRadius: 'var(--mantine-radius-default)',
  cellAdjacentDisabledTextColor: 'var(--mantine-color-default-border)',
  cellAdjacentTextColor: DIMMED,
  cellCurrentTextColor: PRIMARY,
  cellDisabledTextColor: DIMMED,
  cellHighlightedBackgroundColor: 'light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-6))',
  cellHoverBackgroundColor: HOVER,
  cellHoverTextColor: TEXT,
  cellInRangeBackgroundColor: 'var(--mantine-primary-color-light)',
  cellSelectedBackgroundColor: PRIMARY,
  cellSelectedHoverBackgroundColor: PRIMARY_HOVER,
  cellSelectedTextColor: ON_PRIMARY,
  focusRingColor: PRIMARY,
  fontFamily: 'var(--mantine-font-family)',
  fontSize: 'var(--mantine-font-size-sm)',
  headerAccentuatedActiveBackgroundColor: PRIMARY_HOVER,
  headerAccentuatedActiveTextColor: ON_PRIMARY,
  headerAccentuatedBackgroundColor: PRIMARY,
  headerAccentuatedHoverBackgroundColor: PRIMARY_HOVER,
  headerAccentuatedHoverTextColor: ON_PRIMARY,
  headerAccentuatedTextColor: ON_PRIMARY,
  headerActiveBackgroundColor: HOVER,
  headerActiveTextColor: TEXT,
  headerBackgroundColor: 'transparent',
  headerHoverBackgroundColor: HOVER,
  headerHoverTextColor: TEXT,
  headerTextColor: TEXT,
  textColor: TEXT,
});

/**
 * The theme for an app built on Mantine: the picker's values on Mantine's CSS variables (they follow Mantine's color
 * scheme), with the given keys on top (an `undefined` key hides nothing): a new object each call.
 */
function createMantineDatePickerTheme(theme: Partial<DatePickerTheme> = {}): DatePickerTheme {
  return { ...MANTINE_THEME, ...withoutUndefined(theme) };
}
