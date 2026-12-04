import type { Calendar, CalendarItem, CalendarSheet, CalendarTime } from '../core/calendar.js';
import type { CalendarView, TimeSlot, View } from '../core/selection-modes.js';
import { CALENDAR_VIEW_ORDER, SELECTION_MODES } from '../core/selection-modes.js';
import { constant } from '../core/utils.js';
import { formatTime, parseValue } from '../core/value.js';
import type { DatePickerCalendarSize, DatePickerSelectionMode, DatePickerTextKey } from '../index.js';
import { ARROW_LEFT_ICON, ARROW_RIGHT_ICON } from './icons.js';
import type { VNode, VProps } from './vdom.js';
import { h, render, renderToString } from './vdom.js';

export type { DatePickerViewProps };
export { DatePickerView };

// What the view reads on every render.
type DatePickerViewProps = {
  selectionMode: DatePickerSelectionMode;
  accentuateHeader: boolean;
  showWeekNumbers: boolean;
  calendarSize: DatePickerCalendarSize;
  highlightCurrent: boolean;
  highlightWeekends: boolean;
  disableWeekends: boolean;
  enableCenturyView: boolean;
  // The step of the minutes' arrow keys: 15 for quarter hours, 60 to keep the minutes at 00.
  minuteStep: number;
  minDate: Date | null;
  maxDate: Date | null;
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

const MERIDIEMS = ['AM', 'PM'] as const;

// The wheel's distance (in pixels) of one step of a time box: about a notch of a mouse wheel.
const WHEEL_STEP_DISTANCE = 50;

// A wheel's delta in pixels, per `deltaMode` (pixels, lines, pages).
const WHEEL_DELTA_FACTORS = constant([1, 40, 800]);

const a = (props: VProps | null, ...children: (VNode | VNode[])[]) => h('a', props, ...children);
const div = (props: VProps | null, ...children: (VNode | VNode[])[]) => h('div', props, ...children);

// The picker itself, without the element: its state (the selection, the view) and its rendering into a container, by
// its own small virtual DOM.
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
  #sheet: CalendarSheet | null = null;
  // Whether a range has both of its ends. Not derivable from the selection's size: a one-day range is a single key,
  // so {A} means "start chosen, waiting for the end" before the second click and "the range A..A" after it.
  #rangeComplete = false;
  // Which cell the pointer is over, as an index into the current sheet's items. A hovered cell paints a fill like a
  // selected one, so it takes part in the joined-edge adjacency (see #isFilledCell), which CSS cannot express.
  #hoveredIndex: number | null = null;
  // The mouse wheel's distance not yet turned into a step of a time box (see #renderTimeDigits).
  #wheelDelta = 0;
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

  render(target: HTMLElement): void {
    render(this.#renderDatePicker(), target);
  }

  // The same as HTML, without a DOM (server-side rendering).
  renderToString(): string {
    return renderToString(this.#renderDatePicker());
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
        this.#month = Number(month) - 1;
      } else if (week !== undefined) {
        // The month of the week's middle, near enough (the week of January 4th is week 1).
        this.#month = new Date(this.#year, 0, 4 + (Number(week) - 1) * 7).getMonth();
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
    this.#hoveredIndex = null;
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
    // The sheet changes under the pointer: a stale index would mark the wrong cell as filled, and `mouseleave` may not
    // fire across a patch.
    this.#hoveredIndex = null;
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

  #onNextClick = () => {
    const next = this.#sheet?.next;

    if (next) {
      this.#year = next.year;
      this.#month = next.month ?? this.#month;
      this.#setView(this.#view);
    }
  };

  #onPreviousClick = () => {
    const previous = this.#sheet?.previous;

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

  #renderDatePicker() {
    this.#syncSelectionMode();

    const props = this.#getProps();
    const minDate = props.minDate === null ? null : this.#calendar.toCalendarDate(props.minDate);
    const maxDate = props.maxDate === null ? null : this.#calendar.toCalendarDate(props.maxDate);
    const bounds = { year: this.#year, minDate, maxDate };
    const mode = props.selectionMode;

    this.#sheet = this.#view === 'month'
      ? this.#calendar.getMonthSheet({
        ...bounds,
        month: this.#month,
        showWeekNumbers: props.showWeekNumbers,
        highlightWeekends: props.highlightWeekends,
        disableWeekends: props.disableWeekends,
        selectWeeks: mode === 'week' || mode === 'weeks' || mode === 'weekRange',
        calendarSize: props.calendarSize,
      })
      : this.#view === 'year'
      ? this.#calendar.getYearSheet({
        ...bounds,
        selectQuarters: mode === 'quarter' || mode === 'quarters' || mode === 'quarterRange',
      })
      : this.#view === 'decade'
      ? this.#calendar.getDecadeSheet(bounds)
      : this.#view === 'century'
      ? this.#calendar.getCenturySheet(bounds)
      : null;

    return this.#sheet === null ? this.#renderTimeView(props) : this.#renderCalendarView(this.#sheet, props);
  }

  // A mode with a time has its time rows under the sheet.
  #renderCalendarView(sheet: CalendarSheet, props: DatePickerViewProps) {
    const { kind } = SELECTION_MODES[props.selectionMode];

    return div(
      { class: `cal-base cal-view--${this.#view}` },
      this.#renderSheetHeader(sheet, props),
      this.#renderSheet(sheet, props),
      kind === 'calendar' ? null : this.#renderTimeRows(props),
    );
  }

  // A time mode: only its rows, with larger boxes.
  #renderTimeView(props: DatePickerViewProps) {
    return div({ class: 'cal-base cal-view--time' }, this.#renderTimeRows(props));
  }

  // A row per time: a range "From" and "To", a date with its time "Time", a time alone none. The rows can be used
  // before a date is chosen: the time is kept and enters the value with the date.
  #renderTimeRows(props: DatePickerViewProps) {
    const { kind, selectType } = SELECTION_MODES[props.selectionMode];

    const sideBySide = kind === 'calendar+time' && selectType === 'range';

    // `shown`: the label on screen; else only for assistive tech. Side by side, each time has its date small below it
    // (the label until the date is chosen), so it is clear which time belongs to which date.
    const row = (slot: TimeSlot, label: string | null, shown: boolean) =>
      div(
        { key: slot, class: 'cal-time-row', role: 'group', 'aria-label': label },
        label === null || !shown ? null : div({ class: 'cal-time-label' }, label),
        this.#renderTimeSelector(slot, props),
        sideBySide ? div({ class: 'cal-time-date' }, this.#formatSlotDate(slot) ?? label) : null,
      );

    // Under a sheet: smaller boxes and AM/PM horizontal; a range's two side by side with a dash between, their dates
    // below instead of labels (they fit with AM/PM).
    return div(
      {
        class: classMap({
          'cal-time-rows': true,
          'cal-time-rows--compact': kind === 'calendar+time',
          'cal-time-rows--side-by-side': sideBySide,
        }),
      },
      selectType === 'range'
        ? [
          row('time1', this.#getText('timeFrom'), !sideBySide),
          sideBySide ? div({ key: 'dash', class: 'cal-time-range-dash', 'aria-hidden': 'true' }, '\u2013') : null,
          row('time2', this.#getText('timeTo'), !sideBySide),
        ]
        : row('time1', kind === 'calendar+time' ? this.#getText('time') : null, true),
    );
  }

  // The date a time belongs to: the first of the selection, a range's second once it is complete; `null` before.
  #formatSlotDate(slot: TimeSlot): string | null {
    const keys = [...this.#selection].sort();
    const key = slot === 'time1' ? keys[0] : this.#rangeComplete ? keys.at(-1) : undefined;
    const match = key === undefined ? null : /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);

    return match === null
      ? null
      : this.#calendar.formatDate({ year: Number(match[1]), month: Number(match[2]) - 1, day: Number(match[3]) });
  }

  #renderSheetHeader(sheet: CalendarSheet, props: DatePickerViewProps) {
    const parentViewDisabled = this.#view === 'century' || (this.#view === 'decade' && !props.enableCenturyView);

    return div(
      { class: classMap({ 'cal-header': true, 'cal-header--accentuated': props.accentuateHeader }) },
      div(
        {
          class: classMap({ 'cal-prev': true, 'cal-prev--disabled': !sheet.previous }),
          onclick: sheet.previous ? this.#onPreviousClick : null,
        },
        ARROW_LEFT_ICON,
      ),
      div(
        {
          class: classMap({ 'cal-title': true, 'cal-title--disabled': parentViewDisabled }),
          onclick: parentViewDisabled ? null : this.#onParentClick,
        },
        sheet.name,
      ),
      div(
        {
          class: classMap({ 'cal-next': true, 'cal-next--disabled': !sheet.next }),
          onclick: sheet.next ? this.#onNextClick : null,
        },
        ARROW_RIGHT_ICON,
      ),
    );
  }

  #renderSheet(sheet: CalendarSheet, props: DatePickerViewProps) {
    const hasRowNames = !!sheet.rowNames?.length;
    const columns = `${hasRowNames ? 'min-content ' : ''}repeat(${sheet.columnCount}, 1fr)`;

    return div(
      // A value only known at run time: the real property, inline.
      { class: 'cal-sheet', style: `grid-template-columns: ${columns};` },
      sheet.columnNames?.length ? this.#renderTableHead(sheet) : null,
      this.#renderTableBody(sheet, props),
    );
  }

  #renderTableHead(sheet: CalendarSheet) {
    const cells: VNode[] = (sheet.columnNames ?? []).map((name, index) =>
      div(
        {
          class: classMap({
            'cal-meta-cell': true,
            'cal-column-name': true,
            'cal-column-name--highlighted': sheet.highlightedColumns?.includes(index),
          }),
        },
        name,
      )
    );

    if (sheet.rowNames?.length) {
      cells.unshift(div({ class: 'cal-meta-cell' }));
    }

    return cells;
  }

  #renderTableBody(sheet: CalendarSheet, props: DatePickerViewProps) {
    const rowNames = sheet.rowNames ?? [];
    const cells: VNode[] = [];
    // Which cells carry a fill, for the whole sheet at once: each cell needs to know about its neighbours, so where
    // two filled cells touch, the shared edge is squared off and a run of them reads as one region.
    const bounds = this.#selectionBounds(sheet);
    const filled = sheet.items.map((_, index) => this.#isFilledCell(sheet, props, index, bounds));

    sheet.items.forEach((item, index) => {
      if (rowNames.length > 0 && index % sheet.columnCount === 0) {
        cells.push(div({ class: 'cal-meta-cell cal-row-name' }, rowNames[index / sheet.columnCount]));
      }

      cells.push(this.#renderTableCell(item, sheet, props, index, filled, bounds));
    });

    return cells;
  }

  // Every bound the fills depend on, once per sheet. `pending` is the range the pointer is proposing: with one end
  // chosen, hovering another cell previews the range those two would make.
  #selectionBounds(sheet: CalendarSheet): SelectionBounds {
    const { selectType } = SELECTION_MODES[this.#selectionMode];
    const sorted = [...this.#selection].sort();
    const start = sorted[0] ?? '';
    const end = sorted[1] ?? start;
    const hasRange = selectType === 'range' && sorted.length > 0;
    let pendingStart: string | null = null;
    let pendingEnd: string | null = null;

    if (hasRange && !this.#rangeComplete && this.#hoveredIndex !== null) {
      const hovered = sheet.items[this.#hoveredIndex];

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
  #isFilledCell(sheet: CalendarSheet, props: DatePickerViewProps, index: number, bounds: SelectionBounds): boolean {
    const item = sheet.items[index];

    if (!item || (props.calendarSize === 'minimal' && item.adjacent)) {
      return false;
    }

    if (index === this.#hoveredIndex && !item.disabled) {
      return true;
    }

    const key = getSelectionKey(item, this.#selectionMode);

    return this.#selection.has(key)
      || (bounds.hasRange && key >= bounds.start && key <= bounds.end)
      || (bounds.pendingStart !== null && bounds.pendingEnd !== null && key >= bounds.pendingStart
        && key <= bounds.pendingEnd);
  }

  #renderTableCell(
    item: CalendarItem,
    sheet: CalendarSheet,
    props: DatePickerViewProps,
    index: number,
    filled: boolean[],
    bounds: SelectionBounds,
  ) {
    if (props.calendarSize === 'minimal' && item.adjacent) {
      return div({
        class: classMap({ 'cal-cell--highlighted': sheet.highlightedColumns?.includes(index % sheet.columnCount) }),
      });
    }

    const key = getSelectionKey(item, this.#selectionMode);

    return a(
      {
        class: classMap({
          'cal-cell': true,
          'cal-cell--current': props.highlightCurrent && item.current,
          'cal-cell--disabled': item.disabled,
          'cal-cell--adjacent': item.adjacent,
          'cal-cell--highlighted': item.highlighted,
          'cal-cell--selected': this.#selection.has(key),
          'cal-cell--in-selection-range': bounds.hasRange && key >= bounds.start && key <= bounds.end,
          'cal-cell--in-pending-range': bounds.pendingStart !== null && bounds.pendingEnd !== null
            && key >= bounds.pendingStart && key <= bounds.pendingEnd,
          ...this.#joinedEdgeClasses(sheet, index, filled),
        }),
        onclick: item.disabled ? null : () => this.#onItemClick(item),
        // `mouseenter` and `mouseleave` don't bubble: once on entry and once on exit, not again for the inner text.
        onmouseenter: item.disabled ? null : () => this.#setHovered(index),
        onmouseleave: item.disabled ? null : () => this.#setHovered(null),
      },
      div({ class: 'cal-cell-text' }, item.name),
    );
  }

  #setHovered(index: number | null): void {
    if (this.#hoveredIndex !== index) {
      this.#hoveredIndex = index;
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
  // 12-hour clock. A box takes typed digits (on `change`: Enter or leaving it), the mouse wheel while it has the focus,
  // and the arrow keys (Up and Down; the
  // minutes by the minute step, to the next value on its grid). Both ends wrap.
  #renderTimeSelector(type: TimeSlot, props: DatePickerViewProps) {
    const time = this.#getTime(type);
    const twelveHour = uses12HourClock(this.#getLocale());
    const minuteStep = normalizeMinuteStep(props.minuteStep);

    const setTime = (hours: number, minutes: number) => {
      this.#setTime(type, hours, minutes);
      this.#requestUpdate();
      this.#onChange();
    };

    const hourText = (hours: number) => twoDigits(twelveHour ? (hours % 12 === 0 ? 12 : hours % 12) : hours);

    // A typed hour of a 12-hour clock (1 to 12) keeps the time's half of the day: "3" in the afternoon is 15:00.
    const typedHours = (number: number) =>
      twelveHour
        ? (number >= 1 && number <= 12 ? (number % 12) + (time.hours >= 12 ? 12 : 0) : null)
        : (number >= 0 && number <= 23 ? number : null);

    const hourBox = this.#renderTimeDigits(this.#getText('timeHour'), hourText(time.hours), {
      typed: (number) => {
        const hours = typedHours(number);

        if (hours === null) {
          return null;
        }

        setTime(hours, time.minutes);

        return hourText(hours);
      },
      step: (direction) => setTime((time.hours + direction + 24) % 24, time.minutes),
    });

    const minuteBox = this.#renderTimeDigits(this.#getText('timeMinute'), twoDigits(time.minutes), {
      typed: (number) => {
        if (number > 59) {
          return null;
        }

        setTime(time.hours, number);

        return twoDigits(number);
      },
      step: (direction) => {
        // The next value on the step's grid, also from a minute off it.
        const grid = direction > 0
          ? (Math.floor(time.minutes / minuteStep) + 1) * minuteStep
          : (Math.ceil(time.minutes / minuteStep) - 1) * minuteStep;

        setTime(time.hours, grid >= 60 ? 0 : grid < 0 ? Math.floor(59 / minuteStep) * minuteStep : grid);
      },
    });

    return div(
      { class: 'cal-time-selector' },
      hourBox,
      div({ class: 'cal-time-separator' }, ':'),
      minuteBox,
      !twelveHour ? null : div(
        { class: 'cal-time-meridiem', role: 'group', 'aria-label': this.#getText('timeMeridiem') },
        // Keeps the hour within its half and swaps the half: PM at 9 am is 21:00.
        MERIDIEMS.map((label, index) => {
          const selected = (time.hours >= 12 ? 1 : 0) === index;

          return h(
            'button',
            {
              type: 'button',
              class: classMap({ 'cal-time-meridiem-option': true, 'cal-time-meridiem-option--selected': selected }),
              'aria-pressed': String(selected),
              onclick: selected ? null : () => setTime((time.hours % 12) + index * 12, time.minutes),
            },
            label,
          );
        }),
      ),
    );
  }

  // `typed`: takes a typed number and gives the box's new text, `null` for a number out of range.
  #renderTimeDigits(
    label: string,
    text: string,
    handlers: { typed: (number: number) => string | null; step: (direction: 1 | -1) => void },
  ) {
    return h('input', {
      class: 'cal-time-digits',
      type: 'text',
      inputmode: 'numeric',
      maxlength: 2,
      autocomplete: 'off',
      'aria-label': label,
      value: text,
      onfocus: (event: Event) => (event.currentTarget as HTMLInputElement).select(),
      // Digits only, also pasted or dropped (a drop's text is in its `dataTransfer`); deleting stays possible.
      onbeforeinput: (event: Event) => {
        const { data, dataTransfer } = event as InputEvent;
        const inserted = data ?? dataTransfer?.getData('text/plain') ?? '';

        if (/\D/.test(inserted)) {
          event.preventDefault();
        }
      },
      onchange: (event: Event) => {
        const input = event.currentTarget as HTMLInputElement;
        const typed = input.value.trim();

        // Set here: the vdom patches the box only when the time's text changes (`7` stays `7` for 07 otherwise).
        input.value = (/^\d{1,2}$/.test(typed) ? handlers.typed(Number(typed)) : null) ?? text;
      },
      onkeydown: (event: Event) => {
        const { key, altKey, ctrlKey, metaKey } = event as KeyboardEvent;

        if ((key === 'ArrowUp' || key === 'ArrowDown') && !altKey && !ctrlKey && !metaKey) {
          event.preventDefault();
          handlers.step(key === 'ArrowUp' ? 1 : -1);
        }
      },
      // Only while the box has the focus: scrolling the page over the picker never changes the time. A step per
      // `WHEEL_STEP_DISTANCE` (a notch of a mouse wheel; a trackpad sends many small deltas); up raises the value.
      onwheel: (event: Event) => {
        const wheel = event as WheelEvent;

        if (!(wheel.currentTarget as HTMLInputElement).matches(':focus')) {
          this.#wheelDelta = 0;

          return;
        }

        wheel.preventDefault();
        this.#wheelDelta += wheel.deltaY * (WHEEL_DELTA_FACTORS[wheel.deltaMode] ?? 1);

        if (Math.abs(this.#wheelDelta) >= WHEEL_STEP_DISTANCE) {
          handlers.step(this.#wheelDelta < 0 ? 1 : -1);
          this.#wheelDelta = 0;
        }
      },
    });
  }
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

function uses12HourClock(locale: string): boolean {
  let result = twelveHourByLocale.get(locale);

  if (result === undefined) {
    const { hourCycle } = new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions();

    result = hourCycle === 'h11' || hourCycle === 'h12';
    twelveHourByLocale.set(locale, result);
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
    return `${year}-Q${Math.floor(item.month / 3) + 1}`;
  }

  if (item.type === 'month') {
    return `${year}-${twoDigits(item.month + 1)}`;
  }

  if (item.type === 'day') {
    return `${year}-${twoDigits(item.month + 1)}-${twoDigits(item.day)}`;
  }

  return year;
}
