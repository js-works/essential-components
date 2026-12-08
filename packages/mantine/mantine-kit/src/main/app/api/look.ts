import type { CSSVariablesResolver, MantineColorsTuple, MantineThemeOverride } from '@mantine/core';

import type { DialogsConfig } from '@local/dialogs/react';
import type { ToastsConfig } from '@local/toasts/react';

export type { MicroAppLook, MicroAppLookOptions, MicroAppLookTokens };

/** The host page's custom properties the look reads, by their names (e.g. `'--app-accent-color'`). */
type MicroAppLookTokens = {
  /** The accent color, followed live. */
  accent?: string;
  /** The text size. */
  fontSize?: string;
  /** The font. */
  fontFamily?: string;
  /** A factor for every size. */
  scale?: string;
};

/** The options of `createLook`. */
type MicroAppLookOptions = {
  /** Mantine's ten shades of the primary color (default: Mantine's indigo). */
  accent?: MantineColorsTuple;
  danger?: MantineColorsTuple;
  success?: MantineColorsTuple;
  warning?: MantineColorsTuple;
  /** The host page's custom properties the look follows. */
  tokens?: MicroAppLookTokens;
  /**
   * The class of the app's Mantine scope (its variables and color scheme), e.g. `'user-manager'`: the app's element
   * and each dialog's content get it.
   */
  scope: string;
};

/** A micro-app's look, for `MicroApp`: Mantine's theme and variables, and the dialogs' config in that look. */
type MicroAppLook = {
  /** The class of the app's Mantine scope. */
  scope: string;
  theme: MantineThemeOverride;
  cssVariablesResolver: CSSVariablesResolver;
  /** The config of the dialogs (`DialogsProvider`), in Mantine's look. */
  dialogsConfig: DialogsConfig;
  /** The config of the toasts (`ToastsProvider`), in Mantine's look. */
  toastsConfig: ToastsConfig;
};
