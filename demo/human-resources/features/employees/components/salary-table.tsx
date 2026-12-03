import { Badge, SimpleGrid, Stack, Text } from '@mantine/core';

import { useFormat } from '@local/mantine-kit';
import type { TableColumns } from '@local/mantine-kit/table';
import { DataTable, useTableActions } from '@local/mantine-kit/table';

import type { Employee, HrData, SalaryChange } from '../../../domain/index.js';
import { currentSalary, todayDate } from '../../../domain/index.js';
import { formatMoney } from '../../../shared/lib/format.js';
import { useTranslate } from '../../../shared/lib/i18n/index.js';
import { StatCard } from '../../../shared/ui/parts.js';
import { useTableSource } from '../../hr/index.js';
import { useChangeSalaryFlow } from '../employee-flows.js';

export { SalaryTable };

type SalaryRow = SalaryChange & {
  // The change to the one before, in percent (none for the first).
  change: number | null;
  current: boolean;
};

function salaryRows(data: HrData, employeeId: string): SalaryRow[] {
  const today = todayDate();
  const current = currentSalary(data.salaries, employeeId, today);

  const changes = data.salaries
    .filter((change) => change.employeeId === employeeId)
    .sort((a, b) => a.from.localeCompare(b.from));

  return changes.map((change, index) => {
    const before = changes[index - 1];

    return {
      ...change,
      change: before === undefined ? null : ((change.amount - before.amount) / before.amount) * 100,
      current: change.id === current?.id,
    };
  });
}

function useColumns(): TableColumns<SalaryRow> {
  const format = useFormat();
  const t = useTranslate();

  return [
    {
      key: 'from',
      width: 1.4,
      sortable: true,
      render: (row) => format.day(row.from),
    },
    {
      key: 'amount',
      width: 1.4,
      align: 'end',
      sortable: true,
      render: (row) => <span className="human-resources__figures">{formatMoney(format, row.amount)}</span>,
    },
    {
      key: 'change',
      width: 1,
      align: 'end',
      sortable: true,
      render: (row) =>
        row.change === null
          ? ''
          : (
            <span className="human-resources__figures">
              {`${row.change > 0 ? '+' : ''}${format.number(row.change, { maximumFractionDigits: 1 })} %`}
            </span>
          ),
    },
    {
      key: 'reason',
      width: 1.6,
      sortable: true,
      render: (row) => (
        <>
          {t(`salaryReason.${row.reason}`)}
          {row.current && <Badge variant="light" ml="xs">{t('salary.currentBadge')}</Badge>}
        </>
      ),
    },
    { key: 'note', width: 3 },
  ];
}

function SalaryTable({ data, employee }: { data: HrData; employee: Employee }) {
  const format = useFormat();
  const t = useTranslate();
  const columns = useColumns();
  const { newAction } = useTableActions();
  const changeSalary = useChangeSalaryFlow();

  const source = useTableSource<SalaryRow>(
    `salaries:${employee.id}`,
    (all) => salaryRows(all, employee.id),
    { search: ['note'] },
  );
  const rows = salaryRows(data, employee.id);
  const current = rows.find((row) => row.current);
  const coming = rows.filter((row) => row.from > todayDate());
  const first = rows[0];

  const growth = current !== undefined && first !== undefined && first.id !== current.id
    ? ((current.amount - first.amount) / first.amount) * 100
    : null;

  return (
    <Stack gap="md">
      <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
        <StatCard
          label={t('salary.currentLabel')}
          value={current === undefined ? '–' : formatMoney(format, current.amount)}
          detail={current === undefined
            ? t('salary.notStarted')
            : t('salary.since', { date: format.day(current.from) })}
        />
        <StatCard
          label={t('salary.growthLabel')}
          value={growth === null ? '–' : `+${format.number(growth, { maximumFractionDigits: 1 })} %`}
          detail={first === undefined ? '' : t('salary.growthDetail', { date: format.day(first.from) })}
        />
        <StatCard
          label={t('salary.comingLabel')}
          value={coming.length === 0 ? '–' : formatMoney(format, coming[0]!.amount)}
          detail={coming.length === 0
            ? t('salary.noneComing')
            : t('salary.since', { date: format.day(coming[0]!.from) })}
        />
      </SimpleGrid>
      <DataTable
        searchable={false}
        labels="salary"
        title={t('salary.history')}
        source={source}
        columns={columns}
        actions={[newAction(t('salary.new'), () => changeSalary(employee, data))]}
        defaultSort={{ key: 'from', direction: 'desc' }}
      />
      <Text size="xs" c="dimmed">{t('salary.footnote')}</Text>
    </Stack>
  );
}
