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

import type { MicroAppLook, MicroAppLookOptions } from '@local/mantine-kit';
import { createLook, MicroAppProvider } from '@local/mantine-kit';
import { OverlaysProvider } from '@local/mantine-kit/dialogs';

import { BoardServiceContext, createBoardService } from '../features/boards/board-data.js';
import { createMeetingService, MeetingServiceContext } from '../features/meetings/meeting-data.js';
import { createMemberService, MemberServiceContext } from '../features/members/member-data.js';
import { OrganizationServiceContext } from '../features/organizations/organization-data.js';
import { createInMemoryRepositories } from '../infra/in-memory/index.js';
import { formErrorMessage } from '../shared/lib/form-error.js';
import { i18n, i18nAdapter } from '../shared/lib/i18n/index.js';
import { withChanges } from '../shared/lib/with-changes.js';
import { SCOPE_CLASS, Scope, useScheme } from '../shared/shared.js';
import type { createAppRouter } from './router.js';

export type { Look };
export { App as BoardManagerApp, createBoardManagerLook };

// A board manager: boards and committees, their meetings, agendas, minutes and documents. Mantine, TanStack Router,
// TanStack Query, the building blocks of `@local/mantine-kit`, and three packages: data tables for every list, the
// dialogs and toasts of the overlays package, and a file upload for the documents of a meeting. The server is fake
// (`infra/in-memory/`), the data lives in memory.

type Look = MicroAppLook;

// The look of the app (`createLook`): Mantine's theme with the accent, the danger, success and warning colors
// (ten shades each; without them, Mantine's indigo, the modern theme's red, green and orange), the CSS variables and
// the overlays' config. The accent, the font, the text size and the scale follow the app's custom properties, live.
// Made once per element (the `<board-manager>` element's colors): the overlays provider compares its config.
function createBoardManagerLook(colors: Omit<MicroAppLookOptions, 'Scope' | 'tokens'> = {}): Look {
  return createLook({
    ...colors,
    Scope,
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
              <MicroAppProvider
                i18n={i18n}
                savedFilters={repositories.savedFilters}
                formErrorMessage={formErrorMessage}
              >
                {children}
              </MicroAppProvider>
            </MeetingServiceContext.Provider>
          </OrganizationServiceContext.Provider>
        </MemberServiceContext.Provider>
      </BoardServiceContext.Provider>
    </QueryClientProvider>
  );
}

const DEFAULT_LOOK = createBoardManagerLook();

type AppProps = {
  router: ReturnType<typeof createAppRouter>['router'];
  look?: Look;
};

// Mantine follows the page's color scheme switch. It does not set the scheme on `<html>` (`getRootElement`): the
// scopes set it on themselves.
function App({ router, look = DEFAULT_LOOK }: AppProps) {
  return (
    <Services>
      <MantineProvider
        theme={look.theme}
        cssVariablesResolver={look.cssVariablesResolver}
        forceColorScheme={useScheme()}
        cssVariablesSelector={`.${SCOPE_CLASS}`}
        deduplicateCssVariables={false}
        getRootElement={() => undefined}
      >
        {/* The texts of the dialogs and toasts from the app's i18next (a dialog that is open follows a switch). */}
        <OverlaysProvider config={{ ...look.overlaysConfig, i18n: i18nAdapter }}>
          <Scope>
            <RouterProvider router={router} />
          </Scope>
        </OverlaysProvider>
      </MantineProvider>
    </Services>
  );
}
