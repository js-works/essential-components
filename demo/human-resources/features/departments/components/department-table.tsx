import type { TableColumns } from '@local/mantine-kit/table';
import { DataTable, singleRowAction, useTableActions } from '@local/mantine-kit/table';

import type { Department, Employee, HrData } from '../../../domain/index.js';
import { departmentPath, todayDate } from '../../../domain/index.js';
import { useTranslate } from '../../../shared/lib/i18n/index.js';
import { appIcons } from '../../../shared/ui/icons.js';
import { EmployeeLabel } from '../../../shared/ui/parts.js';
import { employeeOf, useTableSource } from '../../hr/index.js';
import { useDeleteDepartmentFlow, useEditDepartmentFlow } from '../department-flows.js';
import { headcount } from '../headcount.js';

export { DepartmentTable };

type DepartmentRow = Department & {
  path: string;
  parent: string;
  head: Employee | undefined;
  headName: string;
  people: number;
  total: number;
};

function departmentRows(data: HrData): DepartmentRow[] {
  const today = todayDate();

  return data.departments.map((department) => {
    const head = employeeOf(data, department.headId);

    return {
      ...department,
      path: departmentPath(data.departments, department.id).join(' › '),
      parent: data.departments.find((candidate) => candidate.id === department.parentId)?.name ?? '',
      head,
      headName: head?.name ?? '',
      people: headcount(data, department.id, today),
      total: headcount(data, department.id, today, true),
    };
  });
}

function useColumns(): TableColumns<DepartmentRow> {
  const t = useTranslate();

  return [
    { key: 'name', width: 2, sortable: true },
    { key: 'parent', width: 2, sortable: true },
    {
      key: 'headName',
      header: t('departments.head'),
      width: 2.6,
      sortable: true,
      render: (row) => row.head === undefined ? '' : <EmployeeLabel employee={row.head} title />,
    },
    { key: 'people', header: t('departments.peopleColumn'), width: 1, align: 'end', sortable: true },
    { key: 'total', header: t('departments.totalColumn'), width: 1.2, align: 'end', sortable: true, hideable: true },
    { key: 'costCenter', width: 1.2, sortable: true, hideable: true },
  ];
}

function DepartmentTable({ data }: { data: HrData }) {
  const columns = useColumns();
  const { editAction } = useTableActions();
  const t = useTranslate();
  const editDepartment = useEditDepartmentFlow();
  const deleteDepartment = useDeleteDepartmentFlow();

  const source = useTableSource<DepartmentRow>('departments', departmentRows, {
    search: ['name', 'path', 'headName', 'costCenter'],
  });

  return (
    <DataTable
      labels="departments"
      source={source}
      columns={columns}
      actions={[
        editAction((row: DepartmentRow) => editDepartment(row, data), { default: true }),
        singleRowAction('delete', (row: DepartmentRow) => deleteDepartment(row), {
          label: t('common.delete'),
          icon: appIcons.remove,
          variant: 'danger',
          show: 'toolbar',
        }),
      ]}
      defaultSort={{ key: 'name', direction: 'asc' }}
    />
  );
}
