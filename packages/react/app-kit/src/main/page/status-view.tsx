import type { ReactNode } from 'react';

import type { StatusViewProps } from '@local/cockpit/react';

import { useLook } from '../app/look.js';

export { StatusView };

/**
 * The cockpit's status view (its React component, an internal element of the cockpit) in the root's look, its texts
 * through the app's i18next instance: why there is nothing (else) to show, inline in a page (`kind`: `empty`,
 * `no-results`, `not-found`, `forbidden`, …) or as a screen of its own (`layout="screen"`).
 */
function StatusView(props: StatusViewProps): ReactNode {
  const View = useLook().statusView();

  return <View {...props} />;
}
