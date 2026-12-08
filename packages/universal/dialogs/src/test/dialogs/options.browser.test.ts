import { describe, expect, it, vi } from "vitest";

import { domDialogAdapter, h } from "../../main/bindings/dom/index.js";
import type { DialogActionButtonRender } from "../../main/index.js";
import { createDialogsController, createDialogTheme } from "../../main/index.js";
import { click, closed, dialogHost, nativeDialog, openDialog, showing, slotText } from "./helpers.js";

describe("dialog options", () => {
  it("render.actionButton, closeButton and note replace the built-in parts", async () => {
    const seen: DialogActionButtonRender[] = [];
    const dialogs = createDialogsController({
      adapter: domDialogAdapter,
      render: {
        actionButton: (button) => {
          seen.push(button);
          return h("button", { class: "own", type: "button", onclick: button.onClick }, button.text);
        },
        closeButton: (close) => h("button", { class: "own-close", "aria-label": close.label, onclick: close.onClose }),
        note: (note) => h("p", { class: "own-note" }, note.message),
      },
    });
    const handle = dialogs.form({ content: h("input", { name: "x" }) });

    await vi.waitFor(() => expect(dialogHost()?.querySelectorAll("button.own").length).toBe(2));
    expect(seen.map((button) => button.role)).toEqual(expect.arrayContaining(["confirm", "cancel"]));
    expect(dialogHost()!.querySelector(".own-close")!.getAttribute("aria-label")).toBe("Close");

    void (async () => {
      for await (const attempt of handle) {
        attempt.reject("Nope.");
      }
    })();
    dialogHost()!.querySelector<HTMLButtonElement>("button.own")!.click();
    await vi.waitFor(() => expect(dialogHost()!.querySelector(".own-note")?.textContent).toBe("Nope."));

    dialogHost()!.querySelector<HTMLButtonElement>(".own-close")!.click();
    expect(await handle).toEqual({ canceled: true, aborted: false });
  });

  it("maximizable: the button toggles data-maximized", async () => {
    const result = createDialogsController({ adapter: domDialogAdapter }).info({ content: "x", maximizable: true });

    await openDialog();
    const maximize = dialogHost()!.shadowRoot.querySelector<HTMLButtonElement>(".maximize-button")!;
    expect(maximize.getAttribute("aria-label")).toBe("Maximize");

    maximize.click();
    await vi.waitFor(() => expect(dialogHost()!.hasAttribute("data-maximized")).toBe(true));
    expect(maximize.getAttribute("aria-label")).toBe("Restore");
    maximize.click();
    await vi.waitFor(() => expect(dialogHost()!.hasAttribute("data-maximized")).toBe(false));

    await click("OK");
    await result;
  });

  it("details: collapsed below the content, opened by its toggle", async () => {
    const result = createDialogsController({ adapter: domDialogAdapter }).error({
      content: "Save failed.",
      details: "HTTP 500\nInternal Server Error",
    });

    await openDialog();
    const details = dialogHost()!.shadowRoot.querySelector<HTMLDetailsElement>("details.details")!;
    expect(details.hidden).toBe(false);
    expect(details.open).toBe(false);
    expect(details.querySelector("summary")!.textContent!.trim()).toBe("Details");
    expect(slotText("details")).toBe("HTTP 500\nInternal Server Error");

    const toggle = details.querySelector("summary")!;
    toggle.click();
    expect(details.open).toBe(true);
    expect(details.hasAttribute("data-expanded")).toBe(true);

    // Closing: still open while its height animates away, then closed.
    toggle.click();
    expect(details.hasAttribute("data-expanded")).toBe(false);
    expect(details.open).toBe(true);
    await vi.waitFor(() => expect(details.open).toBe(false));

    await click("OK");
    await result;
  });

  it("details: copied as text, markup also as HTML", async () => {
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    const write = vi.spyOn(navigator.clipboard, "write").mockResolvedValue();
    const dialogs = createDialogsController({ adapter: domDialogAdapter });
    const copyButton = () => dialogHost()!.shadowRoot.querySelector<HTMLButtonElement>(".details-copy")!;

    const text = dialogs.error({ content: "x", details: "line 1\nline 2" });
    await openDialog();
    dialogHost()!.shadowRoot.querySelector("summary")!.click();
    expect(copyButton().textContent!.trim()).toBe("Copy");
    copyButton().click();
    await vi.waitFor(() => expect(copyButton().textContent!.trim()).toBe("Copied"));
    expect(writeText).toHaveBeenCalledWith("line 1\nline 2");
    await click("OK");
    await text;
    await closed();

    const markup = dialogs.warn({ content: "x", details: h("ul", null, h("li", null, "a"), h("li", null, "b")) });
    await openDialog();
    dialogHost()!.shadowRoot.querySelector("summary")!.click();
    copyButton().click();
    await vi.waitFor(() => expect(write).toHaveBeenCalledOnce());
    const [item] = write.mock.calls[0][0];
    expect(item.types).toEqual(["text/plain", "text/html"]);
    expect(await (await item.getType("text/plain")).text()).toBe("a\nb");
    expect(await (await item.getType("text/html")).text()).toBe("<ul><li>a</li><li>b</li></ul>");
    await click("OK");
    await markup;

    writeText.mockRestore();
    write.mockRestore();
  });

  it("details: hidden without any, and never in a form", async () => {
    const dialogs = createDialogsController({ adapter: domDialogAdapter });
    const message = dialogs.info({ content: "x" });

    await openDialog();
    expect(dialogHost()!.shadowRoot.querySelector<HTMLDetailsElement>("details.details")!.hidden).toBe(true);
    await click("OK");
    await message;

    const form = dialogs.form({ content: h("input", { name: "x" }) });
    await openDialog();
    form.update({ details: "ignored" });
    await vi.waitFor(() => expect(slotText("details")).toBe(""));
    expect(dialogHost()!.shadowRoot.querySelector<HTMLDetailsElement>("details.details")!.hidden).toBe(true);
    form.abort();
    await form;
  });

  it("details: the next dialog of a scope starts with them closed", async () => {
    using scope = createDialogsController({ adapter: domDialogAdapter }).scope();
    const first = scope.warn({ content: "First", details: "a" });

    await openDialog();
    const details = (): HTMLDetailsElement =>
      dialogHost()!.shadowRoot.querySelector<HTMLDetailsElement>("details.details")!;
    details().querySelector("summary")!.click();
    expect(details().open).toBe(true);
    await click("OK");
    await first;

    const second = scope.warn({ content: "Second", details: "b" });
    await showing("Second");
    expect(details().open).toBe(false);
    await click("OK");
    await second;
  });

  it("surface drawer: at the inline end, full height", async () => {
    const result = createDialogsController({ adapter: domDialogAdapter }).info({ content: "x", surface: "drawer" });

    const dialog = await openDialog();
    await vi.waitFor(() => {
      const box = dialog.getBoundingClientRect();
      expect(Math.round(box.right)).toBe(document.documentElement.clientWidth);
      expect(Math.round(box.height)).toBe(innerHeight);
    });
    await click("OK");
    await result;
  });

  it("icons: the controller's policy, overridden per dialog", async () => {
    const dialogs = createDialogsController({ adapter: domDialogAdapter, icons: (type) => type === "error" });
    const hasIcon = () => (dialogHost()?.querySelector('[slot="icon"]')?.childNodes.length ?? 0) > 0;

    const first = dialogs.error({ content: "x" });
    await openDialog();
    expect(hasIcon()).toBe(true);
    await click("OK");
    await first;

    const second = dialogs.info({ content: "x", icon: h("i", null, "!") });
    await openDialog();
    await vi.waitFor(() => expect(dialogHost()?.querySelector('[slot="icon"]')?.textContent).toBe("!"));
    await click("OK");
    await second;
  });

  it("wrapContent: around every content, once per content", async () => {
    const wrapContent = vi.fn((content, info) => h("section", { "data-form": String(info.hasForm) }, content));
    const dialogs = createDialogsController({ adapter: domDialogAdapter, wrapContent });
    const handle = dialogs.form({ content: h("input", { name: "x" }) });

    await openDialog();
    expect(dialogHost()!.querySelector('section[data-form="true"] input')).not.toBeNull();
    handle.update({ title: "Again" });
    expect(wrapContent).toHaveBeenCalledOnce();
    handle.abort();
  });

  it("theme and styles: the theme's values in the shadow stylesheet, styles scoped to the content", async () => {
    const dialogs = createDialogsController({
      adapter: domDialogAdapter,
      theme: createDialogTheme({ primaryBackground: "rgb(1, 2, 3)" }),
    });
    const result = dialogs.confirm({ content: h("p", { class: "x" }, "x"), styles: ".x { color: rgb(4, 5, 6); }" });

    await openDialog();
    const ok = dialogHost()!.shadowRoot.querySelector(".action-button")!;
    expect(getComputedStyle(ok).backgroundColor).toBe("rgb(1, 2, 3)");
    expect(getComputedStyle(dialogHost()!.querySelector(".x")!).color).toBe("rgb(4, 5, 6)");
    expect(nativeDialog()!.open).toBe(true);
    await click("Cancel");
    await result;
  });

  it("theme: the named widths' sizes", async () => {
    const dialogs = createDialogsController({
      adapter: domDialogAdapter,
      theme: createDialogTheme({ mediumWidth: "11em", wideWidth: "12em", extraWideWidth: "13em" }),
    });

    const cases = [
      ["drawer", "default", "11em"],
      ["drawer", "medium", "11em"],
      ["drawer", "wide", "12em"],
      ["drawer", "extraWide", "13em"],
      ["dialog", "medium", "11em"],
      ["dialog", "wide", "12em"],
      ["dialog", "extraWide", "13em"],
    ] as const;

    for (const [surface, width, size] of cases) {
      const result = dialogs.info({ content: "x", surface, width });

      await openDialog();
      const fontSize = parseFloat(getComputedStyle(nativeDialog()!).fontSize);
      expect(parseFloat(getComputedStyle(nativeDialog()!).minWidth)).toBe(parseFloat(size) * fontSize);
      await click("OK");
      await result;
      await closed();
    }
  });

  it("mountTarget: the dialog's container goes there", async () => {
    const target = document.createElement("div");
    document.body.append(target);
    const result = createDialogsController({ adapter: domDialogAdapter, mountTarget: () => target }).info({
      content: "x",
    });

    await openDialog();
    expect(target.querySelector('[id^="internal-dialog-"]')).not.toBeNull();
    await click("OK");
    await result;
  });
});
