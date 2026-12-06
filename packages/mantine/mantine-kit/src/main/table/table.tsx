import type { ReactElement } from 'react';

import type { DataTableProps, SavedFilters } from '@local/data-table/react';
import { createDataTableComponent, useSavedFilters } from '@local/data-table/react';

import { useI18nAdapter } from '../core/micro-app/i18n-adapter.js';
import { useSavedFilterStore, useTableDefaults } from '../core/micro-app/provider.js';
import { createMantineDataTableTheme } from '../themes/data-table.js';

export { DataTable, useSavedTableFilters };

const BaseTable = /* @__PURE__ */ createDataTableComponent({
  useI18n: useI18nAdapter,
  theme: createMantineDataTableTheme(),
});

/**
 * The data table of a micro-app: in Mantine's look, compact, the footer only when there is something to page, the
 * number of rows after the title, 50 rows a page, then the app's defaults (`MicroApp`'s `tableDefaults`), then the
 * table's own props. In a `mantine-kit__table` without a
 * box of its own (`display: contents`): the hook of the layout that lets a page's table fill the height below the
 * header.
 */
function DataTable<Row>(props: DataTableProps<Row>): ReactElement {
  return (
    <div className="mantine-kit__table">
      <BaseTable density="compact" footer="auto" showTotal defaultPageSize={50} {...useTableDefaults()} {...props} />
    </div>
  );
}

/**
 * The saved filters of one of the main tables (`table`: its name, e.g. `users`), for the data table's `savedFilters`,
 * from the store given to the `MicroAppProvider`.
 */
function useSavedTableFilters(table: string): SavedFilters {
  return useSavedFilters(useSavedFilterStore(), table);
}
