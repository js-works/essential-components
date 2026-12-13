import { MantineProvider } from '@mantine/core';
import { RouterProvider } from '@tanstack/react-router';
import type { ReactElement } from 'react';
import { useMemo } from 'react';

import { DialogsProvider } from '@local/dialogs/react';
import { ToastsProvider } from '@local/toasts/react';
import { UiElementsProvider } from '@local/ui-elements/react';

import { i18nAdapterOf } from '../core/micro-app/i18n-adapter.js';
import { MicroAppProvider } from '../core/micro-app/provider.js';
import { createMantineUiElementsTheme } from '../themes/ui-elements.js';
import type { MicroAppProps } from './api/micro-app.js';
import { MantineScope, SchemeContext, ScopeNameContext, usePageScheme } from './scope.js';

export { MicroApp };

const FORMS_THEME = /* @__PURE__ */ createMantineUiElementsTheme();

/**
 * A whole micro-app around its router: the building blocks' provider (its i18next, the saved filters, the message of a
 * failed form), Mantine in the app's look on the app's scope only (its variables and color scheme on the scope's
 * class, not on `:root` or `<html>`: the app shares its page with others), `@local/ui-elements`' fields, the dialogs and
 * toasts in the app's look and texts, the scope, the router. What is the app's own (TanStack Query, its services) goes around it.
 */
function MicroApp(
  { look, router, i18n, savedFilters, formErrorMessage, tableDefaults, scheme }: MicroAppProps,
): ReactElement {
  const pageScheme = usePageScheme();
  const i18nAdapter = useMemo(() => i18nAdapterOf(i18n), [i18n]);
  const dialogsConfig = useMemo(() => ({ ...look.dialogsConfig, i18n: i18nAdapter }), [look, i18nAdapter]);
  const toastsConfig = useMemo(() => ({ ...look.toastsConfig, i18n: i18nAdapter }), [look, i18nAdapter]);

  return (
    <MicroAppProvider
      i18n={i18n}
      savedFilters={savedFilters}
      formErrorMessage={formErrorMessage}
      tableDefaults={tableDefaults}
    >
      <ScopeNameContext.Provider value={look.scope}>
        <SchemeContext.Provider value={scheme}>
          <MantineProvider
            theme={look.theme}
            cssVariablesResolver={look.cssVariablesResolver}
            forceColorScheme={scheme ?? pageScheme}
            cssVariablesSelector={`.${look.scope}`}
            deduplicateCssVariables={false}
            getRootElement={() => undefined}
          >
            <UiElementsProvider i18n={i18nAdapter} theme={FORMS_THEME}>
              <DialogsProvider config={dialogsConfig}>
                <ToastsProvider config={toastsConfig}>
                  <MantineScope className={look.scope}>
                    <RouterProvider router={router} />
                  </MantineScope>
                </ToastsProvider>
              </DialogsProvider>
            </UiElementsProvider>
          </MantineProvider>
        </SchemeContext.Provider>
      </ScopeNameContext.Provider>
    </MicroAppProvider>
  );
}
