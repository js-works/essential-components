import DATE_PICKER_DE from '@local/ui-elements/locales/date-picker/de.json' with { type: 'json' };
import UI_ELEMENTS_DE from '@local/ui-elements/locales/de.json' with { type: 'json' };

import type { DataTableTextKey, I18nAdapter } from '../main/react/index.js';

export { i18n, useI18n };

// The demo's translations, with `{name}` placeholders (the demo has no MessageFormat; an app loads `locales/de.json` into its
// i18n). English is missing on purpose: the component's own texts are the defaults.
const GERMAN: Readonly<Record<DataTableTextKey, string>> = {
  selectedCount: '{count} ausgewählt',
  itemRange: '{from}-{to} von {total}',
  itemSingle: '{item} von {total}',
  pageSize: 'Seitengröße',
  perPage: '{count} pro Seite',
  pageOf: '{page} von {pages}',
  goToPage: 'Seite {page}',
  previousPage: 'Vorherige Seite',
  nextPage: 'Nächste Seite',
  empty: 'Keine Einträge',
  emptySearch: 'Keine Ergebnisse gefunden',
  searchPlaceholder: 'Suchen',
  filterAll: 'Alle',
  filterPlaceholder: 'Filtern',
  clearSearch: 'Suche löschen',
  reload: 'Neu laden',
  loading: 'Lädt…',
  selectAll: 'Alle Zeilen auswählen',
  deselectAll: 'Auswahl aller Zeilen aufheben',
  selectRow: 'Zeile auswählen',
  deselectRow: 'Zeilenauswahl aufheben',
  expandAllDetails: 'Alle Details anzeigen',
  collapseAllDetails: 'Alle Details ausblenden',
  expandDetails: 'Details anzeigen',
  collapseDetails: 'Details ausblenden',
  sortAsc: 'Aufsteigend sortieren',
  sortDesc: 'Absteigend sortieren',
  clear: 'Löschen',
  filters: 'Filter',
  activeFilters: '{count} aktiv',
  resetFilters: 'Zurücksetzen',
  applyFilters: 'Anwenden',
  cancelFilters: 'Abbrechen',
  clearAllFilters: 'Alle entfernen',
  removeFilter: 'Filter entfernen',
  emptyFilters: 'Keine Zeilen passen zu diesen Filtern',
  clearFilters: 'Filter entfernen',
  textMatch: 'Vergleich',
  textContains: 'enthält',
  textStartsWith: 'beginnt mit',
  textEndsWith: 'endet mit',
  rangeFrom: 'Von',
  rangeTo: 'Bis',
  filterYes: 'Ja',
  filterNo: 'Nein',
  clearSelection: 'Auswahl aufheben',
  columns: 'Spalten',
  resetColumnWidths: 'Spaltenbreiten zurücksetzen',
  optimizeColumnWidths: 'Spaltenbreiten optimieren',
  layout: 'Darstellung',
  layoutAuto: 'Automatisch',
  layoutTable: 'Tabelle',
  layoutCards: 'Karten',
  moveRow: 'Zeile verschieben',
  emptyGroup: '(Leer)',
  movedTo: 'Auf Position {position} verschoben',
  expandGroup: 'Gruppe anzeigen',
  collapseGroup: 'Gruppe ausblenden',
  selectGroup: 'Gruppe auswählen',
  deselectGroup: 'Auswahl der Gruppe aufheben',
  groupCount: '{count}',
  groupPartial: '{shown} von {total}',
  totalCount: '{count}',
  confirmEdit: 'OK',
  confirmNew: 'Hinzufügen',
  cancelEdit: 'Abbrechen',
  saveFailed: 'Die Zeile konnte nicht gespeichert werden',
  editRow: 'Zeile bearbeiten',
  newRow: 'Neue Zeile',
  savedFilters: 'Gespeicherte Filter',
  saveFilter: 'Speichern unter…',
  filterName: 'Name',
  confirmSaveFilter: 'Speichern',
  cancelSaveFilter: 'Abbrechen',
  saveFilterFailed: 'Der Filter konnte nicht gespeichert werden',
  deleteSavedFilter: '{name} löschen',
  shareFilter: 'Teilen',
  sharedFilter: 'Geteilt',
  privateFilter: 'Privat',
  filterOwner: 'von {name}',
  shareSavedFilter: '{name} teilen',
};

// The MessageFormat 2 messages of a package with only a value at most (`{$count} weitere`): what this adapter can fill
// in. One with a plural (`.input …`) stays English.
function plainMessages(messages: Readonly<Record<string, string>>): Readonly<Record<string, string>> {
  return Object.fromEntries(Object.entries(messages).filter(([, message]) => !message.startsWith('.')));
}

// Per namespace, then per language: the table's, the date picker's of its calendars, and the forms' of its filters
// (their own German texts).
const TRANSLATIONS: Readonly<Record<string, Readonly<Record<string, Readonly<Record<string, string | undefined>>>>>> = {
  dataTable: { de: GERMAN },
  datePicker: { de: DATE_PICKER_DE },
  uiElements: { de: plainMessages(UI_ELEMENTS_DE) },
};

const root = document.documentElement;

const currentLocale = () => root.lang || 'en-US';

// A minimal I18nAdapter, without any i18n library (the same shape as the one of the file-upload component, so one
// object could serve both): the locale is the `lang` of `<html>`, texts are looked up by language (`de-AT` uses `de`),
// and `{name}` (or MessageFormat 2's `{$name}`) placeholders are filled in, numbers formatted for the locale.
const adapter: I18nAdapter = {
  currentLocale,

  // `null` without a translation: then the component uses its English text.
  translate: (namespace, key, params) => {
    const locale = currentLocale();
    const text = TRANSLATIONS[namespace ?? '']?.[locale.split('-')[0] ?? '']?.[key];

    if (text === undefined) {
      return null;
    }

    return text.replace(/\{\$?(\w+)\}/g, (_, name: string) => {
      const value = params?.[name];

      return typeof value === 'number' ? new Intl.NumberFormat(locale).format(value) : String(value);
    });
  },

  // Every change of `<html lang>` is a change of the language.
  onChange: (listener) => {
    const observer = new MutationObserver(listener);

    observer.observe(root, { attributes: true, attributeFilter: ['lang'] });

    return () => observer.disconnect();
  },
};

// The i18n adapter of the demos (the React component and the element alike): every data table shares it.
const i18n = adapter;
const useI18n = () => adapter;
