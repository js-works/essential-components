import { Box, Button, Group, Stack, Tabs, Text } from '@mantine/core';
import type { ReactElement } from 'react';
import { Fragment, useState } from 'react';

import { PencilIcon, TrashIcon } from '../core/micro-app/icons.js';
import { useTexts } from '../core/micro-app/use-texts.js';
import type { RecordField, RecordPageProps } from './api/page.js';
import { PageHeader } from './page-header.js';

export { RecordPage };

/**
 * The page of a record: its header (title, subtitle, badges, actions), then tabs: "Overview" (its fields as labels and
 * values, with "Edit" and "Delete") and the record's own (`tabs`, e.g. its related tables). Nothing while it loads
 * the first time; `notFound` when there is no such record.
 */
function RecordPage<R>(
  { record, isPending, notFound, title, subtitle, badges, actions, fields, onEdit, onDelete, tabs = [] }:
    RecordPageProps<R>,
): ReactElement | null {
  const { text } = useTexts();
  const [tab, setTab] = useState<string | null>('overview');

  if (isPending) {
    return null;
  }

  if (record === undefined) {
    return <>{notFound}</>;
  }

  return (
    <Stack gap="md">
      <PageHeader
        title={title(record)}
        subtitle={subtitle?.(record)}
        badges={badges?.(record)}
        actions={actions?.(record)}
      />
      <Tabs value={tab} onChange={setTab} keepMounted={false}>
        <Tabs.List>
          <Tabs.Tab value="overview">{text('recordOverview')}</Tabs.Tab>
          {tabs.map((item) => <Tabs.Tab key={item.key} value={item.key} leftSection={item.icon}>{item.label}
          </Tabs.Tab>)}
        </Tabs.List>
        <Tabs.Panel value="overview" pt="md">
          <Overview fields={fields(record)} onEdit={() => onEdit(record)} onDelete={() => onDelete(record)} />
        </Tabs.Panel>
        {tabs.map((item) => <Tabs.Panel key={item.key} value={item.key} pt="md">{item.render(record)}</Tabs.Panel>)}
      </Tabs>
    </Stack>
  );
}

type OverviewProps = {
  fields: readonly RecordField[];
  onEdit: () => unknown;
  onDelete: () => unknown;
};

// No frame, like the tables of the other tabs: the title and the buttons in one line, like their toolbars.
function Overview({ fields, onEdit, onDelete }: OverviewProps) {
  const { text } = useTexts();

  return (
    <Stack gap="md" maw={820}>
      <Group justify="space-between" className="mantine-kit__panel-header">
        <Text fw={700} size="lg">{text('recordOverview')}</Text>
        <Group gap="xs">
          <Button size="xs" variant="default" leftSection={<PencilIcon />} onClick={() => void onEdit()}>
            {text('recordEdit')}
          </Button>
          <Button
            size="xs"
            variant="default"
            color="danger"
            leftSection={<TrashIcon />}
            onClick={() => void onDelete()}
          >
            {text('recordDelete')}
          </Button>
        </Group>
      </Group>
      <Box className="mantine-kit__record-fields">
        {fields.map(([label, value]) => (
          <Fragment key={label}>
            <Text size="sm" c="dimmed">{label}</Text>
            {typeof value === 'string' ? <Text size="sm">{value === '' ? '–' : value}</Text> : value}
          </Fragment>
        ))}
      </Box>
    </Stack>
  );
}
