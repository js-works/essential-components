import { describe, expect, it } from 'vitest';

import { createTheme } from '../../main/index.js';
import { packageThemesOf } from '../../main/themes/package-themes.js';
import { stylesheetOf } from '../../main/themes/stylesheet.js';

describe('createTheme', () => {
  it('is the design language\'s look, with the given keys on top (an undefined key hides nothing)', () => {
    const theme = createTheme({ colorAccent: 'var(--mantine-primary-color-filled)', radiusSm: undefined });

    expect(theme.colorAccent).toBe('var(--mantine-primary-color-filled)');
    expect(theme.radiusSm).toBe('2px');
    expect(createTheme().colorAccent).toBe('light-dark(#1a1a1a, #f0f0f0)');
    expect(createTheme()).not.toBe(createTheme());
  });
});

describe('the packages\' themes', () => {
  it('take the package\'s values', () => {
    const theme = createTheme({ colorAccent: 'var(--app-accent)', radiusMd: '4px', fontSans: 'Inter' });
    const themes = packageThemesOf(theme);

    expect(themes.forms.accentColor).toBe('var(--app-accent)');
    expect(themes.forms.buttonBorderRadius).toBe('4px');
    expect(themes.dialogs.primaryBackground).toBe('var(--app-accent)');
    expect(themes.dialogs.fontFamily).toBe('Inter');
    expect(themes.toasts.infoAccentColor).toBe('light-dark(#1971c2, #4dabf7)');
    expect(themes.dataTable.colorPrimary).toBe('var(--app-accent)');
    expect(themes.dataTable.colorSelected).toContain('var(--app-accent)');
    expect(themes.fileUpload.progressColor).toBe('var(--app-accent)');
    expect(themes.cockpit.accentColor).toBe('var(--app-accent)');
  });
});

describe('the package\'s stylesheet', () => {
  it('has the theme\'s values under the root\'s selector, no placeholders', () => {
    const css = stylesheetOf(createTheme({ colorAccent: 'red' }), '[data-app-kit-theme="1"]');

    expect(css.startsWith('@scope ([data-app-kit-theme="1"]) to ([data-app-kit-theme])')).toBe(true);
    expect(css).toContain('border-bottom-color: red');
    expect(css).not.toContain('--param-');
  });
});
