import { render, screen } from '@testing-library/react';
import { createInstance } from 'i18next';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import { describe, expect, it } from 'vitest';

import { localeFormatterOf } from '../../main/core/micro-app/format.js';
import { useFormat } from '../../main/index.js';

describe('the locale formatter', () => {
  const en = localeFormatterOf('en-US');
  const de = localeFormatterOf('de-DE');

  it('formats numbers with Intl\'s options', () => {
    expect(en.number(1234.5)).toBe('1,234.5');
    expect(de.number(1234.5)).toBe('1.234,5');
    expect(en.number(0.25, { style: 'percent' })).toBe('25%');
  });

  it('formats a point in time, by default as a medium date and a short time', () => {
    expect(en.dateTime('2026-09-15T10:00')).toBe('Sep 15, 2026, 10:00 AM');
    expect(de.dateTime(new Date(2026, 8, 15, 10, 0), { timeStyle: 'short' })).toBe('10:00');
    expect(en.dateTime('')).toBe('');
  });

  it('formats a day as that day, whatever the time zone', () => {
    expect(en.day('2026-09-15')).toBe('Sep 15, 2026');
    expect(en.day('2026-09-15T23:30')).toBe('Sep 15, 2026');
    expect(de.day('2026-09-15', { day: 'numeric', month: 'long' })).toBe('15. September');
    expect(en.day('')).toBe('');
  });

  it('formats a relative time', () => {
    expect(en.relativeTime(-3, 'day')).toBe('3 days ago');
    expect(en.relativeTime(1, 'day', { numeric: 'auto' })).toBe('tomorrow');
  });

  it('is the same object for a locale', () => {
    expect(localeFormatterOf('en-US')).toBe(en);
  });
});

function Day() {
  return <p>{useFormat().day('2026-09-15')}</p>;
}

describe('useFormat', () => {
  // First: `initReactI18next` makes its instance the global one of react-i18next.
  it('formats in en-US without an i18next instance', () => {
    render(<Day />);

    expect(screen.getByText('Sep 15, 2026')).toBeTruthy();
  });

  it('follows the language of the app\'s i18next', async () => {
    const i18n = createInstance();
    await i18n.use(initReactI18next).init({ lng: 'de', resources: {} });

    render(
      <I18nextProvider i18n={i18n}>
        <Day />
      </I18nextProvider>,
    );

    expect(screen.getByText('15.09.2026')).toBeTruthy();
  });
});
