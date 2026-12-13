import type { ReactNode } from 'react';

import type { MicroAppProviderProps } from '../../core/micro-app/api/provider.js';
import type { AppTheme } from '../../themes/api/theme.js';

export type { AppRootProps };

/** The props of `AppRoot`. */
type AppRootProps = Omit<MicroAppProviderProps, 'children'> & {
  /**
   * The look of everything inside (`createTheme()`), set once: a theme with other values later throws. Without one,
   * the design language's look.
   */
  theme?: AppTheme;
  /** The app's name, e.g. `'user-manager'`: what the app-kit package remembers for it in `localStorage` is under it. */
  name?: string;
  /** The app's own color scheme (e.g. its element's in a shadow root); none: the page's. */
  scheme?: 'light' | 'dark';
  children: ReactNode;
};
