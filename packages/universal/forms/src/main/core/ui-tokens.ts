import { constant } from './utils.js';

export { uiToken, withUiFallbacks };

// The design language's tokens this package reads, with their default values (those of `design-language.css`): the
// fallbacks, so a field looks right also on a page without the design language. A change of a token is made there
// first, then here.
const UI_TOKENS = constant({
  'color-background': 'Canvas',
  'color-text': 'CanvasText',
  'color-muted': 'light-dark(#666, #bbb)',
  'color-field': 'light-dark(#fff, #111)',
  'color-field-text': 'light-dark(#111, #f5f5f5)',
  'color-border': 'light-dark(#b2b8be, #696a6c)',
  'color-divider': 'light-dark(#dee2e6, #424242)',
  'color-hover': 'light-dark(#f5f5f5, #1d1d1d)',
  'color-active': 'light-dark(#e9ecef, #262626)',
  'color-subtle': 'light-dark(#f7f7f7, #1a1a1a)',
  'color-accent': 'light-dark(#1a1a1a, #f0f0f0)',
  'color-on-accent': 'light-dark(#fff, #111)',
  'color-danger': 'light-dark(#b3141f, #ff6b63)',
  'shadow-md': '0 4px 12px light-dark(rgb(0 0 0 / 15%), rgb(0 0 0 / 60%))',
  'radius-sm': '2px',
  'radius-md': '5px',
  'radius-lg': '6px',
  'font-size-xs': '0.75rem',
  'font-size-sm': '0.875rem',
  'font-size-md': '1rem',
});

type UiToken = keyof typeof UI_TOKENS;

// One token with its default as the fallback, for a value set by script (e.g. a theme of another package).
const uiToken = (token: UiToken) => `var(--ui-${token}, ${UI_TOKENS[token]})`;

// Gives every `var(--ui-…)` of a stylesheet source its default as the fallback. An unknown token throws: a typo would
// else go unnoticed (an empty value).
function withUiFallbacks(css: string): string {
  return css.replaceAll(/var\(--ui-([a-z0-9-]+)\)/g, (_, token: string) => {
    if (!(token in UI_TOKENS)) {
      throw new Error(`Unknown design language token: --ui-${token}`);
    }

    return `var(--ui-${token}, ${UI_TOKENS[token as UiToken]})`;
  });
}
