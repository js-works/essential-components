import type { ReactNode } from 'react';

import type { AppFrameLink, AppFrameNav } from '@local/cockpit';

export type { MicroAppCrumb, MicroAppCrumbItem, MicroAppFolder, MicroAppFrameProps, MicroAppLink, MicroAppModule };

// A module's page; `exact`: current only on its own path (the start page), not below it. Its icon in the tree's rail
// (`nav="tree"`); without one, its initials.
type MicroAppLink = { to: string; label: ReactNode; icon?: ReactNode; exact?: boolean };

// A folder of modules (the tree's second level; a tab with a dropdown): it has no page of its own.
type MicroAppFolder = { label: ReactNode; icon?: ReactNode; children: readonly MicroAppLink[] };

type MicroAppModule = MicroAppLink | MicroAppFolder;

type MicroAppFrameProps = {
  // The app's content (e.g. its `<main>` with the router's `Outlet`): below the header, filling the rest.
  children?: ReactNode;
  icon: ReactNode;
  title: ReactNode;
  // The modules as tabs (the default) or as a tree beside the content, collapsible to a rail (remembered per app in
  // `localStorage`, under the scope of its look: `<scope>:frame-collapsed`).
  nav?: AppFrameNav;
  modules: readonly MicroAppModule[];
  actions?: ReactNode;
  crumbs?: readonly MicroAppCrumbItem[];
  // The title as a switcher: its entries lead outside the app's router (the browser follows them).
  switcher?: readonly AppFrameLink[];
  activeSwitcherItem?: string;
};

type MicroAppCrumbItem = { to: string; label: ReactNode };

type MicroAppCrumb = (params: Readonly<Record<string, string>>) => ReactNode;

declare module '@tanstack/react-router' {
  interface StaticDataRouteOption {
    crumb?: MicroAppCrumb;
  }
}
