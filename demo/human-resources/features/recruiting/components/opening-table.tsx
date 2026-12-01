import { Loader, Text } from '@mantine/core';
import { useNavigate } from '@tanstack/react-router';

import { AnchorLink } from '@local/mantine-kit';
import type { TableActions, TableColumns, TableFilters } from '@local/mantine-kit/table';
import { DataTable, dateRangeFilter, useSavedTableFilters, useTableActions } from '@local/mantine-kit/table';

import type { HrData, Opening, OpeningStatus } from '../../../domain/index.js';
import { isInProcess } from '../../../domain/index.js';
import { formatDate } from '../../../shared/lib/format.js';
import { useTranslate } from '../../../shared/lib/i18n/index.js';
import { OpeningStatusBadge } from '../../../shared/ui/parts.js';
import { departmentFilter } from '../../departments/index.js';
import { departmentName, employeeOf, useHrData, useTableSource } from '../../hr/index.js';
import { openingStatusFilter } from '../recruiting-filters.js';
import { useCreateOpeningFlow, useEditOpeningFlow } from '../recruiting-flows.js';

export { OpeningTable };

type OpeningRow = Opening & {
  department: string;
  manager: string;
  inProcess: number;
  candidates: number;
  hired: number;
};

function openingRows(data: HrData): OpeningRow[] {
  return data.openings.map((opening) => {
    const candidates = data.candidates.filter((candidate) => candidate.openingId === opening.id);

    return {
      ...opening,
      department: departmentName(data, opening.departmentId),
      manager: employeeOf(data, opening.hiringManagerId)?.name ?? '',
      inProcess: candidates.filter(isInProcess).length,
      candidates: candidates.length,
      hired: candidates.filter((candidate) => candidate.stage === 'hired').length,
    };
  });
}

// The order of the states when sorted: the open ones first.
const STATUS_ORDER: Readonly<Record<OpeningStatus, number>> = { open: 0, onHold: 1, closed: 2 };

function useColumns(): TableColumns<OpeningRow> {
  const t = useTranslate();

  return [
    {
      key: 'title',
      header: t('openings.position'),
      width: 3,
      sortable: true,
      render: (row) => (
        <div style={{ minWidth: 0 }}>
          <AnchorLink to="/recruiting/$openingId" params={{ openingId: row.id }} size="sm" truncate display="block">
            {row.title}
          </AnchorLink>
          <Text size="xs" c="dimmed" truncate>
            {[row.location, t(`employmentType.${row.employmentType}`)].filter(Boolean).join(' · ')}
          </Text>
        </div>
      ),
    },
    {
      key: 'department',
      header: t('openings.department'),
      width: 2,
      sortable: true,
    },
    { key: 'manager', header: t('openings.hiringManager'), width: 2, sortable: true, hideable: true },
    {
      key: 'inProcess',
      header: t('openings.inProcess'),
      width: 1.2,
      align: 'end',
      sortable: true,
    },
    {
      key: 'hired',
      header: t('openings.filled'),
      width: 1.2,
      align: 'end',
      sortable: true,
      hideable: true,
      render: (row) => `${row.hired} / ${row.positions}`,
    },
    {
      key: 'opened',
      header: t('openings.opened'),
      width: 1.4,
      sortable: true,
      hideable: true,
      render: (row) => formatDate(row.opened),
    },
    {
      key: 'status',
      header: t('openings.status'),
      width: 1.3,
      sortable: true,
      render: (row) => <OpeningStatusBadge status={row.status} />,
    },
  ];
}

function useFilters(): TableFilters {
  const t = useTranslate();
  const data = useHrData();

  return {
    department: departmentFilter(data?.departments ?? []),
    opened: dateRangeFilter(),
    status: openingStatusFilter(t),
  };
}

function useActions(data: HrData | undefined): TableActions<OpeningRow> {
  const { editAction, newAction, openAction } = useTableActions();
  const t = useTranslate();
  const navigate = useNavigate();
  const createOpening = useCreateOpeningFlow();
  const editOpening = useEditOpeningFlow();

  return [
    newAction(t('openings.new'), () => data !== undefined && createOpening(data)),
    openAction((row) => navigate({ to: '/recruiting/$openingId', params: { openingId: row.id } })),
    editAction((row) => data !== undefined && editOpening(row, data)),
  ];
}

function OpeningTable() {
  const t = useTranslate();
  const data = useHrData();
  const columns = useColumns();
  const filters = useFilters();
  const actions = useActions(data);
  const savedFilters = useSavedTableFilters('openings');
  const source = useTableSource<OpeningRow>('openings', openingRows, {
    search: ['title', 'department', 'manager', 'location'],
    sortValue: { status: (row) => STATUS_ORDER[row.status] },
  });

  if (data === undefined) {
    return <Loader size="sm" />;
  }

  return (
    <DataTable
      title={t('openings.title')}
      subtitle={t('openings.subtitle')}
      source={source}
      rowKey="id"
      columns={columns}
      filters={filters}
      actions={actions}
      searchable
      reloadable
      pageSizeOptions={[25, 50, 100]}
      savedFilters={savedFilters}
      defaultSort={{ key: 'status', direction: 'asc' }}
    />
  );
}
