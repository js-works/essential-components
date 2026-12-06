import cockpitDe from '@local/cockpit/locales/de.json' with { type: 'json' };
import cockpitEn from '@local/cockpit/locales/en.json' with { type: 'json' };
import dataTableDe from '@local/data-table/locales/de.json' with { type: 'json' };
import dataTableEn from '@local/data-table/locales/en.json' with { type: 'json' };
import datePickerDe from '@local/date-picker/locales/de.json' with { type: 'json' };
import datePickerEn from '@local/date-picker/locales/en.json' with { type: 'json' };
import fileUploadDe from '@local/file-upload/locales/de.json' with { type: 'json' };
import fileUploadEn from '@local/file-upload/locales/en.json' with { type: 'json' };
import overlaysDe from '@local/overlays/locales/de.json' with { type: 'json' };
import overlaysEn from '@local/overlays/locales/en.json' with { type: 'json' };

import formValidationDe from '../../../../locales/de.json' with { type: 'json' };
import formValidationEn from '../../../../locales/en.json' with { type: 'json' };

export { mantineKitResources };

// The texts of the building blocks, in English and German, as i18next resources (MessageFormat 2 messages: the app's
// i18next uses `i18next-mf2`), which the app adds to its instance (`resources: { en: { ...mantineKitResources.en, app: … }, … }`):
// the namespace `mantineKit`, and the translations of the tier-1 packages it uses, as they ship them (`cockpit`, the app
// header's; `dataTable`; `datePicker`, the data table's calendars; `fileUpload`; `formValidation`; `overlays`).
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
    formValidation: formValidationEn,
    overlays: overlaysEn,
  },
  de: {
    mantineKit: mantineKitTexts.de,
    cockpit: cockpitDe,
    dataTable: dataTableDe,
    datePicker: datePickerDe,
    fileUpload: fileUploadDe,
    formValidation: formValidationDe,
    overlays: overlaysDe,
  },
} as const;
