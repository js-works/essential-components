import type {
  AutocompleteFilterSettings,
  BuiltInFilter,
  ContentAdapter,
  SelectFilterSettings,
  TextFilterSettings,
} from '../api/index.js';
import type { TableFilter } from '../api/react/index.js';
import * as reactFilters from '../core/view/column-filters.js';
import { contentRendererOf, nodeContent } from './content.js';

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

// The `content` of an option (a string or a DOM node) is rendered like the default content adapter does, whatever the
// adapter of the setup: so it works with every setup.
const renderNode = contentRendererOf(nodeContent as ContentAdapter<unknown>);

function autocompleteFilter(
  settings: AutocompleteFilterSettings,
): BuiltInFilter {
  const { load, ...rest } = settings;

  return builtIn(reactFilters.autocompleteFilter({
    ...rest,
    load: async (query, signal) =>
      (await load(query, signal)).map(({ content, ...option }) =>
        content === undefined ? option : { ...option, content: () => renderNode(content) }
      ),
  }));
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
