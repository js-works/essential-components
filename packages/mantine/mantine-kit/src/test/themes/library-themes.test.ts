import { describe, expect, it } from 'vitest';

import { createCockpitTheme } from '@local/cockpit';
import { createDataTableTheme } from '@local/data-table/themes';
import { createDatePickerTheme } from '@local/ui-elements/date-picker';
import { createFileUploadTheme } from '@local/ui-elements/file-upload/themes';
import { createUiElementsTheme } from '@local/ui-elements/themes';

import { createMantineCockpitTheme } from '../../main/themes/cockpit.js';
import { createMantineDataTableTheme } from '../../main/themes/data-table.js';
import { createMantineDatePickerTheme } from '../../main/themes/date-picker.js';
import { createMantineFileUploadTheme } from '../../main/themes/file-upload.js';
import { createMantineUiElementsTheme } from '../../main/themes/ui-elements.js';

// The universal packages' themes on Mantine's variables: every key of the package's default theme, colors only from
// Mantine, the given keys on top (an undefined one hides nothing), a new object each call.
const HARD_COLOR = /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i;

describe('createMantineDatePickerTheme', () => {
  it('maps every value onto Mantine\'s variables, with the given keys on top', () => {
    const theme = createMantineDatePickerTheme({ buttonBorderRadius: '0' });

    expect(Object.keys(theme).sort()).toEqual(Object.keys(createDatePickerTheme()).sort());
    expect(theme.cellSelectedBackgroundColor).toBe('var(--mantine-primary-color-filled)');
    expect(theme.buttonBorderRadius).toBe('0');
  });
});

describe('createMantineFileUploadTheme', () => {
  it('maps every value onto Mantine\'s variables', () => {
    const { focusRingWidth, focusRingOffset, ...mapped } = createMantineFileUploadTheme();

    expect([focusRingWidth, focusRingOffset]).toEqual(['2px', '2px']);
    expect(Object.keys(createMantineFileUploadTheme()).sort()).toEqual(Object.keys(createFileUploadTheme()).sort());

    for (const value of Object.values(mapped)) {
      expect(value).toContain('var(--mantine-');
      expect(value).not.toMatch(HARD_COLOR);
    }
  });

  it('the given keys on top, an undefined one hides nothing; a new object each call', () => {
    const theme = createMantineFileUploadTheme({ progressColor: 'teal', borderRadius: undefined });

    expect(theme.progressColor).toBe('teal');
    expect(theme.borderRadius).toBe(createMantineFileUploadTheme().borderRadius);
    expect(createMantineFileUploadTheme()).not.toBe(createMantineFileUploadTheme());
  });
});

describe('createMantineDataTableTheme', () => {
  it('has every key of the default theme, its colors from Mantine', () => {
    const theme = createMantineDataTableTheme();
    const values = Object.values(theme).map(String);

    expect(Object.keys(theme).sort()).toEqual(Object.keys(createDataTableTheme()).sort());
    expect(values.join(' ')).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|color-mix\(/i);
    expect(values.filter((value) => value.includes('--mantine-')).length).toBeGreaterThan(20);
  });

  it('the given keys on top, an undefined one hides nothing', () => {
    const theme = createMantineDataTableTheme({ radius: '0px', fontSize: undefined });

    expect(theme.radius).toBe('0px');
    expect(theme.fontSize).toBe(createMantineDataTableTheme().fontSize);
  });
});

describe('createMantineCockpitTheme', () => {
  it('the default theme with Mantine\'s values and the given keys on top', () => {
    expect(createMantineCockpitTheme({ buttonActiveTransform: 'scale(0.96)' })).toMatchObject({
      accentColor: 'var(--mantine-primary-color-filled)',
      buttonActiveTransform: 'scale(0.96)',
      buttonBorderRadius: 'var(--mantine-radius-default)',
      sidebarWidth: createCockpitTheme().sidebarWidth,
    });
    expect(createMantineCockpitTheme({ accentColor: undefined }).accentColor).toBe(
      'var(--mantine-primary-color-filled)',
    );
  });
});

describe('createMantineUiElementsTheme', () => {
  it('maps every value onto Mantine\'s variables, with the given keys on top', () => {
    const theme = createMantineUiElementsTheme({ borderRadius: '0', accentColor: undefined });

    expect(Object.keys(theme).sort()).toEqual(Object.keys(createUiElementsTheme()).sort());
    expect(theme.borderRadius).toBe('0');
    expect(theme.accentColor).toBe('var(--mantine-primary-color-filled)');

    for (const value of Object.values(createMantineUiElementsTheme())) {
      expect(value).toContain('var(--mantine-');
      expect(value).not.toMatch(HARD_COLOR);
    }
  });
});
