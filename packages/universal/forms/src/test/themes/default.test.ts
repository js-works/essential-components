import { describe, expect, it } from 'vitest';

import { createFormsTheme } from '../../main/themes/index.js';

describe('createFormsTheme', () => {
  it('reads the design language tokens with their values as fallbacks', () => {
    const theme = createFormsTheme();

    expect(theme.borderRadius).toBe('var(--ui-radius-sm, 2px)');
    expect(theme.accentColor).toBe('var(--ui-color-accent, light-dark(#1a1a1a, #f0f0f0))');
  });

  it('puts the given keys on top, skipping undefined ones, in a new object each call', () => {
    const theme = createFormsTheme({ accentColor: 'rebeccapurple', borderRadius: undefined });

    expect(theme.accentColor).toBe('rebeccapurple');
    expect(theme.borderRadius).toBe('var(--ui-radius-sm, 2px)');
    expect(createFormsTheme()).not.toBe(createFormsTheme());
  });
});
