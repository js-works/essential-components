import { afterEach, describe, expect, it } from 'vitest';

import type { DatePickerElement, I18nAdapter } from '../../main/index.js';
import { createDatePickerClass } from '../../main/index.js';

customElements.define('test-date-picker', createDatePickerClass());

const GERMAN: Readonly<Record<string, string>> = { timeFrom: 'Von', timeTo: 'Bis', time: 'Zeit' };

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

const digitBoxes = (element: DatePickerElement) => [
  ...shadow(element).querySelectorAll<HTMLInputElement>('.cal-time-digits'),
];

function type(input: HTMLInputElement, text: string): void {
  input.value = text;
  input.dispatchEvent(new Event('change'));
}

function press(input: HTMLInputElement, key: string): void {
  input.dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true }));
}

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

  it('a time mode shows the digit boxes and AM/PM in en-US', () => {
    const picker = mount('<test-date-picker selection-mode="time" value="14:30"></test-date-picker>');
    const [hour, minute] = digitBoxes(picker);

    expect(picker.value).toBe('14:30');
    expect(hour?.value).toBe('02');
    expect(minute?.value).toBe('30');
    expect(shadow(picker).querySelector('[aria-pressed="true"]')?.textContent).toBe('PM');
  });

  it('a typed hour or minute is taken on change; an invalid one is put back', async () => {
    const picker = mount('<test-date-picker-de selection-mode="time" value="14:30"></test-date-picker-de>');
    const [hour, minute] = digitBoxes(picker);
    let changes = 0;

    picker.addEventListener('change', () => changes++);
    type(hour!, '9');
    await settle();
    expect(picker.value).toBe('09:30');
    expect(hour?.value).toBe('09');

    type(minute!, '75');
    await settle();
    expect(picker.value).toBe('09:30');
    expect(minute?.value).toBe('30');
    expect(changes).toBe(1);
  });

  it('a typed hour of a 12-hour clock keeps the half of the day', () => {
    const picker = mount('<test-date-picker selection-mode="time" value="14:30"></test-date-picker>');

    type(digitBoxes(picker)[0]!, '3');
    expect(picker.value).toBe('15:30');
  });

  it('the arrow keys step and wrap, the minutes by the minute step', async () => {
    const picker = mount(
      '<test-date-picker-de selection-mode="time" value="23:50" minute-step="15"></test-date-picker-de>',
    );

    press(digitBoxes(picker)[0]!, 'ArrowUp');
    expect(picker.value).toBe('00:50');
    await settle();

    press(digitBoxes(picker)[1]!, 'ArrowUp');
    expect(picker.value).toBe('00:00');
    await settle();

    press(digitBoxes(picker)[1]!, 'ArrowDown');
    expect(picker.value).toBe('00:45');
  });

  it('a box takes digits only', () => {
    const picker = mount('<test-date-picker-de selection-mode="time" value="10:00"></test-date-picker-de>');
    const insert = (data: string) =>
      digitBoxes(picker)[0]!.dispatchEvent(
        new InputEvent('beforeinput', { data, inputType: 'insertText', cancelable: true }),
      );

    expect(insert('7')).toBe(true);
    expect(insert('a')).toBe(false);
    expect(insert('1:')).toBe(false);
  });

  it('the mouse wheel steps a box only while it has the focus, one step per notch', async () => {
    const picker = mount('<test-date-picker-de selection-mode="time" value="10:00"></test-date-picker-de>');
    const wheel = (deltaY: number) =>
      digitBoxes(picker)[0]!.dispatchEvent(new WheelEvent('wheel', { deltaY, cancelable: true }));

    wheel(-100);
    expect(picker.value).toBe('10:00');

    digitBoxes(picker)[0]!.focus();
    wheel(-100);
    expect(picker.value).toBe('11:00');
    await settle();

    // A trackpad's small deltas add up.
    wheel(20);
    wheel(20);
    expect(picker.value).toBe('11:00');
    wheel(20);
    expect(picker.value).toBe('10:00');
  });

  it('a date with its time: the time row under the sheet', () => {
    const picker = mount(
      '<test-date-picker-de selection-mode="dateTime" value="2026-03-15T14:30"></test-date-picker-de>',
    );

    expect(title(picker)).toBe('März 2026');
    expect(shadow(picker).querySelector('.cal-time-label')?.textContent).toBe('Zeit');
    expect(digitBoxes(picker).map((box) => box.value)).toEqual(['14', '30']);
    expect(shadow(picker).querySelector('.cal-time-rows--compact')).not.toBeNull();
  });

  it('a range of dates with times: From and To side by side', () => {
    const picker = mount(
      '<test-date-picker-de selection-mode="dateTimeRange" value="2026-03-15T08:00,2026-03-16T17:15"></test-date-picker-de>',
    );

    const groups = [...shadow(picker).querySelectorAll('.cal-time-row')];

    // The labels only for assistive tech; a dash between.
    expect(groups.map((group) => group.getAttribute('aria-label'))).toEqual(['Von', 'Bis']);
    expect(shadow(picker).querySelector('.cal-time-label')).toBeNull();
    expect(shadow(picker).querySelector('.cal-time-range-dash')?.textContent).toBe('\u2013');
    // Each time with its date below it.
    expect([...shadow(picker).querySelectorAll('.cal-time-date')].map((date) => date.textContent)).toEqual([
      '15. März 2026',
      '16. März 2026',
    ]);
    expect(digitBoxes(picker).map((box) => box.value)).toEqual(['08', '00', '17', '15']);
    expect(shadow(picker).querySelector('.cal-time-rows--side-by-side')).not.toBeNull();
  });

  it('a time set before the date enters the value with the date', async () => {
    const picker = mount(
      '<test-date-picker-de selection-mode="dateTime" value="2026-03-01T00:00"></test-date-picker-de>',
    );

    picker.value = '';
    await settle();
    type(digitBoxes(picker)[0]!, '9');
    expect(picker.value).toBe('');
    await settle();

    cell(picker, '15').click();
    expect(picker.value).toBe('2026-03-15T09:00');
  });

  it('AM/PM swaps the half of the day', () => {
    const picker = mount('<test-date-picker selection-mode="time" value="09:15"></test-date-picker>');

    shadow(picker).querySelector<HTMLButtonElement>('[aria-pressed="false"]')!.click();
    expect(picker.value).toBe('21:15');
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

    expect(shadow(picker).textContent).toContain('Von');
    expect(shadow(picker).textContent).toContain('Bis');
    // 24 hours in German: no AM/PM.
    expect(shadow(picker).querySelector('[aria-pressed]')).toBeNull();
    expect(digitBoxes(picker)[1]?.getAttribute('aria-label')).toBe('Minute');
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
