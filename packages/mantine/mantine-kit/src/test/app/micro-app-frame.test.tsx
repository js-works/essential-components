import { MantineProvider } from '@mantine/core';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { createInstance } from 'i18next';
import MF2 from 'i18next-mf2';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';

import type { AppFrameElement } from '@local/cockpit';

import { MicroAppFrame } from '../../main/app/micro-app-frame.js';
import { ScopeNameContext } from '../../main/app/scope.js';
import { mantineKitResources } from '../../main/core/micro-app/texts.js';

// jsdom has no `matchMedia` (Mantine reads the color scheme with it).
beforeAll(() => {
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});

afterEach(cleanup);

function renderApp(path: string, language = 'en', moduleCrumb = true) {
  const i18n = createInstance();

  void i18n.use(new MF2({ bidiIsolation: 'none' })).use(initReactI18next).init({
    lng: language,
    resources: mantineKitResources,
    initAsync: false,
  });

  const root = createRootRoute({
    component: () => (
      <>
        <MicroAppFrame
          icon="P"
          title="Projects"
          modules={[
            { to: '/', label: 'Overview', exact: true },
            { to: '/projects', label: 'Projects' },
          ]}
        />
        <Outlet />
      </>
    ),
  });
  const overview = createRoute({ getParentRoute: () => root, path: '/', component: () => <p>Start</p> });
  const projects = createRoute({
    getParentRoute: () => root,
    path: '/projects',
    staticData: moduleCrumb ? { crumb: () => 'Projects' } : {},
  });
  const projectList = createRoute({ getParentRoute: () => projects, path: '/', component: () => <p>List</p> });
  const project = createRoute({
    getParentRoute: () => projects,
    path: '$projectId',
    staticData: { crumb: (params) => `Project ${params['projectId']}` },
    component: () => <p>Detail</p>,
  });
  const router = createRouter({
    routeTree: root.addChildren([overview, projects.addChildren([projectList, project])]),
    history: createMemoryHistory({ initialEntries: [path] }),
  });

  render(
    <I18nextProvider i18n={i18n}>
      <MantineProvider>
        <RouterProvider router={router} />
      </MantineProvider>
    </I18nextProvider>,
  );

  return router;
}

// The header's element: its tag is the first `internal-cockpit-app-frame-<n>` not registered yet.
function header(): AppFrameElement {
  return [...document.body.querySelectorAll('*')].find((element) =>
    element.localName.startsWith('internal-cockpit-app-frame-')
  ) as AppFrameElement;
}

// The slotted content of a crumb (its label, a React node).
const crumbText = (index: number) => header().querySelector(`[slot="crumb-${index}"]`)?.textContent;

describe('MicroAppFrame', () => {
  it('shows the app\'s own crumbs where it gives them', async () => {
    const i18n = createInstance();

    void i18n.use(new MF2({ bidiIsolation: 'none' })).use(initReactI18next).init({
      lng: 'en',
      resources: mantineKitResources,
      initAsync: false,
    });

    const root = createRootRoute({
      component: () => (
        <MicroAppFrame
          icon="F"
          title="Files"
          modules={[]}
          crumbs={[{ to: '/files', label: 'Files' }, { to: '/files/f1', label: 'Projects' }]}
        />
      ),
    });
    const router = createRouter({ routeTree: root, history: createMemoryHistory({ initialEntries: ['/'] }) });

    render(
      <I18nextProvider i18n={i18n}>
        <MantineProvider>
          <RouterProvider router={router} />
        </MantineProvider>
      </I18nextProvider>,
    );

    await waitFor(() => expect(header()?.crumbs).toHaveLength(2));
    expect(header().crumbs.map((crumb) => crumb.href)).toEqual(['/files', '/files/f1']);
    expect([crumbText(0), crumbText(1)]).toEqual(['Files', 'Projects']);
  });

  it('sets the title, the modules with their hrefs and the current one', async () => {
    renderApp('/projects/7');

    await waitFor(() => expect(screen.getByText('Detail')).toBeTruthy());

    expect(header().heading).toBe('Projects');
    expect(header().modules.map((module) => [module.label, 'href' in module ? module.href : ''])).toEqual([
      ['Overview', '/'],
      ['Projects', '/projects'],
    ]);
    expect(header().activeModule).toBe('/projects');
    expect(header().homeHref).toBe('/');
  });

  it('sets the crumbs of the route', async () => {
    renderApp('/projects/7');

    await waitFor(() => expect(header()?.crumbs).toHaveLength(2));
    expect(header().crumbs.map((crumb) => crumb.href)).toEqual(['/projects', '/projects/7']);
    expect([crumbText(0), crumbText(1)]).toEqual(['Projects', 'Project 7']);
  });

  it('sets the current module as a crumb where no route has one for its path', async () => {
    renderApp('/projects/7', 'en', false);

    await waitFor(() => expect(header()?.crumbs).toHaveLength(2));
    expect([crumbText(0), crumbText(1)]).toEqual(['Projects', 'Project 7']);
  });

  it('sets no crumbs on the start page, its tab the current one', async () => {
    renderApp('/');

    await waitFor(() => expect(screen.getByText('Start')).toBeTruthy());
    expect(header().crumbs).toEqual([]);
    expect(header().activeModule).toBe('/');
  });

  it('gives the element its texts in the app\'s language', async () => {
    renderApp('/projects/7', 'de');

    await waitFor(() => expect(header()?.shadowRoot?.innerHTML).toContain('Navigationspfad'));
  });

  it('navigates with the router on the element\'s `navigate`', async () => {
    const router = renderApp('/');

    await waitFor(() => expect(screen.getByText('Start')).toBeTruthy());

    const event = new CustomEvent('navigate', { detail: { href: '/projects/3' }, cancelable: true });

    act(() => void header().dispatchEvent(event));

    expect(event.defaultPrevented).toBe(true);
    await waitFor(() => expect(router.state.location.pathname).toBe('/projects/3'));
  });

  it('has Back and Forward through the history, with the pages they lead to', async () => {
    const router = renderApp('/');

    await waitFor(() => expect(screen.getByText('Start')).toBeTruthy());
    expect(header().back).toBeNull();
    expect(header().forward).toBeNull();

    await act(() => router.navigate({ to: '/projects/7' }));
    await waitFor(() => expect(header().back).not.toBeNull());
    expect(header().querySelector('[slot="back-page"]')?.textContent).toBe('Home');

    act(() => void header().dispatchEvent(new CustomEvent('back', { cancelable: true })));
    await waitFor(() => expect(screen.getByText('Start')).toBeTruthy());
    await waitFor(() => expect(header().forward).not.toBeNull());
    expect(header().back).toBeNull();
    expect(header().querySelector('[slot="forward-page"]')?.textContent).toBe('Project 7');
  });

  it('a folder\'s modules, the icons as slots, the content inside; the tree by the page flag, its rail remembered', async () => {
    const i18n = createInstance();

    void i18n.use(new MF2({ bidiIsolation: 'none' })).use(initReactI18next).init({
      lng: 'en',
      resources: mantineKitResources,
      initAsync: false,
    });
    localStorage.removeItem('test-app:frame-collapsed');
    document.documentElement.setAttribute('data-micro-app-frame-tree', '');

    const root = createRootRoute({
      component: () => (
        <MicroAppFrame
          icon="A"
          title="Access"
          modules={[
            { to: '/', label: 'Overview', icon: <b>O</b>, exact: true },
            { label: 'Control', icon: <b>C</b>, children: [{ to: '/grants', label: 'Grants' }] },
          ]}
        >
          <main>The app</main>
        </MicroAppFrame>
      ),
    });
    const router = createRouter({ routeTree: root, history: createMemoryHistory({ initialEntries: ['/'] }) });

    render(
      <ScopeNameContext.Provider value="test-app">
        <I18nextProvider i18n={i18n}>
          <MantineProvider>
            <RouterProvider router={router} />
          </MantineProvider>
        </I18nextProvider>
      </ScopeNameContext.Provider>,
    );

    await waitFor(() => expect(header()?.modules).toHaveLength(2));
    expect(header().modules[1]).toEqual({
      id: 'folder-1',
      label: 'Control',
      children: [{ id: '/grants', label: 'Grants', href: '/grants' }],
    });
    expect(header().querySelector('[slot="module-icon-folder-1"]')?.textContent).toBe('C');
    expect(header().querySelector(':scope > main')?.textContent).toBe('The app');
    expect(header().nav).toBe('tree');

    act(() => {
      header().collapsed = true;
      header().dispatchEvent(new Event('collapse-change', { bubbles: true }));
    });
    expect(localStorage.getItem('test-app:frame-collapsed')).toBe('true');

    act(() => document.documentElement.removeAttribute('data-micro-app-frame-tree'));
    await waitFor(() => expect(header().nav).toBe('tabs'));
    expect(header().collapsed).toBe(true);
  });
});
