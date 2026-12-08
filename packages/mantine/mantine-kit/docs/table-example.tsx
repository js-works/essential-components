import { Badge } from '@mantine/core';

import { useToasts } from '@local/mantine-kit/dialogs';
import type { TableColumns } from '@local/mantine-kit/table';
import { DataTable, localPage, selectFilter, textFilter, useTableActions } from '@local/mantine-kit/table';

import { pageExample } from './example-app';

export { TableExample };

type Person = { id: string; name: string; department: string; status: string };

const DEPARTMENTS = ['Engineering', 'Finance', 'Sales'];

const NAMES = [
  'Anna Schmidt',
  'Ben Keller',
  'Clara Weber',
  'David Huber',
  'Eva Brunner',
  'Felix Wagner',
  'Greta Fischer',
  'Hannes Bauer',
  'Ida Koch',
  'Jonas Richter',
  'Karla Wolf',
  'Lukas Neumann',
];

// Made-up people: a department and a status each.
const PEOPLE: readonly Person[] = NAMES.map((name, index) => ({
  id: `p${index + 1}`,
  name,
  department: DEPARTMENTS[index % DEPARTMENTS.length] ?? '',
  status: index % 4 === 0 ? 'Away' : 'Active',
}));

const columns: TableColumns<Person> = [
  { key: 'name', header: 'Name', width: 2, sortable: true },
  { key: 'department', header: 'Department', width: 2, sortable: true },
  {
    key: 'status',
    header: 'Status',
    width: 1,
    render: (row) => <Badge variant="light" color={row.status === 'Away' ? 'gray' : 'accent'}>{row.status}</Badge>,
  },
];

// The table with a search, two filters and the standard actions (each only a toast here).
function PersonTable() {
  const toasts = useToasts();
  const { newAction, editAction, deleteAction } = useTableActions();

  return (
    <div className="mantine-kit-docs-example__page">
      <DataTable
        source={async (query) => localPage(PEOPLE, query, { search: ['name', 'department'] })}
        columns={columns}
        filters={{
          name: textFilter(),
          department: selectFilter({ options: DEPARTMENTS.map((value) => ({ value, label: value })), multiple: true }),
        }}
        defaultPageSize={5}
        pageSizeOptions={[5, 10]}
        actions={[
          newAction('New person', () => toasts.info('Here the app opens its form.')),
          editAction((row: Person) => toasts.info(`Edit ${row.name}`)),
          deleteAction((rows: readonly Person[]) => toasts.info(`Delete ${rows.length} people`)),
        ]}
        defaultSort={{ key: 'name', direction: 'asc' }}
      />
    </div>
  );
}

const TableExample = pageExample(PersonTable);
