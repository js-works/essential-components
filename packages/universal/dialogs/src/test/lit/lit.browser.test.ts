import { html } from "lit-html";
import { describe, expect, it, vi } from "vitest";

import { litDialogAdapter } from "../../main/bindings/lit/index.js";
import { createDialogsController } from "../../main/index.js";
import { click, form, openDialog, slotText } from "../dialogs/helpers.js";

describe("the lit adapter", () => {
  it("a form dialog with a template, kept across an update", async () => {
    const dialogs = createDialogsController({ adapter: litDialogAdapter });
    const content = html`<input name="name" value="Ada" />`;
    const handle = dialogs.form({ title: "One", content });

    await openDialog();
    const input = form()!.querySelector("input")!;
    input.value = "typed";
    handle.update({ title: "Two" });
    await vi.waitFor(() => expect(slotText("title")).toBe("Two"));
    expect(form()!.querySelector("input")).toBe(input);

    await click("OK");
    const answer = await handle;
    expect(answer.canceled).toBe(false);
    if (!answer.canceled) {
      expect(answer.data.string("name")).toBe("typed");
    }
  });
});
