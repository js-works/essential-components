import type { Calendar, CalendarItem, CalendarSheet, CalendarTime } from '../core/calendar.js';
import type { CalendarView, TimeSlot, View } from '../core/selection-modes.js';
import { CALENDAR_VIEW_ORDER, SELECTION_MODES } from '../core/selection-modes.js';
import { constant } from '../core/utils.js';
import { formatTime, parseValue } from '../core/value.js';
import type { DatePickerCalendarSize, DatePickerSelectionMode, DatePickerTextKey } from '../index.js';
import type { HtmlText, HtmlValue } from './html.js';
import { attr, html } from './html.js';
import { ARROW_LEFT_ICON, ARROW_RIGHT_ICON } from './icons.js';

export type { DatePickerViewProps };
export { DatePickerView };

// What the view reads on every render.
type DatePickerViewProps = {
  selectionMode: DatePickerSelectionMode;
  accentuateHeader: boolean;
  showWeekNumbers: boolean;
  // The sheets shown: `maxSheetCount`, or fewer where they do not fit.
  sheetCount: number;
  calendarSize: DatePickerCalendarSize;
  highlightCurrent: boolean;
  highlightWeekends: boolean;
  disableWeekends: boolean;
  enableCenturyView: boolean;
  // The step of the minutes' arrow keys: 15 for quarter hours, 60 to keep the minutes at 00.
  minuteStep: number;
  minDate: Temporal.PlainDate | null;
  maxDate: Temporal.PlainDate | null;
};

type DatePickerViewParams = {
  calendar: Calendar;
  getLocale: () => string;
  getText: (key: DatePickerTextKey) => string;
  getProps: () => DatePickerViewProps;
  requestUpdate: () => void;
  // A change by the user (not by `setValue`).
  onChange: () => void;
};

// Everything the cell fills are derived from, worked out once per sheet (see #selectionBounds).
type SelectionBounds = Readonly<{
  hasRange: boolean;
  start: string;
  end: string;
  // Null unless the pointer is proposing a range: one end chosen, the pointer over another selectable cell.
  pendingStart: string | null;
  pendingEnd: string | null;
}>;

// The labels of the header's arrows per view.
const ARROW_TEXTS = constant<Readonly<Record<CalendarSheet['type'], readonly [DatePickerTextKey, DatePickerTextKey]>>>({
  month: ['previousMonth', 'nextMonth'],
  year: ['previousYear', 'nextYear'],
  decade: ['previousDecade', 'nextDecade'],
  century: ['previousCentury', 'nextCentury'],
});

// The wheel's distance (in pixels) of one step of a time box: about a notch of a mouse wheel.
const WHEEL_STEP_DISTANCE = 50;

// How far a key looks for an enabled item (a year of days, for Shift+Page Down past the max. date).
const MAX_KEY_STEPS = 400;

// A wheel's delta in pixels, per `deltaMode` (pixels, lines, pages).
const WHEEL_DELTA_FACTORS = constant([1, 40, 800]);

// The two digit boxes of a time.
type TimePart = 'hours' | 'minutes';

// An item of a sheet, also one not shown: where the keyboard goes.
type Position = {
  type: CalendarItem['type'];
  year: number;
  month?: number;
  day?: number;
};

// The focused element across a render (its `data-focus`; a cell `cell`), and a digit box's selection and draft
// (`null` for none).
type SavedFocus = {
  key: string;
  value: string | null;
  selectionStart: number | null;
  selectionEnd: number | null;
};

// The picker itself: its state (the selection, the view) and its rendering, as HTML (the same for the browser and the
// server): a render replaces the target's markup; the events are handled on the target (see #listen).
class DatePickerView {
  readonly #calendar: Calendar;
  readonly #getLocale: () => string;
  readonly #getText: (key: DatePickerTextKey) => string;
  readonly #getProps: () => DatePickerViewProps;
  readonly #requestUpdate: () => void;
  readonly #onChange: () => void;

  readonly #selection = new Set<string>();
  #year: number;
  #month: number;
  #time1: CalendarTime = { hours: 0, minutes: 0 };
  #time2: CalendarTime = { hours: 0, minutes: 0 };

  #selectionMode: DatePickerSelectionMode = 'date';
  #view: View = 'month';
  // The sheets side by side (`sheetCount`), the first at `#year` and `#month`; none in a time mode.
  #sheets: CalendarSheet[] = [];
  // The items without a cell of their own (see `#hideAdjacentItems`).
  #hiddenItems = new WeakSet<CalendarItem>();
  // Whether a range has both of its ends. Not derivable from the selection's size: a one-day range is a single key,
  // so {A} means "start chosen, waiting for the end" before the second click and "the range A..A" after it.
  #rangeComplete = false;
  // Which cell the pointer is over (see `positionId`). A hovered cell paints a fill like a
  // selected one, so it takes part in the joined-edge adjacency (see #isFilledCell), which CSS cannot express.
  #hoveredId: string | null = null;
  // The mouse wheel's distance not yet turned into a step of a time box (see #renderTimeDigits).
  #wheelDelta = 0;
  // The digit box (`slot:part`) with typed text not yet taken: a render keeps the text.
  #draft: string | null = null;
  // The cell the keyboard is on (see `positionId`): the grid's tab stop while it is on the sheet.
  #activeId: string | null = null;
  readonly #listeningTo = new WeakSet<HTMLElement>();

  constructor(params: DatePickerViewParams) {
    this.#calendar = params.calendar;
    this.#getLocale = params.getLocale;
    this.#getText = params.getText;
    this.#getProps = params.getProps;
    this.#requestUpdate = params.requestUpdate;
    this.#onChange = params.onChange;

    const today = this.#calendar.today();

    this.#year = today.year;
    this.#month = today.month;
  }

  // Replaces the picker's markup. The live region stays, so a change of the sheet is announced; the focused element
  // keeps its focus (a digit box also its selection and its draft).
  render(target: HTMLElement): void {
    this.#listen(target);

    const saved = this.#saveFocus(target);
    const markup = this.#renderDatePicker();
    // The children, not `:scope >`: some DOMs do not match it inside a shadow root.
    const [content, live] = target.children;

    if (!content?.classList.contains('cal-content') || !live?.classList.contains('cal-live')) {
      target.innerHTML = this.#wrap(markup).text;
    } else {
      content.innerHTML = markup.text;

      if (live.textContent !== this.#liveText()) {
        live.textContent = this.#liveText();
      }
    }

    this.#restoreFocus(target, saved);
  }

  // The same markup, without a DOM (server-side rendering).
  renderToString(): string {
    return this.#wrap(this.#renderDatePicker()).text;
  }

  #wrap(markup: HtmlText): HtmlText {
    return html`<div class="cal-content">${markup}</div><div class="cal-live" aria-live="polite" aria-atomic="true">${this.#liveText()}</div>`;
  }

  // The sheet's name, announced when it changes; none in a time mode.
  #liveText(): string {
    return this.#sheets.map((sheet) => sheet.name).join(', ');
  }

  getValue(): string {
    this.#syncSelectionMode();

    const keys = [...this.#selection].sort();
    const { kind, selectType } = SELECTION_MODES[this.#selectionMode];

    if (kind === 'time') {
      return selectType === 'single'
        ? formatTime(this.#time1)
        : `${formatTime(this.#time1)},${formatTime(this.#time2)}`;
    }

    if (keys.length === 0) {
      return '';
    }

    if (kind === 'calendar+time') {
      const start = `${keys[0]}T${formatTime(this.#time1)}`;

      return this.#rangeComplete ? `${start},${keys.at(-1)}T${formatTime(this.#time2)}` : start;
    }

    // A complete one-day range reports both ends ("A,A"), unlike a start still waiting for its end.
    return this.#rangeComplete && keys.length === 1 ? `${keys[0]},${keys[0]}` : keys.join(',');
  }

  // The parts of the value that are invalid for the selection mode are left out; the view shows the first key's month
  // (or year).
  setValue(value: string): void {
    this.#syncSelectionMode();
    this.#selection.clear();
    this.#rangeComplete = false;

    const { kind, selectType } = SELECTION_MODES[this.#selectionMode];
    const { keys, times } = parseValue(this.#selectionMode, value);

    for (const key of keys) {
      this.#selection.add(key);
    }

    if (kind !== 'calendar') {
      this.#time1 = times[0] ?? { hours: 0, minutes: 0 };
      this.#time2 = times[1] ?? { hours: 0, minutes: 0 };
    }

    if (selectType === 'range') {
      this.#rangeComplete = keys.length === 2;
    }

    const first = keys[0];

    if (first !== undefined) {
      this.#year = Number(first.slice(0, 4));

      const month = /^\d{4}-(\d{2})(?:-|$)/.exec(first)?.[1];
      const week = /^\d{4}-W(\d{2})$/.exec(first)?.[1];

      if (month !== undefined) {
        this.#month = Number(month);
      } else if (week !== undefined) {
        // The month of the week's middle, near enough (the week of January 4th is week 1).
        this.#month = Temporal.PlainDate.from({ year: this.#year, month: 1, day: 4 }).add({ weeks: Number(week) - 1 })
          .month;
      }
    }

    this.#requestUpdate();
  }

  resetView(): void {
    const today = this.#calendar.today();

    this.#year = today.year;
    this.#month = today.month;
    this.#view = SELECTION_MODES[this.#selectionMode].initialView;
    this.#requestUpdate();
  }

  // A new selection mode starts empty, in its own first view. No `onChange`: the app changed the mode itself.
  #syncSelectionMode(): void {
    const { selectionMode } = this.#getProps();

    if (selectionMode === this.#selectionMode) {
      return;
    }

    this.#selectionMode = selectionMode;
    this.#selection.clear();
    this.#rangeComplete = false;
    this.#hoveredId = null;
    this.#view = SELECTION_MODES[selectionMode].initialView;
    this.#time1 = { hours: 0, minutes: 0 };
    this.#time2 = { hours: 0, minutes: 0 };
  }

  #getTime(type: TimeSlot): CalendarTime {
    return type === 'time1' ? this.#time1 : this.#time2;
  }

  #setTime(type: TimeSlot, hours: number | null, minutes: number | null): void {
    const old = this.#getTime(type);
    const time = { hours: hours ?? old.hours, minutes: minutes ?? old.minutes };

    if (type === 'time1') {
      this.#time1 = time;
    } else {
      this.#time2 = time;
    }
  }

  #setView(view: View): void {
    // The sheet changes under the pointer: a stale index would mark the wrong cell as filled, and `mouseover` comes
    // only with the next move.
    this.#hoveredId = null;
    this.#view = view;
    this.#requestUpdate();
  }

  #onParentClick = () => {
    const index = CALENDAR_VIEW_ORDER.indexOf(this.#view as CalendarView);
    const parent = index < 0 ? undefined : CALENDAR_VIEW_ORDER[index + 1];

    if (parent !== undefined) {
      this.#setView(parent);
    }
  };

  // By one sheet, also when several are shown; the last one's arrow says whether there is one more.
  #onNextClick = () => {
    const next = this.#sheets.at(-1)?.next ? this.#sheets[0]?.next : null;

    if (next) {
      this.#year = next.year;
      this.#month = next.month ?? this.#month;
      this.#setView(this.#view);
    }
  };

  #onPreviousClick = () => {
    const previous = this.#sheets[0]?.previous;

    if (previous) {
      this.#year = previous.year;
      this.#month = previous.month ?? this.#month;
      this.#setView(this.#view);
    }
  };

  #onItemClick(item: CalendarItem): void {
    const { selectType, initialView } = SELECTION_MODES[this.#selectionMode];
    const key = getSelectionKey(item, this.#selectionMode);
    const selected = this.#selection.has(key);

    // Above the mode's own view, a click goes down a level.
    if (this.#view !== initialView) {
      const index = CALENDAR_VIEW_ORDER.indexOf(this.#view as CalendarView);
      const child = index < 1 ? undefined : CALENDAR_VIEW_ORDER[index - 1];

      if (child !== undefined) {
        this.#year = item.year;

        if (item.type === 'day' || item.type === 'month') {
          this.#month = item.month;
        }

        this.#setView(child);
      }

      return;
    }

    if (selectType === 'single') {
      this.#selection.clear();

      if (!selected) {
        this.#selection.add(key);
      }
    } else if (selectType === 'multi') {
      if (selected) {
        this.#selection.delete(key);
      } else {
        this.#selection.add(key);
      }
    } else if (this.#rangeComplete) {
      // A finished range: a click on the day of a one-day range clears it, any other click starts a new range there.
      const clearsOneDayRange = selected && this.#selection.size === 1;

      this.#selection.clear();
      this.#rangeComplete = false;

      if (!clearsOneDayRange) {
        this.#selection.add(key);
      }
    } else if (this.#selection.size === 0) {
      this.#selection.add(key);
    } else {
      // The second click closes the range, also on the start itself: a one-day range.
      this.#selection.add(key);
      this.#rangeComplete = true;
    }

    this.#requestUpdate();
    this.#onChange();
  }

  #renderDatePicker(): HtmlText {
    this.#syncSelectionMode();

    const props = this.#getProps();

    this.#sheets = Array.from({ length: props.sheetCount }, (_, offset) => {
      const { year, month } = this.#sheetPosition(offset);

      return this.#sheetAt(year, month);
    }).filter((sheet) => sheet !== null);

    this.#hideAdjacentItems(props);

    return this.#sheets.length === 0 ? this.#renderTimeView(props) : this.#renderCalendarView(this.#sheets, props);
  }

  // The adjacent items (of the months, years, decades before and after a sheet's own) are empty in the 'minimal' size,
  // and between two sheets, where the neighbouring sheet shows them (no item twice); the outer edges keep them.
  #hideAdjacentItems(props: DatePickerViewProps): void {
    this.#hiddenItems = new WeakSet();

    this.#sheets.forEach((sheet, index) => {
      const own = sheet.items.find((item) => !item.adjacent);

      for (const item of sheet.items) {
        const before = own !== undefined && positionId(item) < positionId(own);

        if (
          item.adjacent
          && (props.calendarSize === 'minimal' || (before ? index > 0 : index < this.#sheets.length - 1))
        ) {
          this.#hiddenItems.add(item);
        }
      }
    });
  }

  // Whether an item has a cell of its own.
  #isShown(item: CalendarItem): boolean {
    return !this.#hiddenItems.has(item);
  }

  // The sheet of the view at a position, shown or not (the keyboard asks one not shown whether an item is enabled).
  #sheetAt(year: number, month: number): CalendarSheet | null {
    const props = this.#getProps();
    const mode = props.selectionMode;
    const at = { year, minDate: props.minDate, maxDate: props.maxDate };

    return this.#view === 'month'
      ? this.#calendar.getMonthSheet({
        ...at,
        month,
        showWeekNumbers: props.showWeekNumbers,
        highlightWeekends: props.highlightWeekends,
        disableWeekends: props.disableWeekends,
        selectWeeks: mode === 'week' || mode === 'weeks' || mode === 'weekRange',
        calendarSize: props.calendarSize,
      })
      : this.#view === 'year'
      ? this.#calendar.getYearSheet({
        ...at,
        selectQuarters: mode === 'quarter' || mode === 'quarters' || mode === 'quarterRange',
      })
      : this.#view === 'decade'
      ? this.#calendar.getDecadeSheet(at)
      : this.#view === 'century'
      ? this.#calendar.getCenturySheet(at)
      : null;
  }

  // Whether the item at a position can be chosen: its own sheet's (not an adjacent one), also off the shown sheets.
  #isEnabled(position: Position, sheets: Map<string, CalendarSheet | null>): boolean {
    const id = positionId(position);
    const sheetKey = `${position.year}:${position.month ?? 1}`;

    if (!sheets.has(sheetKey)) {
      sheets.set(sheetKey, this.#sheetAt(position.year, position.month ?? 1));
    }

    const item = sheets.get(sheetKey)?.items.find((each) => !each.adjacent && positionId(each) === id);

    return item !== undefined && !item.disabled;
  }

  // The position of the sheet `offset` sheets after the first (`#year`, `#month`) in the view.
  #sheetPosition(offset: number): { year: number; month: number } {
    if (this.#view === 'month') {
      const { year, month } = Temporal.PlainYearMonth.from({ year: this.#year, month: this.#month }).add({
        months: offset,
      });

      return { year, month };
    }

    const years = this.#view === 'decade' ? 10 : this.#view === 'century' ? 100 : 1;

    return { year: this.#year + offset * years, month: this.#month };
  }

  // The sheets side by side (wrapping where there is no room), each with its header; a mode with a time has its time
  // rows under them.
  #renderCalendarView(sheets: readonly CalendarSheet[], props: DatePickerViewProps): HtmlText {
    const { kind } = SELECTION_MODES[props.selectionMode];
    const tabStop = this.#tabStop(sheets);

    return html`<div class="cal-base cal-view--${this.#view}"><div class="cal-panes">${
      sheets.map((sheet, index) =>
        html`<div class="cal-pane">${this.#renderSheetHeader(sheet, index, props)}${
          this.#renderSheet(sheet, index, props, tabStop)
        }</div>`
      )
    }</div>${kind === 'calendar' ? null : this.#renderTimeRows(props)}</div>`;
  }

  // A time mode: only its rows, with larger boxes.
  #renderTimeView(props: DatePickerViewProps): HtmlText {
    return html`<div class="cal-base cal-view--time">${this.#renderTimeRows(props)}</div>`;
  }

  // A row per time: a range "From" and "To", a date with its time "Time", a time alone none. The rows can be used
  // before a date is chosen: the time is kept and enters the value with the date.
  #renderTimeRows(props: DatePickerViewProps): HtmlText {
    const { kind, selectType } = SELECTION_MODES[props.selectionMode];

    const sideBySide = kind === 'calendar+time' && selectType === 'range';

    // `shown`: the label on screen; else only for assistive tech. Side by side, each time has its date small below it
    // (the label until the date is chosen), so it is clear which time belongs to which date.
    const row = (slot: TimeSlot, label: string | null, shown: boolean) =>
      html`<div class="cal-time-row" role="group"${attr('aria-label', label)}>${
        label === null || !shown ? null : html`<div class="cal-time-label">${label}</div>`
      }${this.#renderTimeSelector(slot)}${
        sideBySide ? html`<div class="cal-time-date">${this.#formatSlotDate(slot) ?? label}</div>` : null
      }</div>`;

    // Under a sheet: smaller boxes and AM/PM horizontal; a range's two side by side with a dash between, their dates
    // below instead of labels (they fit with AM/PM).
    const classes = classMap({
      'cal-time-rows': true,
      'cal-time-rows--compact': kind === 'calendar+time',
      'cal-time-rows--side-by-side': sideBySide,
    });

    return html`<div class="${classes}">${
      selectType === 'range'
        ? [
          row('time1', this.#getText('timeFrom'), !sideBySide),
          sideBySide ? html`<div class="cal-time-range-dash" aria-hidden="true">–</div>` : null,
          row('time2', this.#getText('timeTo'), !sideBySide),
        ]
        : row('time1', kind === 'calendar+time' ? this.#getText('time') : null, true)
    }</div>`;
  }

  // The date a time belongs to: the first of the selection, a range's second once it is complete; `null` before.
  #formatSlotDate(slot: TimeSlot): string | null {
    const keys = [...this.#selection].sort();
    const key = slot === 'time1' ? keys[0] : this.#rangeComplete ? keys.at(-1) : undefined;

    return key === undefined || !/^\d{4}-\d{2}-\d{2}$/.test(key)
      ? null
      : this.#calendar.formatDate(Temporal.PlainDate.from(key));
  }

  // Buttons: the arrows on the first and the last sheet (an empty place on the others), a title on each. An arrow without
  // a sheet there, and the title of the top view, are `aria-disabled` (they keep their focus).
  #renderSheetHeader(sheet: CalendarSheet, sheetIndex: number, props: DatePickerViewProps): HtmlText {
    const parentViewDisabled = this.#view === 'century' || (this.#view === 'decade' && !props.enableCenturyView);
    const [previousText, nextText] = ARROW_TEXTS[sheet.type];
    const first = sheetIndex === 0;
    const last = sheetIndex === this.#sheets.length - 1;
    const previous = first && !!sheet.previous;
    const next = last && !!sheet.next;
    const headerClasses = classMap({ 'cal-header': true, 'cal-header--accentuated': props.accentuateHeader });
    const previousClasses = classMap({ 'cal-prev': true, 'cal-prev--disabled': !previous });
    const titleClasses = classMap({ 'cal-title': true, 'cal-title--disabled': parentViewDisabled });
    const nextClasses = classMap({ 'cal-next': true, 'cal-next--disabled': !next });

    const button = (classes: string, focus: string, enabled: boolean, label: string | null, content: HtmlValue) =>
      html`<button type="button" class="${classes}" data-focus="${focus}"${
        attr('data-action', enabled ? focus.replace(/:.*/, '') : null)
      }${attr('aria-disabled', enabled ? null : 'true')}${attr('aria-label', label)}${
        attr('id', focus.startsWith('parent') ? `cal-title-${sheetIndex}` : null)
      } data-sheet="${sheetIndex}">${content}</button>`;

    // The place of an arrow that is on another sheet: the same width, so the titles stay centred.
    const empty = (classes: string, icon: HtmlText) => html`<span class="${classes}" aria-hidden="true">${icon}</span>`;

    return html`<div class="${headerClasses}">${
      first
        ? button(previousClasses, 'previous', previous, this.#getText(previousText), ARROW_LEFT_ICON)
        : empty(previousClasses, ARROW_LEFT_ICON)
    }${button(titleClasses, `parent:${sheetIndex}`, !parentViewDisabled, null, sheet.name)}${
      last
        ? button(nextClasses, 'next', next, this.#getText(nextText), ARROW_RIGHT_ICON)
        : empty(nextClasses, ARROW_RIGHT_ICON)
    }</div>`;
  }

  // A grid (WAI-ARIA's date picker) per sheet: rows of `display: contents`, so the CSS grid stays one.
  #renderSheet(sheet: CalendarSheet, sheetIndex: number, props: DatePickerViewProps, tabStop: string | null): HtmlText {
    const hasRowNames = !!sheet.rowNames?.length;
    const columns = `${hasRowNames ? 'min-content ' : ''}repeat(${sheet.columnCount}, 1fr)`;
    const { selectType } = SELECTION_MODES[props.selectionMode];

    // A value only known at run time: the real property, inline.
    return html`<div class="cal-sheet" role="grid" aria-labelledby="cal-title-${sheetIndex}"${
      attr('aria-multiselectable', selectType === 'single' ? null : 'true')
    } style="grid-template-columns: ${columns};">${this.#renderTableHead(sheet)}${
      this.#renderTableBody(sheet, sheetIndex, props, tabStop)
    }</div>`;
  }

  #renderTableHead(sheet: CalendarSheet): HtmlText | null {
    if (!sheet.columnNames?.length) {
      return null;
    }

    const cells = sheet.columnNames.map((name, index) => {
      const classes = classMap({
        'cal-meta-cell': true,
        'cal-column-name': true,
        'cal-column-name--highlighted': sheet.highlightedColumns?.includes(index),
      });

      return html`<div class="${classes}" role="columnheader"${
        attr('aria-label', sheet.columnLabels?.[index])
      }>${name}</div>`;
    });

    const weekColumn = sheet.rowNames?.length
      ? html`<div class="cal-meta-cell" role="columnheader" aria-label="${this.#getText('weekNumber')}"></div>`
      : null;

    return html`<div class="cal-row" role="row">${weekColumn}${cells}</div>`;
  }

  #renderTableBody(
    sheet: CalendarSheet,
    sheetIndex: number,
    props: DatePickerViewProps,
    tabStop: string | null,
  ): HtmlText[] {
    const rowNames = sheet.rowNames ?? [];
    const rows: HtmlText[] = [];
    // Which cells carry a fill, for the whole sheet at once: each cell needs to know about its neighbours, so where
    // two filled cells touch, the shared edge is squared off and a run of them reads as one region.
    const bounds = this.#selectionBounds();
    const filled = sheet.items.map((_, index) => this.#isFilledCell(sheet, index, bounds));

    for (let start = 0; start < sheet.items.length; start += sheet.columnCount) {
      const rowName = rowNames[start / sheet.columnCount];

      const cells = sheet.items.slice(start, start + sheet.columnCount).map((item, offset) =>
        this.#renderTableCell(item, sheet, sheetIndex, props, start + offset, filled, bounds, tabStop)
      );

      rows.push(
        html`<div class="cal-row" role="row">${
          rowName === undefined ? null : html`<div class="cal-meta-cell cal-row-name" role="rowheader">${rowName}</div>`
        }${cells}</div>`,
      );
    }

    return rows;
  }

  // The one cell in the tab order of all sheets (its `positionId`): the keyboard's, else the first selected, else the
  // one of the sheet the user came from (the month in the year view), else today's, else the first enabled, else the
  // first.
  #tabStop(sheets: readonly CalendarSheet[]): string | null {
    const items = itemsOf(sheets).filter((item) => this.#isShown(item));
    const enabled = items.filter((item) => !item.disabled);

    // Never a disabled item (a selected weekend, today past the max.), unless every one is: the grid keeps a tab stop.
    const found = enabled.find((item) => positionId(item) === this.#activeId)
      ?? enabled.find((item) => this.#selection.has(getSelectionKey(item, this.#selectionMode)))
      ?? enabled.find((item) => this.#isViewPosition(item))
      ?? enabled.find((item) => item.current)
      ?? enabled[0]
      ?? items[0];

    return found === undefined ? null : positionId(found);
  }

  // Every bound the fills depend on, once per render. `pending` is the range the pointer is proposing: with one end
  // chosen, hovering another cell previews the range those two would make.
  #selectionBounds(): SelectionBounds {
    const { selectType } = SELECTION_MODES[this.#selectionMode];
    const sorted = [...this.#selection].sort();
    const start = sorted[0] ?? '';
    const end = sorted[1] ?? start;
    const hasRange = selectType === 'range' && sorted.length > 0;
    let pendingStart: string | null = null;
    let pendingEnd: string | null = null;

    if (hasRange && !this.#rangeComplete && this.#hoveredId !== null) {
      const hovered = itemsOf(this.#sheets).find((item) => positionId(item) === this.#hoveredId);

      if (hovered && !hovered.disabled) {
        const hoveredKey = getSelectionKey(hovered, this.#selectionMode);
        const before = hoveredKey < start;

        pendingStart = before ? hoveredKey : start;
        pendingEnd = before ? start : hoveredKey;
      }
    }

    return { hasRange, start, end, pendingStart, pendingEnd };
  }

  // Whether the cell at `index` paints a fill. What doesn't render as a real cell (an adjacent day of the 'minimal'
  // size, an empty placeholder) is not filled: a gap breaks a run.
  #isFilledCell(sheet: CalendarSheet, index: number, bounds: SelectionBounds): boolean {
    const item = sheet.items[index];

    if (!item || !this.#isShown(item)) {
      return false;
    }

    if (positionId(item) === this.#hoveredId && !item.disabled) {
      return true;
    }

    const key = getSelectionKey(item, this.#selectionMode);

    return this.#selection.has(key)
      || (bounds.hasRange && key >= bounds.start && key <= bounds.end)
      || (bounds.pendingStart !== null && bounds.pendingEnd !== null && key >= bounds.pendingStart
        && key <= bounds.pendingEnd);
  }

  // Whether an item of a view above the days holds the sheet's position (`#year`, `#month`).
  #isViewPosition(item: CalendarItem): boolean {
    const months = this.#selectionMode.startsWith('quarter') ? 3 : 1;

    return item.type === 'month'
      ? item.year === this.#year && item.month <= this.#month && this.#month < item.month + months
      : item.type === 'year'
      ? item.year === this.#year
      : item.type === 'decade' && item.year <= this.#year && this.#year < item.year + 10;
  }

  #renderTableCell(
    item: CalendarItem,
    sheet: CalendarSheet,
    sheetIndex: number,
    props: DatePickerViewProps,
    index: number,
    filled: boolean[],
    bounds: SelectionBounds,
    tabStopId: string | null,
  ): HtmlText {
    const tabStop = positionId(item) === tabStopId;

    if (!this.#isShown(item)) {
      const highlighted = sheet.highlightedColumns?.includes(index % sheet.columnCount);

      return html`<div role="gridcell"${attr('class', highlighted ? 'cal-cell--highlighted' : null)}></div>`;
    }

    const key = getSelectionKey(item, this.#selectionMode);
    const inRange = bounds.hasRange && key >= bounds.start && key <= bounds.end;

    const classes = classMap({
      'cal-cell': true,
      'cal-cell--current': props.highlightCurrent && item.current,
      'cal-cell--disabled': item.disabled,
      'cal-cell--adjacent': item.adjacent,
      'cal-cell--highlighted': item.highlighted,
      'cal-cell--selected': this.#selection.has(key),
      'cal-cell--in-selection-range': inRange,
      'cal-cell--in-pending-range': bounds.pendingStart !== null && bounds.pendingEnd !== null
        && key >= bounds.pendingStart && key <= bounds.pendingEnd,
      ...this.#joinedEdgeClasses(sheet, index, filled),
    });

    // A disabled cell has no action (no click, no hover), but the keyboard reaches it.
    return html`<div class="${classes}" role="gridcell" tabindex="${
      tabStop ? 0 : -1
    }" aria-label="${item.label}" aria-selected="${String(this.#selection.has(key) || inRange)}"${
      attr('aria-disabled', item.disabled ? 'true' : null)
    }${attr('aria-current', item.current ? 'date' : null)}${
      attr('data-focus', tabStop ? 'cell' : null)
    } data-sheet="${sheetIndex}" data-index="${index}"${
      attr('data-action', item.disabled ? null : 'item')
    }><div class="cal-cell-text">${
      // A month (or quarter) with its year small above it; the sheet's name is that year.
      item.type === 'month' ? html`<div class="cal-cell-year">${sheet.name}</div>` : null}${item.name}</div></div>`;
  }

  // Where a key moves from a cell (WAI-ARIA's date picker): the arrows by one item (left and right flipped right to
  // left), Home and End to the row's ends, Page Up and Page Down by a sheet (with Shift a year in the month view);
  // Enter and Space select. Across the sheet's edge the sheet follows, unless there is none (`previous`, `next`).
  #onCellKey(event: KeyboardEvent, cell: HTMLElement): void {
    const sheet = this.#sheets[Number(cell.dataset['sheet'])];
    const index = Number(cell.dataset['index']);
    const item = sheet?.items[index];

    if (sheet === undefined || item === undefined || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }

    const columns = sheet.columnCount;
    const forward = getComputedStyle(cell).direction === 'rtl' ? -1 : 1;
    const rowStart = index - (index % columns);
    const shownInRow = sheet.items.slice(rowStart, rowStart + columns).filter((each) => this.#isShown(each));
    const quarters = this.#selectionMode.startsWith('quarter');

    const enabledInRow = shownInRow.filter((each) => !each.disabled);

    // An arrow skips disabled items (a weekend) in its direction; a page goes back towards the start from one (to the
    // max. date, to the Friday). None found: no move.
    const step = (units: number): Position | undefined => this.#nextEnabled(item, units, units, quarters);
    const page = (direction: 1 | -1): Position | undefined =>
      this.#nextEnabled(shiftSheet(item, direction, event.shiftKey), 0, -direction, quarters);

    const moves: Readonly<Record<string, () => Position | undefined>> = {
      ArrowLeft: () => step(-forward),
      ArrowRight: () => step(forward),
      ArrowUp: () => step(-columns),
      ArrowDown: () => step(columns),
      Home: () => enabledInRow[0],
      End: () => enabledInRow.at(-1),
      PageUp: () => page(-1),
      PageDown: () => page(1),
    };

    const target = moves[event.key]?.();

    if (target !== undefined) {
      event.preventDefault();
      this.#moveTo(target);
    } else if ((event.key === 'Enter' || event.key === ' ') && !item.disabled) {
      event.preventDefault();
      this.#onItemClick(item);
    }
  }

  // The first enabled item from `from` shifted by `first`, then by `units` at a time; none within `MAX_KEY_STEPS`
  // (past the min. or max., or a column of disabled weekends): `undefined`. Each sheet asked is built once.
  #nextEnabled(from: Position, first: number, units: number, quarters: boolean): Position | undefined {
    const sheets = new Map<string, CalendarSheet | null>();
    let position = first === 0 ? from : shiftItem(from, first, quarters);

    for (let count = 0; count < MAX_KEY_STEPS; count++) {
      if (this.#isEnabled(position, sheets)) {
        return position;
      }

      position = shiftItem(position, units, quarters);
    }

    return undefined;
  }

  // Off the sheets, they follow by as few sheets as needed: the target is then on the first sheet (going back) or the
  // last (going on). Not past the min. or max. (no `previous`, `next`).
  #moveTo(target: Position): void {
    const id = positionId(target);
    const items = itemsOf(this.#sheets);

    if (!items.some((item) => this.#isShown(item) && positionId(item) === id)) {
      const first = items.find((item) => !item.adjacent) ?? items[0];
      const before = first !== undefined && id < positionId(first);

      if ((before ? this.#sheets[0]?.previous : this.#sheets.at(-1)?.next) == null) {
        return;
      }

      this.#year = target.year;
      this.#month = target.month ?? this.#month;

      if (!before) {
        const { year, month } = this.#sheetPosition(1 - this.#sheets.length);

        this.#year = year;
        this.#month = month;
      }

      this.#hoveredId = null;
    }

    this.#activeId = id;
    this.#requestUpdate();
  }

  #setHovered(id: string | null): void {
    if (this.#hoveredId !== id) {
      this.#hoveredId = id;
      this.#requestUpdate();
    }
  }

  // The edges of a filled cell that touch another filled one, so their corners can be squared off. Named for the
  // logical axes: the grid flips in a right-to-left locale, and the CSS uses logical corners to match.
  #joinedEdgeClasses(sheet: CalendarSheet, index: number, filled: boolean[]): Record<string, boolean> {
    if (!filled[index]) {
      return {};
    }

    const column = index % sheet.columnCount;

    return {
      // Guarded by the column: the last cell of a row is next to the first of the next one only in the DOM.
      'cal-cell--joined-inline-start': column > 0 && !!filled[index - 1],
      'cal-cell--joined-inline-end': column < sheet.columnCount - 1 && !!filled[index + 1],
      'cal-cell--joined-block-start': !!filled[index - sheet.columnCount],
      'cal-cell--joined-block-end': !!filled[index + sheet.columnCount],
    };
  }

  // The time as two digit boxes (hour, minute), Material's digital input, and an AM/PM switch where the locale uses a
  // 12-hour clock. What they do: `#typeTime`, `#stepTime`, `#onClick` (AM/PM).
  #renderTimeSelector(slot: TimeSlot): HtmlText {
    const time = this.#getTime(slot);
    const twelveHour = uses12HourClock(this.#getLocale());

    const meridiem = !twelveHour
      ? null
      : html`<div class="cal-time-meridiem" role="group" aria-label="${this.#getText('timeMeridiem')}">${
        dayPeriodNames(this.#getLocale()).map((label, index) => {
          const selected = (time.hours >= 12 ? 1 : 0) === index;
          const classes = classMap({
            'cal-time-meridiem-option': true,
            'cal-time-meridiem-option--selected': selected,
          });

          return html`<button type="button" class="${classes}" aria-pressed="${String(selected)}"${
            attr('data-action', selected ? null : 'meridiem')
          } data-slot="${slot}" data-index="${index}" data-focus="${slot}:meridiem:${index}">${label}</button>`;
        })
      }</div>`;

    return html`<div class="cal-time-selector">${
      this.#renderTimeDigits(slot, 'hours', this.#getText('timeHour'), hourText(time.hours, twelveHour))
    }<div class="cal-time-separator">:</div>${
      this.#renderTimeDigits(slot, 'minutes', this.#getText('timeMinute'), twoDigits(time.minutes))
    }${meridiem}</div>`;
  }

  #renderTimeDigits(slot: TimeSlot, part: TimePart, label: string, text: string): HtmlText {
    return html`<input class="cal-time-digits" type="text" inputmode="numeric" maxlength="2" autocomplete="off" aria-label="${label}" value="${text}" data-slot="${slot}" data-part="${part}" data-focus="${slot}:${part}">`;
  }

  // A typed number of a box: the time changes and the box's new text is returned; `null` for a number out of range.
  // A typed hour of a 12-hour clock (1 to 12) keeps the time's half of the day: "3" in the afternoon is 15:00.
  #typeTime(slot: TimeSlot, part: TimePart, number: number): string | null {
    const time = this.#getTime(slot);
    const twelveHour = uses12HourClock(this.#getLocale());

    if (part === 'minutes') {
      if (number > 59) {
        return null;
      }

      this.#changeTime(slot, time.hours, number);

      return twoDigits(number);
    }

    const hours = twelveHour
      ? (number >= 1 && number <= 12 ? (number % 12) + (time.hours >= 12 ? 12 : 0) : null)
      : (number >= 0 && number <= 23 ? number : null);

    if (hours === null) {
      return null;
    }

    this.#changeTime(slot, hours, time.minutes);

    return hourText(hours, twelveHour);
  }

  // One step up or down; both ends wrap, the minutes by the minute step, to the next value on its grid (also from a
  // minute off it).
  #stepTime(slot: TimeSlot, part: TimePart, direction: 1 | -1): void {
    const time = this.#getTime(slot);

    if (part === 'hours') {
      this.#changeTime(slot, (time.hours + direction + 24) % 24, time.minutes);

      return;
    }

    const minuteStep = normalizeMinuteStep(this.#getProps().minuteStep);

    const grid = direction > 0
      ? (Math.floor(time.minutes / minuteStep) + 1) * minuteStep
      : (Math.ceil(time.minutes / minuteStep) - 1) * minuteStep;

    this.#changeTime(slot, time.hours, grid >= 60 ? 0 : grid < 0 ? Math.floor(59 / minuteStep) * minuteStep : grid);
  }

  #changeTime(slot: TimeSlot, hours: number, minutes: number): void {
    this.#draft = null;
    this.#setTime(slot, hours, minutes);
    this.#requestUpdate();
    this.#onChange();
  }

  // One listener per kind of event on the target, for every render: each render replaces the markup, the listeners
  // stay. The elements say what they are by `data-action` (and `data-index`, `data-slot`, `data-part`).
  #listen(target: HTMLElement): void {
    if (this.#listeningTo.has(target)) {
      return;
    }

    this.#listeningTo.add(target);
    target.addEventListener('click', this.#onClick);
    // `mouseover` bubbles: the cell under the pointer, or none (a gap, a disabled cell, the header).
    target.addEventListener('mouseover', (event) => {
      const item = this.#itemOf(closest(event, '[data-action="item"]'));

      this.#setHovered(item === undefined ? null : positionId(item));
    });
    target.addEventListener('mouseleave', () => this.#setHovered(null));
    // A focused cell is the keyboard's (a click focuses it too), and the tab stop. Moved in place, not by a render: a
    // click focuses on mouse down, and a render then would replace the cell before the click (which would be lost).
    target.addEventListener('focusin', (event) => {
      const cell = closest(event, '[role="gridcell"][data-index]');
      const item = this.#itemOf(cell);

      if (cell !== null && item !== undefined && positionId(item) !== this.#activeId) {
        this.#activeId = positionId(item);

        for (const each of target.querySelectorAll<HTMLElement>('[role="gridcell"][tabindex="0"]')) {
          each.tabIndex = -1;
          delete each.dataset['focus'];
        }

        cell.tabIndex = 0;
        cell.dataset['focus'] = 'cell';
      }

      digitBox(event)?.select();
    });
    // Digits only, also pasted or dropped (a drop's text is in its `dataTransfer`); deleting stays possible.
    target.addEventListener('beforeinput', (event) => {
      const { data, dataTransfer } = event;
      const inserted = data ?? dataTransfer?.getData('text/plain') ?? '';

      if (digitBox(event) !== null && /\D/.test(inserted)) {
        event.preventDefault();
      }
    });
    // Typed and not yet taken: a render keeps it (see `render`).
    target.addEventListener('input', (event) => {
      const box = digitBox(event);

      this.#draft = box === null ? this.#draft : (box.dataset['focus'] ?? null);
    });
    // Taken on `change` (Enter or leaving the box); an invalid number puts the old text back.
    target.addEventListener('change', (event) => {
      const box = digitBox(event);

      if (box === null) {
        return;
      }

      const { slot, part } = boxOf(box);
      const typed = box.value.trim();
      const text = /^\d{1,2}$/.test(typed) ? this.#typeTime(slot, part, Number(typed)) : null;

      this.#draft = null;
      box.value = text ?? box.defaultValue;
    });
    target.addEventListener('keydown', (event) => {
      const cell = closest(event, '[role="gridcell"][data-index]');

      if (cell !== null) {
        this.#onCellKey(event, cell);

        return;
      }

      const box = digitBox(event);
      const { key, altKey, ctrlKey, metaKey } = event;

      if (box !== null && (key === 'ArrowUp' || key === 'ArrowDown') && !altKey && !ctrlKey && !metaKey) {
        event.preventDefault();
        this.#stepTime(boxOf(box).slot, boxOf(box).part, key === 'ArrowUp' ? 1 : -1);
      }
    });
    // Only while the box has the focus: scrolling the page over the picker never changes the time. A step per
    // `WHEEL_STEP_DISTANCE` (a notch of a mouse wheel; a trackpad sends many small deltas); up raises the value.
    target.addEventListener('wheel', (event) => {
      const box = digitBox(event);

      if (box === null || !box.matches(':focus')) {
        this.#wheelDelta = 0;

        return;
      }

      event.preventDefault();
      this.#wheelDelta += event.deltaY * (WHEEL_DELTA_FACTORS[event.deltaMode] ?? 1);

      if (Math.abs(this.#wheelDelta) >= WHEEL_STEP_DISTANCE) {
        this.#stepTime(boxOf(box).slot, boxOf(box).part, this.#wheelDelta < 0 ? 1 : -1);
        this.#wheelDelta = 0;
      }
    }, { passive: false });
  }

  #onClick = (event: Event) => {
    const element = closest(event, '[data-action]');
    const action = element?.dataset['action'];
    const index = Number(element?.dataset['index']);

    if (action === 'previous') {
      this.#onPreviousClick();
    } else if (action === 'next') {
      this.#onNextClick();
    } else if (action === 'parent') {
      // From the sheet whose title it is: its position goes up.
      const { year, month } = this.#sheetPosition(Number(element?.dataset['sheet']));

      this.#year = year;
      this.#month = month;
      this.#onParentClick();
    } else if (action === 'item') {
      const item = this.#itemOf(element);

      if (item !== undefined) {
        this.#onItemClick(item);
      }
    } else if (action === 'meridiem' && element !== null) {
      // Keeps the hour within its half and swaps the half: PM at 9 am is 21:00.
      const slot = element.dataset['slot'] === 'time2' ? 'time2' : 'time1';
      const time = this.#getTime(slot);

      this.#changeTime(slot, (time.hours % 12) + index * 12, time.minutes);
    }
  };

  // The item of a cell (`data-sheet`, `data-index`).
  #itemOf(cell: HTMLElement | null | undefined): CalendarItem | undefined {
    return cell == null ? undefined : this.#sheets[Number(cell.dataset['sheet'])]?.items[Number(cell.dataset['index'])];
  }

  // The focused element (by its `data-focus`; any cell is `cell`, the grid's tab stop after the render), and a digit
  // box's selection and draft, to put back after a render.
  #saveFocus(target: HTMLElement): SavedFocus | null {
    const root = target.getRootNode() as Document | ShadowRoot;
    const active = root.activeElement;

    if (!(active instanceof HTMLElement) || !target.contains(active)) {
      return null;
    }

    const key = active.getAttribute('role') === 'gridcell' ? 'cell' : active.dataset['focus'];
    const input = active instanceof HTMLInputElement ? active : null;

    return key === undefined ? null : {
      key,
      value: input !== null && this.#draft === key ? input.value : null,
      selectionStart: input?.selectionStart ?? null,
      selectionEnd: input?.selectionEnd ?? null,
    };
  }

  #restoreFocus(target: HTMLElement, saved: SavedFocus | null): void {
    const element = saved === null ? null : target.querySelector<HTMLElement>(`[data-focus="${saved.key}"]`);

    if (saved === null || element === null) {
      return;
    }

    if (element instanceof HTMLInputElement && saved.value !== null) {
      element.value = saved.value;
    }

    element.focus();

    if (element instanceof HTMLInputElement) {
      element.setSelectionRange(saved.selectionStart, saved.selectionEnd);
    }
  }
}

// The element an event happened in (or inside of) that matches a selector, or `null`.
function closest(event: Event, selector: string): HTMLElement | null {
  return event.target instanceof Element ? event.target.closest<HTMLElement>(selector) : null;
}

function digitBox(event: Event): HTMLInputElement | null {
  return event.target instanceof HTMLInputElement && event.target.dataset['part'] !== undefined ? event.target : null;
}

function boxOf(box: HTMLInputElement): { slot: TimeSlot; part: TimePart } {
  return {
    slot: box.dataset['slot'] === 'time2' ? 'time2' : 'time1',
    part: box.dataset['part'] === 'minutes' ? 'minutes' : 'hours',
  };
}

// The items of all sheets, in order.
function itemsOf(sheets: readonly CalendarSheet[]): CalendarItem[] {
  return sheets.flatMap((sheet): readonly CalendarItem[] => sheet.items);
}

// An item's identity across sheets, ordered like the items: `day:2026:02:15`.
function positionId({ type, year, month, day }: Position): string {
  return [type, String(year).padStart(4, '0'), twoDigits(month ?? 0), twoDigits(day ?? 0)].join(':');
}

// The item `units` items away (a day, a month or a quarter, a year, a decade).
function shiftItem(item: Position, units: number, quarters: boolean): Position {
  if (item.type === 'day') {
    return toDayPosition(toPlainDate(item).add({ days: units }));
  }

  if (item.type === 'month') {
    const { year, month } = Temporal.PlainYearMonth.from({ year: item.year, month: item.month ?? 1 }).add({
      months: units * (quarters ? 3 : 1),
    });

    return { type: 'month', year, month };
  }

  return { type: item.type, year: item.year + units * (item.type === 'decade' ? 10 : 1) };
}

// The same item a sheet away: a day a month (with `year` a year) away, its day kept within the month; a month a year,
// a year a decade, a decade a century.
function shiftSheet(item: CalendarItem, direction: 1 | -1, year: boolean): Position {
  if (item.type === 'day') {
    // Temporal keeps the day within the month (March 31 to April 30).
    return toDayPosition(toPlainDate(item).add({ months: direction * (year ? 12 : 1) }));
  }

  return item.type === 'month'
    ? { type: 'month', year: item.year + direction, month: item.month }
    : { type: item.type, year: item.year + direction * (item.type === 'decade' ? 100 : 10) };
}

function toDayPosition(date: Temporal.PlainDate): Position {
  return { type: 'day', year: date.year, month: date.month, day: date.day };
}

function toPlainDate({ year, month, day }: Position): Temporal.PlainDate {
  return Temporal.PlainDate.from({ year, month: month ?? 1, day: day ?? 1 });
}

function hourText(hours: number, twelveHour: boolean): string {
  return twoDigits(twelveHour ? (hours % 12 === 0 ? 12 : hours % 12) : hours);
}

function classMap(classes: Record<string, unknown>): string {
  return Object.keys(classes).filter((name) => classes[name]).join(' ');
}

// A step from 1 to 60; anything else is 60 (the arrow keys keep the minutes at 00). Only divisors of 60 give an even
// grid; another step leaves a shorter gap at the hour.
function normalizeMinuteStep(value: number): number {
  const step = Math.trunc(value);

  return Number.isFinite(step) && step >= 1 && step <= 60 ? step : 60;
}

function twoDigits(value: number): string {
  return String(value).padStart(2, '0');
}

// Whether the locale writes times on a 12-hour clock, read from `Intl` (so "en-GB-u-hc-h12" counts). Cached: it is
// read on every render of the time view.
const twelveHourByLocale = new Map<string, boolean>();
const dayPeriodsByLocale = new Map<string, readonly [string, string]>();

function uses12HourClock(locale: string): boolean {
  let result = twelveHourByLocale.get(locale);

  if (result === undefined) {
    const { hourCycle } = new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions();

    result = hourCycle === 'h11' || hourCycle === 'h12';
    twelveHourByLocale.set(locale, result);
  }

  return result;
}

// The locale's names of the two halves of the day, from `Intl` ("AM" and "PM", "a.m." and "p.m.", "오전" and "오후").
function dayPeriodNames(locale: string): readonly [string, string] {
  let result = dayPeriodsByLocale.get(locale);

  if (result === undefined) {
    const format = new Intl.DateTimeFormat(locale, { hour: 'numeric', hourCycle: 'h12' });

    const name = (hour: number) =>
      format.formatToParts(Temporal.PlainTime.from({ hour })).find((part) => part.type === 'dayPeriod')?.value
        ?? (hour < 12 ? 'AM' : 'PM');

    result = constant([name(9), name(21)] as const);
    dayPeriodsByLocale.set(locale, result);
  }

  return result;
}

// The key of an item in the selection mode: '2026-12-04', '2026-W49', '2026-12', '2026-Q4', '2026'.
function getSelectionKey(item: CalendarItem, mode: DatePickerSelectionMode): string {
  if (item.type === 'day' && item.weekNumber !== undefined) {
    return `${String(item.weekYear).padStart(4, '0')}-W${twoDigits(item.weekNumber)}`;
  }

  const year = String(item.year).padStart(4, '0');

  if (item.type === 'month' && (mode === 'quarter' || mode === 'quarters' || mode === 'quarterRange')) {
    return `${year}-Q${Math.floor((item.month - 1) / 3) + 1}`;
  }

  if (item.type === 'month') {
    return `${year}-${twoDigits(item.month)}`;
  }

  if (item.type === 'day') {
    return `${year}-${twoDigits(item.month)}-${twoDigits(item.day)}`;
  }

  return year;
}
