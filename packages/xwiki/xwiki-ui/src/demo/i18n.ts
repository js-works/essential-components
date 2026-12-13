import { createInstance } from 'i18next';
import MF2 from 'i18next-mf2';

import DATA_TABLE_DE from '@local/data-table/locales/de.json' with { type: 'json' };
import DATA_TABLE_EN from '@local/data-table/locales/en.json' with { type: 'json' };
import DIALOGS_DE from '@local/dialogs/locales/de.json' with { type: 'json' };
import DIALOGS_EN from '@local/dialogs/locales/en.json' with { type: 'json' };
import TOASTS_DE from '@local/toasts/locales/de.json' with { type: 'json' };
import TOASTS_EN from '@local/toasts/locales/en.json' with { type: 'json' };
import FILE_UPLOAD_DE from '@local/ui-elements/locales/file-upload/de.json' with { type: 'json' };
import FILE_UPLOAD_EN from '@local/ui-elements/locales/file-upload/en.json' with { type: 'json' };
import type { I18nAdapter } from '@local/upload-manager';
import UPLOAD_MANAGER_DE from '@local/upload-manager/locales/de.json' with { type: 'json' };
import UPLOAD_MANAGER_EN from '@local/upload-manager/locales/en.json' with { type: 'json' };

export { i18n };

// The demo's i18n, as an app would have it: i18next with MessageFormat 2, the translations of the manager and of the
// components in it, the language from `<html lang>` (the page's switch).
const instance = createInstance();

void instance.use(new MF2({ bidiIsolation: 'none' })).init({
  initAsync: false,
  lng: document.documentElement.lang || 'en-US',
  fallbackLng: 'en',
  resources: {
    en: {
      uploadManager: UPLOAD_MANAGER_EN,
      dataTable: DATA_TABLE_EN,
      fileUpload: FILE_UPLOAD_EN,
      dialogs: DIALOGS_EN,
      toasts: TOASTS_EN,
    },
    de: {
      uploadManager: UPLOAD_MANAGER_DE,
      dataTable: DATA_TABLE_DE,
      fileUpload: FILE_UPLOAD_DE,
      dialogs: DIALOGS_DE,
      toasts: TOASTS_DE,
    },
  },
  interpolation: { escapeValue: false },
});

new MutationObserver(() => void instance.changeLanguage(document.documentElement.lang || 'en-US'))
  .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

// `null` without a translation (`t()` would give the key itself): then the component uses its English text. `as never`:
// an app may type i18next's resources globally (the root's Board Manager does), which knows none of these namespaces.
const i18n: I18nAdapter = {
  currentLocale: () => instance.language,
  translate: (namespace, key, params) => {
    const ns = namespace ?? undefined;

    return instance.exists(key, { ns } as never) ? String(instance.t(key, { ns, ...params } as never)) : null;
  },
  onChange: (listener) => {
    instance.on('languageChanged', listener);

    return () => instance.off('languageChanged', listener);
  },
};
