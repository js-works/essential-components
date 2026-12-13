import type { ReactElement } from 'react';

import type { DataTableProps, SavedFilters } from '@local/data-table/react';
import { useSavedFilters } from '@local/data-table/react';

import { useLook } from '../app/look.js';
import { useSavedFilterStore, useTableDefaults } from '../core/micro-app/provider.js';

export { DataTable, useSavedTableFilters };

/**
 * The data table of an app: in the root's look and the app's texts, compact, the footer only when there is something
 * to page, the number of rows after the title, 50 rows a page, then the app's defaults (`AppRoot`'s `tableDefaults`),
 * then the table's own props. In a `app-kit__table` without a box of its own (`display: contents`): the hook of the
 * layout that lets a page's table fill the height below the header.
 */
function DataTable<Row>(props: DataTableProps<Row>): ReactElement {
  const BaseTable = useLook().dataTable();

  return (
    <div className="app-kit__table">
      <BaseTable density="compact" footer="auto" showTotal defaultPageSize={50} {...useTableDefaults()} {...props} />
    </div>
  );
}

/**
 * The saved filters of one of the main tables (`table`: its name, e.g. `users`), for the data table's `savedFilters`,
 * from the store given to the `AppRoot`.
 */
function useSavedTableFilters(table: string): SavedFilters {
  return useSavedFilters(useSavedFilterStore(), table);
}
