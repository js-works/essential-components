// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { createDatePicker, createDatePickerTheme, createMantineDatePickerTheme } from '../../main/index.js';

describe('createDatePickerTheme', () => {
  it('puts the given keys on the default theme, ignoring undefined ones', () => {
    const theme = createDatePickerTheme({ cellSelectedBackgroundColor: 'teal', fontSize: undefined });

    expect(theme.cellSelectedBackgroundColor).toBe('teal');
    expect(theme.fontSize).toBe('0.875rem');
    expect(createDatePickerTheme()).not.toBe(createDatePickerTheme());
  });

  it('puts the theme\'s values into the stylesheet, without custom properties', () => {
    const theme = createDatePickerTheme({ cellSelectedBackgroundColor: 'teal', buttonBorderRadius: '3px' });
    const html = createDatePicker({ theme }).renderToString();
    const css = /<style>([\s\S]*?)<\/style>/.exec(html)?.[1] ?? '';

    expect(css).toContain('background-color: teal');
    expect(css).toContain('border-radius: 3px');
    expect(css).not.toMatch(/var\(--|[\s{;]--[a-z-]+:/);
  });
});

describe('createMantineDatePickerTheme', () => {
  it('maps every value onto Mantine\'s variables, with the given keys on top', () => {
    const theme = createMantineDatePickerTheme({ buttonBorderRadius: '0' });

    expect(Object.keys(theme).sort()).toEqual(Object.keys(createDatePickerTheme()).sort());
    expect(theme.cellSelectedBackgroundColor).toBe('var(--mantine-primary-color-filled)');
    expect(theme.buttonBorderRadius).toBe('0');
  });
});
