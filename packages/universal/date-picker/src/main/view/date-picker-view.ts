import type { Calendar, CalendarItem, CalendarSheet, CalendarTime } from '../core/calendar.js';
import type { CalendarView, TimeView, View } from '../core/selection-modes.js';
import { CALENDAR_VIEW_ORDER, SELECTION_MODES } from '../core/selection-modes.js';
import { formatTime, parseValue } from '../core/value.js';
import type { DatePickerCalendarSize, DatePickerSelectionMode, DatePickerTextKey } from '../index.js';
import { ARROW_LEFT_ICON, ARROW_RIGHT_ICON, TIME_ICON } from './icons.js';
import type { VNode, VProps } from './vdom.js';
import { h, render } from './vdom.js';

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
  // The increment between the minute column's options: 15 for quarter hours, 60 to pin minutes to the hour.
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

type TimeOption = {
  label: string;
  selected: boolean;
  onSelect: () => void;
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

// A wheel loops once it has more than three values: below that the copies would be close enough together to show the
// same value twice at once. Three copies keep the seam off-screen: the scroll sits in the middle one and jumps a whole
// copy-length when it drifts out, which is invisible because every copy is identical.
const LOOP_MIN_OPTIONS = 4;
const LOOP_COPIES = 3;

// How long after a programmatic scroll the loop-jump stays out of the way, so it can't teleport the column mid-animation.
const AUTO_SCROLL_SETTLE_MS = 900;

const MERIDIEMS = ['AM', 'PM'] as const;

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
  #lastTimeValueKey = '';
  #lastTimeLayoutKey = '';
  // Which time sheet the wheels were last positioned for, so switching From:/To: can be told from editing the time
  // that's already showing (see #scrollSelectedTimeIntoView).
  #lastTimeView = '';
  #renderTarget: HTMLElement | undefined;
  // Columns being scrolled by us rather than by the user, with the time the animation should be done by.
  readonly #autoScrollUntil = new WeakMap<Element, number>();
  #timeColumnResizeObserver: ResizeObserver | undefined;
  #observedTimeColumn: Element | undefined;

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
    this.#renderTarget = target;
    render(this.#renderDatePicker(), target);
    this.#scrollSelectedTimeIntoView(target);
    this.#observeTimeColumnResize(target);
  }

  // Releases what `render` attached to the DOM (the time columns' ResizeObserver). A later `render` attaches it again.
  destroy(): void {
    this.#timeColumnResizeObserver?.disconnect();
    this.#timeColumnResizeObserver = undefined;
    this.#observedTimeColumn = undefined;
    this.#renderTarget = undefined;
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

  #getTime(type: TimeView): CalendarTime {
    return type === 'time1' ? this.#time1 : this.#time2;
  }

  #setTime(type: TimeView, hours: number | null, minutes: number | null): void {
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

  #renderCalendarView(sheet: CalendarSheet, props: DatePickerViewProps) {
    const { kind } = SELECTION_MODES[props.selectionMode];

    return div(
      { class: `cal-base cal-view--${this.#view}` },
      this.#renderSheetHeader(sheet, props),
      this.#renderSheet(sheet, props),
      kind === 'calendar' ? null : this.#renderTimeLinks(),
    );
  }

  #renderTimeView(props: DatePickerViewProps) {
    const { kind } = SELECTION_MODES[props.selectionMode];
    const type: TimeView = this.#view === 'time2' ? 'time2' : 'time1';

    return div(
      { class: `cal-base cal-view--${this.#view}` },
      this.#renderTimeTabs(type),
      this.#renderTimeSelector(type, props),
      kind !== 'calendar+time' ? null : a(
        { class: 'cal-back-to-month-link', onclick: () => this.#setView('month') },
        ARROW_LEFT_ICON,
        this.#getText('backToCalendar'),
      ),
    );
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

  // Both links whenever the mode picks a range: the pair tells that the mode has a from and a to. The "to" link stays
  // disabled until there is an end date (see #renderTimeLink).
  #renderTimeLinks() {
    const { selectType } = SELECTION_MODES[this.#selectionMode];

    return div(
      { class: 'cal-time-links' },
      this.#renderTimeLink('time1'),
      selectType === 'range' ? this.#renderTimeLink('time2') : null,
    );
  }

  // Each link needs its own date: "from" once the first is chosen, "to" once the second is. Until then it reads --:--
  // and is inert.
  #renderTimeLink(type: TimeView) {
    const hasDate = type === 'time1' ? this.#selection.size > 0 : this.#rangeComplete;

    return a(
      {
        class: classMap({ 'cal-time-link': true, 'cal-time-link--disabled': !hasDate }),
        onclick: () => this.#setView(type),
      },
      TIME_ICON,
      hasDate ? this.#calendar.formatTime(this.#getTime(type)) : '--:--',
    );
  }

  #renderTime(type: TimeView) {
    const { kind, selectType } = SELECTION_MODES[this.#selectionMode];
    const keys = [...this.#selection].sort();
    const key = type === 'time1' ? keys[0] : this.#rangeComplete ? keys.at(-1) : undefined;
    const date = key === undefined ? null : /^(\d{4})-(\d{2})-(\d{2})/.exec(key);
    const fromOrTo = `${this.#getText(type === 'time1' ? 'timeFrom' : 'timeTo')}  `;
    let header: VNode = null;

    if (date) {
      header = div(
        { class: 'cal-time-header' },
        selectType === 'range' && this.#rangeComplete ? fromOrTo : '',
        this.#calendar.formatDate({ year: Number(date[1]), month: Number(date[2]) - 1, day: Number(date[3]) }),
      );
    } else if (this.#rangeComplete || (kind === 'time' && selectType === 'range')) {
      header = div({ class: 'cal-time-header' }, fromOrTo);
    }

    return div(
      { class: 'cal-time', onclick: () => this.#setView(type) },
      header,
      div({ class: 'cal-time-value' }, this.#calendar.formatTime(this.#getTime(type))),
    );
  }

  #renderTimeTabs(type: TimeView) {
    const { kind, selectType } = SELECTION_MODES[this.#selectionMode];
    const twoTabs = (kind === 'time' && selectType === 'range') || this.#rangeComplete;

    return div(
      {
        class: classMap({
          'cal-time-tabs': true,
          [`cal-time-tabs--active-tab-${type}`]: kind === 'time' || this.#rangeComplete,
        }),
      },
      this.#renderTime('time1'),
      twoTabs ? this.#renderTime('time2') : null,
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

  // Two scrollable option columns (hour, minute), and an AM/PM column where the locale uses a 12-hour clock. Every
  // minute on the step's grid is selectable, and the current value is a highlighted option in place.
  #renderTimeSelector(type: TimeView, props: DatePickerViewProps) {
    const time = this.#getTime(type);
    const twelveHour = uses12HourClock(this.#getLocale());

    const setHours = (hours: number) => {
      this.#setTime(type, hours, null);
      this.#requestUpdate();
      this.#onChange();
    };

    // In 12-hour mode the options read 12, 1, 2 … 11 and keep the time's half of the day: "3" in the afternoon is 15:00.
    const hourOptions: TimeOption[] = twelveHour
      ? Array.from({ length: 12 }, (_, index) => ({
        label: String(index === 0 ? 12 : index),
        selected: time.hours % 12 === index,
        onSelect: () => setHours(time.hours < 12 ? index : index + 12),
      }))
      : Array.from({ length: 24 }, (_, hours) => ({
        label: twoDigits(hours),
        selected: time.hours === hours,
        onSelect: () => setHours(hours),
      }));

    const minuteStep = normalizeMinuteStep(props.minuteStep);
    const minuteValues: number[] = [];

    for (let minutes = 0; minutes < 60; minutes += minuteStep) {
      minuteValues.push(minutes);
    }

    // A minute off the step's grid (a value set from outside) is offered as an extra option, not rounded away: the
    // picker never changes data it only shows.
    if (!minuteValues.includes(time.minutes)) {
      minuteValues.push(time.minutes);
      minuteValues.sort((x, y) => x - y);
    }

    const minuteOptions: TimeOption[] = minuteValues.map((minutes) => ({
      label: twoDigits(minutes),
      selected: time.minutes === minutes,
      onSelect: () => {
        this.#setTime(type, null, minutes);
        this.#requestUpdate();
        this.#onChange();
      },
    }));

    // Keeps the hour within its half and swaps the half: PM at 9 am is 21:00.
    const meridiemOptions: TimeOption[] = MERIDIEMS.map((label, index) => ({
      label,
      selected: (time.hours >= 12 ? 1 : 0) === index,
      onSelect: () => setHours((time.hours % 12) + index * 12),
    }));

    const { kind, selectType } = SELECTION_MODES[props.selectionMode];
    const twoTabs = (kind === 'time' && selectType === 'range') || this.#rangeComplete;

    return div(
      {
        // With both tabs, the wheels sit under the one being edited; with one, they stay centred.
        class: classMap({
          'cal-time-selector': true,
          [`cal-time-selector--${type}`]: twoTabs,
          // No colour transition where the wheels jump rather than glide (the first paint, switching From:/To:), so the
          // selection lands fully painted. Read before #scrollSelectedTimeIntoView updates #lastTimeView.
          'cal-time-selector--instant': this.#lastTimeView !== this.#view,
        }),
      },
      div(
        { class: 'cal-time-wheels' },
        this.#renderTimeColumn('hour', this.#getText('timeHour'), this.#getText('timeHour'), hourOptions),
        this.#renderTimeAside(div({ class: 'cal-time-separator' }, ':')),
        this.#renderTimeColumn('minute', this.#getText('timeMinute'), this.#getText('timeMinute'), minuteOptions),
        // A third column, captionless ("AM/PM" above AM and PM would only restate them); its empty caption keeps the
        // columns level.
        twelveHour ? this.#renderTimeColumn('meridiem', '', this.#getText('timeMeridiem'), meridiemOptions) : null,
      ),
    );
  }

  // A child of the time selector that is no column (the colon), in the columns' shape, so it lines up with them.
  #renderTimeAside(content: VNode) {
    return div(
      { class: 'cal-time-column-group' },
      div({ class: 'cal-time-column-label', 'aria-hidden': 'true' }),
      content,
    );
  }

  #renderTimeColumn(name: string, caption: string, ariaLabel: string, options: TimeOption[]) {
    const selectedIndex = Math.max(0, options.findIndex((option) => option.selected));
    const optionId = (index: number) => `cal-time-${name}-${index}`;
    const looping = options.length >= LOOP_MIN_OPTIONS;
    const copies = looping ? LOOP_COPIES : 1;
    // The middle copy is the real one: it has the ids the listbox points at, and is the only one assistive tech sees.
    const primaryCopy = looping ? (LOOP_COPIES - 1) / 2 : 0;

    return div(
      { class: 'cal-time-column-group' },
      caption
        ? div({ class: 'cal-time-column-label' }, caption)
        : div({ class: 'cal-time-column-label', 'aria-hidden': 'true' }),
      div(
        // The scroll container, so the time view stays about as tall as the month sheet. Keyboard: the focus stays on
        // the column and `aria-activedescendant` points at the current option, so a patch never loses the focus.
        {
          class: classMap({ 'cal-time-column': true, 'cal-time-column--looping': looping }),
          role: 'listbox',
          'aria-label': ariaLabel,
          tabindex: 0,
          'aria-activedescendant': optionId(selectedIndex),
          onkeydown: (event: Event) => this.#onTimeColumnKeyDown(event as KeyboardEvent, options, selectedIndex),
          onscroll: looping
            ? (event: Event) => this.#onTimeColumnScroll(event.currentTarget as HTMLElement, copies)
            : null,
        },
        Array.from({ length: copies }, (_, copy) =>
          options.map((option, index) => {
            const primary = copy === primaryCopy;

            return a(
              {
                id: primary ? optionId(index) : null,
                'aria-hidden': primary ? null : 'true',
                role: primary ? 'option' : null,
                'aria-selected': primary ? String(option.selected) : null,
                class: classMap({ 'cal-time-option': true, 'cal-time-option--selected': option.selected }),
                onclick: option.onSelect,
              },
              option.label,
            );
          })).flat(),
      ),
    );
  }

  // Keeps the scroll inside the middle copy: shifting by exactly one copy-length puts the same values under the
  // pointer, so the jump can't be seen and the wheel never reaches an end.
  #onTimeColumnScroll(column: HTMLElement, copies: number): void {
    // Not while we animate the column ourselves: that would abort the glide.
    if (performance.now() < (this.#autoScrollUntil.get(column) ?? 0)) {
      return;
    }

    const copyLength = column.scrollHeight / copies;

    if (copyLength <= 0) {
      return;
    }

    // Recentre once the scroll strays more than half a copy from the middle one.
    const drift = column.scrollTop - copyLength * ((copies - 1) / 2);

    if (Math.abs(drift) > copyLength / 2) {
      column.scrollTop -= Math.round(drift / copyLength) * copyLength;
    }
  }

  // The arrow keys change the value directly: on a wheel the highlighted option is the value. Both ends wrap.
  #onTimeColumnKeyDown(event: KeyboardEvent, options: TimeOption[], selectedIndex: number): void {
    if (options.length === 0 || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }

    const last = options.length - 1;
    let next: number;

    switch (event.key) {
      case 'ArrowDown':
        next = selectedIndex === last ? 0 : selectedIndex + 1;
        break;
      case 'ArrowUp':
        next = selectedIndex === 0 ? last : selectedIndex - 1;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = last;
        break;
      default:
        return;
    }

    // Else the arrow keys scroll the column (and the page) too.
    event.preventDefault();
    options[next]?.onSelect();
  }

  // A resize moves where a column's centre is without a render (e.g. a new font size while a time view is open), so
  // the columns are observed, once per set of them: the patches keep the same nodes while the view stays a time view.
  #observeTimeColumnResize(target: HTMLElement): void {
    if (typeof ResizeObserver === 'undefined') {
      return;
    }

    const columns = target.querySelectorAll('.cal-time-column');

    if (columns[0] === this.#observedTimeColumn) {
      return;
    }

    this.#timeColumnResizeObserver?.disconnect();
    this.#observedTimeColumn = columns[0];

    if (columns.length === 0) {
      return;
    }

    // Only the positioning again: it reads the live height, and does nothing when only the width changed. It must not
    // reset #lastTimeLayoutKey: the columns change their width when the selected option turns bold, and a reset would
    // turn the glide that just started into a jump.
    this.#timeColumnResizeObserver ??= new ResizeObserver(() => {
      if (this.#renderTarget) {
        this.#scrollSelectedTimeIntoView(this.#renderTarget);
      }
    });

    for (const column of columns) {
      this.#timeColumnResizeObserver.observe(column);
    }
  }

  // Centres the selected option in each column after a patch, so it also covers a value set from outside and a
  // switch of the view. Glides only when the value moved within one time sheet; the first positioning, a relayout and
  // a switch of From:/To: jump. Skipped while a column has no layout (in a closed popover): the next render does it.
  #scrollSelectedTimeIntoView(target: HTMLElement): void {
    const columns = target.querySelectorAll<HTMLElement>('.cal-time-column');

    if ((this.#view !== 'time1' && this.#view !== 'time2') || columns.length === 0) {
      this.#lastTimeValueKey = '';
      this.#lastTimeLayoutKey = '';
      this.#lastTimeView = '';

      return;
    }

    const time = this.#getTime(this.#view);
    const valueKey = `${this.#view}:${time.hours}:${time.minutes}`;
    const layoutKey = String(columns[0]?.clientHeight ?? 0);

    if (valueKey === this.#lastTimeValueKey && layoutKey === this.#lastTimeLayoutKey) {
      return;
    }

    const settled = this.#lastTimeValueKey !== '' && layoutKey === this.#lastTimeLayoutKey
      && this.#view === this.#lastTimeView;

    // A programmatic smooth scroll does not follow the reduced-motion preference on its own.
    const reducedMotion = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = settled && !reducedMotion ? 'smooth' : 'auto';
    let scrolled = false;

    for (const column of columns) {
      const instances = [...column.querySelectorAll<HTMLElement>('.cal-time-option--selected')];
      const middle = instances[(instances.length - 1) / 2];

      if (middle === undefined || !column.clientHeight) {
        continue;
      }

      const centreOn = (element: HTMLElement) => element.offsetTop - (column.clientHeight - element.offsetHeight) / 2;

      // The distance comes from the nearest copy of the value (23 -> 00 moves one row), but the wheel comes to rest in
      // the middle copy, so it keeps a full copy of runway on either side. Shifting the start by whole copies is
      // invisible.
      const nearest = instances.reduce((best, element) =>
        Math.abs(centreOn(element) - column.scrollTop) < Math.abs(centreOn(best) - column.scrollTop) ? element : best
      );

      const destination = centreOn(middle);
      const start = destination - (centreOn(nearest) - column.scrollTop);

      if (start !== column.scrollTop) {
        column.scrollTop = start;
      }

      this.#autoScrollUntil.set(column, performance.now() + (behavior === 'smooth' ? AUTO_SCROLL_SETTLE_MS : 50));
      column.scrollTo({ top: destination, behavior });
      scrolled = true;
    }

    if (scrolled) {
      this.#lastTimeValueKey = valueKey;
      this.#lastTimeLayoutKey = layoutKey;
      this.#lastTimeView = this.#view;
    }
  }
}

function classMap(classes: Record<string, unknown>): string {
  return Object.keys(classes).filter((name) => classes[name]).join(' ');
}

// A step from 1 to 60; anything else is 60: one option, "00". A minute step cannot filter hours, so 120 does not mean
// "every two hours". Only divisors of 60 give an even grid; another step leaves a shorter gap at the hour.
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
