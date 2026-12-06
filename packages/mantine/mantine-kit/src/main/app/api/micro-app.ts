import type { AnyRouter } from '@tanstack/react-router';

import type { MicroAppProviderProps } from '../../core/micro-app/api/provider.js';
import type { MicroAppLook } from './look.js';

export type { MicroAppProps };

/** The props of `MicroApp`: the provider's, and the look, the router and the color scheme. */
type MicroAppProps = Omit<MicroAppProviderProps, 'children'> & {
  /** The app's look (`createLook`), made once (a module constant): the dialogs' provider compares its config. */
  look: MicroAppLook;
  /** The app's router (TanStack Router); `MicroApp` renders it. */
  router: AnyRouter;
  /** The app's own color scheme (e.g. its element's in a shadow root); none: the page's (`<html>`). */
  scheme?: 'light' | 'dark';
};
