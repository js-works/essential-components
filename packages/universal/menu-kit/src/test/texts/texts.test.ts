import { describe, expect, it } from 'vitest';

import DE from '../../../locales/de.json' with { type: 'json' };
import EN_MF2 from '../../../locales/en.json' with { type: 'json' };
import { createLocalizer } from '../../main/core/texts.js';
import { EN } from '../../main/texts/en.js';

// The MessageFormat 2 messages in `locales/` must match the master (`texts/en.ts`): the same keys, the same variables.
const variables = (message: string) => [...message.matchAll(/\{\$(\w+)/g)].map((match) => match[1]).sort();

describe('the texts', () => {
  it('locales/en.json has the English texts, with MF2 placeholders', () => {
    expect(EN_MF2).toEqual({ backTo: 'Back to {$menu}' });
    expect(EN.backTo({ menu: '{$menu}' })).toBe(EN_MF2.backTo);
  });

  it('locales/de.json has the keys and variables of the master', () => {
    expect(Object.keys(DE).sort()).toEqual(Object.keys(EN).sort());

    for (const [key, message] of Object.entries(DE)) {
      expect(variables(message)).toEqual(variables(EN_MF2[key as keyof typeof EN_MF2]));
    }
  });

  it('without an adapter, or without a translation: English', () => {
    expect(createLocalizer(undefined)('backTo', { menu: 'Export' })).toBe('Back to Export');
    expect(createLocalizer({ currentLocale: () => 'de-DE', translate: () => null })('backTo', { menu: 'Export' })).toBe(
      'Back to Export',
    );
  });
});
