import { Group } from '@mantine/core';

import { useFormat } from '@local/mantine-kit';
import type { TableColumns } from '@local/mantine-kit/table';
import { DataTable, dateRangeFilter, generalAction, singleRowAction, useTableActions } from '@local/mantine-kit/table';

import type { Employee, EmployeeDocument } from '../../../domain/index.js';
import { formatSize } from '../../../shared/lib/format.js';
import { useTranslate } from '../../../shared/lib/i18n/index.js';
import { appIcons } from '../../../shared/ui/icons.js';
import { useTableSource } from '../../hr/index.js';
import { documentCategoryFilter } from '../employee-filters.js';
import { useDownloadDocumentFlow, useRemoveDocumentsFlow, useUploadDocumentsFlow } from '../employee-flows.js';

export { DocumentTable };

function useColumns(): TableColumns<EmployeeDocument> {
  const format = useFormat();
  const t = useTranslate();

  return [
    {
      key: 'name',
      width: 4,
      sortable: true,
      render: (row) => (
        <Group gap={6} wrap="nowrap">
          {appIcons.documents}
          <span>{row.name}</span>
        </Group>
      ),
    },
    {
      key: 'category',
      width: 1.6,
      sortable: true,
      render: (row) => t(`documentCategory.${row.category}`),
    },
    {
      key: 'size',
      width: 1,
      align: 'end',
      sortable: true,
      render: (row) => formatSize(format, row.size),
    },
    {
      key: 'uploaded',
      width: 2,
      sortable: true,
      render: (row) => format.dateTime(row.uploaded),
    },
  ];
}

function DocumentTable({ employee }: { employee: Employee }) {
  const t = useTranslate();
  const columns = useColumns();
  const { deleteAction } = useTableActions();
  const uploadDocuments = useUploadDocumentsFlow();
  const removeDocuments = useRemoveDocumentsFlow();
  const downloadDocument = useDownloadDocumentFlow();

  const source = useTableSource<EmployeeDocument>(
    `documents:${employee.id}`,
    (data) => data.documents.filter((document) => document.employeeId === employee.id),
    {
      search: ['name'],
    },
  );

  return (
    <DataTable
      labels="documents"
      title={t('documents.title')}
      source={source}
      columns={columns}
      filters={{ category: documentCategoryFilter(t), uploaded: dateRangeFilter() }}
      actions={[
        generalAction('upload', () => uploadDocuments(employee), {
          label: t('documents.upload'),
          icon: appIcons.upload,
          variant: 'primary',
        }),
        singleRowAction('download', downloadDocument, {
          icon: appIcons.download,
          tip: t('documents.download'),
          show: 'column',
          default: true,
        }),
        singleRowAction('delete', (row: EmployeeDocument) => removeDocuments([row]), {
          icon: appIcons.remove,
          tip: t('common.delete'),
          show: 'column',
        }),
        deleteAction((rows: readonly EmployeeDocument[]) => removeDocuments(rows), { key: 'deleteMany' }),
      ]}
      defaultSort={{ key: 'uploaded', direction: 'desc' }}
    />
  );
}
