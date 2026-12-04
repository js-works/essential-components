import { GregorianCalendar } from '../core/gregorian-calendar.js';
import { SELECTION_MODES } from '../core/selection-modes.js';
import type { Localizer } from '../core/texts.js';
import { createLocalizer } from '../core/texts.js';
import { constant } from '../core/utils.js';
import type { DatePickerCalendarSize, DatePickerSelectionMode, I18nAdapter } from '../index.js';
import { DatePickerView } from '../view/date-picker-view.js';

export { DatePickerElementBase };

const CALENDAR_SIZES = constant<readonly DatePickerCalendarSize[]>(['default', 'minimal', 'maximal']);

const DEFAULT_SELECTION_MODE: DatePickerSelectionMode = 'date';
const DEFAULT_CALENDAR_SIZE: DatePickerCalendarSize = 'minimal';
const DEFAULT_MINUTE_STEP = 1;

const DATE_ATTRIBUTE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

const BOOLEAN_ATTRIBUTES = constant([
  'accentuate-header',
  'show-week-numbers',
  'highlight-current',
  'highlight-weekends',
  'disable-weekends',
  'enable-century-view',
]);

// The element's behavior; `createDatePickerClass` adds the config. The properties are reflected by their attributes
// (except `value`: its attribute sets the value, like the default value of an `<input>`).
class DatePickerElementBase extends HTMLElement {
  static readonly observedAttributes = [
    'value',
    'selection-mode',
    'calendar-size',
    'minute-step',
    'min-date',
    'max-date',
    ...BOOLEAN_ATTRIBUTES,
  ];

  readonly #i18n: I18nAdapter | undefined;
  readonly #view: DatePickerView;
  readonly #container: HTMLDivElement;
  #localizer: Localizer;
  // The value's text as last set or changed: a new selection mode reads it again.
  #valueText = '';
  #updateScheduled = false;
  #unsubscribeI18n: (() => void) | undefined;

  constructor(styles: CSSStyleSheet | string, i18n: I18nAdapter | undefined) {
    super();

    this.#i18n = i18n;
    this.#localizer = createLocalizer(i18n);

    const shadow = this.attachShadow({ mode: 'open' });

    if (typeof styles === 'string') {
      const style = document.createElement('style');

      style.textContent = styles;
      shadow.append(style);
    } else {
      shadow.adoptedStyleSheets = [styles];
    }

    this.#container = document.createElement('div');
    this.#container.className = 'base';
    shadow.append(this.#container);

    this.#view = new DatePickerView({
      calendar: new GregorianCalendar(() => this.#localizer.locale),
      getLocale: () => this.#localizer.locale,
      getText: (key) => this.#localizer.text(key),
      getProps: () => ({
        selectionMode: this.selectionMode,
        accentuateHeader: this.accentuateHeader,
        showWeekNumbers: this.showWeekNumbers,
        calendarSize: this.calendarSize,
        highlightCurrent: this.highlightCurrent,
        highlightWeekends: this.highlightWeekends,
        disableWeekends: this.disableWeekends,
        enableCenturyView: this.enableCenturyView,
        minuteStep: this.minuteStep,
        minDate: this.minDate,
        maxDate: this.maxDate,
      }),
      requestUpdate: () => this.#requestUpdate(),
      onChange: () => {
        this.#valueText = this.#view.getValue();
        this.dispatchEvent(new Event('change', { bubbles: true }));
      },
    });
  }

  get value(): string {
    return this.#view.getValue();
  }

  set value(value: string) {
    this.#valueText = String(value);
    this.#view.setValue(this.#valueText);
  }

  get selectionMode(): DatePickerSelectionMode {
    const value = this.getAttribute('selection-mode');

    return value !== null && Object.hasOwn(SELECTION_MODES, value)
      ? value as DatePickerSelectionMode
      : DEFAULT_SELECTION_MODE;
  }

  set selectionMode(value: DatePickerSelectionMode) {
    if (!Object.hasOwn(SELECTION_MODES, value)) {
      throw new RangeError(`Invalid selection mode: ${String(value)}`);
    }

    this.setAttribute('selection-mode', value);
  }

  get calendarSize(): DatePickerCalendarSize {
    const value = this.getAttribute('calendar-size');

    return CALENDAR_SIZES.find((size) => size === value) ?? DEFAULT_CALENDAR_SIZE;
  }

  set calendarSize(value: DatePickerCalendarSize) {
    if (!CALENDAR_SIZES.includes(value)) {
      throw new RangeError(`Invalid calendar size: ${String(value)}`);
    }

    this.setAttribute('calendar-size', value);
  }

  get minuteStep(): number {
    const value = Number(this.getAttribute('minute-step') ?? Number.NaN);

    return isMinuteStep(value) ? value : DEFAULT_MINUTE_STEP;
  }

  set minuteStep(value: number) {
    if (!isMinuteStep(value)) {
      throw new RangeError(`The minute step must be a whole number from 1 to 60: ${String(value)}`);
    }

    this.setAttribute('minute-step', String(value));
  }

  get minDate(): Date | null {
    return parseDateAttribute(this.getAttribute('min-date'));
  }

  set minDate(value: Date | null) {
    this.#setDateAttribute('min-date', value);
  }

  get maxDate(): Date | null {
    return parseDateAttribute(this.getAttribute('max-date'));
  }

  set maxDate(value: Date | null) {
    this.#setDateAttribute('max-date', value);
  }

  get accentuateHeader(): boolean {
    return this.hasAttribute('accentuate-header');
  }

  set accentuateHeader(value: boolean) {
    this.toggleAttribute('accentuate-header', Boolean(value));
  }

  get showWeekNumbers(): boolean {
    return this.hasAttribute('show-week-numbers');
  }

  set showWeekNumbers(value: boolean) {
    this.toggleAttribute('show-week-numbers', Boolean(value));
  }

  get highlightCurrent(): boolean {
    return this.hasAttribute('highlight-current');
  }

  set highlightCurrent(value: boolean) {
    this.toggleAttribute('highlight-current', Boolean(value));
  }

  get highlightWeekends(): boolean {
    return this.hasAttribute('highlight-weekends');
  }

  set highlightWeekends(value: boolean) {
    this.toggleAttribute('highlight-weekends', Boolean(value));
  }

  get disableWeekends(): boolean {
    return this.hasAttribute('disable-weekends');
  }

  set disableWeekends(value: boolean) {
    this.toggleAttribute('disable-weekends', Boolean(value));
  }

  get enableCenturyView(): boolean {
    return this.hasAttribute('enable-century-view');
  }

  set enableCenturyView(value: boolean) {
    this.toggleAttribute('enable-century-view', Boolean(value));
  }

  resetView(): void {
    this.#view.resetView();
  }

  connectedCallback(): void {
    this.#unsubscribeI18n = this.#i18n?.onChange?.(() => this.#requestUpdate());
    this.#render();
  }

  disconnectedCallback(): void {
    this.#unsubscribeI18n?.();
    this.#unsubscribeI18n = undefined;
    this.#view.destroy();
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) {
      return;
    }

    if (name === 'value') {
      this.value = newValue ?? '';
    } else if (name === 'selection-mode') {
      this.#view.setValue(this.#valueText);
    } else {
      this.#requestUpdate();
    }
  }

  #setDateAttribute(name: string, value: Date | null): void {
    if (value === null) {
      this.removeAttribute(name);
    } else if (value instanceof Date && !Number.isNaN(value.getTime())) {
      this.setAttribute(name, formatDateAttribute(value));
    } else {
      throw new RangeError(`Invalid date for ${name}`);
    }
  }

  // Once per task, however many properties change.
  #requestUpdate(): void {
    if (this.#updateScheduled || !this.isConnected) {
      return;
    }

    this.#updateScheduled = true;

    queueMicrotask(() => {
      this.#updateScheduled = false;

      if (this.isConnected) {
        this.#render();
      }
    });
  }

  #render(): void {
    this.#localizer = createLocalizer(this.#i18n);
    this.#view.render(this.#container);
  }
}

function isMinuteStep(value: number): boolean {
  return Number.isInteger(value) && value >= 1 && value <= 60;
}

// A day as 'YYYY-MM-DD', in local time (`new Date('2026-12-04')` would be midnight UTC: the day before, west of UTC).
function parseDateAttribute(value: string | null): Date | null {
  const match = value === null ? null : DATE_ATTRIBUTE_PATTERN.exec(value);

  if (!match) {
    return null;
  }

  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));

  return date.getDate() === Number(match[3]) ? date : null;
}

function formatDateAttribute(date: Date): string {
  const pad = (number: number) => String(number).padStart(2, '0');

  return `${String(date.getFullYear()).padStart(4, '0')}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
