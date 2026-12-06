import { useMatches, useMatchRoute, useRouter } from '@tanstack/react-router';
import type { ReactElement, ReactNode } from 'react';
import { useContext, useState, useSyncExternalStore } from 'react';

import type { AppFrameNavigateDetail } from '@local/cockpit/react';
import { createAppFrameComponent } from '@local/cockpit/react';

import { useI18nAdapter } from '../core/micro-app/i18n-adapter.js';
import { useTexts } from '../core/micro-app/use-texts.js';
import { createMantineCockpitTheme } from '../themes/cockpit.js';
import type { MicroAppCrumb, MicroAppFrameProps, MicroAppLink, MicroAppModule } from './api/frame.js';
import { moduleOf, trimmed, useCrumbOf } from './crumbs.js';
import { useHistoryPosition } from './history.js';
import { ScopeNameContext } from './scope.js';

export { MicroAppFrame };

// The cockpit's app frame (its React component, an internal element of the cockpit) in Mantine's look, its texts
// through the app's i18next instance.
const AppFrame = /* @__PURE__ */ createAppFrameComponent({
  theme: createMantineCockpitTheme(),
  useI18n: useI18nAdapter,
});

// A prototype: every app's modules as a tree (the root page's kebab menu, "Tree navigation"). A page flag, not an API:
// the attribute `data-micro-app-frame-tree` on `<html>`, which every frame follows live.
const TREE_FLAG = 'data-micro-app-frame-tree';

function subscribeTreeFlag(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);

  observer.observe(document.documentElement, { attributes: true, attributeFilter: [TREE_FLAG] });

  return () => observer.disconnect();
}

const useTreeFlag = () =>
  useSyncExternalStore(subscribeTreeFlag, () => document.documentElement.hasAttribute(TREE_FLAG), () => false);

const isFolder = (module: MicroAppModule) => 'children' in module;

// Every link among the modules, also those in folders.
const linksOf = (modules: readonly MicroAppModule[]): MicroAppLink[] =>
  modules.flatMap((module) => ('children' in module ? module.children : [module]));

// The tree's collapsed state of the app, remembered in `localStorage` (none outside a `MicroApp`).
function useCollapsed(): [boolean, (collapsed: boolean) => void] {
  const scope = useContext(ScopeNameContext);
  const key = scope === undefined ? undefined : `${scope}:frame-collapsed`;
  const [collapsed, setCollapsed] = useState(() => key !== undefined && localStorage.getItem(key) === 'true');

  return [collapsed, (next) => {
    setCollapsed(next);

    if (key !== undefined) {
      localStorage.setItem(key, String(next));
    }
  }];
}

// A label as text: the element's tabs and menus take strings (a module's label is one in every app so far).
const textOf = (node: ReactNode) => (typeof node === 'string' || typeof node === 'number' ? String(node) : '');

/**
 * The header of a micro-app: the cockpit's app frame (`createAppFrameComponent`), fed from the router (the modules'
 * hrefs, the active module, the crumbs of the current route's matches, Back and Forward) and answers its events with
 * the router (`navigate`, `back`, `forward`). What is not text is slotted: the icon, the crumbs
 * (their components, e.g. a board's name), the pages of Back and Forward (read for the tooltips), the `actions`.
 */
function MicroAppFrame(
  { children, icon, title, nav = 'tabs', modules, actions, crumbs, switcher = [], activeSwitcherItem = '' }:
    MicroAppFrameProps,
): ReactElement {
  const router = useRouter();
  const matchRoute = useMatchRoute();
  const matches = useMatches();
  const { text } = useTexts();
  const { back, forward } = useHistoryPosition();
  const tree = useTreeFlag();
  const [collapsed, setCollapsed] = useCollapsed();
  const links = linksOf(modules);
  const crumbOf = useCrumbOf(links);
  const hrefOf = (to: string) => router.buildLocation({ to } as never).href;
  const active = links.find((module) => matchRoute({ to: module.to, fuzzy: module.exact !== true } as never) !== false);

  // The crumbs: the current module (unless a route has a crumb for its path), then one per route with one; or the
  // app's own (`crumbs`).
  const fromRoutes = matches.flatMap((match) => {
    const crumb = (match.staticData as { crumb?: MicroAppCrumb }).crumb;

    return crumb === undefined ? [] : [{ to: trimmed(match.pathname), label: crumb(match.params) }];
  });
  const module = moduleOf(links, matches.at(-1)?.pathname ?? '/');
  const withModule = module === undefined || fromRoutes.some((crumb) => crumb.to === module.to)
    ? fromRoutes
    : [{ to: module.to, label: module.label }, ...fromRoutes];
  const shown = crumbs ?? withModule;
  const pageOf = (
    path: string | undefined,
  ) => (path === undefined ? undefined : path === '/' ? text('headerHome') : crumbOf(path));

  // A switcher's entry leads outside the router: not canceled, the browser follows it.
  const onNavigate = (event: CustomEvent<AppFrameNavigateDetail>) => {
    if (switcher.some((link) => link.href === event.detail.href)) {
      return;
    }

    event.preventDefault();
    void router.navigate({ href: event.detail.href });
  };

  return (
    <AppFrame
      heading={textOf(title)}
      switcher={switcher}
      activeSwitcherItem={activeSwitcherItem}
      nav={tree ? 'tree' : nav}
      collapsed={collapsed}
      modules={modules.map((module, index) =>
        isFolder(module)
          ? {
            id: `folder-${index}`,
            label: textOf(module.label),
            children: module.children.map((child) => ({
              id: child.to,
              label: textOf(child.label),
              href: hrefOf(child.to),
            })),
          }
          : { id: module.to, label: textOf(module.label), href: hrefOf(module.to) }
      )}
      moduleIcons={Object.fromEntries(
        modules.flatMap((module, index) =>
          module.icon === undefined ? [] : [[isFolder(module) ? `folder-${index}` : module.to, module.icon]]
        ),
      )}
      activeModule={active?.to ?? ''}
      homeHref={hrefOf('/')}
      crumbs={shown.map((crumb) => ({ label: '', href: hrefOf(crumb.to) }))}
      back={back === undefined ? null : {}}
      forward={forward === undefined ? null : {}}
      icon={icon}
      end={actions}
      crumbLabels={shown.map((crumb) => crumb.label)}
      backPage={pageOf(back)}
      forwardPage={pageOf(forward)}
      onNavigate={onNavigate}
      onBack={(event) => {
        event.preventDefault();
        router.history.back();
      }}
      onCollapseChange={(event) =>
        setCollapsed((event.currentTarget as HTMLElement & { collapsed: boolean }).collapsed)}
      onForward={(event) => {
        event.preventDefault();
        router.history.forward();
      }}
    >
      {children}
    </AppFrame>
  );
}
