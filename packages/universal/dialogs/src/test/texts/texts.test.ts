import { describe, expect, it } from "vitest";

import DE from "../../../locales/de.json" with { type: "json" };
import EN_MF2 from "../../../locales/en.json" with { type: "json" };
import { EN } from "../../main/texts/en.js";

// The MessageFormat 2 messages in `locales/` must match the master (`texts/en.ts`): the same keys, the same values.
const KEYS = Object.keys(EN).sort();
const LANGUAGES: Readonly<Record<string, Readonly<Record<string, string>>>> = { en: EN_MF2, de: DE };

// The values of a MessageFormat 2 message: its variables (none so far).
const mf2Names = (text: string) => new Set([...text.matchAll(/\$(\w+)/g)].map((m) => m[1]));


const english = (key: string) => EN[key as keyof typeof EN] as (values: unknown, locale: string) => string;
const mf2 = (key: string) => EN_MF2[key as keyof typeof EN_MF2];

describe("the texts", () => {
  for (const [language, texts] of Object.entries(LANGUAGES)) {
    it(`locales/${language}.json: the keys and values of the master`, () => {
      expect(Object.keys(texts).sort()).toEqual(KEYS);
      for (const key of KEYS) expect(mf2Names(texts[key]!), key).toEqual(mf2Names(mf2(key)));
    });
  }

  it("the English texts have no values", () => {
    for (const key of KEYS) expect(english(key)(undefined, "en-US"), key).toBe(mf2(key));
  });
});
