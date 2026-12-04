import type { DatePickerCalendarSize } from '../index.js';

export type {
  Calendar,
  CalendarDate,
  CalendarItem,
  CalendarSheet,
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
};

// A day of a calendar. `month` counts from 0, like `Date`'s.
type CalendarDate = {
  year: number;
  month: number;
  day: number;
};

type CalendarTime = {
  hours: number;
  minutes: number;
};

type BaseItem<T extends string> = {
  type: T;
  name: string;
  current: boolean;
  highlighted: boolean;
  adjacent: boolean;
  disabled: boolean;
  outOfMinMaxRange: boolean;
};

type DayItem = BaseItem<'day'> & {
  year: number;
  month: number;
  day: number;
  weekYear?: number;
  weekNumber?: number;
};

type MonthItem = BaseItem<'month'> & {
  year: number;
  month: number;
};

type YearItem = BaseItem<'year'> & {
  year: number;
};

type DecadeItem = BaseItem<'decade'> & {
  year: number;
};

type BaseSheet<S extends string, T extends BaseItem<string>> = {
  type: S;
  name: string;
  previous: { year: number; month?: number } | null;
  next: { year: number; month?: number } | null;
  columnCount: number;
  highlightedColumns: number[] | null;
  columnNames: string[] | null;
  rowNames: string[] | null;
  items: T[];
};

type MonthSheet = BaseSheet<'month', DayItem>;
type YearSheet = BaseSheet<'year', MonthItem>;
type DecadeSheet = BaseSheet<'decade', YearItem>;
type CenturySheet = BaseSheet<'century', DecadeItem>;

type CalendarSheet = MonthSheet | YearSheet | DecadeSheet | CenturySheet;
type CalendarItem = DayItem | MonthItem | YearItem | DecadeItem;

// The selectable days of every sheet.
type SheetBounds = {
  year: number;
  minDate: CalendarDate | null;
  maxDate: CalendarDate | null;
};

// The sheets of a calendar system, behind which the picker does not know how days are counted.
type Calendar = {
  today: () => CalendarDate;
  formatDate: (date: CalendarDate) => string;
  formatTime: (time: CalendarTime) => string;
  toCalendarDate: (date: Date) => CalendarDate;

  getMonthSheet: (
    params: SheetBounds & {
      month: number;
      selectWeeks: boolean;
      calendarSize: DatePickerCalendarSize;
      showWeekNumbers: boolean;
      highlightWeekends: boolean;
      disableWeekends: boolean;
    },
  ) => MonthSheet;

  getYearSheet: (params: SheetBounds & { selectQuarters: boolean }) => YearSheet;
  getDecadeSheet: (params: SheetBounds) => DecadeSheet;
  getCenturySheet: (params: SheetBounds) => CenturySheet;
};
