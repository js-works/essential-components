import type { LocaleFormatter } from '@local/mantine-kit';

export { formatDateRange, formatDayShort, formatDays, formatDuration, formatMonth, formatTime, formatWeekday };

// The app's own formats, on the kit's `useFormat()` (its language): a day and a date and time are the kit's
// (`format.day`, `format.dateTime`).

const utc = (date: string) => new Date(`${date}T00:00:00Z`);

// `Mon, Oct 6`
function formatDayShort(format: LocaleFormatter, date: string): string {
  return format.day(date, { weekday: 'short', month: 'short', day: 'numeric' });
}

// `Mo`, `Mon`: the short name of the day of the week.
function formatWeekday(format: LocaleFormatter, date: string, width: 'short' | 'narrow' = 'short'): string {
  return format.day(date, { weekday: width });
}

// `Oct 6 – 10, 2026`, or one date when both are the same.
function formatDateRange(format: LocaleFormatter, from: string, to: string): string {
  return from === to
    ? format.day(from)
    : new Intl.DateTimeFormat(format.locale, { dateStyle: 'medium', timeZone: 'UTC' }).formatRange(utc(from), utc(to));
}

// `October 2026`
function formatMonth(format: LocaleFormatter, year: number, month: number): string {
  return format.day(`${year}-${String(month).padStart(2, '0')}-01`, { month: 'long', year: 'numeric' });
}

// A time of day (`HH:mm`) the local way: `9:05 AM`, `09:05`.
function formatTime(format: LocaleFormatter, time: string): string {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);

  return format.dateTime(new Date(2000, 0, 1, hours, minutes), { hour: 'numeric', minute: '2-digit' });
}

// Minutes as hours and minutes: `7:45`, `-0:30`; with `sign`, a plus for a positive balance (`+1:15`).
function formatDuration(minutes: number, { sign = false } = {}): string {
  const absolute = Math.abs(Math.round(minutes));
  const text = `${Math.floor(absolute / 60)}:${String(absolute % 60).padStart(2, '0')}`;

  return minutes < 0 ? `−${text}` : sign && minutes > 0 ? `+${text}` : text;
}

// Days, with a half: `12`, `2.5` (`2,5`).
function formatDays(format: LocaleFormatter, days: number): string {
  return format.number(days, { maximumFractionDigits: 1 });
}
