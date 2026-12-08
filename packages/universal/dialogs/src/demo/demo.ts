import { html, render } from "lit";

// The lit adapter lives behind its own entry point (published as "@local/dialogs/lit") so the
// main entry stays framework-free.
import { litDialogAdapter } from "../main/bindings/lit/index.js";
import type { DialogType, FormDialogResult } from "../main/index.js";
import { createDialogsController, createDialogTheme } from "../main/index.js";

// The result log next to the panel. Filled in by mountLitDemo() (bottom of this file).
const logEls = new Set<HTMLPreElement>();

function log(label: string, value?: unknown): void {
  const time = new Date().toLocaleTimeString();
  const body = value === undefined ? "" : " " + JSON.stringify(value, null, 2);
  for (const logEl of logEls) {
    logEl.textContent = `[${time}] ${label}${body}\n\n` + logEl.textContent;
  }
}

// `data` only exists on the non-canceled member of the result union, so narrow
// before reading it.
function logFormResult(label: string, result: FormDialogResult<string>): void {
  if (result.canceled) {
    log(`${label} (canceled)`, result);
  } else {
    log(label, {
      canceled: false,
      action: result.action,
      data: result.data.toRecord(),
    });
  }
}

// Orphans from a button-showcase demo that isn't wired up any more (its .button-grid /
// .button-showcase rules are still in demo.css). Kept rather than deleted — there are no
// commits in this repo yet, so deleting is not recoverable. `export` is what stops
// noUnusedLocals flagging them; it reports unused *locals*, not unused exports.
export const plusIcon = html`
  <svg
    viewBox="0 0 16 16"
    width="1em"
    height="1em"
    fill="currentColor"
    aria-hidden="true"
  >
    <path
      d="M8 2a.75.75 0 0 1 .75.75V7.25h4.5a.75.75 0 0 1 0 1.5h-4.5v4.5a.75.75 0 0 1-1.5 0v-4.5h-4.5a.75.75 0 0 1 0-1.5h4.5v-4.5A.75.75 0 0 1 8 2"
    />
  </svg>
`;

export const pencilIcon = html`
  <svg
    viewBox="0 0 16 16"
    width="1em"
    height="1em"
    fill="currentColor"
    aria-hidden="true"
  >
    <path
      d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207zM12.793 5.5 10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325"
    />
  </svg>
`;

export const trashIcon = html`
  <svg
    viewBox="0 0 16 16"
    width="1em"
    height="1em"
    fill="currentColor"
    aria-hidden="true"
  >
    <path
      d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z"
    />
    <path
      fill-rule="evenodd"
      d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z"
    />
  </svg>
`;

// A single controller for the whole page. i18n / icons are optional;
// omitting them uses the library's built-in English texts and default icons, and the
// library's own (native) action buttons.
// The demo's primary color: the dialogs' primary buttons, and the focus of the form fields below.
const DEMO_PRIMARY = "#1677ff";

const dialogs = createDialogsController({
  adapter: litDialogAdapter,
  icons: true,
  // The demo's primary color (2026-10-10: through the theme; the library read the page's
  // --theme-color-primary-500 before).
  theme: createDialogTheme({ primaryBackground: DEMO_PRIMARY }),
});

// Example form content, built from plain native form controls — no component library
// involved, which is the point: the dialog only needs a `name` per field and leans on
// native constraint validation, so `required` here is what blocks the confirm button.
// Optional starting values for the template below: the Forms demos pass nothing (a blank
// form), the drawer passes a record, since "Edit customer" implies existing data.
interface FormValues {
  name?: string;
  email?: string;
  /** yyyy-mm-dd, the value format <input type="date"> expects. */
  dateOfBirth?: string;
  subscribe?: boolean;
}

const formContent = (values: FormValues = {}, { dateOfBirth = true } = {}) => html`
  <label class="field">
    <span class="label-text">Name</span>
    <input
      name="name"
      placeholder="Jane Doe"
      value=${values.name ?? ""}
      required
      autofocus
      autocomplete="off"
    />
  </label>
  <label class="field">
    <span class="label-text">Email</span>
    <input
      type="email"
      name="email"
      placeholder="jane@example.com"
      value=${values.email ?? ""}
      autocomplete="off"
    />
  </label>
  ${dateOfBirth
  ? html`
    <label class="field">
      <span class="label-text">Date of birth</span>
      <input
        type="date"
        name="dateOfBirth"
        value=${values.dateOfBirth ?? ""}
        required
        autocomplete="off"
      />
    </label>
  `
  : null}
  <label class="check">
    <input
      type="checkbox"
      name="subscribe"
      value="yes"
      ?checked=${values.subscribe ?? false}
    />
    Subscribe to updates
  </label>
`;

// The dialog wraps slotted content in a `.content` element; this lays the fields out in
// a column and gives the native controls a look that matches the dialog chrome. Content
// is light DOM, so these plain selectors reach the inputs directly.
const formStyles = `
  .content { display: flex; flex-direction: column; gap: 1rem; }
  .field { display: flex; flex-direction: column; gap: 0.35rem; font-size: 0.9rem; }

  /* Checkbox rows read left-to-right, so they get their own class rather than .field. */
  .check { display: flex; align-items: center; gap: 0.5rem; font-size: 0.9rem; }

  /* Mandatory marker, selected off the input's own "required" attribute via :has()
     rather than hand-written into each label — so it can't drift out of sync with what
     actually blocks the confirm button. Decorative on purpose: "required" is what
     assistive tech announces, which is why this is a pseudo-element rather than text in
     the accessibility tree. (No backticks in here — this whole block is a JS template
     literal.) */
  .field:has(input:required) > .label-text::after {
    content: " *";
    color: #d03b3b;
  }

  .field input {
    box-sizing: border-box;
    width: 100%;
    font: inherit;
    font-size: 0.95rem;
    color: light-dark(#1f2430, #e7e9ee);
    background: light-dark(#ffffff, rgba(255, 255, 255, 0.06));
    border: 1px solid light-dark(#c3c7cf, #4a505a);
    border-radius: 3px;
    padding: 0.45em 0.6em;
    transition: border-color 120ms ease;
  }

  .field input::placeholder { color: light-dark(#8b919c, #7d848f); }

  .field input:hover { border-color: light-dark(#9aa0aa, #5c636e); }

  /* :user-invalid rather than :invalid, so an untouched required field isn't flagged
     red the moment the dialog opens. */
  .field input:user-invalid { border-color: #d03b3b; }

  /* Same focus treatment as the demo page's own buttons. */
  .field input:focus-visible,
  .check input:focus-visible {
    outline: 2px solid ${DEMO_PRIMARY};
    outline-offset: 1px;
    border-color: ${DEMO_PRIMARY};
  }

  .check input {
    width: 1rem;
    height: 1rem;
    margin: 0;
    accent-color: ${DEMO_PRIMARY};
  }
`;

// The demo's buttons: each dialog type, and the critical variants of those that confirm something.
type DemoDialog = DialogType | "confirmCritical" | "decideCritical" | "formCritical";

async function openByType(type: DemoDialog): Promise<void> {
  switch (type) {
    case "info":
      log(
        "Info result",
        await dialogs.info({
          content: `
            The XML document has been validated.
            Everything is fine.
          `,
        }),
      );
      break;
    case "success":
      log(
        "Success result",
        await dialogs.success({
          content: html`
            The temporary data files in directory <i>"tmp/data"</i><br />
            have been deleted successfully.
          `,
        }),
      );
      break;
    case "warn":
      log(
        "Warn result",
        await dialogs.warn({ content: "This action needs your attention." }),
      );
      break;
    case "error":
      log(
        "Error result",
        await dialogs.error({
          content:
            "Unexpected error: Invalid operation.\nTask could not be performed",
        }),
      );
      break;
    case "confirm":
      log(
        "Confirm result",
        await dialogs.confirm({
          content: "Are you sure you want to continue?",
        }),
      );
      break;
    case "confirmCritical":
      log(
        "Confirm critical result",
        await dialogs.confirm({
          critical: true,
          title: "Delete user",
          subtitle: "User: superuser",
          content:
            "Are you really sure that you want to delete the superuser?\n" +
            "You cannot undo this later.",
          buttons: { confirm: "Delete" },
        }),
      );
      break;
    case "decide":
      log(
        "Decide result",
        await dialogs.decide({ content: "Do you want to save your changes?" }),
      );
      break;
    case "decideCritical":
      log(
        "Decide critical result",
        await dialogs.decide({
          critical: true,
          content: "Discard unsaved changes before leaving?",
        }),
      );
      break;
    case "form": {
      // Iterated with `guardClose`, like the drawer: after a change, Cancel asks in place of the form.
      let changed = false;
      const onChange = () => (changed = true);
      const form = dialogs.form({
        intro: "Please fill out the form.",
        content: html`<div style="display: contents" @input=${onChange} @change=${onChange}>
          ${formContent()}
        </div>`,
        styles: formStyles,
        guardClose: true,
      });
      for await (const attempt of form) {
        if (attempt.kind === "close") {
          const discard =
            !changed ||
            (await attempt.askDiscard());
          if (discard) {
            attempt.accept();
          } else {
            attempt.reject();
          }
          continue;
        }
        attempt.accept();
      }
      logFormResult("Form result", await form);
      break;
    }
    case "formCritical": {
      const result = await dialogs.form({
        critical: true,
        intro: "Confirm the destructive form.",
        content: formContent(),
        styles: formStyles,
        buttons: { confirm: "Apply" },
      });
      logFormResult("Form critical result", result);
      break;
    }
  }
}

// "confirmCritical" -> "Confirm critical" for the demo button labels.
function humanize(type: string): string {
  const spaced = type.replace(/-/g, " ").replace(/([A-Z])/g, " $1").toLowerCase();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

// A demo trigger button; native <button> in the look of the design language (ui/ui.css).
const trigger = (type: DemoDialog) => html`
  <button class="ui-button" @click=${() => void openByType(type)}>
    ${humanize(type)}
  </button>
`;

// Scope demo: two dialogs sharing one surface, torn down at the end.
async function runWizard(): Promise<void> {
  const scope = dialogs.scope();
  try {
    const step1 = await scope.confirm({
      title: "Step 1 of 2",
      content: "Proceed to the form?",
    });
    if (step1.canceled) {
      log("wizard canceled at step 1", step1);
      return;
    }

    // Simulate async work between steps. The step-1 dialog stays open the whole
    // time (the scope always shows a dialog), so the pressed button shows its
    // 150ms-delayed spinner for these 2 seconds.
    await new Promise((r) => setTimeout(r, 2000));

    const step2 = await scope.form({
      title: "Step 2 of 2",
      intro: "Enter your details.",
      content: formContent(),
      styles: formStyles,
    });

    logFormResult("Wizard finished", step2);
  } finally {
    scope.dispose();
  }
}

// "Slow open": open a scope but delay the first dialog past the placeholder delay
// (~300ms) so the round spinner dialog appears and then morphs into the real one.
async function runSlow(): Promise<void> {
  const scope = dialogs.scope();
  try {
    await new Promise((r) => setTimeout(r, 2000));
    const result = await scope.confirm({
      critical: true,
      title: "Delete directory",
      content:
        'Do you really want to the delete the directory "/var/app/data"?\nIt contains 125 files which will also be deleted.',
      buttons: {
        confirm: "Delete",
      },
    });

    if (result.canceled) {
      return;
    }

    await new Promise((r) => setTimeout(r, 1500));

    await scope.success({
      content: "The directory has been deleted successfully.",
    });
    log("slow open result", result);
  } finally {
    scope.dispose();
  }
}

// Login with retry: the form is an async-iterable "interaction". Each iteration is
// a submit attempt; the caller does async work and then accept()s or reject()s it.
// reject() keeps the *same* dialog open (entered values preserved) and shows a reject
// message.
// Awaiting the interaction after the loop yields the final result (accepted or canceled).
async function runLogin(): Promise<void> {
  const scope = dialogs.scope();
  try {
    const login = scope.form({
      title: "Sign in",
      content: html`
        <label class="field">
          <span class="label-text">Email</span>
          <input
            type="email"
            name="email"
            required
            autofocus
            autocomplete="off"
          />
        </label>
        <label class="field">
          <span class="label-text">Password</span>
          <!-- "new-password", not "off": browsers deliberately ignore
               autocomplete="off" on password fields, but treating this as a *new*
               password does keep the password manager from filling a saved one. -->
          <input
            type="password"
            name="password"
            required
            autocomplete="new-password"
          />
        </label>
      `,
      styles: formStyles,
      buttons: { confirm: "Sign in" },
    });

    for await (const attempt of login) {
      const password = attempt.data.string("password", "");

      // Fake server round-trip — the Sign in button shows its spinner meanwhile.
      await new Promise((r) => setTimeout(r, 1500));

      if (password === "secret") {
        attempt.accept(); // resolves the interaction and ends the loop
      } else {
        attempt.reject({ message: "Wrong email or password. Please try again.", title: "Login failed" });
      }
    }

    // The loop ends when the dialog settles, so awaiting it here resolves immediately —
    // no separate `result` field needed to find out how it ended.
    const result = await login;

    if (!result.canceled) {
      await scope.success({
        content: "Congratulations! You are logged in.",
      });
    }

    if (result.canceled) {
      log("login canceled", result);
    } else {
      log("Login result", {
        ...result,
        data: result.data.toRecord(),
      });
    }
  } finally {
    scope.dispose();
  }
}

// The drawer surface (`surface: "drawer"`): the same form contract as runLogin() above, on a
// full-height panel at the inline-end edge. Iterated rather than plain-awaited: a wide edit panel is exactly
// where you don't want to close on submit and lose what was typed. With `guardClose`, Cancel, Escape and the
// close button come through the loop too: after a change, it asks before discarding.
async function runDrawer(): Promise<void> {
  // Whether the user has changed anything: only the caller (or its content) can know.
  let changed = false;
  const onChange = () => (changed = true);

  // Opening a scope first is what makes the 1.5s load visible: the scope puts up the
  // spinner placeholder after SPINNER_DIALOG_DELAY_MS and swaps in the real drawer when
  // it's ready — the same shape as runSlow() above, which is how you'd fetch the record
  // before showing the form.
  const scope = dialogs.scope();
  try {
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const drawer = scope.form({
      surface: "drawer",
      // One of the named widths ("default" 30em, "wide" 48em, "extraWide" 64em, "full"); content that needs
      // more still widens it.
      width: "wide",
      title: "Edit customer",
      content: html`<div style="display: contents" @input=${onChange} @change=${onChange}>
        ${formContent({
          name: "Jane Doe",
          email: "jane.doe@example.com",
          dateOfBirth: "1988-04-17",
          subscribe: true,
        })}
      </div>`,
      styles: formStyles,
      buttons: { confirm: "Save" },
      guardClose: true,
    });

    for await (const attempt of drawer) {
      if (attempt.kind === "close") {
        // Asked in place of the drawer's content, no second dialog: the drawer and what was typed stay.
        const discard =
          !changed ||
          (await attempt.askDiscard());
        if (discard) {
          attempt.accept();
        } else {
          attempt.reject();
        }
        continue;
      }

      // Stand-in for a server round-trip; the Save button shows its spinner meanwhile.
      await new Promise((resolve) => setTimeout(resolve, 1200));

      if (attempt.data.string("name", "") === "nope") {
        attempt.reject({ message: "That name is already taken.", title: "Could not save" });
      } else {
        attempt.accept();
      }
    }

    logFormResult("Drawer result", await drawer);
  } finally {
    scope.dispose();
  }
}

// Buttons of the dialog's own (any key of `buttons` that is no built-in button): between Cancel and the primary
// button, in the order of their keys. The result's `action` is typed by their keys.
async function runActions(): Promise<void> {
  const result = await dialogs.confirm({
    title: "Unsaved changes",
    content: "Save your changes before leaving?",
    buttons: {
      confirm: "Save",
      later: { text: "Not now", variant: "link" },
      discard: { text: "Discard", variant: "danger" },
      draft: "Save draft",
    },
  });
  log("Actions result", result); // action: "confirm" | "draft" | "discard" | "later"
}

// The same on a form: "Save draft" validates like Save, "Delete" (validate: false) does not; both carry the
// form's data.
async function runFormActions(): Promise<void> {
  const result = await dialogs.form({
    title: "Edit customer",
    content: formContent({ name: "Jane Doe", email: "jane.doe@example.com" }),
    styles: formStyles,
    buttons: {
      confirm: "Save",
      delete: { text: "Delete", variant: "danger", validate: false },
      draft: "Save draft",
    },
  });
  logFormResult("Form actions result", result);
}

// A question with three answers (`ask` with an action of its own): Cancel on a changed form asks Save, Discard or
// Keep editing. Keep editing is its cancel (Escape answers it), Discard its action.
async function runAskSave(): Promise<void> {
  let changed = false;
  const onChange = () => (changed = true);

  const form = dialogs.form({
    title: "Edit customer",
    content: html`<div style="display: contents" @input=${onChange} @change=${onChange}>
      ${formContent({ name: "Jane Doe", email: "jane.doe@example.com" }, { dateOfBirth: false })}
    </div>`,
    styles: formStyles,
    buttons: { confirm: "Save" },
    guardClose: true,
  });

  for await (const attempt of form) {
    if (attempt.kind === "close") {
      if (!changed) {
        attempt.accept();
        continue;
      }

      const result = await attempt.ask({
        content: "Save your changes before leaving?",
        title: "Unsaved changes",
        buttons: { confirm: "Save", cancel: "Keep editing", discard: { text: "Discard", variant: "danger" } },
      });

      if (result.canceled) {
        attempt.reject();
      } else {
        attempt.accept();
        log("Cancel answered", result.action);
      }
      continue;
    }
    attempt.accept();
  }
  logFormResult("Ask (save) result", await form);
}

// A question on submit (`ask` with its own texts): the name "Jane Doe" exists already, overwrite it? "Choose
// another name" keeps the form open with everything typed, with a note.
async function runAskOverwrite(): Promise<void> {
  const form = dialogs.form({
    title: "New customer",
    content: formContent({ name: "Jane Doe" }, { dateOfBirth: false }),
    styles: formStyles,
    buttons: { confirm: "Save" },
  });

  for await (const attempt of form) {
    if (attempt.data.string("name", "") === "Jane Doe") {
      const result = await attempt.ask({
        content: "A customer named Jane Doe exists already. Overwrite it?",
        title: "Customer exists",
        buttons: { confirm: "Overwrite", cancel: "Choose another name" },
        critical: true,
      });

      if (result.canceled) {
        attempt.reject({ message: "Please choose another name.", title: "Customer exists" });
        continue;
      }
    }
    // Stand-in for a server round-trip; the Save button shows its spinner meanwhile.
    await new Promise((resolve) => setTimeout(resolve, 1000));
    attempt.accept();
  }
  logFormResult("Ask (overwrite) result", await form);
}

// The same drawer surface with destructive styling: danger-coloured confirm button, and
// no Enter-to-confirm — so an irreversible save can't be triggered by a stray Return in
// one of the fields. Awaited rather than iterated, which is all the short form is.
async function runDrawerCritical(): Promise<void> {
  const result = await dialogs.form({
    critical: true,
    surface: "drawer",
    title: "Delete customer",
    intro:
      'This permanently deletes "Jane Doe" and every associated record. Confirm by typing the customer name.',
    content: html`
      <label class="field">
        <span class="label-text">Customer name</span>
        <input
          name="confirmName"
          placeholder="Jane Doe"
          required
          autofocus
          autocomplete="off"
        />
      </label>
      <label class="check">
        <input type="checkbox" name="acknowledge" value="yes" required />
        I understand this cannot be undone
      </label>
    `,
    styles: formStyles,
    buttons: { confirm: "Delete" },
  });

  logFormResult("Critical drawer result", result);
}

// Any dialog type works on the drawer surface: an info drawer, for details to read, has
// only its "OK" button.
async function runDrawerInfo(): Promise<void> {
  const result = await dialogs.info({
    surface: "drawer",
    title: "Jane Doe",
    content: html`
      <dl class="details">
        <dt>Email</dt>
        <dd>jane.doe@example.com</dd>
        <dt>Date of birth</dt>
        <dd>1988-04-17</dd>
        <dt>Newsletter</dt>
        <dd>Subscribed</dd>
      </dl>
    `,
    styles: `
      .details { display: grid; grid-template-columns: auto 1fr; gap: 0.5em 1.5em; margin: 0; }
      .details dt { font-weight: 500; }
      .details dd { margin: 0; }
    `,
  });

  log("Info drawer result", result);
}

// `maximizable: true` puts a Maximize button before the close button: it makes the dialog
// (or the drawer) fill the viewport, and becomes Restore, which brings its size back.
async function runMaximizable(surface: "dialog" | "drawer"): Promise<void> {
  const paragraph =
    "A report to read at length: maximized, it gets the whole window, and only its body scrolls.";

  const result = await dialogs.info({
    surface,
    width: "wide",
    maximizable: true,
    title: "Annual report",
    content: html`${Array.from({ length: 12 }, () => html`<p>${paragraph}</p>`)}`,
    styles: `p { margin: 0 0 0.75em; }`,
  });

  log("Maximizable result", result);
}

// -------------------------------------------------------------------
// The Lit panel, next to the result log. The demo element (dialogs-demo.ts) renders it
// into its tab panel.
// -------------------------------------------------------------------

const resultLog = html`
  <section class="ui-stack ui-stack--tight dialogs-demo-results">
    <h2 class="ui-heading">Result log</h2>
    <pre class="dialogs-demo-log" aria-live="polite"></pre>
  </section>
`;

const dialogsPanel = html`
  <div class="ui-columns">
    <div class="ui-stack">
      <section class="ui-stack ui-stack--tight">
        <h2 class="ui-heading">Message dialogs</h2>
        <div class="dialogs-demo-row">
          ${trigger("info")} ${trigger("success")} ${trigger("warn")}
          ${trigger("error")}
        </div>
      </section>

      <section class="ui-stack ui-stack--tight">
        <h2 class="ui-heading">Confirm &amp; decide</h2>
        <div class="dialogs-demo-row">
          ${trigger("confirm")} ${trigger("confirmCritical")}
          ${trigger("decide")} ${trigger("decideCritical")}
        </div>
      </section>

      <section class="ui-stack ui-stack--tight">
        <h2 class="ui-heading">Forms</h2>
        <div class="dialogs-demo-row">
          ${trigger("form")} ${trigger("formCritical")}
        </div>
      </section>

      <section class="ui-stack ui-stack--tight">
        <h2 class="ui-heading">Scope (sequential dialogs sharing one surface)</h2>
        <div class="dialogs-demo-row">
          <button class="ui-button" @click=${() => void runWizard()}>
            Run 2-step wizard
          </button>
          <button class="ui-button" @click=${() => void runSlow()}>
            Slow open (shows spinner placeholder)
          </button>
        </div>
      </section>

      <section class="ui-stack ui-stack--tight">
        <h2 class="ui-heading">Form retry with reject message</h2>
        <div class="dialogs-demo-row">
          <button class="ui-button" @click=${() => void runLogin()}>
            Login (retry until password is "secret")
          </button>
        </div>
      </section>

      <section class="ui-stack ui-stack--tight">
        <h2 class="ui-heading">Drawer</h2>
        <div class="dialogs-demo-row">
          <button class="ui-button" @click=${() => void runDrawerInfo()}>
            Details in drawer (info)
          </button>
          <button class="ui-button" @click=${() => void runDrawer()}>
            Edit in drawer (reject on name "nope")
          </button>
          <button class="ui-button" @click=${() => void runDrawerCritical()}>
            Delete in drawer (critical)
          </button>
        </div>
      </section>

      <section class="ui-stack ui-stack--tight">
        <h2 class="ui-heading">Questions in a form dialog</h2>
        <div class="dialogs-demo-row">
          <button class="ui-button" @click=${() => void runAskSave()}>
            Save, discard or keep editing (3 answers)
          </button>
          <button class="ui-button" @click=${() => void runAskOverwrite()}>
            Overwrite on submit (name "Jane Doe")
          </button>
        </div>
      </section>

      <section class="ui-stack ui-stack--tight">
        <h2 class="ui-heading">Own buttons</h2>
        <div class="dialogs-demo-row">
          <button class="ui-button" @click=${() => void runActions()}>
            Confirm with own buttons
          </button>
          <button class="ui-button" @click=${() => void runFormActions()}>
            Form with own buttons
          </button>
        </div>
      </section>

      <section class="ui-stack ui-stack--tight">
        <h2 class="ui-heading">Maximizable</h2>
        <div class="dialogs-demo-row">
          <button class="ui-button" @click=${() => void runMaximizable("dialog")}>
            Maximizable dialog
          </button>
          <button class="ui-button" @click=${() => void runMaximizable("drawer")}>
            Maximizable drawer
          </button>
        </div>
      </section>
    </div>
    ${resultLog}
  </div>
`;

// Renders the panel into its container (once: the controller is module-level, so its
// dialogs outlive a move of the element) and registers its result log.
export function mountLitDemo(container: HTMLElement): void {
  render(dialogsPanel, container);

  const logEl = container.querySelector<HTMLPreElement>(".dialogs-demo-log");

  if (logEl) {
    logEls.add(logEl);
  }
}
