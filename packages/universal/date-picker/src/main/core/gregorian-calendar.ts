import type {
  Calendar,
  CalendarDate,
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
import { CalendarLocale } from './calendar-locale.js';

export { GregorianCalendar };

// The days a month sheet shows at most: six weeks.
const MAX_DAYS_PER_SHEET = 42;

class GregorianCalendar implements Calendar {
  readonly #locale: CalendarLocale;

  constructor(getLocale: () => string) {
    this.#locale = new CalendarLocale(getLocale);
  }

  today(): CalendarDate {
    return this.toCalendarDate(new Date());
  }

  formatDate(date: CalendarDate): string {
    return this.#locale.formatDate(new Date(date.year, date.month, date.day), {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  formatTime(time: CalendarTime): string {
    return this.#locale.formatDate(new Date(2000, 0, 1, time.hours, time.minutes), {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  toCalendarDate(date: Date): CalendarDate {
    return { year: date.getFullYear(), month: date.getMonth(), day: date.getDate() };
  }

  getMonthSheet(params: Parameters<Calendar['getMonthSheet']>[0]): MonthSheet {
    const { year, month, minDate, maxDate } = params;
    const firstDayOfWeek = this.#locale.getFirstDayOfWeek();
    const weekendDays = this.#locale.getWeekendDays();
    const firstWeekdayOfMonth = new Date(year, month, 1).getDay();
    const dayCountOfMonth = getDayCountOfMonth(year, month);
    const today = this.today();

    const daysOfLastMonth = firstDayOfWeek <= firstWeekdayOfMonth
      ? firstWeekdayOfMonth - firstDayOfWeek
      : 7 - (firstDayOfWeek - firstWeekdayOfMonth);

    let daysToShow = MAX_DAYS_PER_SHEET;

    if (params.calendarSize !== 'maximal') {
      daysToShow = dayCountOfMonth + daysOfLastMonth;

      if (daysToShow % 7 > 0) {
        daysToShow += 7 - (daysToShow % 7);
      }
    }

    const items: DayItem[] = [];

    for (let index = 0; index < daysToShow; ++index) {
      const date = new Date(year, month, index - daysOfLastMonth + 1);
      const itemDate = this.toCalendarDate(date);
      const adjacent = itemDate.month !== month;
      const weekend = weekendDays.includes(date.getDay());
      const outOfMinMaxRange = !inDateRange(itemDate, minDate, maxDate);
      const calendarWeek = params.selectWeeks ? this.#locale.getCalendarWeek(date) : null;

      items.push({
        type: 'day',
        ...itemDate,
        ...(calendarWeek === null ? null : { weekYear: calendarWeek.year, weekNumber: calendarWeek.week }),
        name: this.#locale.formatDay(itemDate.day),
        disabled: (params.disableWeekends && weekend) || outOfMinMaxRange,
        outOfMinMaxRange,
        current: isSameDate(today, itemDate),
        highlighted: params.highlightWeekends && weekend,
        adjacent,
      });
    }

    const minMonth = minDate === null ? null : minDate.year * 12 + minDate.month;
    const maxMonth = maxDate === null ? null : maxDate.year * 12 + maxDate.month;
    const monthNumber = year * 12 + month;
    const previousAvailable = monthNumber > 24 && inNumberRange(monthNumber - 1, minMonth, null);
    const nextAvailable = inNumberRange(monthNumber + 1, null, maxMonth);

    const rowNames = !params.showWeekNumbers ? null : Array.from({ length: items.length / 7 }, (_, row) => {
      const item = items[row * 7]!;

      return this.#locale.formatNumber(
        this.#locale.getCalendarWeek(new Date(item.year, item.month, item.day)).week,
      );
    });

    return {
      type: 'month',
      name: this.#locale.formatDate(new Date(year, month, 1), { year: 'numeric', month: 'long' }),
      items,
      columnCount: 7,
      highlightedColumns: params.highlightWeekends
        ? weekendDays.map((day) => (day - firstDayOfWeek + 7) % 7)
        : null,
      columnNames: this.#locale.getWeekdayNames('short'),
      rowNames,
      previous: !previousAvailable ? null : month === 0 ? { year: year - 1, month: 11 } : { year, month: month - 1 },
      next: !nextAvailable ? null : month === 11 ? { year: year + 1, month: 0 } : { year, month: month + 1 },
    };
  }

  getYearSheet(params: SheetBounds & { selectQuarters: boolean }): YearSheet {
    const { year, minDate, maxDate } = params;
    const today = this.today();
    const minMonth = minDate === null ? null : minDate.year * 12 + minDate.month;
    const maxMonth = maxDate === null ? null : maxDate.year * 12 + maxDate.month;
    const items: MonthItem[] = [];

    if (!params.selectQuarters) {
      for (let month = 0; month < 12; ++month) {
        const outOfMinMaxRange = !inNumberRange(year * 12 + month, minMonth, maxMonth);

        items.push({
          type: 'month',
          year,
          month,
          name: this.#locale.getMonthName(month, 'short'),
          current: year === today.year && month === today.month,
          adjacent: false,
          highlighted: false,
          outOfMinMaxRange,
          disabled: outOfMinMaxRange,
        });
      }
    } else {
      for (let quarter = 1; quarter <= 4; ++quarter) {
        const firstMonth = year * 12 + (quarter - 1) * 3;

        // Out of range when none of its months is in it.
        const outOfMinMaxRange = !inNumberRange(firstMonth + 2, minMonth, null)
          || !inNumberRange(firstMonth, null, maxMonth);

        items.push({
          type: 'month',
          year,
          month: (quarter - 1) * 3,
          name: this.#locale.getQuarterName(quarter),
          current: year === today.year && Math.floor(today.month / 3) === quarter - 1,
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
      highlightedColumns: null,
      rowNames: null,
      items,
      previous: previousAvailable ? { year: year - 100 } : null,
      next: nextAvailable ? { year: year + 100 } : null,
    };
  }
}

// The days of a month; `month` may be below 0 or above 11 (the months of the year before or after).
function getDayCountOfMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function isSameDate(date1: CalendarDate, date2: CalendarDate): boolean {
  return date1.year === date2.year && date1.month === date2.month && date1.day === date2.day;
}

function inDateRange(value: CalendarDate, start: CalendarDate | null, end: CalendarDate | null): boolean {
  const toNumber = (date: CalendarDate | null) =>
    date === null ? null : date.year * 10000 + date.month * 100 + date.day;

  return inNumberRange(toNumber(value)!, toNumber(start), toNumber(end));
}

function inNumberRange(value: number, start: number | null, end: number | null): boolean {
  return (start === null || value >= start) && (end === null || value <= end);
}
