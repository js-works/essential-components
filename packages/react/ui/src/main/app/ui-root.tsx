import type { ReactElement } from 'react';
import { useMemo } from 'react';

import type { DialogsConfig } from '@local/dialogs/react';
import { DialogsProvider } from '@local/dialogs/react';
import { FormsProvider } from '@local/forms/react';
import type { ToastsConfig } from '@local/toasts/react';
import { ToastsProvider } from '@local/toasts/react';

import { i18nAdapterOf } from '../core/micro-app/i18n-adapter.js';
import { MicroAppProvider } from '../core/micro-app/provider.js';
import type { UiRootProps } from './api/root.js';
import { LookContext, NameContext, useRootLook } from './look.js';

export { UiRoot };

/**
 * The root of an app built with the ui package, around the whole app: its look (one theme for every package: the forms,
 * the dialogs, the toasts, the data table, the file upload, the app frame), its texts (the app's i18next instance, for
 * the package's and the packages' texts and the app's own), the store of the tables' saved filters, the tables'
 * defaults, the message of a failed form. What is the app's own (its router, TanStack Query, its services) goes inside
 * or around it.
 */
function UiRoot(
  { theme, i18n, name, scheme, savedFilters, formErrorMessage, tableDefaults, children }: UiRootProps,
): ReactElement {
  const look = useRootLook(theme);
  const adapter = useMemo(() => i18nAdapterOf(i18n), [i18n]);

  const dialogsConfig = useMemo<DialogsConfig>(
    () => ({ icons: true, theme: look.themes.dialogs, i18n: adapter }),
    [look, adapter],
  );

  const toastsConfig = useMemo<ToastsConfig>(
    () => ({ placement: 'bottom-end', size: 'medium', stacked: true, theme: look.themes.toasts, i18n: adapter }),
    [look, adapter],
  );

  return (
    <MicroAppProvider
      i18n={i18n}
      savedFilters={savedFilters}
      formErrorMessage={formErrorMessage}
      tableDefaults={tableDefaults}
    >
      <LookContext value={look}>
        <NameContext value={name}>
          <div data-ui-theme={look.id} data-scheme={scheme}>
            <style href={`ui-theme-${look.id}`} precedence="ui">{look.css}</style>
            <FormsProvider i18n={adapter} theme={look.themes.forms}>
              <DialogsProvider config={dialogsConfig}>
                <ToastsProvider config={toastsConfig}>{children}</ToastsProvider>
              </DialogsProvider>
            </FormsProvider>
          </div>
        </NameContext>
      </LookContext>
    </MicroAppProvider>
  );
}
