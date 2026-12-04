import type { I18nAdapter } from './i18n.js';

export type {
  DatePickerCalendarSize,
  DatePickerClass,
  DatePickerClassConfig,
  DatePickerElement,
  DatePickerSelectionMode,
};

type DatePickerClassConfig = {
  styles?: string;
  i18n?: I18nAdapter;
};

type DatePickerClass = {
  new(): DatePickerElement;
  readonly prototype: DatePickerElement;
};

type DatePickerSelectionMode =
  | 'date'
  | 'dates'
  | 'dateRange'
  | 'dateTime'
  | 'dateTimeRange'
  | 'time'
  | 'timeRange'
  | 'week'
  | 'weeks'
  | 'weekRange'
  | 'month'
  | 'months'
  | 'monthRange'
  | 'quarter'
  | 'quarters'
  | 'quarterRange'
  | 'year'
  | 'years'
  | 'yearRange';

type DatePickerCalendarSize = 'default' | 'minimal' | 'maximal';

type DatePickerElement = HTMLElement & {
  value: string; // the selection as text ('2026-12-04', '2026-W49', '2026-12', '2026-Q4', '2026', '14:30', '2026-12-04T14:30'; several comma-separated); '' for none
  selectionMode: DatePickerSelectionMode; // what is picked, one, several or a range; 'date' by default
  calendarSize: DatePickerCalendarSize; // the days of the adjacent months: 'minimal' (none) by default, 'default' (to the full weeks), 'maximal' (six weeks)
  accentuateHeader: boolean; // the header in the accent color
  showWeekNumbers: boolean; // the week numbers before the rows
  highlightCurrent: boolean; // today (this month, year) in the accent color
  highlightWeekends: boolean; // the weekend columns tinted (the locale's weekend)
  disableWeekends: boolean; // the weekend days not selectable
  enableCenturyView: boolean; // the decade's title leads to a century view
  minuteStep: number; // the step of the minutes by the arrow keys, from 1 to 60; 1 by default
  minDate: Date | null; // the first selectable day; null for none
  maxDate: Date | null; // the last selectable day; null for none
  resetView: () => void; // back to the month of today
};
