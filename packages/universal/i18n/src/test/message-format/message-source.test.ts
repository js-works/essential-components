/**
 * Tests for `messageSource`: MF2 messages in JSON files, by namespace key, loaded on demand.
 */

import { describe, expect, it, vi } from "vitest";

import { createI18n, createNamespace, setupI18n } from "../../main/core/index.js";
import { messageSource } from "../../main/message-format/message-source.js";

const tableTexts = createNamespace({ key: "dataTable", defaults: {} });

const GERMAN = {
  pageSize: "Zeilen pro Seite",
  itemRange: "{$from} bis {$to} von {$total}",
  items: ".input {$count :number} .match $count one {{{$count} Eintrag}} * {{{$count} Eintraege}}",
};

function setup(locale: string, files = { dataTable: { de: () => Promise.resolve(GERMAN) } }) {
  const source = messageSource(files);
  const runtime = setupI18n({ localeSource: locale, textSource: source });
  return { source, runtime };
}

describe("messageSource", () => {
  it("answers null until the file has arrived, then formats its messages", async () => {
    const { runtime } = setup("de");
    const changed = vi.fn();
    runtime.onChange(changed);

    expect(runtime.resolveText(tableTexts, "pageSize", null, "de")).toBeNull();
    await runtime.ensureTexts([tableTexts], "de");

    expect(changed).toHaveBeenCalled();
    expect(runtime.resolveText(tableTexts, "pageSize", null, "de")).toBe("Zeilen pro Seite");
    expect(runtime.resolveText(tableTexts, "items", { count: 1 }, "de")).toBe("1 Eintrag");
    expect(runtime.resolveText(tableTexts, "items", { count: 3 }, "de")).toBe("3 Eintraege");
  });

  it("serves de-CH from the de file, with the numbers formatted for de-CH", async () => {
    const { runtime } = setup("de-CH");
    await runtime.ensureTexts([tableTexts], "de-CH");

    const params = { from: 1, to: 1000, total: 1000000 };
    expect(runtime.resolveText(tableTexts, "itemRange", params, "de-CH")).toBe(
      `1 bis ${new Intl.NumberFormat("de-CH").format(1000)} von ${new Intl.NumberFormat("de-CH").format(1000000)}`,
    );
    expect(runtime.resolveText(tableTexts, "itemRange", params, "de")).toBe(
      "1 bis 1.000 von 1.000.000",
    );
  });

  it("starts the load on the first miss, without a gate", async () => {
    const load = vi.fn(() => Promise.resolve(GERMAN));
    const { runtime } = setup("de", { dataTable: { de: load } });
    const changed = new Promise<void>((resolve) => runtime.onChange(resolve));

    expect(createI18n(runtime).text(tableTexts, "pageSize" as never)).toBe("pageSize");
    await changed;

    expect(load).toHaveBeenCalledTimes(1);
    expect(runtime.resolveText(tableTexts, "pageSize", null, "de")).toBe("Zeilen pro Seite");
  });

  it("takes the module of a JSON import (its default)", async () => {
    const { runtime } = setup("de", {
      dataTable: { de: () => Promise.resolve({ default: GERMAN }) as never },
    });
    await runtime.ensureTexts([tableTexts], "de");

    expect(runtime.resolveText(tableTexts, "pageSize", null, "de")).toBe("Zeilen pro Seite");
  });

  it("misses for another namespace, a language without a file and an unknown key", async () => {
    const { runtime } = setup("de");
    await runtime.ensureTexts([tableTexts], "de");
    const other = createNamespace({ key: "fileUpload", defaults: {} });

    expect(runtime.resolveText(other, "pageSize", null, "de")).toBeNull();
    expect(runtime.ensureTexts([tableTexts], "fr")).toBeUndefined();
    expect(runtime.resolveText(tableTexts, "pageSize", null, "fr")).toBeNull();
    expect(runtime.resolveText(tableTexts, "missing", null, "de")).toBeNull();
  });

  it("knows a text without formatting it (hasText)", async () => {
    const { runtime } = setup("de");
    await runtime.ensureTexts([tableTexts], "de");

    expect(runtime.hasText(tableTexts, "itemRange", "de-CH", false)).toBe(true);
    expect(runtime.hasText(tableTexts, "missing", "de", false)).toBe(false);
  });

  it("reports a failed load once and never retries it", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const load = vi.fn(() => Promise.reject(new Error("offline")));
    const { runtime } = setup("de", { dataTable: { de: load } });

    await runtime.ensureTexts([tableTexts], "de");
    await runtime.ensureTexts([tableTexts], "de");

    expect(load).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledTimes(1);
    expect(runtime.resolveText(tableTexts, "pageSize", null, "de")).toBeNull();
    error.mockRestore();
  });
});
