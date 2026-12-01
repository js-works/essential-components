import { Badge, Group, Text } from '@mantine/core';
import { useNavigate } from '@tanstack/react-router';

import { AnchorLink } from '@local/mantine-kit';
import type { TableActions, TableColumns } from '@local/mantine-kit/table';
import { DataTable, singleRowAction, useTableActions } from '@local/mantine-kit/table';

import type { AccessData, Role } from '../../../domain/index.js';
import { appIcons } from '../../../shared/ui/icons.js';
import { useTableSource } from '../../iam/index.js';
import { useCreateRoleFlow, useDeleteRolesFlow } from '../role-flows.js';

export { RoleTable };

type RoleRow = Role & { permissions: number; grants: number; kind: string };

function roleRows(data: AccessData): RoleRow[] {
  return data.roles.map((role) => ({
    ...role,
    permissions: role.permissionIds.length,
    grants: data.grants.filter((grant) => grant.roleId === role.id).length,
    kind: role.builtIn ? 'Built-in' : 'Custom',
  }));
}

const columns: TableColumns<RoleRow> = [
  {
    key: 'name',
    header: 'Name',
    width: 2.5,
    sortable: true,
    render: (row) => (
      <Group gap={8} wrap="nowrap">
        <AnchorLink to="/roles/$roleId" params={{ roleId: row.id }} size="sm" truncate>{row.name}</AnchorLink>
        {row.builtIn && <Badge size="xs" variant="outline">Built-in</Badge>}
      </Group>
    ),
  },
  {
    key: 'description',
    header: 'Description',
    width: 4,
    hideable: true,
    render: (row) => <Text size="sm" truncate>{row.description}</Text>,
  },
  { key: 'permissions', header: 'Permissions', width: 1.4, sortable: true, align: 'end' },
  { key: 'grants', header: 'Granted', width: 1.2, sortable: true, align: 'end', hideable: true },
];

function useActions(): TableActions<RoleRow> {
  const { deleteAction, newAction, openAction } = useTableActions();
  const navigate = useNavigate();
  const createRole = useCreateRoleFlow();
  const deleteRoles = useDeleteRolesFlow();

  return [
    newAction('New role', () => createRole()),
    openAction((row) => navigate({ to: '/roles/$roleId', params: { roleId: row.id } })),
    singleRowAction('duplicate', createRole, { icon: appIcons.copy, tip: 'Duplicate', show: 'both' }),
    deleteAction(deleteRoles),
  ];
}

function RoleTable() {
  const actions = useActions();
  const source = useTableSource<RoleRow>('roles', roleRows, { search: ['name', 'description'] });

  return (
    <DataTable
      source={source}
      rowKey="id"
      columns={columns}
      actions={actions}
      searchable
      defaultSort={{ key: 'name', direction: 'asc' }}
    />
  );
}
