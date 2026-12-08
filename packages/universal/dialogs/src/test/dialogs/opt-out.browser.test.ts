import { describe, expect, it, vi } from "vitest";

import { domDialogAdapter, h } from "../../main/bindings/dom/index.js";
import type { DialogOptOutCheckboxRender, DialogOptOutStore } from "../../main/index.js";
import { createDialogsController } from "../../main/index.js";
import { buttonLabels, click, closed, dialogHost, openDialog, tick } from "./helpers.js";

// A store in memory; `delay` makes its `get` a promise.
function memoryStore(delay?: number): DialogOptOutStore & { kept: Map<string, string> } {
  const kept = new Map<string, string>();
  return {
    kept,
    get: (key) =>
      delay === undefined
        ? kept.get(key)
        : new Promise((resolve) => setTimeout(() => resolve(kept.get(key)), delay)),
    set: (key, action) => void kept.set(key, action),
    remove: (key) => void kept.delete(key),
  };
}

// The opt-out's place in the footer, with the default checkbox in it.
function optOut(): HTMLElement {
  return dialogHost()!.shadowRoot.querySelector<HTMLElement>(".opt-out-box")!;
}

function checkOptOut(): void {
  optOut().querySelector("input")!.click();
}

describe("opt-out (Don't ask again)", () => {
  it("checked, the answer is kept, and the next call resolves with it without a dialog", async () => {
    const store = memoryStore();
    const dialogs = createDialogsController({ adapter: domDialogAdapter, optOutStore: store });

    const first = dialogs.confirm({ content: "Move to the trash?", optOutKey: "trash" });
    await openDialog();
    expect(optOut().hidden).toBe(false);
    expect(optOut().textContent).toBe("Don't ask again");
    checkOptOut();
    await click("OK");
    expect(await first).toEqual({ canceled: false, action: "confirm", data: undefined });
    expect(store.kept.get("trash")).toBe("confirm");
    await closed();

    const second = dialogs.confirm({ content: "Move to the trash?", optOutKey: "trash" });
    expect(await second).toEqual({ canceled: false, action: "confirm", data: undefined });
    await tick();
    expect(dialogHost()).toBeNull();
  });

  it("decide keeps the answer given: No", async () => {
    const store = memoryStore();
    const dialogs = createDialogsController({ adapter: domDialogAdapter, optOutStore: store });

    const result = dialogs.decide({ content: "Save?", optOutKey: "save" });
    await openDialog();
    checkOptOut();
    await click("No");
    expect(await result).toMatchObject({ canceled: false, action: "decline" });
    expect(store.kept.get("save")).toBe("decline");
  });

  it("nothing is kept unchecked, nor on Cancel", async () => {
    const store = memoryStore();
    const dialogs = createDialogsController({ adapter: domDialogAdapter, optOutStore: store });

    const unchecked = dialogs.confirm({ content: "x", optOutKey: "a" });
    await openDialog();
    await click("OK");
    await unchecked;
    await closed();

    const canceled = dialogs.confirm({ content: "x", optOutKey: "a" });
    await openDialog();
    checkOptOut();
    await click("Cancel");
    expect(await canceled).toMatchObject({ canceled: true });
    expect(store.kept.size).toBe(0);
  });

  it("a message says Don't show again; without a key there is no checkbox", async () => {
    const dialogs = createDialogsController({ adapter: domDialogAdapter, optOutStore: memoryStore() });

    const tip = dialogs.info({ content: "Tip", optOutKey: "tip" });
    await openDialog();
    expect(optOut().textContent).toBe("Don't show again");
    await click("OK");
    await tip;
    await closed();

    const plain = dialogs.info({ content: "x" });
    await openDialog();
    expect(optOut().hidden).toBe(true);
    await click("OK");
    await plain;
  });

  it("render.optOutCheckbox: a custom checkbox, controlled by the dialog", async () => {
    const store = memoryStore();
    const seen: DialogOptOutCheckboxRender[] = [];
    const dialogs = createDialogsController({
      adapter: domDialogAdapter,
      optOutStore: store,
      render: {
        optOutCheckbox: (optOut) => {
          seen.push(optOut);
          return h(
            "label",
            { class: "own-opt-out" },
            h("input", {
              type: "checkbox",
              checked: optOut.checked,
              onchange: (event: Event) => optOut.onChange((event.target as HTMLInputElement).checked),
            }),
            optOut.label,
          );
        },
      },
    });

    const result = dialogs.confirm({ content: "x", optOutKey: "own" });
    await openDialog();
    const own = () => dialogHost()!.querySelector<HTMLElement>('[slot="opt-out"] .own-opt-out')!;
    expect(own().textContent).toBe("Don't ask again");
    expect(optOut().querySelector("slot")).not.toBeNull();

    own().querySelector("input")!.click();
    await vi.waitFor(() => expect(seen.at(-1)!.checked).toBe(true));
    await click("OK");
    await result;
    expect(store.kept.get("own")).toBe("confirm");
  });

  it("a critical dialog has none", async () => {
    const dialogs = createDialogsController({ adapter: domDialogAdapter, optOutStore: memoryStore() });

    const result = dialogs.confirm({ critical: true, content: "Delete?", optOutKey: "delete" });
    await openDialog();
    expect(optOut().hidden).toBe(true);
    await click("Cancel");
    await result;
  });

  it("an async store: asks when it has nothing, or an answer the dialog no longer has", async () => {
    const store = memoryStore(20);
    store.kept.set("k", "gone");
    const dialogs = createDialogsController({ adapter: domDialogAdapter, optOutStore: store });

    const result = dialogs.confirm({ content: "x", optOutKey: "k" });
    result.update({ content: "patched while the store answers" });
    await openDialog();
    expect(buttonLabels()).toEqual(["OK", "Cancel"]);
    expect(dialogHost()!.querySelector('[slot="content"]')!.textContent).toBe("patched while the store answers");
    await click("OK");
    await result;
  });

  it("an abort while the store answers settles it as aborted", async () => {
    const dialogs = createDialogsController({ adapter: domDialogAdapter, optOutStore: memoryStore(50) });

    const result = dialogs.confirm({ content: "x", optOutKey: "k" });
    result.abort();
    expect(await result).toEqual({ canceled: true, aborted: true });
  });

  it("optIn() forgets the answer; without a store the key throws", async () => {
    const store = memoryStore();
    store.kept.set("trash", "confirm");
    const dialogs = createDialogsController({ adapter: domDialogAdapter, optOutStore: store });

    await dialogs.optIn("trash");
    expect(store.kept.has("trash")).toBe(false);

    const without = createDialogsController({ adapter: domDialogAdapter });
    expect(() => without.confirm({ content: "x", optOutKey: "k" })).toThrow(TypeError);
    await expect(without.optIn("k")).rejects.toThrow(TypeError);
    await vi.waitFor(() => expect(document.querySelector('[id^="internal-dialog-"]')).toBeNull());
  });
});
