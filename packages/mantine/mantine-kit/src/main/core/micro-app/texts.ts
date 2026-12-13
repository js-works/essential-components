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

import formValidationDe from '../../../../locales/de.json' with { type: 'json' };
import formValidationEn from '../../../../locales/en.json' with { type: 'json' };

export { mantineKitResources };

// The texts of the building blocks, in English and German, as i18next resources (MessageFormat 2 messages: the app's
// i18next uses `i18next-mf2`), which the app adds to its instance (`resources: { en: { ...mantineKitResources.en, app: … }, … }`):
// the namespace `mantineKit`, and the translations of the tier-1 packages it uses, as they ship them (`cockpit`, the app
// header's; `dataTable`; `datePicker`, the data table's calendars; `fileUpload`; `uiElements`, the fields of
// `@local/ui-elements`; `formValidation`; `dialogs`; `toasts`).
const mantineKitTexts = {
  en: {
    headerHome: 'Home',
    tableOpen: 'Open',
    tableEdit: 'Edit',
    tableDelete: 'Delete',
    recordOverview: 'Overview',
    recordEdit: 'Edit',
    recordDelete: 'Delete',
    selectTypeToSearch: 'Type to search',
    selectLoading: 'Loading…',
    selectCouldNotLoad: 'Could not load',
    selectNoResults: 'No results',
    datePickerClear: 'Clear',
  },
  de: {
    headerHome: 'Start',
    tableOpen: 'Öffnen',
    tableEdit: 'Bearbeiten',
    tableDelete: 'Löschen',
    recordOverview: 'Übersicht',
    recordEdit: 'Bearbeiten',
    recordDelete: 'Löschen',
    selectTypeToSearch: 'Tippen, um zu suchen',
    selectLoading: 'Wird geladen…',
    selectCouldNotLoad: 'Konnte nicht geladen werden',
    selectNoResults: 'Keine Treffer',
    datePickerClear: 'Leeren',
  },
} as const;

/**
 * The i18next resources of the kit in English and German (MessageFormat 2), for the app's instance's `resources`: the
 * kit's namespace `mantineKit`, and those of the universal packages and the forms.
 */
const mantineKitResources = {
  en: {
    mantineKit: mantineKitTexts.en,
    cockpit: cockpitEn,
    dataTable: dataTableEn,
    datePicker: datePickerEn,
    fileUpload: fileUploadEn,
    uiElements: uiElementsEn,
    formValidation: formValidationEn,
    dialogs: dialogsEn,
    toasts: toastsEn,
  },
  de: {
    mantineKit: mantineKitTexts.de,
    cockpit: cockpitDe,
    dataTable: dataTableDe,
    datePicker: datePickerDe,
    fileUpload: fileUploadDe,
    uiElements: uiElementsDe,
    formValidation: formValidationDe,
    dialogs: dialogsDe,
    toasts: toastsDe,
  },
} as const;
