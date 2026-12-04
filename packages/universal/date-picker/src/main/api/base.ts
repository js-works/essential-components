import type { I18nAdapter } from './i18n.js';
import type { DatePickerTheme } from './theme.js';

export type { DatePicker, DatePickerCalendarSize, DatePickerConfig, DatePickerProperties, DatePickerSelectionMode };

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

type DatePickerProperties = {
  selectionMode: DatePickerSelectionMode; // what is picked, one, several or a range; 'date' by default
  maxSheetCount: number; // the most sheets side by side (consecutive months, years, …), from 1 to 3, as many as fit; 1 by default
  calendarSize: DatePickerCalendarSize; // the days of the adjacent months: 'minimal' (none) by default, 'default' (to the full weeks), 'maximal' (six weeks)
  accentuateHeader: boolean; // the header in the accent color
  showWeekNumbers: boolean; // the week numbers before the rows
  highlightCurrent: boolean; // today (this month, year) in the accent color
  highlightWeekends: boolean; // the weekend columns tinted (the locale's weekend)
  disableWeekends: boolean; // the weekend days not selectable
  enableCenturyView: boolean; // the decade's title leads to a century view
  minuteStep: number; // the step of the minutes by the arrow keys, from 1 to 60; 1 by default
  minDate: Temporal.PlainDate | null; // the first selectable day; null for none
  maxDate: Temporal.PlainDate | null; // the last selectable day; null for none
};

type DatePickerConfig = Partial<DatePickerProperties> & {
  value?: string; // the value at the start; '' by default
  i18n?: I18nAdapter; // the locale and the texts; en-US and English without one
  theme?: DatePickerTheme; // the look; the design language's by default (`createDatePickerTheme()`)
  styles?: string; // CSS after the picker's own, in its shadow root
  onChange?: (value: string) => void; // after a change by the user (never after `value` or `update`)
};

type DatePicker = {
  value: string; // the selection as text ('2026-12-04', '2026-W49', '2026-12', '2026-Q4', '2026', '14:30', '2026-12-04T14:30'; several comma-separated); '' for none
  update: (properties: Partial<DatePickerProperties>) => void; // changes properties (an undefined key changes nothing)
  resetView: () => void; // back to the month of today
  render: (container: HTMLElement) => void; // into the container's shadow root (the server's, else a new one); renders again by itself after every change
  renderToString: () => string; // the container's content as HTML: a Declarative Shadow DOM template with the styles (server-side rendering)
  destroy: () => void; // stops rendering (the i18n subscription); the shadow root stays
};
