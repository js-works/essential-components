import { describe, expect, it, vi } from "vitest";

import { domDialogAdapter, h } from "../../main/bindings/dom/index.js";
import type { DialogCreateAnotherCheckboxRender } from "../../main/index.js";
import { createDialogsController } from "../../main/index.js";
import { click, dialogHost, form, noteText, openDialog } from "./helpers.js";

const controller = () => createDialogsController({ adapter: domDialogAdapter });

const fields = () => h("div", null, h("input", { name: "name" }));

const nameInput = () => form()!.querySelector<HTMLInputElement>('[name="name"]')!;

// The note's box: collapsed without a note (its text stays while it collapses).
function noteRegion(): HTMLElement {
  return dialogHost()!.shadowRoot.querySelector<HTMLElement>(".note-region")!;
}

// The footer's checkbox, with the default one in it.
function checkBox(): HTMLElement {
  return dialogHost()!.shadowRoot.querySelector<HTMLElement>(".check-box")!;
}

describe("Create another", () => {
  it("checked: accept() resets the form and keeps the dialog open; unchecked: it closes", async () => {
    const handle = controller().form({ content: fields(), createAnother: true });
    await openDialog();
    expect(checkBox().hidden).toBe(false);
    expect(checkBox().textContent).toBe("Create another");

    const saved: [string, boolean][] = [];
    const loop = (async () => {
      for await (const attempt of handle) {
        if (attempt.kind !== "submit") continue;
        saved.push([attempt.data.string("name") ?? "", attempt.another]);
        attempt.accept();
      }
    })();

    checkBox().querySelector("input")!.click();
    nameInput().value = "Ada";
    await click("OK");
    await vi.waitFor(() => expect(saved).toEqual([["Ada", true]]));
    expect(handle.pending).toBe(true);
    await vi.waitFor(() => expect(nameInput().value).toBe(""));
    await vi.waitFor(() => expect(document.activeElement).toBe(nameInput()));

    checkBox().querySelector("input")!.click();
    nameInput().value = "Bob";
    await click("OK");
    const answer = await handle;
    await loop;

    expect(saved).toEqual([["Ada", true], ["Bob", false]]);
    expect(answer.canceled).toBe(false);
    if (!answer.canceled) {
      expect(answer.data.string("name")).toBe("Bob");
    }
  });

  it("the next record starts without the note of a failed save", async () => {
    const handle = controller().form({ content: fields(), createAnother: true });
    await openDialog();

    let attempts = 0;
    void (async () => {
      for await (const attempt of handle) {
        if (attempt.kind !== "submit") continue;
        attempts++;
        attempts === 1 ? attempt.reject("The name is taken.") : attempt.accept();
      }
    })();

    checkBox().querySelector("input")!.click();
    await click("OK");
    await vi.waitFor(() => expect(noteText()).toBe("The name is taken."));
    await click("OK");
    await vi.waitFor(() => expect(noteRegion().classList.contains("collapsed")).toBe(true));
    expect(handle.pending).toBe(true);
    handle.abort();
  });

  it("without the option: no checkbox, attempt.another false", async () => {
    const handle = controller().form({ content: fields() });
    await openDialog();
    expect(checkBox().hidden).toBe(true);

    let another: boolean | undefined;
    void (async () => {
      for await (const attempt of handle) {
        if (attempt.kind !== "submit") continue;
        another = attempt.another;
        attempt.accept();
      }
    })();

    await click("OK");
    await handle;
    expect(another).toBe(false);
  });

  it("render.createAnotherCheckbox replaces the default checkbox", async () => {
    const seen: DialogCreateAnotherCheckboxRender[] = [];
    const handle = createDialogsController({
      adapter: domDialogAdapter,
      render: {
        createAnotherCheckbox: (render) => {
          seen.push(render);
          return h("button", { type: "button", class: "own", onclick: () => render.onChange(!render.checked) });
        },
      },
    }).form({ content: fields(), createAnother: true });

    await openDialog();
    expect(seen.at(-1)).toMatchObject({ label: "Create another", checked: false });
    dialogHost()!.querySelector<HTMLElement>('[slot="check"] .own')!.click();
    await vi.waitFor(() => expect(seen.at(-1)!.checked).toBe(true));
    handle.abort();
  });
});
