// The DOM adapter's demo: dialogs without a UI framework, their content DOM nodes built
// with `h()` (or strings).

import { domDialogAdapter, h } from "../main/bindings/dom/index.js";
import { createDialogsController, createDialogTheme } from "../main/index.js";

export { mountDomDemo };

const DEMO_PRIMARY = "var(--ui-color-accent)";

const dialogs = createDialogsController({
  adapter: domDialogAdapter,
  icons: true,
  theme: createDialogTheme({ primaryBackground: DEMO_PRIMARY, primaryText: "var(--ui-color-on-accent)" }),
});

function mountDomDemo(container: HTMLElement): void {
  const logEl = h("pre", { class: "dialogs-demo-log", "aria-live": "polite" });

  const log = (label: string, value: unknown): void => {
    const time = new Date().toLocaleTimeString();
    logEl.textContent = `[${time}] ${label}\n${JSON.stringify(value, null, 2)}\n\n${logEl.textContent}`;
  };

  const message = async (): Promise<void> => {
    log("info", await dialogs.info({ content: "Saved." }));
  };

  const confirm = async (): Promise<void> => {
    const result = await dialogs.confirm({
      title: "Delete user",
      content: "This can't be undone.",
      critical: true,
      buttons: { confirm: "Delete" },
    });
    log("confirm", result);
  };

  // A form with a retry: the address is "unknown" until it ends in "@example.com".
  const invite = async (): Promise<void> => {
    const email = h("input", { name: "email", type: "email", required: true });

    const form = dialogs.form({
      title: "Invite",
      intro: "Addresses ending in @example.com are accepted.",
      content: h("label", { class: "ui-field" }, h("span", null, "Email"), email),
    });

    for await (const attempt of form) {
      if (attempt.kind !== "submit") continue;
      await new Promise((resolve) => setTimeout(resolve, 600));
      if (attempt.data.string("email", "").endsWith("@example.com")) {
        attempt.accept();
      } else {
        attempt.reject("Unknown address");
      }
    }

    const result = await form;
    log("form", result.canceled ? result : { action: result.action, data: result.data.toRecord() });
  };

  const button = (text: string, onClick: () => Promise<void>): HTMLButtonElement =>
    h("button", { class: "ui-button", type: "button", onClick: () => void onClick() }, text);

  container.replaceChildren(
    h(
      "div",
      { class: "ui-columns" },
      h(
        "section",
        { class: "ui-stack ui-stack--tight" },
        h("h2", { class: "ui-heading" }, "Dialogs (DOM adapter)"),
        h(
          "div",
          { class: "dialogs-demo-row" },
          button("Message", message),
          button("Confirm (critical)", confirm),
          button("Form with retry", invite),
        ),
      ),
      h(
        "section",
        { class: "ui-stack ui-stack--tight dialogs-demo-results" },
        h("h2", { class: "ui-heading" }, "Result log"),
        logEl,
      ),
    ),
  );
}
