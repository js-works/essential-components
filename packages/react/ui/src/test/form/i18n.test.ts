import { describe, expect, it } from 'vitest';

import type { I18nAdapter } from '../../main/core/form-engine/api/index.js';
import { createTranslator } from '../../main/core/form-engine/i18n.js';

describe('the translation of a message', () => {
  it('gives the translation its dates formatted in the locale, and the English text the date itself', () => {
    const given: unknown[] = [];
    const adapter = (translated: boolean): I18nAdapter => ({
      currentLocale: () => 'de-DE',
      translate: (_, __, params) => {
        given.push(params?.['max']);
        return translated ? `nach ${String(params?.['max'])}` : null;
      },
    });
    const { message } = createTranslator({});
    const error = { key: 'date.max', params: { max: new Date(2026, 10, 23) } };

    expect(message(error, adapter(true))).toBe('nach 23.11.2026');
    expect(given[0]).toBe('23.11.2026');
    expect(message(error, adapter(false))).toBe('The date must not be after 23.11.2026.');
  });
});
