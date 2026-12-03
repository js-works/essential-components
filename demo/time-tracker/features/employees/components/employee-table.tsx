import { Badge, Loader } from '@mantine/core';
import { useNavigate } from '@tanstack/react-router';

import { useFormat } from '@local/mantine-kit';
import type { TableColumns } from '@local/mantine-kit/table';
import { DataTable, useSavedTableFilters, useTableActions } from '@local/mantine-kit/table';

import type { Employee, TimeData, TodayStatus } from '../../../domain/index.js';
import { todayDate, todayStatus, vacationBalance } from '../../../domain/index.js';
import { formatDays } from '../../../shared/lib/format.js';
import { useTranslate } from '../../../shared/lib/i18n/index.js';
import { EmployeeLabel, LeadOnly, TodayBadge } from '../../../shared/ui/parts.js';
import { useTableSource, useTimeData } from '../../tracker/index.js';
import { useViewer } from '../../viewer/index.js';
import { employeeStatusFilter, teamFilter, todayFilter } from '../employee-filters.js';
import { useCreateEmployeeFlow, useEditEmployeeFlow } from '../employee-flows.js';

export { EmployeeTable };

type EmployeeRow = Employee & {
  team: string;
  remaining: number;
  today: TodayStatus;
  todayKey: string;
  status: 'active' | 'inactive';
};

function employeeRows(data: TimeData): EmployeeRow[] {
  const today = todayDate();
  const year = Number(today.slice(0, 4));

  return data.employees.map((employee) => {
    const status = todayStatus(employee, data, today);

    return {
      ...employee,
      team: data.teams.find((team) => team.id === employee.teamId)?.name ?? '',
      remaining: vacationBalance(employee, data.leave, year, today, data.holidays).remaining,
      today: status,
      todayKey: status.kind === 'clock' ? status.state : status.absence.kind,
      status: employee.active ? 'active' : 'inactive',
    };
  });
}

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
      key: 'team',
      width: 2,
      sortable: true,
    },
    {
      key: 'todayKey',
      header: t('employees.today'),
      width: 2,
      sortable: true,
      render: (row) => <TodayBadge status={row.today} />,
    },
    {
      key: 'weeklyHours',
      width: 1.4,
      align: 'end',
      sortable: true,
      hideable: true,
    },
    {
      key: 'remaining',
      header: t('employees.vacationLeft'),
      width: 1.6,
      align: 'end',
      sortable: true,
      hideable: true,
      render: (row) => formatDays(format, row.remaining),
    },
    { key: 'email', width: 3, sortable: true, hideable: true, hidden: true },
    {
      key: 'status',
      width: 1.4,
      sortable: true,
      hideable: true,
      render: (row) => (
        <Badge variant="light" color={row.active ? undefined : 'gray'}>{t(`employees.${row.status}`)}</Badge>
      ),
    },
  ];
}

function EmployeeTable() {
  const t = useTranslate();
  const data = useTimeData();
  const viewer = useViewer();
  const columns = useColumns();
  const teams = useTimeData()?.teams ?? [];
  const { editAction, newAction, openAction } = useTableActions();
  const navigate = useNavigate();
  const createEmployee = useCreateEmployeeFlow();
  const editEmployee = useEditEmployeeFlow();
  const savedFilters = useSavedTableFilters('employees');

  const source = useTableSource<EmployeeRow>('employees', employeeRows, {
    search: ['name', 'email', 'title', 'team'],
  });

  if (!viewer.isLead) {
    return <LeadOnly />;
  }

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
      filters={{ team: teamFilter(teams), todayKey: todayFilter(t), status: employeeStatusFilter(t) }}
      actions={[
        newAction(t('employees.new'), () => createEmployee(teams)),
        openAction((row: EmployeeRow) => navigate({ to: '/employees/$employeeId', params: { employeeId: row.id } })),
        editAction((row: EmployeeRow) => editEmployee(row, teams)),
      ]}
      searchable
      reloadable
      savedFilters={savedFilters}
      defaultSort={{ key: 'name', direction: 'asc' }}
    />
  );
}
