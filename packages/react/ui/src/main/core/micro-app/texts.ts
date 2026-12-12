import cockpitDe from '@local/cockpit/locales/de.json' with { type: 'json' };
import cockpitEn from '@local/cockpit/locales/en.json' with { type: 'json' };
import comboKitDe from '@local/combo-kit/locales/de.json' with { type: 'json' };
import comboKitEn from '@local/combo-kit/locales/en.json' with { type: 'json' };
import dataTableDe from '@local/data-table/locales/de.json' with { type: 'json' };
import dataTableEn from '@local/data-table/locales/en.json' with { type: 'json' };
import datePickerDe from '@local/date-picker/locales/de.json' with { type: 'json' };
import datePickerEn from '@local/date-picker/locales/en.json' with { type: 'json' };
import dialogsDe from '@local/dialogs/locales/de.json' with { type: 'json' };
import dialogsEn from '@local/dialogs/locales/en.json' with { type: 'json' };
import fileUploadDe from '@local/file-upload/locales/de.json' with { type: 'json' };
import fileUploadEn from '@local/file-upload/locales/en.json' with { type: 'json' };
import formsDe from '@local/forms/locales/de.json' with { type: 'json' };
import formsEn from '@local/forms/locales/en.json' with { type: 'json' };
import menuKitDe from '@local/menu-kit/locales/de.json' with { type: 'json' };
import menuKitEn from '@local/menu-kit/locales/en.json' with { type: 'json' };
import toastsDe from '@local/toasts/locales/de.json' with { type: 'json' };
import toastsEn from '@local/toasts/locales/en.json' with { type: 'json' };
import uploadManagerDe from '@local/upload-manager/locales/de.json' with { type: 'json' };
import uploadManagerEn from '@local/upload-manager/locales/en.json' with { type: 'json' };

import formValidationDe from '../../../../locales/de.json' with { type: 'json' };
import formValidationEn from '../../../../locales/en.json' with { type: 'json' };

export { uiResources };

// The texts of the building blocks, in English and German, as i18next resources (MessageFormat 2 messages: the app's
// i18next uses `i18next-mf2`), which the app adds to its instance
// (`resources: { en: { ...uiResources.en, app: … }, … }`): the namespace `ui`, and the translations of the tier-1
// packages it uses, as they ship them (`cockpit`, the app header's; `dataTable`; `datePicker`, the calendars;
// `fileUpload`; `forms`, with `comboKit` and `menuKit` of its choices and menus; `formValidation`; `dialogs`;
// `toasts`; `uploadManager`).
const uiTexts = {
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
 * The i18next resources of the ui package in English and German (MessageFormat 2), for the app's instance's
 * `resources`: the package's namespace `ui`, and those of the universal packages and the forms.
 */
const uiResources = {
  en: {
    ui: uiTexts.en,
    cockpit: cockpitEn,
    comboKit: comboKitEn,
    dataTable: dataTableEn,
    datePicker: datePickerEn,
    fileUpload: fileUploadEn,
    forms: formsEn,
    formValidation: formValidationEn,
    menuKit: menuKitEn,
    dialogs: dialogsEn,
    toasts: toastsEn,
    uploadManager: uploadManagerEn,
  },
  de: {
    ui: uiTexts.de,
    cockpit: cockpitDe,
    comboKit: comboKitDe,
    dataTable: dataTableDe,
    datePicker: datePickerDe,
    fileUpload: fileUploadDe,
    forms: formsDe,
    formValidation: formValidationDe,
    menuKit: menuKitDe,
    dialogs: dialogsDe,
    toasts: toastsDe,
    uploadManager: uploadManagerDe,
  },
} as const;
