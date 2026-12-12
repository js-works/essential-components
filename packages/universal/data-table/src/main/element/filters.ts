import type {
  AutocompleteFilterSettings,
  BuiltInFilter,
  SelectFilterSettings,
  TextFilterSettings,
} from '../api/index.js';
import type { TableFilter } from '../api/react/index.js';
import * as reactFilters from '../core/view/column-filters.js';

export {
  autocompleteFilter,
  booleanFilter,
  dateRangeFilter,
  numberRangeFilter,
  reactFilterOf,
  selectFilter,
  textFilter,
};

// The built-in filters of the element: opaque values for the app, and each one stands for a filter of the React
// component, which renders it.
const builtIns = new WeakMap<object, TableFilter>();

function builtIn(filter: TableFilter): BuiltInFilter {
  const marker = Object.freeze({});

  builtIns.set(marker, filter);

  // The type brand exists only for the compiler: the marker is the key of the filter it stands for.
  return marker as BuiltInFilter;
}

// The React filter of a built-in one, or undefined for anything else (e.g. an app's own filter function).
function reactFilterOf(filter: unknown): TableFilter | undefined {
  return typeof filter === 'object' && filter !== null ? builtIns.get(filter) : undefined;
}

// The same built-in filters as in React (see column-filters.tsx), with the same settings.
function textFilter(settings: TextFilterSettings = {}): BuiltInFilter {
  return builtIn(reactFilters.textFilter(settings));
}

function selectFilter(settings: SelectFilterSettings): BuiltInFilter {
  return builtIn(reactFilters.selectFilter(settings));
}

function autocompleteFilter(settings: AutocompleteFilterSettings): BuiltInFilter {
  return builtIn(reactFilters.autocompleteFilter(settings));
}

function dateRangeFilter(): BuiltInFilter {
  return builtIn(reactFilters.dateRangeFilter());
}

function numberRangeFilter(): BuiltInFilter {
  return builtIn(reactFilters.numberRangeFilter());
}

function booleanFilter(): BuiltInFilter {
  return builtIn(reactFilters.booleanFilter());
}
