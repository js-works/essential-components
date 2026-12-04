import { afterEach, describe, expect, it } from 'vitest';

import type { DatePickerElement, I18nAdapter } from '../../main/index.js';
import { createDatePickerClass } from '../../main/index.js';

customElements.define('test-date-picker', createDatePickerClass());

const GERMAN: Readonly<Record<string, string>> = { timeFrom: 'Von:', timeTo: 'Bis:', backToCalendar: 'Zurück' };

customElements.define(
  'test-date-picker-de',
  createDatePickerClass({
    i18n: { currentLocale: () => 'de-DE', translate: (_, key) => GERMAN[key] ?? null } satisfies I18nAdapter,
  }),
);

afterEach(() => {
  document.body.replaceChildren();
});

function mount(html: string): DatePickerElement {
  document.body.innerHTML = html;

  return document.body.firstElementChild as DatePickerElement;
}

const settle = () => new Promise<void>((resolve) => queueMicrotask(resolve));

const shadow = (element: DatePickerElement) => element.shadowRoot!;
const title = (element: DatePickerElement) => shadow(element).querySelector('.cal-title')?.textContent;

const cell = (element: DatePickerElement, text: string) =>
  [...shadow(element).querySelectorAll<HTMLElement>('.cal-cell')].find((each) => each.textContent === text)!;

describe('the date picker element', () => {
  it('has its defaults', () => {
    const picker = mount('<test-date-picker></test-date-picker>');

    expect(picker.value).toBe('');
    expect(picker.selectionMode).toBe('date');
    expect(picker.calendarSize).toBe('minimal');
    expect(picker.minuteStep).toBe(1);
    expect(picker.minDate).toBeNull();
    expect(picker.showWeekNumbers).toBe(false);
  });

  it('shows the month of its value', () => {
    const picker = mount('<test-date-picker value="2026-03-15"></test-date-picker>');

    expect(picker.value).toBe('2026-03-15');
    expect(title(picker)).toBe('March 2026');
    expect(cell(picker, '15').classList).toContain('cal-cell--selected');
  });

  it('reads the value in the selection mode, whatever the order of the attributes', () => {
    const picker = mount('<test-date-picker value="2026-03" selection-mode="month"></test-date-picker>');

    expect(picker.value).toBe('2026-03');
    expect(title(picker)).toBe('2026');
  });

  it('drops a value that does not fit the selection mode', () => {
    const picker = mount('<test-date-picker></test-date-picker>');

    picker.value = '2026-W10';

    expect(picker.value).toBe('');
  });

  it('a click selects, and fires change', () => {
    const picker = mount('<test-date-picker value="2026-03-15"></test-date-picker>');
    let changes = 0;

    picker.addEventListener('change', () => changes++);
    cell(picker, '20').click();

    expect(picker.value).toBe('2026-03-20');
    expect(changes).toBe(1);
  });

  it('a range takes two clicks', async () => {
    const picker = mount(
      '<test-date-picker selection-mode="dateRange" value="2026-03-01,2026-03-02"></test-date-picker>',
    );

    cell(picker, '10').click();
    await settle();
    expect(picker.value).toBe('2026-03-10');

    cell(picker, '5').click();
    expect(picker.value).toBe('2026-03-05,2026-03-10');
  });

  it('a one-day range reports both ends', async () => {
    const picker = mount(
      '<test-date-picker selection-mode="dateRange" value="2026-03-01,2026-03-02"></test-date-picker>',
    );

    cell(picker, '10').click();
    await settle();
    cell(picker, '10').click();

    expect(picker.value).toBe('2026-03-10,2026-03-10');
  });

  it('setting the value fires no change', () => {
    const picker = mount('<test-date-picker></test-date-picker>');
    let changes = 0;

    picker.addEventListener('change', () => changes++);
    picker.value = '2026-03-15';

    expect(changes).toBe(0);
  });

  it('the properties reflect their attributes', () => {
    const picker = mount('<test-date-picker></test-date-picker>');

    picker.selectionMode = 'weeks';
    picker.showWeekNumbers = true;
    picker.minuteStep = 15;
    picker.minDate = new Date(2026, 2, 5);

    expect(picker.getAttribute('selection-mode')).toBe('weeks');
    expect(picker.hasAttribute('show-week-numbers')).toBe(true);
    expect(picker.getAttribute('minute-step')).toBe('15');
    expect(picker.getAttribute('min-date')).toBe('2026-03-05');
    expect(picker.minDate?.getDate()).toBe(5);
  });

  it('an invalid value of a property throws a RangeError, an invalid attribute is the default', () => {
    const picker = mount('<test-date-picker minute-step="0" calendar-size="huge"></test-date-picker>');

    expect(picker.minuteStep).toBe(1);
    expect(picker.calendarSize).toBe('minimal');
    expect(() => (picker.minuteStep = 0)).toThrow(RangeError);
    expect(() => (picker.minuteStep = 7.5)).toThrow(RangeError);
    expect(() => (picker.calendarSize = 'huge' as never)).toThrow(RangeError);
    expect(() => (picker.selectionMode = 'day' as never)).toThrow(RangeError);
    expect(() => (picker.minDate = new Date(Number.NaN))).toThrow(RangeError);
  });

  it('disables the days before min-date', () => {
    const picker = mount('<test-date-picker value="2026-03-15" min-date="2026-03-10"></test-date-picker>');

    expect(cell(picker, '9').classList).toContain('cal-cell--disabled');
    expect(cell(picker, '10').classList).not.toContain('cal-cell--disabled');
  });

  it('selects weeks', () => {
    const picker = mount('<test-date-picker selection-mode="week" value="2026-W12"></test-date-picker>');

    expect(picker.value).toBe('2026-W12');
    expect(title(picker)).toBe('March 2026');
  });

  it('selects quarters', () => {
    const picker = mount('<test-date-picker selection-mode="quarter" value="2026-Q2"></test-date-picker>');

    expect(picker.value).toBe('2026-Q2');
    expect(shadow(picker).querySelectorAll('.cal-cell')).toHaveLength(4);
  });

  it('a time mode shows the wheels, in 12-hour mode in en-US', () => {
    const picker = mount('<test-date-picker selection-mode="time" value="14:30"></test-date-picker>');

    expect(picker.value).toBe('14:30');
    expect(shadow(picker).querySelectorAll('[role="listbox"]')).toHaveLength(3);
  });

  it('a new selection mode reads the value again', () => {
    const picker = mount(
      '<test-date-picker selection-mode="dateRange" value="2026-03-01,2026-03-05"></test-date-picker>',
    );

    picker.selectionMode = 'dates';
    expect(picker.value).toBe('2026-03-01,2026-03-05');

    picker.selectionMode = 'month';
    expect(picker.value).toBe('');
  });

  it('takes its texts and locale from the adapter', () => {
    const picker = mount('<test-date-picker-de selection-mode="timeRange" value="08:00,17:00"></test-date-picker-de>');

    expect(shadow(picker).textContent).toContain('Von:');
    expect(shadow(picker).textContent).toContain('Bis:');
    // 24 hours in German: no AM/PM column.
    expect(shadow(picker).querySelectorAll('[role="listbox"]')).toHaveLength(2);
  });

  it('resetView goes back to the month of today', async () => {
    const picker = mount('<test-date-picker value="2020-01-15"></test-date-picker>');

    picker.resetView();
    await settle();

    expect(title(picker)).toBe(
      new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long' }).format(new Date()),
    );
  });
});
