import type { ReactNode } from 'react';

import type {
  AppFrameClassConfig,
  AppFrameCrumb,
  AppFrameElement,
  AppFrameLink,
  AppFrameModule,
  AppFrameNav,
  AppFrameNavigateDetail,
  AppFrameStep,
} from '../../api/frame.js';
import type { CockpitTheme } from '../../api/theme.js';
import type { CockpitCommonProps, CockpitComponentI18n } from './base.js';

export type { AppFrameComponentConfig, AppFrameProps };

type AppFrameComponentConfig = Omit<AppFrameClassConfig, 'i18n'> & CockpitComponentI18n;

/**
 * The element's properties (see `AppFrameElement`; a missing prop is the element's default, `theme` the config's),
 * its slots as nodes, its events as callbacks (the DOM events: `preventDefault()` cancels them). `icon` is the slot
 * (the element's `icon` property, SVG markup, stays empty); `crumbLabels` the slots `crumb-<index>` (a crumb's label
 * as a node, e.g. a name that is loaded); `moduleIcons` the slots `module-icon-<id>` (by the module's `id`);
 * `children` the app's content (the default slot).
 */
type AppFrameProps = CockpitCommonProps<AppFrameElement> & {
  heading?: string;
  switcher?: readonly AppFrameLink[];
  activeSwitcherItem?: string;
  nav?: AppFrameNav;
  collapsed?: boolean;
  modules?: readonly AppFrameModule[];
  activeModule?: string;
  homeHref?: string;
  crumbs?: readonly AppFrameCrumb[];
  back?: AppFrameStep | null;
  forward?: AppFrameStep | null;
  theme?: CockpitTheme;
  icon?: ReactNode;
  end?: ReactNode;
  crumbLabels?: readonly ReactNode[];
  moduleIcons?: Readonly<Record<string, ReactNode>>;
  children?: ReactNode;
  backPage?: ReactNode;
  forwardPage?: ReactNode;
  onNavigate?: (event: CustomEvent<AppFrameNavigateDetail>) => void;
  onBack?: (event: Event) => void;
  onForward?: (event: Event) => void;
  onCollapseChange?: (event: Event) => void;
};
