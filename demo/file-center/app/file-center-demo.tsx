// Mantine's layered styles (`@layer mantine`): below every unlayered rule of the page, so its global rules do not
// restyle the other demos.
import '@mantine/core/styles.layer.css';
import '@local/mantine-kit/styles.css';
import './file-center.css';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import type { Root } from 'react-dom/client';
import { createRoot } from 'react-dom/client';

import { createLook, MicroApp } from '@local/mantine-kit';

import type { SavedFilterRepository } from '../domain/index.js';
import type { BrowserService } from '../features/browser/index.js';
import { BrowserServiceContext, createBrowserService } from '../features/browser/index.js';
import { createInMemoryRepositories, createInMemorySavedFilters } from '../infra/in-memory/index.js';
import { i18n } from '../shared/lib/i18n.js';
import { createAppRouter } from './app.js';

export { FileCenterDemo };

// The File Center: storages, folders and files, like a file manager. Mantine, TanStack Router, TanStack Query, the
// building blocks of `@local/mantine-kit`, a data table for a folder's contents, the dialogs and toasts of the overlays
// package, and a file upload. Built
// like a larger data-driven app: the domain (entities, queries, repository interfaces), the repositories' in-memory
// implementation (`infra/in-memory/`), a service per feature, and the app that wires them.

// The app's look; Mantine's variables and color scheme on its scope's class (`scope`), not on `:root`: the app
// shares its page with other demos.
// What every table of the app shares (`MicroApp`); a table says only what differs.
const TABLE_DEFAULTS = { searchable: true, reloadable: true, pageSizeOptions: [25, 50, 100] };

const LOOK = createLook({
  scope: 'file-center',
  tokens: {
    accent: '--file-center-accent-color',
    fontSize: '--file-center-font-size',
    fontFamily: '--file-center-font-family',
    scale: '--file-center-scale',
  },
});

function App({ router, service, savedFilters, queryClient }: {
  router: ReturnType<typeof createAppRouter>['router'];
  service: BrowserService;
  savedFilters: SavedFilterRepository;
  queryClient: QueryClient;
}) {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserServiceContext.Provider value={service}>
        <MicroApp tableDefaults={TABLE_DEFAULTS} look={LOOK} i18n={i18n} router={router} savedFilters={savedFilters} />
      </BrowserServiceContext.Provider>
    </QueryClientProvider>
  );
}

// The demo as a light DOM custom element without attributes, like the other demos (exported, registered by the page).
// The wiring: the in-memory repositories, the feature's service on them, one query client. Made once per element.
class FileCenterDemo extends HTMLElement {
  #root: Root | undefined;
  #disposeRouter: (() => void) | undefined;
  readonly #service = createBrowserService(createInMemoryRepositories());
  readonly #savedFilters = createInMemorySavedFilters();
  readonly #queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: false } } });

  connectedCallback(): void {
    const { router, dispose } = createAppRouter(this, 'file-center');

    this.#disposeRouter = dispose;
    this.#root = createRoot(this);
    this.#root.render(
      <StrictMode>
        <App
          router={router}
          service={this.#service}
          savedFilters={this.#savedFilters}
          queryClient={this.#queryClient}
        />
      </StrictMode>,
    );
  }

  disconnectedCallback(): void {
    this.#root?.unmount();
    this.#disposeRouter?.();
    this.#root = undefined;
    this.#disposeRouter = undefined;
  }
}
