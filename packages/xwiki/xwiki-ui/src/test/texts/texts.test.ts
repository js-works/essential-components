import { describe, expect, it } from 'vitest';

import DE from '../../../locales/xwiki-attachment-manager/de.json' with { type: 'json' };
import EN_MF2 from '../../../locales/xwiki-attachment-manager/en.json' with { type: 'json' };
import { EN } from '../../main/texts/attachment-manager-en.js';

// The MessageFormat 2 messages in `locales/xwiki-attachment-manager/` must match the master (`texts/…-en.ts`): the
// same keys, the same values.
const KEYS = Object.keys(EN).sort();
const LANGUAGES: Readonly<Record<string, Readonly<Record<string, string>>>> = { en: EN_MF2, de: DE };

// The values of a MessageFormat 2 message: its variables (`{$count}`, `{$name}`).
const mf2Names = (text: string) => new Set([...text.matchAll(/\$(\w+)/g)].map((m) => m[1]));

const SAMPLES: Readonly<Record<string, unknown>> = { count: 3, name: 'report.pdf', error: 'XWiki answered 403' };

const english = (key: string) => EN[key as keyof typeof EN] as (values: unknown, locale: string) => string;
const mf2 = (key: string) => EN_MF2[key as keyof typeof EN_MF2];

describe('the texts', () => {
  for (const [language, texts] of Object.entries(LANGUAGES)) {
    it(`locales/xwiki-attachment-manager/${language}.json: the keys and values of the master`, () => {
      expect(Object.keys(texts).sort()).toEqual(KEYS);
      for (const key of KEYS) expect(mf2Names(texts[key]!), key).toEqual(mf2Names(mf2(key)));
    });
  }

  it('the English functions take the values of their MessageFormat 2 messages', () => {
    for (const key of KEYS) {
      const names = [...mf2Names(mf2(key))];
      const text = english(key)(Object.fromEntries(names.map((name) => [name, SAMPLES[name!]])), 'en-US');

      expect(text, key).not.toMatch(/undefined|NaN|[{}]/);
    }
  });

  it('one and several', () => {
    expect(EN.uploaded({ count: 1 }, 'en-US')).toBe('Uploaded one file');
    expect(EN.deleted({ count: 1200 }, 'en-US')).toBe('Deleted 1,200 files');
  });
});
