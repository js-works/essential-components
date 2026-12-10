// The entry `@local/mantine-kit/table`: the data table in a micro-app's look and texts (`DataTable`), its saved
// filters and standard actions, its sources through TanStack Query (`useQuerySource`, `useFindSource`), and everything
// of `@local/data-table/react` as it is (the builders, the hooks, the types), so an app imports the table from here
// only.
export * from '@local/data-table/react';

export type * from '../core/table-actions/api/table.js';
export { useTableActions } from '../core/table-actions/table-actions.js';
export type * from './api/find.js';
export { DataTable, useSavedTableFilters } from './table.js';
export { useFindSource } from './use-find-source.js';
export { useQuerySource } from './use-query-source.js';
