import { expect, vi } from "vitest";

// Finding and driving a dialog on screen through its shadow DOM, as a user would.

type DialogHost = HTMLElement & { shadowRoot: ShadowRoot };

// The scope's element: the adapter renders it into the scope's container.
function dialogHost(): DialogHost | null {
  return document.querySelector<DialogHost>('[id^="internal-dialog-"] > *');
}

function nativeDialog(): HTMLDialogElement | null {
  return dialogHost()?.shadowRoot.querySelector("dialog") ?? null;
}

// Waits until a dialog is open and its buttons are rendered.
async function openDialog(): Promise<HTMLDialogElement> {
  await vi.waitFor(() => {
    const dialog = nativeDialog();
    expect(dialog?.open).toBe(true);
    expect(buttons().length).toBeGreaterThan(0);
  });
  return nativeDialog()!;
}

function buttons(): HTMLButtonElement[] {
  return [...(dialogHost()?.shadowRoot.querySelectorAll<HTMLButtonElement>(".action-button") ?? [])];
}

function buttonLabels(): string[] {
  return buttons().map((button) => button.textContent?.trim() ?? "");
}

function button(label: string): HTMLButtonElement {
  const found = buttons().find((b) => b.textContent?.trim() === label);
  if (!found) {
    throw new Error(`No button "${label}" (${buttonLabels().join(", ")})`);
  }
  return found;
}

async function click(label: string): Promise<void> {
  await vi.waitFor(() => button(label));
  button(label).click();
}

function closeButton(): HTMLButtonElement | null {
  return dialogHost()?.shadowRoot.querySelector<HTMLButtonElement>(".close-button:not(.maximize-button)") ?? null;
}

// A key on the dialog, as the browser dispatches it to the focused element.
function press(key: string, target: Element = nativeDialog()!): void {
  target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, composed: true, cancelable: true }));
}

// Waits until the scope's container is gone (the dialog closed and its exit animation ran).
async function closed(): Promise<void> {
  await vi.waitFor(() => expect(document.querySelector('[id^="internal-dialog-"]')).toBeNull(), { timeout: 3000 });
}

// The form element rendered by the adapter in the light DOM.
function form(): HTMLFormElement | null {
  return dialogHost()?.querySelector("form") ?? null;
}

function noteText(): string {
  return dialogHost()?.shadowRoot.querySelector(".note-text")?.textContent?.trim() ?? "";
}

// The text of a slot's light DOM (the adapter's wrapper with that slot name).
function slotText(name: string): string {
  return dialogHost()?.querySelector(`[slot="${name}"]`)?.textContent?.trim() ?? "";
}

// Waits until the content on screen is the given text (e.g. the next dialog of a scope, after its swap).
async function showing(content: string): Promise<void> {
  await vi.waitFor(() => expect(slotText("content")).toBe(content), { timeout: 3000 });
}

// Settles pending promises and timers of zero delay.
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

export {
  button,
  buttonLabels,
  buttons,
  click,
  closeButton,
  closed,
  dialogHost,
  form,
  nativeDialog,
  noteText,
  openDialog,
  press,
  showing,
  slotText,
  tick,
};
