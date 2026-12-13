import { constant } from '../core/utils.js';
import type { AppTheme } from './api/theme.js';

export { createTheme, DEFAULT_THEME };

// The design language's look: the values of its tokens (`design-language.css`).
const DEFAULT_THEME = constant<AppTheme>({
  colorAccent: 'light-dark(#1a1a1a, #f0f0f0)',
  colorOnAccent: 'light-dark(#fff, #111)',
  colorActive: 'light-dark(#e9ecef, #262626)',
  colorHover: 'light-dark(#f5f5f5, #1d1d1d)',
  colorBackground: 'Canvas',
  colorField: 'light-dark(#fff, #111)',
  colorFieldText: 'light-dark(#111, #f5f5f5)',
  colorText: 'CanvasText',
  colorMuted: 'light-dark(#666, #bbb)',
  colorSubtle: 'light-dark(#f7f7f7, #1a1a1a)',
  colorBorder: 'light-dark(#b2b8be, #696a6c)',
  colorDivider: 'light-dark(#dee2e6, #424242)',
  colorDanger: 'light-dark(#b3141f, #ff6b63)',
  colorInfo: 'light-dark(#1971c2, #4dabf7)',
  colorSuccess: 'light-dark(#2f9e44, #51cf66)',
  colorWarning: 'light-dark(#e8590c, #ffa94d)',
  colorFocusSubtle: 'light-dark(#555, #bbb)',
  fontSizeXs: '0.75rem',
  fontSizeSm: '0.875rem',
  fontSizeMd: '1rem',
  fontSans: 'system-ui, sans-serif',
  fontMono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  radiusSm: '2px',
  radiusMd: '5px',
  radiusLg: '6px',
  shadowSm: '0 1px 3px light-dark(rgb(0 0 0 / 10%), rgb(0 0 0 / 45%))',
  shadowMd: '0 4px 12px light-dark(rgb(0 0 0 / 15%), rgb(0 0 0 / 60%))',
});

/**
 * The design language's look with the given keys on top (an `undefined` key hides nothing): a new object each call,
 * e.g. `createTheme({ colorAccent: 'var(--mantine-primary-color-filled)' })`.
 */
function createTheme(theme: Partial<AppTheme> = {}): AppTheme {
  const result = { ...DEFAULT_THEME };

  for (const [key, value] of Object.entries(theme)) {
    if (value !== undefined) {
      result[key as keyof AppTheme] = value;
    }
  }

  return result;
}
