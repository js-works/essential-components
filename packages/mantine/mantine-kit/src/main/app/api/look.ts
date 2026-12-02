import type { CSSVariablesResolver, MantineColorsTuple, MantineThemeOverride } from '@mantine/core';

import type { OverlaysConfig } from '@local/overlays/react';

export type { MicroAppLook, MicroAppLookOptions, MicroAppLookTokens };

type MicroAppLookTokens = {
  accent?: string;
  fontSize?: string;
  fontFamily?: string;
  scale?: string;
};

type MicroAppLookOptions = {
  accent?: MantineColorsTuple;
  danger?: MantineColorsTuple;
  success?: MantineColorsTuple;
  warning?: MantineColorsTuple;
  tokens?: MicroAppLookTokens;
  /**
   * The class of the app's Mantine scope (its variables and color scheme), e.g. `'user-manager'`: the app's element
   * and each dialog's content get it.
   */
  scope: string;
};

type MicroAppLook = {
  scope: string;
  theme: MantineThemeOverride;
  cssVariablesResolver: CSSVariablesResolver;
  overlaysConfig: OverlaysConfig;
};
