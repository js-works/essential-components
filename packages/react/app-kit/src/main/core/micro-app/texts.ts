import cockpitDe from '@local/cockpit/locales/de.json' with { type: 'json' };
import cockpitEn from '@local/cockpit/locales/en.json' with { type: 'json' };
import dataTableDe from '@local/data-table/locales/de.json' with { type: 'json' };
import dataTableEn from '@local/data-table/locales/en.json' with { type: 'json' };
import dialogsDe from '@local/dialogs/locales/de.json' with { type: 'json' };
import dialogsEn from '@local/dialogs/locales/en.json' with { type: 'json' };
import toastsDe from '@local/toasts/locales/de.json' with { type: 'json' };
import toastsEn from '@local/toasts/locales/en.json' with { type: 'json' };
import datePickerDe from '@local/ui-elements/locales/date-picker/de.json' with { type: 'json' };
import datePickerEn from '@local/ui-elements/locales/date-picker/en.json' with { type: 'json' };
import uiElementsDe from '@local/ui-elements/locales/de.json' with { type: 'json' };
import uiElementsEn from '@local/ui-elements/locales/en.json' with { type: 'json' };
import fileUploadDe from '@local/ui-elements/locales/file-upload/de.json' with { type: 'json' };
import fileUploadEn from '@local/ui-elements/locales/file-upload/en.json' with { type: 'json' };
import uploadManagerDe from '@local/upload-manager/locales/de.json' with { type: 'json' };
import uploadManagerEn from '@local/upload-manager/locales/en.json' with { type: 'json' };

import formValidationDe from '../../../../locales/de.json' with { type: 'json' };
import formValidationEn from '../../../../locales/en.json' with { type: 'json' };

export { appKitResources };

// The texts of the building blocks, in English and German, as i18next resources (MessageFormat 2 messages: the app's
// i18next uses `i18next-mf2`), which the app adds to its instance
// (`resources: { en: { ...appKitResources.en, app: … }, … }`): the namespace `appKit`, and the translations of the tier-1
// packages it uses, as they ship them (`cockpit`, the app header's; `dataTable`; `datePicker`, the calendars;
// `fileUpload`; `uiElements`; `formValidation`; `dialogs`;
// `toasts`; `uploadManager`).
const appKitTexts = {
  en: {
    headerHome: 'Home',
    tableOpen: 'Open',
    tableEdit: 'Edit',
    tableDelete: 'Delete',
    recordOverview: 'Overview',
    recordEdit: 'Edit',
    recordDelete: 'Delete',
  },
  de: {
    headerHome: 'Start',
    tableOpen: 'Öffnen',
    tableEdit: 'Bearbeiten',
    tableDelete: 'Löschen',
    recordOverview: 'Übersicht',
    recordEdit: 'Bearbeiten',
    recordDelete: 'Löschen',
  },
} as const;

/**
 * The i18next resources of the app-kit package in English and German (MessageFormat 2), for the app's instance's
 * `resources`: the package's namespace `appKit`, and those of the universal packages and the forms.
 */
const appKitResources = {
  en: {
    appKit: appKitTexts.en,
    cockpit: cockpitEn,
    dataTable: dataTableEn,
    datePicker: datePickerEn,
    fileUpload: fileUploadEn,
    uiElements: uiElementsEn,
    formValidation: formValidationEn,
    dialogs: dialogsEn,
    toasts: toastsEn,
    uploadManager: uploadManagerEn,
  },
  de: {
    appKit: appKitTexts.de,
    cockpit: cockpitDe,
    dataTable: dataTableDe,
    datePicker: datePickerDe,
    fileUpload: fileUploadDe,
    uiElements: uiElementsDe,
    formValidation: formValidationDe,
    dialogs: dialogsDe,
    toasts: toastsDe,
    uploadManager: uploadManagerDe,
  },
} as const;
