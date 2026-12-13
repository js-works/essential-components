// Mantine's layered styles (`@layer mantine`): below every unlayered rule of the page, so its global rules do not
// restyle the other apps of the page.
import './mantine.css';
import '@mantine/dates/styles.layer.css';
import '@local/mantine-kit/rich-text/styles.css';
import '@local/mantine-kit/styles.css';
import './board-manager.css';
import { MantineProvider } from '@mantine/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import type { ReactNode } from 'react';

import { AppRoot, createTheme } from '@local/app-kit';
import type { MicroAppLook, MicroAppLookOptions } from '@local/mantine-kit';
import { createLook, MantineScope } from '@local/mantine-kit';

import { BoardServiceContext, createBoardService } from '../features/boards/board-data.js';
import { createMeetingService, MeetingServiceContext } from '../features/meetings/meeting-data.js';
import { createMemberService, MemberServiceContext } from '../features/members/member-data.js';
import { OrganizationServiceContext } from '../features/organizations/organization-data.js';
import { createInMemoryRepositories } from '../infra/in-memory/index.js';
import { formErrorMessage } from '../shared/lib/form-error.js';
import { i18n } from '../shared/lib/i18n/index.js';
import { withChanges } from '../shared/lib/with-changes.js';
import { PAGE_SIZE_OPTIONS, useScheme } from '../shared/shared.js';
import type { createAppRouter } from './router.js';

export type { Look };
export { App as BoardManagerApp, createBoardManagerLook };

// A board manager: boards and committees, their meetings, agendas, minutes and documents. TanStack Router, TanStack
// Query, the building blocks of `@local/app-kit` (Mantine for the rest: its layout, badges, the rich text of
// `@local/mantine-kit`), and three packages: data tables for every list, the
// dialogs and toasts packages, and a file upload for the documents of a meeting. The server is fake
// (`infra/in-memory/`), the data lives in memory.

type Look = MicroAppLook;

// The Mantine look of the app (`createLook` of `@local/mantine-kit`, only its theme and CSS variables): Mantine's theme
// with the accent, the danger, success and warning colors (ten shades each; without them, Mantine's indigo, the modern
// theme's red, green and orange). The accent, the font, the text size and the scale follow the app's custom
// properties, live.
// Made once per element (the `<board-manager>` element's colors): the toasts' provider compares its config.
function createBoardManagerLook(colors: Omit<MicroAppLookOptions, 'scope' | 'tokens'> = {}): Look {
  return createLook({
    ...colors,
    scope: 'board-manager',
    tokens: {
      accent: '--board-manager-accent-color',
      fontSize: '--board-manager-font-size',
      fontFamily: '--board-manager-font-family',
      scale: '--board-manager-scale',
    },
  });
}

// The services of the features, over the in-memory repositories (the only place that chooses the implementation).
// The reads of the app (TanStack Query), one cache for the app's data: after every change, all of them again (a change
// of one feature's data may show in another's, e.g. a deleted board takes its meetings with it).
const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: false } } });
const changed = () => void queryClient.invalidateQueries();

const repositories = createInMemoryRepositories();
const services = {
  boards: createBoardService(repositories, changed),
  members: createMemberService(repositories, changed),
  organizations: withChanges(repositories.organizations, ['create', 'update', 'delete'], changed),
  meetings: createMeetingService(repositories, changed),
};

// The features' services and the query client, around everything (the dialogs' content too: it reads through them).
function Services({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <BoardServiceContext.Provider value={services.boards}>
        <MemberServiceContext.Provider value={services.members}>
          <OrganizationServiceContext.Provider value={services.organizations}>
            <MeetingServiceContext.Provider value={services.meetings}>
              {children}
            </MeetingServiceContext.Provider>
          </OrganizationServiceContext.Provider>
        </MemberServiceContext.Provider>
      </BoardServiceContext.Provider>
    </QueryClientProvider>
  );
}

const DEFAULT_LOOK = createBoardManagerLook();

// `@local/app-kit`'s theme on Mantine's variables: its fields, buttons, dialogs, toasts, tables and app frame follow the
// Mantine look above (its colors, live accent, scheme, font, sizes). Mantine's variables are set on the app's scope,
// around `AppRoot`.
const UI_THEME = createTheme({
  colorAccent: 'var(--mantine-primary-color-filled)',
  colorOnAccent: 'var(--mantine-primary-color-contrast)',
  colorActive: 'light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-5))',
  colorHover: 'var(--mantine-color-default-hover)',
  colorBackground: 'var(--mantine-color-body)',
  colorField: 'var(--mantine-color-default)',
  colorFieldText: 'var(--mantine-color-text)',
  colorText: 'var(--mantine-color-text)',
  colorMuted: 'var(--mantine-color-dimmed)',
  colorSubtle: 'light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-6))',
  colorBorder: 'var(--mantine-color-default-border)',
  colorDivider: 'light-dark(var(--mantine-color-gray-3), var(--mantine-color-dark-4))',
  colorDanger: 'var(--mantine-color-danger-filled)',
  colorInfo: 'var(--mantine-color-blue-filled)',
  colorSuccess: 'var(--mantine-color-success-filled)',
  colorWarning: 'var(--mantine-color-warning-filled)',
  colorFocusSubtle: 'var(--mantine-primary-color-light)',
  fontSizeXs: 'var(--mantine-font-size-xs)',
  fontSizeSm: 'var(--mantine-font-size-sm)',
  fontSizeMd: 'var(--mantine-font-size-md)',
  fontSans: 'var(--mantine-font-family)',
  fontMono: 'var(--mantine-font-family-monospace)',
  radiusSm: 'var(--mantine-radius-xs)',
  radiusMd: 'var(--mantine-radius-default)',
  radiusLg: 'var(--mantine-radius-md)',
  shadowSm: 'var(--mantine-shadow-sm)',
  shadowMd: 'var(--mantine-shadow-md)',
});

// Every table searchable and reloadable, with the app's page sizes, unless it says otherwise.
const TABLE_DEFAULTS = { searchable: true, reloadable: true, pageSizeOptions: PAGE_SIZE_OPTIONS };

type AppProps = {
  router: ReturnType<typeof createAppRouter>['router'];
  look?: Look;
};

// The app: Mantine on the app's scope only (its variables and color scheme on the scope's class, not on `:root` or
// `<html>`: the app shares its page with others), inside it `@local/app-kit`'s root (the forms, dialogs, toasts and tables,
// their texts, the saved filters), the router. Its color scheme the element's (`useScheme`: its CSS `color-scheme`,
// else the page's).
function App({ router, look = DEFAULT_LOOK }: AppProps) {
  const scheme = useScheme();

  return (
    <Services>
      <MantineProvider
        theme={look.theme}
        cssVariablesResolver={look.cssVariablesResolver}
        forceColorScheme={scheme}
        cssVariablesSelector={`.${look.scope}`}
        deduplicateCssVariables={false}
        getRootElement={() => undefined}
      >
        <MantineScope className={look.scope} scheme={scheme}>
          <AppRoot
            theme={UI_THEME}
            i18n={i18n}
            name={look.scope}
            scheme={scheme}
            savedFilters={repositories.savedFilters}
            formErrorMessage={formErrorMessage}
            tableDefaults={TABLE_DEFAULTS}
          >
            <RouterProvider router={router} />
          </AppRoot>
        </MantineScope>
      </MantineProvider>
    </Services>
  );
}
