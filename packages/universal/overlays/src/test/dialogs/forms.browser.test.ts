import { describe, expect, it, vi } from "vitest";

import { domDialogAdapter, h } from "../../main/bindings/dom/index.js";
import { createDialogsController, FormDialogData } from "../../main/index.js";
import { buttonLabels, click, closeButton, form, noteText, openDialog, press, tick } from "./helpers.js";

const controller = () => createDialogsController({ adapter: domDialogAdapter });

const fields = (value = "", required = false) =>
  h("div", null, h("input", { name: "name", value, required }), h("input", { name: "age", value: "42" }));

const nameInput = () => form()!.querySelector<HTMLInputElement>('[name="name"]')!;

describe("form dialogs", () => {
  it("await: the first valid submit, with the form's data", async () => {
    const result = controller().form({ content: fields("Ada") });

    await openDialog();
    expect(form()).not.toBeNull();
    await click("OK");

    const answer = await result;
    expect(answer.canceled).toBe(false);
    if (!answer.canceled) {
      expect(answer.action).toBe("confirm");
      expect(answer.data.string("name")).toBe("Ada");
      expect(answer.data.number("age")).toBe(42);
    }
  });

  it("native validation keeps an invalid form open", async () => {
    const handle = controller().form({ content: fields("", true) });

    await openDialog();
    await click("OK");
    await tick();
    expect(handle.pending).toBe(true);

    nameInput().value = "Ada";
    await click("OK");
    expect((await handle).canceled).toBe(false);
  });

  it("nativeValidation: false sets novalidate and leaves the verdict to the validator", async () => {
    const validate = vi.fn(() => true);
    const handle = controller().form({ content: fields("", true), nativeValidation: false, validator: { validate } });

    await openDialog();
    expect(form()!.noValidate).toBe(true);
    await click("OK");

    expect((await handle).canceled).toBe(false);
    expect(validate).toHaveBeenCalledWith(form() ?? expect.any(HTMLFormElement));
  });

  it("a validator's false keeps it open and focuses the field marked invalid", async () => {
    let valid = false;
    const handle = controller().form({
      content: fields("x"),
      validator: {
        validate: (f) => {
          f.querySelector('[name="name"]')!.setAttribute("aria-invalid", String(!valid));
          return valid;
        },
      },
    });

    await openDialog();
    await click("OK");
    await vi.waitFor(() => expect(document.activeElement).toBe(nameInput()));
    expect(handle.pending).toBe(true);

    valid = true;
    await click("OK");
    expect((await handle).canceled).toBe(false);
  });

  it("an async validator: a second click while it runs is dropped", async () => {
    let release!: (valid: boolean) => void;
    const validate = vi.fn(() => new Promise<boolean>((resolve) => (release = resolve)));
    const handle = controller().form({ content: fields("x"), validator: { validate } });

    await openDialog();
    await click("OK");
    await click("OK");
    expect(validate).toHaveBeenCalledTimes(1);

    release(true);
    expect((await handle).canceled).toBe(false);
  });

  it("Cancel cancels", async () => {
    const handle = controller().form({ content: fields() });

    await openDialog();
    await click("Cancel");
    expect(await handle).toEqual({ canceled: true, aborted: false });
  });

  it("an action submits with the form's data, without validation if it says so", async () => {
    const handle = controller().form({
      content: fields("", true),
      actions: { draft: { text: "Save draft", validate: false } },
    });

    await openDialog();
    await click("Save draft");
    const answer = await handle;
    expect(answer).toMatchObject({ canceled: false, action: "draft" });
  });
});

describe("iterated forms", () => {
  it("reject() keeps the dialog open with a note; accept() closes it", async () => {
    const handle = controller().form({ content: fields("taken") });
    await openDialog();

    const loop = (async () => {
      for await (const attempt of handle) {
        if (attempt.data.string("name") === "taken") {
          attempt.reject("The name is taken.", "Not saved");
        } else {
          attempt.accept();
        }
      }
    })();

    await click("OK");
    await vi.waitFor(() => expect(noteText()).toBe("The name is taken."));
    expect(handle.pending).toBe(true);

    nameInput().value = "free";
    await click("OK");
    const answer = await handle;
    await loop;

    expect(answer.canceled).toBe(false);
    if (!answer.canceled) {
      expect(answer.data.string("name")).toBe("free");
    }
  });

  it("accept(data) replaces the result's data", async () => {
    const handle = controller().form({ content: fields("a") });
    await openDialog();

    void (async () => {
      for await (const attempt of handle) {
        const replacement = new FormDialogData();
        replacement.set("id", "7");
        attempt.accept(replacement);
      }
    })();

    await click("OK");
    const answer = await handle;
    expect(answer.canceled).toBe(false);
    if (!answer.canceled) {
      expect([...answer.data.keys()]).toEqual(["id"]);
    }
  });

  it("the loop ends when the dialog is canceled", async () => {
    const handle = controller().form({ content: fields() });
    await openDialog();

    const seen: string[] = [];
    const loop = (async () => {
      for await (const attempt of handle) {
        seen.push(attempt.kind);
      }
    })();

    await click("Cancel");
    await loop;
    expect(seen).toEqual([]);
    expect(await handle).toEqual({ canceled: true, aborted: false });
  });

  it("guardClose: Cancel, Escape and the close button come to the loop", async () => {
    const handle = controller().form({ content: fields(), guardClose: true });
    await openDialog();

    const kinds: string[] = [];
    let closes = 0;
    void (async () => {
      for await (const attempt of handle) {
        kinds.push(attempt.kind);
        if (attempt.kind === "close") {
          closes += 1;
          if (closes < 3) {
            attempt.reject();
          } else {
            attempt.accept();
          }
        }
      }
    })();

    await click("Cancel");
    await vi.waitFor(() => expect(closes).toBe(1));
    press("Escape");
    await vi.waitFor(() => expect(closes).toBe(2));
    expect(handle.pending).toBe(true);
    closeButton()!.click();

    expect(await handle).toEqual({ canceled: true, aborted: false });
    expect(kinds).toEqual(["close", "close", "close"]);
  });

  it("ask(): a question in place of the form, answered by its buttons", async () => {
    const handle = controller().form({ content: fields("x") });
    await openDialog();
    const answers: boolean[] = [];

    void (async () => {
      for await (const attempt of handle) {
        if (attempt.kind === "submit") {
          const overwrite = await attempt.ask("Overwrite?", { confirm: "Overwrite", cancel: "Back" });
          answers.push(overwrite);
          if (overwrite) {
            attempt.accept();
          } else {
            attempt.reject("Not overwritten.");
          }
        }
      }
    })();

    await click("OK");
    await vi.waitFor(() => expect(buttonLabels()).toEqual(["Overwrite", "Back"]));
    expect(noteText()).toBe("Overwrite?");
    await click("Back");
    await vi.waitFor(() => expect(buttonLabels()).toEqual(["OK", "Cancel"]));

    await click("OK");
    await vi.waitFor(() => expect(buttonLabels()).toEqual(["Overwrite", "Back"]));
    await click("Overwrite");

    expect((await handle).canceled).toBe(false);
    expect(answers).toEqual([false, true]);
  });

  it("ask() with choices resolves the chosen id; Escape the last (safe) one", async () => {
    const handle = controller().form({ content: fields("x") });
    await openDialog();
    const answers: string[] = [];

    void (async () => {
      for await (const attempt of handle) {
        if (attempt.kind === "submit") {
          const choice = await attempt.ask("Unsaved changes", {
            choices: { save: "Save", discard: { text: "Discard", critical: true }, keep: "Keep editing" },
          });
          answers.push(choice);
          if (choice === "save") {
            attempt.accept();
          } else {
            attempt.reject("…");
          }
        }
      }
    })();

    await click("OK");
    await vi.waitFor(() => expect(buttonLabels()).toEqual(["Save", "Discard", "Keep editing"]));
    press("Escape");
    await vi.waitFor(() => expect(answers).toEqual(["keep"]));
    expect(handle.pending).toBe(true);

    await click("OK");
    await click("Save");
    await handle;
    expect(answers).toEqual(["keep", "save"]);
  });

  it("askDiscard(): Escape answers Discard", async () => {
    const handle = controller().form({ content: fields(), guardClose: true });
    await openDialog();

    void (async () => {
      for await (const attempt of handle) {
        if (attempt.kind !== "close") {
          continue;
        }
        if (await attempt.askDiscard()) {
          attempt.accept();
        } else {
          attempt.reject();
        }
      }
    })();

    press("Escape");
    await vi.waitFor(() => expect(buttonLabels()).toEqual(["Discard", "Keep editing"]));
    press("Escape");
    expect(await handle).toEqual({ canceled: true, aborted: false });
  });

  it("a pending question is answered with the safe answer when the dialog is aborted", async () => {
    const handle = controller().form({ content: fields("x") });
    await openDialog();
    let answer: boolean | undefined;

    void (async () => {
      for await (const attempt of handle) {
        if (attempt.kind === "submit") {
          answer = await attempt.ask("Sure?");
        }
      }
    })();

    await click("OK");
    await vi.waitFor(() => expect(noteText()).toBe("Sure?"));
    handle.abort();

    expect(await handle).toEqual({ canceled: true, aborted: true });
    await vi.waitFor(() => expect(answer).toBe(false));
  });
});
