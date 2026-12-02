import { SimpleGrid } from '@mantine/core';

import { useFormat } from '@local/mantine-kit';

import type { VacationBalance } from '../../../domain/index.js';
import { formatDays } from '../../../shared/lib/format.js';
import { useTranslate } from '../../../shared/lib/i18n/index.js';
import { StatCard } from '../../../shared/ui/parts.js';

export { BalanceCards };

// The vacation of a year at a glance: the days of the year, taken, planned, pending, left.
function BalanceCards({ balance, year }: { balance: VacationBalance; year: number }) {
  const format = useFormat();
  const t = useTranslate();

  return (
    <SimpleGrid cols={{ base: 2, sm: 5 }} spacing="sm">
      <StatCard label={t('balance.allowance', { year })} value={formatDays(format, balance.allowance)} />
      <StatCard label={t('balance.taken')} value={formatDays(format, balance.taken)} />
      <StatCard label={t('balance.planned')} value={formatDays(format, balance.planned)} />
      <StatCard label={t('balance.pending')} value={formatDays(format, balance.pending)} />
      <StatCard label={t('balance.remaining')} value={formatDays(format, balance.remaining)} />
    </SimpleGrid>
  );
}
