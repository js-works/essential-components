import { Group, Stack, Text, Title } from '@mantine/core';
import type { ReactElement } from 'react';

import type { PageHeaderProps } from './api/page.js';

export { PageHeader };

/**
 * The title of a page, with its subtitle below it, its badges after it and its actions at the end of the line; not
 * selectable, like the toolbars of the tables.
 */
function PageHeader({ title, subtitle, badges, actions }: PageHeaderProps): ReactElement {
  return (
    <Group justify="space-between" align="flex-start" wrap="wrap" gap="sm" className="mantine-kit__page-header">
      <Stack gap={4}>
        <Group gap="xs">
          <Title order={2} size="h3">{title}</Title>
          {badges}
        </Group>
        {subtitle !== undefined && <Text size="sm" c="dimmed">{subtitle}</Text>}
      </Stack>
      {actions !== undefined && <Group gap="xs">{actions}</Group>}
    </Group>
  );
}
