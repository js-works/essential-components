import { describe, expect, it } from 'vitest';

import { formatPickerValue } from '../../../main/form/dates/format-picker-value.js';

describe('formatPickerValue', () => {
  it('formats each unit in the locale', () => {
    expect(formatPickerValue('2026-12-04', 'date', 'en-US')).toBe('Dec 4, 2026');
    expect(formatPickerValue('2026-W49', 'week', 'en-US')).toBe('Week 49, 2026');
    expect(formatPickerValue('2026-W49', 'week', 'de-DE')).toBe('Woche 49, 2026');
    expect(formatPickerValue('2026-12', 'month', 'en-US')).toBe('Dec 2026');
    expect(formatPickerValue('2026-Q4', 'quarter', 'en-US')).toBe('Quarter 4, 2026');
    expect(formatPickerValue('2026', 'year', 'en-US')).toBe('2026');
    expect(formatPickerValue('14:30', 'time', 'de-DE')).toBe('14:30');
  });

  it('joins several values, and a range with a dash (two days shortened by formatRange)', () => {
    // `formatRange` puts thin spaces around its dash.
    expect(formatPickerValue('2026-12-01,2026-12-14', 'dateRange', 'en-US')).toBe('Dec 1\u2009–\u200914, 2026');
    expect(formatPickerValue('2026-01,2026-03', 'monthRange', 'en-US')).toBe('Jan 2026 – Mar 2026');
    expect(formatPickerValue('2026,2027', 'years', 'en-US')).toBe('2026, 2027');
    expect(formatPickerValue('', 'date', 'en-US')).toBe('');
  });
});
