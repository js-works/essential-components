import type { ReactNode } from 'react';

import type { AppFrameLink, AppFrameNav } from '@local/cockpit';

export type { MicroAppCrumb, MicroAppCrumbItem, MicroAppFolder, MicroAppFrameProps, MicroAppLink, MicroAppModule };

/**
 * A module's page; `exact`: current only on its own path (the start page), not below it. Its icon in the tree's rail
 * (`nav="tree"`); without one, its initials.
 */
type MicroAppLink = { to: string; label: ReactNode; icon?: ReactNode; exact?: boolean };

/** A folder of modules (the tree's second level; a tab with a dropdown): it has no page of its own. */
type MicroAppFolder = { label: ReactNode; icon?: ReactNode; children: readonly MicroAppLink[] };

/** An entry of the app's modules: a page, or a folder of pages. */
type MicroAppModule = MicroAppLink | MicroAppFolder;

/** The props of `MicroAppFrame`. */
type MicroAppFrameProps = {
  /** The app's content (e.g. its `<main>` with the router's `Outlet`): below the header, filling the rest. */
  children?: ReactNode;
  /** The app's icon, before its title. */
  icon: ReactNode;
  title: ReactNode;
  /**
   * The modules as tabs (the default) or as a tree beside the content, collapsible to a rail (remembered per app in
   * `localStorage`, under the scope of its look: `<scope>:frame-collapsed`).
   */
  nav?: AppFrameNav;
  /** The app's modules; the start page's first, with `exact: true`. */
  modules: readonly MicroAppModule[];
  /** The app's own buttons at the end of the header's line, e.g. a user menu. */
  actions?: ReactNode;
  /** The app's own breadcrumb, in place of the routes' crumbs. */
  crumbs?: readonly MicroAppCrumbItem[];
  /** The title as a switcher: its entries lead outside the app's router (the browser follows them). */
  switcher?: readonly AppFrameLink[];
  /** The switcher's entry of this app. */
  activeSwitcherItem?: string;
};

/** A crumb of the breadcrumb: where it leads, and its label. */
type MicroAppCrumbItem = { to: string; label: ReactNode };

/** A route's crumb (`staticData: { crumb }`): its label from the route's params. */
type MicroAppCrumb = (params: Readonly<Record<string, string>>) => ReactNode;

declare module '@tanstack/react-router' {
  interface StaticDataRouteOption {
    crumb?: MicroAppCrumb;
  }
}
