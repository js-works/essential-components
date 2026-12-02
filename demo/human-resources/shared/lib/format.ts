import type { LocaleFormatter } from '@local/mantine-kit';

export { formatDayMonth, formatMoney, formatSize };

// The app's own formats, on the kit's `useFormat()` (its language): dates, numbers and relative days are the kit's
// (`format.day`, `format.number`, `format.relativeTime`).

// `Oct 6` (a birthday, an anniversary)
function formatDayMonth(format: LocaleFormatter, date: string): string {
  return format.day(date, { month: 'short', day: 'numeric' });
}

// A yearly salary: `€72,500` (`72.500 €`), without cents.
function formatMoney(format: LocaleFormatter, amount: number): string {
  return format.number(amount, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
}

// `240 KB`, `1.2 MB`
function formatSize(format: LocaleFormatter, bytes: number): string {
  const [value, unit] = bytes >= 1024 * 1024 ? [bytes / 1024 / 1024, 'megabyte'] : [bytes / 1024, 'kilobyte'];

  return format.number(value, { style: 'unit', unit, unitDisplay: 'short', maximumFractionDigits: value < 10 ? 1 : 0 });
}
