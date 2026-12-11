/**
 * Tests for the `msg` MessageFormat 2 (MF2) tagged template.
 */

import { describe, expect, it } from "vitest";

import { createI18n, createNamespace, setupI18n } from "../../main/core/index.js";
import { msg } from "../../main/message-format/msg.js";

describe("msg (MessageFormat 2)", () => {
  it("formats a static message with an interpolated placeholder", () => {
    const greetingTexts = createNamespace({
      key: "greeting",
      defaults: { welcome: msg<{ name: string }>`Hello, {$name}!` },
    });
    const i18n = createI18n(setupI18n({ localeSource: "en" }));
    expect(i18n.text(greetingTexts, "welcome", { name: "Ada" })).toBe("Hello, Ada!");
  });

  it("supports plural selection via .match", () => {
    const cartTexts = createNamespace({
      key: "cart",
      defaults: {
        itemCount: msg<{ count: number }>`.input {$count :number}
.match $count
one {{{$count} item}}
*   {{{$count} items}}`,
      },
    });
    const i18n = createI18n(setupI18n({ localeSource: "en" }));
    expect(i18n.text(cartTexts, "itemCount", { count: 1 })).toBe("1 item");
    expect(i18n.text(cartTexts, "itemCount", { count: 3 })).toBe("3 items");
  });

  it("formats according to the locale bound to the translation call", () => {
    const priceTexts = createNamespace({
      key: "price",
      defaults: { amount: msg<{ value: number }>`{$value :number}` },
    });
    const i18nDe = createI18n(setupI18n({ localeSource: "de" }));
    const i18nEn = createI18n(setupI18n({ localeSource: "en" }));
    expect(i18nDe.text(priceTexts, "amount", { value: 1234.5 })).toBe("1.234,5");
    expect(i18nEn.text(priceTexts, "amount", { value: 1234.5 })).toBe("1,234.5");
  });

  it("reuses a cached formatter for a repeated (locale, pattern) pair", () => {
    const ns = createNamespace({
      key: "cache-ns",
      defaults: { greet: msg<{ n: string }>`Hi {$n}` },
    });
    const i18n = createI18n(setupI18n({ localeSource: "en" }));
    expect(i18n.text(ns, "greet", { n: "A" })).toBe("Hi A"); // cache miss: compiles and caches
    expect(i18n.text(ns, "greet", { n: "B" })).toBe("Hi B"); // cache hit: same compiled formatter
  });

  it("can be invoked directly as a TranslationFn without a namespace", () => {
    const translate = msg<{ name: string }>`Hi {$name}`;
    const i18n = createI18n(setupI18n({ localeSource: "en" }));
    expect(translate({ name: "Ada" }, i18n)).toBe("Hi Ada");
  });

  it("formats dates with the draft :date function enabled", () => {
    const ns = createNamespace({
      key: "date-ns",
      defaults: { day: msg<{ d: Date }>`{$d :date length=long}` },
    });
    const i18n = createI18n(setupI18n({ localeSource: "en" }));
    expect(i18n.text(ns, "day", { d: new Date(2025, 2, 1) })).toBe("March 1, 2025");
  });

  it("emits no bidi isolation marks around placeholders", () => {
    const translate = msg<{ name: string }>`Hi {$name}`;
    const i18n = createI18n(setupI18n({ localeSource: "ar" }));
    expect(translate({ name: "Ada" }, i18n)).toBe("Hi Ada");
  });

  it("throws instead of silently dropping a JS interpolation (plain-JS misuse, bypassing the type gate)", () => {
    const name = "Ada";
    const untypedMsg = msg as any; // simulate a plain-JS caller, bypassing `expr: never[]`
    expect(() => untypedMsg`Hi ${name}`).toThrow(TypeError);
    expect(() => untypedMsg`Hi ${name}`).toThrow(/interpolated values/);
  });
});
