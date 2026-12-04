import { afterEach, describe, expect, it } from 'vitest';

import type { DatePicker, DatePickerConfig, I18nAdapter } from '../../main/index.js';
import { createDatePicker } from '../../main/index.js';

const GERMAN: Readonly<Record<string, string>> = { timeFrom: 'Von', timeTo: 'Bis', time: 'Zeit' };

const DE: I18nAdapter = { currentLocale: () => 'de-DE', translate: (_, key) => GERMAN[key] ?? null };

afterEach(() => {
  document.body.replaceChildren();
});

// The container of each picker, to find its shadow root.
const containers = new WeakMap<DatePicker, HTMLElement>();

function mount(config: DatePickerConfig = {}): DatePicker {
  const container = document.createElement('div');
  const picker = createDatePicker(config);

  document.body.append(container);
  picker.render(container);
  containers.set(picker, container);

  return picker;
}

const settle = () => new Promise<void>((resolve) => queueMicrotask(resolve));

const shadow = (picker: DatePicker) => containers.get(picker)!.shadowRoot!;
const title = (picker: DatePicker) => shadow(picker).querySelector('.cal-title')?.textContent;

const digitBoxes = (picker: DatePicker) => [
  ...shadow(picker).querySelectorAll<HTMLInputElement>('.cal-time-digits'),
];

function type(input: HTMLInputElement, text: string): void {
  input.value = text;
  input.dispatchEvent(new Event('change'));
}

function press(input: HTMLInputElement, key: string): void {
  input.dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true }));
}

const cell = (picker: DatePicker, text: string) =>
  [...shadow(picker).querySelectorAll<HTMLElement>('.cal-cell')].find((each) => each.textContent === text)!;

describe('createDatePicker', () => {
  it('has no value by default', () => {
    expect(mount().value).toBe('');
  });

  it('shows the month of its value', () => {
    const picker = mount({ value: '2026-03-15' });

    expect(picker.value).toBe('2026-03-15');
    expect(title(picker)).toBe('March 2026');
    expect(cell(picker, '15').classList).toContain('cal-cell--selected');
  });

  it('reads the value in the selection mode', () => {
    const picker = mount({ value: '2026-03', selectionMode: 'month' });

    expect(picker.value).toBe('2026-03');
    expect(title(picker)).toBe('2026');
  });

  it('drops a value that does not fit the selection mode', () => {
    const picker = mount();

    picker.value = '2026-W10';

    expect(picker.value).toBe('');
  });

  it('a click selects, and calls onChange', () => {
    const changes: string[] = [];
    const picker = mount({ value: '2026-03-15', onChange: (value) => changes.push(value) });

    cell(picker, '20').click();

    expect(picker.value).toBe('2026-03-20');
    expect(changes).toEqual(['2026-03-20']);
  });

  it('a range takes two clicks', async () => {
    const picker = mount({ selectionMode: 'dateRange', value: '2026-03-01,2026-03-02' });

    cell(picker, '10').click();
    await settle();
    expect(picker.value).toBe('2026-03-10');

    cell(picker, '5').click();
    expect(picker.value).toBe('2026-03-05,2026-03-10');
  });

  it('a one-day range reports both ends', async () => {
    const picker = mount({ selectionMode: 'dateRange', value: '2026-03-01,2026-03-02' });

    cell(picker, '10').click();
    await settle();
    cell(picker, '10').click();

    expect(picker.value).toBe('2026-03-10,2026-03-10');
  });

  it('setting the value calls no onChange', () => {
    let changes = 0;
    const picker = mount({ onChange: () => changes++ });

    picker.value = '2026-03-15';

    expect(changes).toBe(0);
  });

  it('update changes properties; an undefined one changes nothing', async () => {
    const picker = mount({ value: '2026-03-15', calendarSize: 'maximal' });
    const ones = () => [...shadow(picker).querySelectorAll('.cal-cell')].filter((each) => each.textContent === '1');

    picker.update({ minDate: new Date(2026, 2, 10), calendarSize: undefined });
    await settle();

    expect(cell(picker, '9').classList).toContain('cal-cell--disabled');
    // Still six weeks: the 1st of March and of April.
    expect(ones()).toHaveLength(2);
  });

  it('an invalid property throws a RangeError', () => {
    const picker = mount();

    expect(() => createDatePicker({ minuteStep: 0 })).toThrow(RangeError);
    expect(() => picker.update({ minuteStep: 7.5 })).toThrow(RangeError);
    expect(() => picker.update({ calendarSize: 'huge' as never })).toThrow(RangeError);
    expect(() => picker.update({ selectionMode: 'day' as never })).toThrow(RangeError);
    expect(() => picker.update({ minDate: new Date(Number.NaN) })).toThrow(RangeError);
  });

  it('disables the days before min-date', () => {
    const picker = mount({ value: '2026-03-15', minDate: new Date(2026, 2, 10) });

    expect(cell(picker, '9').classList).toContain('cal-cell--disabled');
    expect(cell(picker, '10').classList).not.toContain('cal-cell--disabled');
  });

  it('selects weeks', () => {
    const picker = mount({ selectionMode: 'week', value: '2026-W12' });

    expect(picker.value).toBe('2026-W12');
    expect(title(picker)).toBe('March 2026');
  });

  it('selects quarters', () => {
    const picker = mount({ selectionMode: 'quarter', value: '2026-Q2' });

    expect(picker.value).toBe('2026-Q2');
    expect(shadow(picker).querySelectorAll('.cal-cell')).toHaveLength(4);
  });

  it('a time mode shows the digit boxes and AM/PM in en-US', () => {
    const picker = mount({ selectionMode: 'time', value: '14:30' });
    const [hour, minute] = digitBoxes(picker);

    expect(picker.value).toBe('14:30');
    expect(hour?.value).toBe('02');
    expect(minute?.value).toBe('30');
    expect(shadow(picker).querySelector('[aria-pressed="true"]')?.textContent).toBe('PM');
  });

  it('a typed hour or minute is taken on change; an invalid one is put back', async () => {
    let changes = 0;
    const picker = mount({ selectionMode: 'time', value: '14:30', i18n: DE, onChange: () => changes++ });
    const [hour, minute] = digitBoxes(picker);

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
    const picker = mount({ selectionMode: 'time', value: '14:30' });

    type(digitBoxes(picker)[0]!, '3');
    expect(picker.value).toBe('15:30');
  });

  it('the arrow keys step and wrap, the minutes by the minute step', async () => {
    const picker = mount({ selectionMode: 'time', value: '23:50', minuteStep: 15, i18n: DE });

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
    const picker = mount({ selectionMode: 'time', value: '10:00', i18n: DE });
    const insert = (data: string) =>
      digitBoxes(picker)[0]!.dispatchEvent(
        new InputEvent('beforeinput', { data, inputType: 'insertText', cancelable: true }),
      );

    expect(insert('7')).toBe(true);
    expect(insert('a')).toBe(false);
    expect(insert('1:')).toBe(false);
  });

  it('the mouse wheel steps a box only while it has the focus, one step per notch', async () => {
    const picker = mount({ selectionMode: 'time', value: '10:00', i18n: DE });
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
    const picker = mount({ selectionMode: 'dateTime', value: '2026-03-15T14:30', i18n: DE });

    expect(title(picker)).toBe('März 2026');
    expect(shadow(picker).querySelector('.cal-time-label')?.textContent).toBe('Zeit');
    expect(digitBoxes(picker).map((box) => box.value)).toEqual(['14', '30']);
    expect(shadow(picker).querySelector('.cal-time-rows--compact')).not.toBeNull();
  });

  it('a range of dates with times: From and To side by side', () => {
    const picker = mount({ selectionMode: 'dateTimeRange', value: '2026-03-15T08:00,2026-03-16T17:15', i18n: DE });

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
    const picker = mount({ selectionMode: 'dateTime', value: '2026-03-01T00:00', i18n: DE });

    picker.value = '';
    await settle();
    type(digitBoxes(picker)[0]!, '9');
    expect(picker.value).toBe('');
    await settle();

    cell(picker, '15').click();
    expect(picker.value).toBe('2026-03-15T09:00');
  });

  it('AM/PM swaps the half of the day', () => {
    const picker = mount({ selectionMode: 'time', value: '09:15' });

    shadow(picker).querySelector<HTMLButtonElement>('[aria-pressed="false"]')!.click();
    expect(picker.value).toBe('21:15');
  });

  it('a new selection mode reads the value again', () => {
    const picker = mount({ selectionMode: 'dateRange', value: '2026-03-01,2026-03-05' });

    picker.update({ selectionMode: 'dates' });
    expect(picker.value).toBe('2026-03-01,2026-03-05');

    picker.update({ selectionMode: 'month' });
    expect(picker.value).toBe('');
  });

  it('takes its texts and locale from the adapter', () => {
    const picker = mount({ selectionMode: 'timeRange', value: '08:00,17:00', i18n: DE });

    expect(shadow(picker).textContent).toContain('Von');
    expect(shadow(picker).textContent).toContain('Bis');
    // 24 hours in German: no AM/PM.
    expect(shadow(picker).querySelector('[aria-pressed]')).toBeNull();
    expect(digitBoxes(picker)[1]?.getAttribute('aria-label')).toBe('Minute');
  });

  it('resetView goes back to the month of today', async () => {
    const picker = mount({ value: '2020-01-15' });

    picker.resetView();
    await settle();

    expect(title(picker)).toBe(
      new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long' }).format(new Date()),
    );
  });

  it('renders into the shadow root the server rendered, and as one on the server', () => {
    const container = document.createElement('div');
    const picker = createDatePicker({ value: '2026-03-15' });
    const html = picker.renderToString();

    expect(html).toMatch(/^<template shadowrootmode="open"><style>/);
    expect(html).toContain('March 2026');

    const root = container.attachShadow({ mode: 'open' });

    picker.render(container);
    expect(container.shadowRoot).toBe(root);
    expect(root.querySelector('.cal-title')?.textContent).toBe('March 2026');
  });

  it('destroy stops rendering', async () => {
    const picker = mount({ value: '2026-03-15' });

    picker.destroy();
    picker.value = '2026-05-01';
    await settle();

    expect(title(picker)).toBe('March 2026');
  });
});
