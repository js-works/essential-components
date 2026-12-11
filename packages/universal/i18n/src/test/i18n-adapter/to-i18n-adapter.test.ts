/**
 * Tests for `toI18nAdapter`: the runtime as the `I18nAdapter` of libraries without an
 * i18n library.
 */

import { describe, expect, it, vi } from "vitest";

import { createNamespace, setupI18n } from "../../main/core/index.js";
import { toI18nAdapter } from "../../main/i18n-adapter/to-i18n-adapter.js";
import { messageSource } from "../../main/message-format/message-source.js";

const GERMAN = { browse: "Durchsuchen", hintMaxFiles: "Maximal {$count} Dateien" };

describe("toI18nAdapter", () => {
  it("translates by the namespace's key, in the given locale", async () => {
    const runtime = setupI18n({
      localeSource: "de-CH",
      textSource: messageSource({ fileUpload: { de: () => Promise.resolve(GERMAN) } }),
    });
    await runtime.ensureTexts([createNamespace({ key: "fileUpload", defaults: {} })], "de-CH");
    const adapter = toI18nAdapter(runtime);

    expect(adapter.currentLocale()).toBe("de-CH");
    expect(adapter.translate("fileUpload", "browse", null, "de-CH")).toBe("Durchsuchen");
    expect(adapter.translate("fileUpload", "hintMaxFiles", { count: 3000 }, "de-CH")).toBe(
      `Maximal ${new Intl.NumberFormat("de-CH").format(3000)} Dateien`,
    );
  });

  it("answers null on a miss, so the library uses its own text", () => {
    const adapter = toI18nAdapter(setupI18n({ localeSource: "de" }));

    expect(adapter.translate("fileUpload", "browse", null, "de")).toBeNull();
    expect(adapter.translate(null, "users.name", null, "de")).toBeNull();
  });

  it("reports the runtime's changes", () => {
    let notify = () => {};
    const runtime = setupI18n({
      localeSource: {
        getLocale: () => "de",
        onChange: (listener) => {
          notify = listener;
          return () => {};
        },
      },
    });
    const listener = vi.fn();
    const unsubscribe = toI18nAdapter(runtime).onChange!(listener);

    notify();
    unsubscribe();
    notify();

    expect(listener).toHaveBeenCalledTimes(1);
  });
});
