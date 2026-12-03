import { Loader } from '@mantine/core';
import { useNavigate } from '@tanstack/react-router';

import { useFormat } from '@local/mantine-kit';
import type { TableColumns } from '@local/mantine-kit/table';
import { DataTable, dateRangeFilter, useSavedTableFilters, useTableActions } from '@local/mantine-kit/table';

import type { Employee, EmployeeStatus, HrData } from '../../../domain/index.js';
import { statusOf, todayDate } from '../../../domain/index.js';
import { useTranslate } from '../../../shared/lib/i18n/index.js';
import { EmployeeLabel, EmployeeStatusBadge } from '../../../shared/ui/parts.js';
import { departmentFilter } from '../../departments/index.js';
import { departmentName, employeeOf, useHrData, useTableSource } from '../../hr/index.js';
import { employeeStatusFilter, employmentTypeFilter, locationFilter } from '../employee-filters.js';
import { useCreateEmployeeFlow, useEditEmployeeFlow } from '../employee-flows.js';

export { EmployeeTable };

type EmployeeRow = Employee & {
  department: string;
  manager: string;
  status: EmployeeStatus;
};

function employeeRows(data: HrData): EmployeeRow[] {
  const today = todayDate();

  return data.employees.map((employee) => ({
    ...employee,
    department: departmentName(data, employee.departmentId),
    manager: employeeOf(data, employee.managerId)?.name ?? '',
    status: statusOf(employee, today),
  }));
}

// The order of the states when sorted: the coming ones first, the former ones last.
const STATUS_ORDER: Readonly<Record<EmployeeStatus, number>> = { upcoming: 0, active: 1, leaving: 2, former: 3 };

function useColumns(): TableColumns<EmployeeRow> {
  const format = useFormat();
  const t = useTranslate();

  return [
    {
      key: 'name',
      width: 3,
      sortable: true,
      render: (row) => <EmployeeLabel employee={row} title />,
    },
    {
      key: 'department',
      width: 2,
      sortable: true,
    },
    { key: 'manager', width: 2, sortable: true, hideable: true },
    {
      key: 'location',
      width: 1.4,
      sortable: true,
      hideable: true,
    },
    {
      key: 'employmentType',
      width: 1.4,
      sortable: true,
      hideable: true,
      render: (row) => t(`employmentType.${row.employmentType}`),
    },
    {
      key: 'startDate',
      width: 1.4,
      sortable: true,
      hideable: true,
      render: (row) => format.day(row.startDate),
    },
    { key: 'email', width: 2.6, sortable: true, hideable: true, hidden: true },
    { key: 'phone', width: 2, hideable: true, hidden: true },
    {
      key: 'status',
      width: 1.3,
      sortable: true,
      hideable: true,
      render: (row) => <EmployeeStatusBadge status={row.status} />,
    },
  ];
}

function EmployeeTable() {
  const t = useTranslate();
  const data = useHrData();
  const columns = useColumns();
  const { editAction, newAction, openAction } = useTableActions();
  const navigate = useNavigate();
  const createEmployee = useCreateEmployeeFlow();
  const editEmployee = useEditEmployeeFlow();
  const savedFilters = useSavedTableFilters('employees');

  const source = useTableSource<EmployeeRow>('employees', employeeRows, {
    search: ['name', 'email', 'title', 'department', 'manager', 'location'],
    sortValue: { status: (row) => STATUS_ORDER[row.status] },
  });

  if (data === undefined) {
    return <Loader size="sm" />;
  }

  return (
    <DataTable
      labels="employees"
      title={t('employees.title')}
      subtitle={t('employees.subtitle')}
      source={source}
      columns={columns}
      filters={{
        department: departmentFilter(data?.departments ?? []),
        location: locationFilter(data?.employees ?? []),
        employmentType: employmentTypeFilter(t),
        startDate: dateRangeFilter(),
        status: employeeStatusFilter(t),
      }}
      actions={[
        newAction(t('employees.new'), () => data !== undefined && createEmployee(data)),
        openAction((row: EmployeeRow) => navigate({ to: '/employees/$employeeId', params: { employeeId: row.id } })),
        editAction((row: EmployeeRow) => data !== undefined && editEmployee(row, data)),
      ]}
      reloadable
      savedFilters={savedFilters}
      defaultSort={{ key: 'name', direction: 'asc' }}
    />
  );
}
