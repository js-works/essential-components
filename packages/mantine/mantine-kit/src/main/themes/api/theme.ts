import type { CSSVariablesResolver, MantineThemeOverride } from '@mantine/core';

import type { colorSetups } from '../color-setups.js';

export type { ColorSetup, ColorSetupName, ThemeBundle, ThemeOptions, ThemeSize };

/** A color as a hex string (`#0ea5e9`, or `#09f`). */
type ColorSetup = {
  primary?: string;
  success?: string;
  warning?: string;
  danger?: string;
};

/** A ready set of colors (`colorSetups`). */
type ColorSetupName = keyof typeof colorSetups;

/** `compact`: Mantine's `scale` 0.9. */
type ThemeSize = 'default' | 'compact';

/** The options of `createMantineTheme`. */
type ThemeOptions = {
  /** A ready set's name, or the colors (each made into Mantine's ten shades, the color shade 6). */
  colors?: ColorSetupName | ColorSetup;
  size?: ThemeSize;
  /** A custom property (e.g. `'--app-accent-color'`) the accent follows live. */
  accentProperty?: string;
};

/** For a `MantineProvider`: its `theme` and `cssVariablesResolver`. */
type ThemeBundle = {
  theme: MantineThemeOverride;
  cssVariablesResolver: CSSVariablesResolver;
};
