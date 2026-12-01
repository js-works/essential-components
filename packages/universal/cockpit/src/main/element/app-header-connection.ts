import type { NavScheme } from '../index.js';

export type { AppHeaderConnection, AppHeaderNavigation };
export { APP_HEADER_CONNECT };

// The cockpit and an app header inside it (both of this package), linked without a public API: the header fires this
// event when it is connected (bubbling, composed, so it leaves the app's shadow roots), its detail the connection; the
// cockpit around it takes it (the first one: it stops the event).
const APP_HEADER_CONNECT = 'internal-cockpit-app-header-connect';

// The cockpit's navigation in the header (its phone layout with a top bar): the ☰'s action, and the navigation's colors
// (`nav-scheme`), which the header takes then, so it looks like the cockpit's bars.
type AppHeaderNavigation = {
  open: () => void;
  scheme: NavScheme;
  // The cockpit's padding at the sides of the app (px): the header reaches over it, to the edges.
  inset: number;
};

type AppHeaderConnection = {
  // The header's, called by the cockpit: with a navigation, the header shows its ☰ at its start, in its colors; `null`:
  // none (the header as it is).
  readonly setNavigation: (navigation: AppHeaderNavigation | null) => void;
  // The cockpit's, set when it takes the header: called by the header when it is disconnected.
  disconnect?: () => void;
};
