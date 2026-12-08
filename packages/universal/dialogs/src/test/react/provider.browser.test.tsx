import { act, StrictMode, useState } from "react";
import type { Root } from "react-dom/client";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { DialogsConfig, DialogsController, FormConfirmResult, ReactContent } from "../../main/bindings/react/index.js";
import { DialogsProvider, Form, useDialogs } from "../../main/bindings/react/index.js";
import { buttonLabels, buttons, click, closed, form, noteText, openDialog, press, slotText } from "../dialogs/helpers.js";

// React's act() outside a test renderer.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = false;

let root: Root | null = null;

afterEach(() => {
  root?.unmount();
  root = null;
});

type ProbeProps = {
  onReady: (dialogs: DialogsController<ReactContent>) => void;
};

function Probe({ onReady }: ProbeProps) {
  onReady(useDialogs());
  return null;
}

// Renders a provider and gives its controller.
function mount(config?: DialogsConfig, strict = false): DialogsController<ReactContent> {
  let dialogs: DialogsController<ReactContent> | null = null;
  const host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);

  const tree = (
    <DialogsProvider config={config}>
      <Probe onReady={(value) => (dialogs = value)} />
    </DialogsProvider>
  );
  act(() => root!.render(strict ? <StrictMode>{tree}</StrictMode> : tree));
  return dialogs!;
}

describe("DialogsProvider", () => {
  it("useDialogs(): JSX content, rendered inside the provider", async () => {
    const dialogs = mount();
    const result = dialogs.confirm({ title: "Delete", content: <p>Sure?</p> });

    await openDialog();
    expect(slotText("title")).toBe("Delete");
    expect(document.querySelector("[data-dialogs]")?.textContent).toContain("Sure?");
    await click("OK");
    expect(await result).toMatchObject({ action: "confirm" });
  });


  it("the hooks throw outside the provider", () => {
    const host = document.createElement("div");
    root = createRoot(host);
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    let caught: unknown;

    function Outside() {
      try {
        useDialogs();
      } catch (error) {
        caught = error;
      }
      return null;
    }

    act(() => root!.render(<Outside />));
    expect(String(caught)).toContain("<DialogsProvider>");
    errors.mockRestore();
  });

  it("in StrictMode: the dialogs still work after the effects ran twice", async () => {
    const dialogs = mount(undefined, true);

    const result = dialogs.confirm({ content: <p>?</p> });
    await openDialog();
    await click("OK");
    expect(await result).toMatchObject({ action: "confirm" });
  });

  it("unmounting aborts an open dialog", async () => {
    const dialogs = mount();

    const result = dialogs.confirm({ content: <p>?</p> });
    await openDialog();

    act(() => root!.unmount());
    root = null;

    expect(await result).toEqual({ canceled: true, aborted: true });
    await closed();
  });

  it("an update keeps what was typed into the content", async () => {
    const dialogs = mount();
    const handle = dialogs.form({ title: "One", content: <input name="name" /> });

    await openDialog();
    const input = form()!.querySelector("input")!;
    input.value = "typed";
    handle.update({ title: "Two" });

    await vi.waitFor(() => expect(slotText("title")).toBe("Two"));
    expect(form()!.querySelector("input")).toBe(input);
    expect(input.value).toBe("typed");
    handle.abort();
  });
});

describe("<Form>", () => {
  type EditorProps = {
    confirm: () => FormConfirmResult | Promise<FormConfirmResult>;
  };

  function Editor({ confirm }: EditorProps) {
    const [value, setValue] = useState("");
    return (
      <Form confirm={confirm} dirty={() => value !== ""}>
        <input name="name" value={value} onChange={(event) => setValue(event.target.value)} />
      </Form>
    );
  }

  it("confirm: ok closes the dialog as confirmed", async () => {
    const dialogs = mount();
    const confirm = vi.fn(async () => ({ ok: true }) as const);
    const result = dialogs.form({ content: <Editor confirm={confirm} /> });

    await openDialog();
    await click("OK");

    expect(await result).toMatchObject({ canceled: false, action: "confirm" });
    expect(confirm).toHaveBeenCalledOnce();
  });

  it("confirm: an error stays open and shows it as the note", async () => {
    const dialogs = mount();
    let outcome: FormConfirmResult = { ok: false, error: "Not saved." };
    const handle = dialogs.form({ content: <Editor confirm={() => outcome} /> });

    await openDialog();
    await click("OK");
    await vi.waitFor(() => expect(noteText()).toBe("Not saved."));
    expect(handle.pending).toBe(true);

    outcome = { ok: true };
    await click("OK");
    expect((await handle).canceled).toBe(false);
  });

  it("dirty: Cancel asks to discard first; Keep editing stays, Discard cancels", async () => {
    const dialogs = mount();
    const handle = dialogs.form({ content: <Editor confirm={() => ({ ok: true })} /> });

    await openDialog();
    const input = form()!.querySelector("input")!;
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
      setter.call(input, "changed");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });

    await click("Cancel");
    await vi.waitFor(() => expect(buttonLabels()).toEqual(["Discard", "Keep editing"]));
    await click("Keep editing");
    await vi.waitFor(() => expect(buttonLabels()).toEqual(["OK", "Cancel"]));
    expect(handle.pending).toBe(true);
    expect(input.value).toBe("changed");

    press("Escape");
    await vi.waitFor(() => expect(buttonLabels()).toEqual(["Discard", "Keep editing"]));
    press("Escape");
    expect(await handle).toEqual({ canceled: true, aborted: false });
  });

  it("valid: false makes Confirm look disabled (disableInvalidConfirm), true again not", async () => {
    const dialogs = mount({ disableInvalidConfirm: true });

    function Checked() {
      const [value, setValue] = useState("");
      return (
        <Form confirm={() => ({ ok: value !== "" })} valid={value !== ""}>
          <input name="name" value={value} onChange={(event) => setValue(event.target.value)} />
        </Form>
      );
    }

    const handle = dialogs.form({ content: <Checked /> });
    await openDialog();
    const ok = () => buttons().find((b) => b.textContent?.trim() === "OK")!;
    await vi.waitFor(() => expect(ok().getAttribute("aria-disabled")).toBe("true"));

    const input = form()!.querySelector("input")!;
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
      setter.call(input, "Ada");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await vi.waitFor(() => expect(ok().hasAttribute("aria-disabled")).toBe(false));

    await click("OK");
    expect((await handle).canceled).toBe(false);
  });

  it("throws outside the content of a form dialog", () => {
    mount();
    const host = document.createElement("div");
    const other = createRoot(host);
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => act(() => other.render(<Form confirm={() => ({ ok: true })} />))).toThrow();
    errors.mockRestore();
    other.unmount();
  });
});
