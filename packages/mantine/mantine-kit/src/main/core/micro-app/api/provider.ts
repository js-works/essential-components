import type { i18n as I18nInstance } from 'i18next';
import type { ReactNode } from 'react';

import type { SavedFilterStore } from '@local/data-table/react';

export type { MicroAppProviderProps };

type MicroAppProviderProps = {
  i18n: I18nInstance;
  savedFilters?: SavedFilterStore;
  /**
   * The message of a form whose `submit` threw (the form dialog's note): a text, or a key of the app's namespace.
   * Without it, or `undefined` from it: the `Error`'s message, else the generic one.
   */
  formErrorMessage?: (error: unknown) => string | undefined;
  children: ReactNode;
};
