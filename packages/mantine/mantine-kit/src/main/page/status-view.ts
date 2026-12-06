import type { ReactNode } from 'react';

import type { StatusViewProps } from '@local/cockpit/react';
import { createStatusViewComponent } from '@local/cockpit/react';

import { useI18nAdapter } from '../core/micro-app/i18n-adapter.js';
import { createMantineCockpitTheme } from '../themes/cockpit.js';

export { StatusView };

/**
 * The cockpit's status view (its React component, an internal element of the cockpit) in Mantine's look, its texts
 * through the app's i18next instance: why there is nothing (else) to show, inline in a page (`kind`: `empty`,
 * `no-results`, `not-found`, `forbidden`, …) or as a screen of its own (`layout="screen"`).
 */
const StatusView: (props: StatusViewProps) => ReactNode = /* @__PURE__ */ createStatusViewComponent({
  theme: createMantineCockpitTheme(),
  useI18n: useI18nAdapter,
});
