import type {
  Calendar,
  CalendarTime,
  CenturySheet,
  DayItem,
  DecadeItem,
  DecadeSheet,
  MonthItem,
  MonthSheet,
  SheetBounds,
  YearItem,
  YearSheet,
} from './calendar.js';
import { CalendarLocale, plainDate } from './calendar-locale.js';

export { GregorianCalendar };

// The days a month sheet shows at most: six weeks.
const MAX_DAYS_PER_SHEET = 42;

class GregorianCalendar implements Calendar {
  readonly #locale: CalendarLocale;

  constructor(getLocale: () => string) {
    this.#locale = new CalendarLocale(getLocale);
  }

  today(): Temporal.PlainDate {
    return Temporal.Now.plainDateISO();
  }

  formatDate(date: Temporal.PlainDate): string {
    return this.#locale.formatDate(date, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  formatTime(time: CalendarTime): string {
    return this.#locale.formatDate(Temporal.PlainTime.from({ hour: time.hours, minute: time.minutes }), {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  getMonthSheet(params: Parameters<Calendar['getMonthSheet']>[0]): MonthSheet {
    const { year, month, minDate, maxDate } = params;
    const firstDayOfWeek = this.#locale.getFirstDayOfWeek();
    const weekendDays = this.#locale.getWeekendDays();
    const shown = Temporal.PlainYearMonth.from({ year, month });
    const first = shown.toPlainDate({ day: 1 });
    const today = this.today();
    const daysOfLastMonth = ((first.dayOfWeek % 7) - firstDayOfWeek + 7) % 7;

    let daysToShow = MAX_DAYS_PER_SHEET;

    if (params.calendarSize !== 'maximal') {
      daysToShow = first.daysInMonth + daysOfLastMonth;

      if (daysToShow % 7 > 0) {
        daysToShow += 7 - (daysToShow % 7);
      }
    }

    const items: DayItem[] = [];

    const start = first.subtract({ days: daysOfLastMonth });

    // A week is a row, from the locale's first day. Its number is the ISO week of its Thursday: a row from Sunday
    // (en-US) holds days of two ISO weeks, and the Thursday decides, as in ISO itself.
    const weekOfRow = (row: number) => isoWeek(start.add({ days: row * 7 + ((4 - firstDayOfWeek + 7) % 7) }));

    for (let index = 0; index < daysToShow; ++index) {
      const date = start.add({ days: index });
      const weekend = weekendDays.includes(date.dayOfWeek % 7);
      const outOfMinMaxRange = !inDateRange(date, minDate, maxDate);
      const calendarWeek = params.selectWeeks ? weekOfRow(Math.floor(index / 7)) : null;

      items.push({
        type: 'day',
        year: date.year,
        month: date.month,
        day: date.day,
        ...(calendarWeek === null ? null : { weekYear: calendarWeek.year, weekNumber: calendarWeek.week }),
        name: this.#locale.formatDay(date.day),
        label: this.#locale.formatDate(date, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
        disabled: (params.disableWeekends && weekend) || outOfMinMaxRange,
        outOfMinMaxRange,
        current: date.equals(today),
        highlighted: params.highlightWeekends && weekend,
        adjacent: date.month !== first.month,
      });
    }

    const previousMonth = shown.subtract({ months: 1 });
    const nextMonth = shown.add({ months: 1 });

    const rowNames = !params.showWeekNumbers
      ? null
      : Array.from({ length: items.length / 7 }, (_, row) => this.#locale.formatNumber(weekOfRow(row).week));

    return {
      type: 'month',
      name: this.#locale.formatDate(first, { year: 'numeric', month: 'long' }),
      items,
      columnCount: 7,
      highlightedColumns: params.highlightWeekends
        ? weekendDays.map((day) => (day - firstDayOfWeek + 7) % 7)
        : null,
      columnNames: this.#locale.getWeekdayNames('short'),
      columnLabels: this.#locale.getWeekdayNames('long'),
      rowNames,
      previous: previousMonth.year >= 2 && inMonthRange(previousMonth, minDate, null)
        ? { year: previousMonth.year, month: previousMonth.month }
        : null,
      next: inMonthRange(nextMonth, null, maxDate) ? { year: nextMonth.year, month: nextMonth.month } : null,
    };
  }

  getYearSheet(params: SheetBounds & { selectQuarters: boolean }): YearSheet {
    const { year, minDate, maxDate } = params;
    const today = this.today();
    const items: MonthItem[] = [];

    if (!params.selectQuarters) {
      for (let month = 1; month <= 12; ++month) {
        const outOfMinMaxRange = !inMonthRange(Temporal.PlainYearMonth.from({ year, month }), minDate, maxDate);

        items.push({
          type: 'month',
          year,
          month,
          name: this.#locale.getMonthName(month, 'short'),
          label: this.#locale.formatDate(plainDate(year, month, 1), { year: 'numeric', month: 'long' }),
          current: year === today.year && month === today.month,
          adjacent: false,
          highlighted: false,
          outOfMinMaxRange,
          disabled: outOfMinMaxRange,
        });
      }
    } else {
      for (let quarter = 1; quarter <= 4; ++quarter) {
        const firstMonth = Temporal.PlainYearMonth.from({ year, month: (quarter - 1) * 3 + 1 });

        // Out of range when none of its months is in it.
        const outOfMinMaxRange = !inMonthRange(firstMonth.add({ months: 2 }), minDate, null)
          || !inMonthRange(firstMonth, null, maxDate);

        items.push({
          type: 'month',
          year,
          month: firstMonth.month,
          name: this.#locale.getQuarterName(quarter),
          label: `${this.#locale.getQuarterName(quarter)} ${this.#locale.formatYear(year)}`,
          current: year === today.year && Math.floor((today.month - 1) / 3) === quarter - 1,
          adjacent: false,
          highlighted: false,
          outOfMinMaxRange,
          disabled: outOfMinMaxRange,
        });
      }
    }

    const minYear = minDate?.year ?? null;
    const maxYear = maxDate?.year ?? null;
    const previousAvailable = year >= 1 && inNumberRange(year - 1, minYear, null);
    const nextAvailable = inNumberRange(year + 1, null, maxYear);

    return {
      type: 'year',
      name: this.#locale.formatYear(year),
      columnCount: params.selectQuarters ? 2 : 4,
      highlightedColumns: null,
      columnNames: null,
      columnLabels: null,
      rowNames: null,
      previous: previousAvailable ? { year: year - 1 } : null,
      next: nextAvailable ? { year: year + 1 } : null,
      items,
    };
  }

  getDecadeSheet(params: SheetBounds): DecadeSheet {
    const { year, minDate, maxDate } = params;
    const startYear = year - (year % 10) - 1;
    const endYear = startYear + 11;
    const currentYear = this.today().year;
    const minYear = minDate?.year ?? null;
    const maxYear = maxDate?.year ?? null;
    const items: YearItem[] = [];

    for (let itemYear = startYear; itemYear <= endYear; ++itemYear) {
      const outOfMinMaxRange = !inNumberRange(itemYear, minYear, maxYear);

      items.push({
        type: 'year',
        year: itemYear,
        name: this.#locale.formatYear(itemYear),
        label: this.#locale.formatYear(itemYear),
        current: itemYear === currentYear,
        highlighted: false,
        adjacent: itemYear === startYear || itemYear === endYear,
        outOfMinMaxRange,
        disabled: outOfMinMaxRange,
      });
    }

    const minDecade = minDate === null ? null : Math.floor(minDate.year / 10);
    const maxDecade = maxDate === null ? null : Math.floor(maxDate.year / 10);
    const decade = Math.floor(year / 10);
    const previousAvailable = year > 10 && inNumberRange(decade - 1, minDecade, null);
    const nextAvailable = inNumberRange(decade + 1, null, maxDecade);

    return {
      type: 'decade',
      name: this.#locale.formatDecade(year),
      columnCount: 4,
      columnNames: null,
      columnLabels: null,
      rowNames: null,
      highlightedColumns: null,
      previous: previousAvailable ? { year: year - 10 } : null,
      next: nextAvailable ? { year: year + 10 } : null,
      items,
    };
  }

  getCenturySheet(params: SheetBounds): CenturySheet {
    const { year, minDate, maxDate } = params;
    const startYear = year - (year % 100) - 10;
    const endYear = startYear + 119;
    const currentYear = this.today().year;
    const minYear = minDate === null ? null : Math.floor(minDate.year / 10) * 10;
    const maxYear = maxDate === null ? null : Math.floor(maxDate.year / 10) * 10 + 9;
    const items: DecadeItem[] = [];

    for (let itemYear = startYear; itemYear <= endYear; itemYear += 10) {
      const outOfMinMaxRange = !inNumberRange(itemYear, minYear, maxYear);

      items.push({
        type: 'decade',
        year: itemYear,
        // A break after the dash of "2020–2029", so a narrow cell wraps there.
        name: this.#locale.formatDecade(itemYear).replaceAll('–', '–​'),
        label: this.#locale.formatDecade(itemYear),
        highlighted: false,
        current: itemYear <= currentYear && itemYear + 10 > currentYear,
        adjacent: itemYear === startYear || itemYear === endYear - 9,
        outOfMinMaxRange,
        disabled: outOfMinMaxRange,
      });
    }

    const minCentury = minDate === null ? null : Math.floor(minDate.year / 100);
    const maxCentury = maxDate === null ? null : Math.floor(maxDate.year / 100);
    const century = Math.floor(year / 100);
    const previousAvailable = year > 300 && inNumberRange(century - 1, minCentury, null);
    const nextAvailable = inNumberRange(century + 1, null, maxCentury);

    return {
      type: 'century',
      name: this.#locale.formatCentury(year),
      columnCount: 4,
      columnNames: null,
      columnLabels: null,
      highlightedColumns: null,
      rowNames: null,
      items,
      previous: previousAvailable ? { year: year - 100 } : null,
      next: nextAvailable ? { year: year + 100 } : null,
    };
  }
}

// The ISO 8601 week of a day and the year it counts to (Temporal's; defined for the ISO calendar, the one used here).
function isoWeek(date: Temporal.PlainDate): { year: number; week: number } {
  return { year: date.yearOfWeek!, week: date.weekOfYear! };
}

// Whether a month has a day between the min. and the max. date.
function inMonthRange(
  value: Temporal.PlainYearMonth,
  start: Temporal.PlainDate | null,
  end: Temporal.PlainDate | null,
): boolean {
  return (start === null || Temporal.PlainYearMonth.compare(value, start.toPlainYearMonth()) >= 0)
    && (end === null || Temporal.PlainYearMonth.compare(value, end.toPlainYearMonth()) <= 0);
}

function inDateRange(
  value: Temporal.PlainDate,
  start: Temporal.PlainDate | null,
  end: Temporal.PlainDate | null,
): boolean {
  return (start === null || Temporal.PlainDate.compare(value, start) >= 0)
    && (end === null || Temporal.PlainDate.compare(value, end) <= 0);
}

function inNumberRange(value: number, start: number | null, end: number | null): boolean {
  return (start === null || value >= start) && (end === null || value <= end);
}
