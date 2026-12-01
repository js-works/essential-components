import type { CSSVariablesResolver, MantineThemeOverride } from '@mantine/core';
import { Badge, Button, Input, InputWrapper } from '@mantine/core';

import './font.js';

export { DEFAULT_DANGER, defaultOverride, defaultVariables };

// The look of `createMantineTheme()` over Mantine's own (the part of it that does not depend on the colors):
// - smaller corners: `2 3 6 8 10px` instead of Mantine's `2 4 8 16 32px` (the default radius `sm`: 3px instead of 4px);
// - Inter for text and headings (shipped, self-hosted: the same on every system), headings 600, buttons 500, badges
//   not uppercase;
// - the labels of the inputs a bit smaller: 13px (of the base text size), weight 600 as in Mantine;
// - a bit more contrast (`defaultVariables`): the lines, the secondary text and the placeholders, each one step stronger
//   than Mantine's own; the borders of the inputs two steps (the `Input` override).

// The danger color where the color setup gives none: Mantine's `red.9` as the main color (shade 6),
// a deeper red than Mantine's own default `red.6` (`#fa5252`, a bright coral).
const DEFAULT_DANGER = '#c92a2a';

// The text: Inter, the same on every system (the system's UI font differs: Segoe UI, San Francisco, Noto Sans). The
// system's font while it loads.
const DEFAULT_FONT = '"Inter Variable", system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

const defaultOverride: MantineThemeOverride = {
  radius: { xs: '2px', sm: '3px', md: '6px', lg: '8px', xl: '10px' },
  defaultRadius: 'sm',
  fontFamily: DEFAULT_FONT,
  headings: { fontFamily: DEFAULT_FONT, fontWeight: '600' },
  components: {
    Badge: Badge.extend({ defaultProps: { tt: 'none' } }),
    Button: Button.extend({ defaultProps: { fw: 500 } }),
    // The border of the inputs: Mantine hard-codes `gray-4` / `dark-4` for the default variant and ignores
    // `default-border`, so the default variant gets a stronger one: two steps, `gray-6` / `dark-2` (about 3.3:1 on white,
    // the contrast WCAG asks of a control's border). The lines (`default-border`) stay one step stronger. Not by setting
    // `--input-bd`: Mantine's styles are inline, which would beat its `:focus` rule (the accent border of a focused
    // input). Instead the two colors are remapped on the input's wrapper (where Mantine's stylesheet sets `--input-bd` from
    // them; inside it, they are used for nothing but that border); its own rules then give the stronger gray, and the
    // accent on focus. The filled and
    // unstyled ones keep their transparent one.
    Input: Input.extend({
      styles: (_theme, props) =>
        props.variant === undefined || props.variant === 'default'
          ? {
            wrapper: {
              '--mantine-color-gray-4': 'var(--mantine-color-gray-6)',
              '--mantine-color-dark-4': 'var(--mantine-color-dark-2)',
            },
          }
          : {},
    }),
    // The labels of the inputs: a bit smaller (13px at the base text size of 14px, proportional to it: it follows the
    // apps' text size and the scale), the weight stays Mantine's own, 600 (500 was tried, the user wanted 600 again).
    InputWrapper: InputWrapper.extend({
      styles: { label: { fontSize: 'calc(var(--mantine-font-size-sm) * 13 / 14)', fontWeight: 600 } },
    }),
  },
};

const defaultVariables: ReturnType<CSSVariablesResolver> = {
  variables: {},
  light: {
    '--mantine-color-default-border': 'var(--mantine-color-gray-5)',
    '--mantine-color-dimmed': 'var(--mantine-color-gray-7)',
    '--mantine-color-placeholder': 'var(--mantine-color-gray-6)',
  },
  dark: {
    '--mantine-color-default-border': 'var(--mantine-color-dark-3)',
    '--mantine-color-dimmed': 'var(--mantine-color-dark-1)',
    '--mantine-color-placeholder': 'var(--mantine-color-dark-2)',
  },
};
