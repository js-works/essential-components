// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { GregorianCalendar } from '../../main/core/gregorian-calendar.js';
import { EN } from '../../main/texts/en.js';
import type { DatePickerViewProps } from '../../main/view/date-picker-view.js';
import { DatePickerView } from '../../main/view/date-picker-view.js';
import { h, renderToString } from '../../main/view/vdom.js';

// Without a DOM: server-side rendering.
describe('renderToString', () => {
  it('escapes texts and attributes, and leaves out handlers and keys', () => {
    const html = renderToString(
      h('div', { key: 'k', class: 'a"b', onclick: () => {}, hidden: true, title: null }, '<&>'),
    );

    expect(html).toBe('<div class="a&quot;b" hidden>&lt;&amp;&gt;</div>');
  });

  it('a void element has no end tag, an SVG its namespace', () => {
    expect(renderToString(h('input', { value: '07' }))).toBe('<input value="07">');
    expect(renderToString(h('svg', null))).toBe('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
  });

  it('renders the whole picker', () => {
    const props: DatePickerViewProps = {
      selectionMode: 'dateTime',
      accentuateHeader: false,
      showWeekNumbers: false,
      calendarSize: 'minimal',
      highlightCurrent: false,
      highlightWeekends: false,
      disableWeekends: false,
      enableCenturyView: false,
      minuteStep: 1,
      minDate: null,
      maxDate: null,
    };

    const view = new DatePickerView({
      calendar: new GregorianCalendar(() => 'en-US'),
      getLocale: () => 'en-US',
      getText: (key) => EN[key](),
      getProps: () => props,
      requestUpdate: () => {},
      onChange: () => {},
    });

    view.setValue('2026-03-15T14:30');

    const html = view.renderToString();

    expect(html).toContain('March 2026');
    expect(html).toContain('cal-cell--selected');
    expect(html).toContain('value="02"');
    expect(html).toContain('value="30"');
  });
});
