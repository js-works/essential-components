# Dialogs

A small, framework-agnostic browser library for **dialogs**: modal info / confirm / decide / form flows.

The idea is modest: most apps need a handful of well-behaved dialogs, and reaching for a big UI framework (or hand-rolling them for the hundredth time) both feel like too much. This library tries to be the small, focused piece in between — it owns the accessibility, focus handling and animation, and stays out of your way on everything else.

> ⚠️ **Early days.** This is pre-`1.0` and still moving around a lot — public APIs, theming tokens, and defaults may change without notice, and there's no stable release yet. This README is a friendly placeholder; a proper one will be written from scratch once things settle down. The examples below show the current shape of things, but please treat them as a sketch rather than a contract.

## Highlights

- **Framework-agnostic core.** The core owns behaviour — focus, animation, the form flow — and describes what should be on screen. It has no idea what React or Lit are.
- **Your framework does the rendering.** You hand the controller a small *rendering adapter*, and your framework renders the content and reconciles it. That's what lets an open dialog be updated: change the title while someone is filling in the form and the form is diffed, not rebuilt — what they typed stays. The framework stays a detail on your side of the boundary and never becomes a dependency of the library.
- **Themeable.** A small theme type with sensible, dark-mode-aware defaults. You override only the tokens you care about.
- **Optional i18n.** The app's i18n through a small adapter (`I18nAdapter`), with the translations as MessageFormat 2 messages (`locales/*.json`).
- **SSR-friendly imports.** Importing the package never touches the DOM, so it's safe to pull into a server/SSR module graph; the DOM is only needed once you actually create a controller in the browser.
- **ESM, typed, no fuss.** Ships as an ESM package with TypeScript types and a subpath export per binding.

## Dialogs

A single controller exposes one-shot methods for the common modal patterns — `info`, `success`, `warn`, `error`, `confirm`, `decide`, `form` and `progress` — the last three with `critical: true` for destructive actions (danger styling, no accidental Enter-to-confirm).

A few things it takes care of for you:

- **Typed results.** Each call resolves to a small discriminated union so you always know whether the user acted or canceled before you read any data.
- **Forms with retry.** A form dialog can be awaited for its first valid submit, or iterated (`for await`) so you can validate each attempt server-side and either accept it or reject it in place with an inline notice — without losing what the user typed. The browser's own validation is on by default; `nativeValidation: false` turns it off for every dialog of a controller (an app whose form layer shows its own errors), or for one dialog.
- **Buttons.** `buttons` holds every button of the footer, by key: `buttons: { confirm: "Publish", draft: "Save draft", discard: { text: "Discard", variant: "danger" } }`. A built-in button's key (`ok`, `confirm`, `decline`, `cancel`) changes its text; any other key adds a button of your own, a text or `{ text, variant, validate }` (`variant`: `"secondary"`, `"danger"`, `"link"`). Each ends the dialog with its key as the result's `action`, typed (`"confirm" | "draft" | "discard"`). The order, left to right: Cancel, your own buttons in the order of their keys, then the built-in answers (No, the primary button). In a form, a button of your own validates like confirm unless `validate: false`, and carries the form's data. `update({ buttons: { draft: "Saving…" } })` changes the texts it gives.
- **Confirm disabled while invalid.** `disableInvalidConfirm: true` (per form, or the controller's default) makes Confirm look disabled while the form is not valid (the browser's constraints, and React's `<Form valid>`). Only the look: a click still shows what is missing.
- **Unsaved changes.** A form that says it has changes (React: `<Form confirm={…} dirty={isDirty}>`, e.g. the `isDirty` of a form library) makes Cancel, Escape and the close button ask first, in place of the dialog's content (the dialog shrinks to the question and grows back): "Discard your changes?" (Discard, Keep editing; the texts `questionDiscard`, `buttonDiscard`, `buttonKeepEditing`). Escape answers Discard there, so Escape, Escape leaves a changed form; a line below the question says so ("Press Esc to discard them.", the text `hintEscapeDiscards`; only with a keyboard). The close button and Enter answer Keep editing. No config needed. For full control, with `guardClose: true`, Cancel, Escape and the close button of an iterated form only ask to close: the loop gets them as `{ kind: "close" }` attempts and decides (`accept()` closes, `reject()` stays), e.g. after asking "Discard your changes?" with `attempt.askDiscard()` (the library's texts; `attempt.ask(message, { confirm, cancel, critical, title })` for other questions, and `attempt.ask(message, { choices: { save: "Save", discard: { text: "Discard", critical: true }, keep: "Keep editing" } })` for more than two answers: it resolves the chosen id, and the last choice is the safe one that Escape answers): a question in place of the dialog's content, no second dialog on top (also on a submit attempt, e.g. "Overwrite the existing file?"). Only the caller knows what would be lost, so the library asks nothing by itself.
- **Don't ask again.** `optOutKey: "move-to-trash"` on a message, `confirm` or `decide` adds a checkbox ("Don't ask again", "Don't show again" in messages). Checked, the answer is kept in the app's `optOutStore` (`get`, `set`, `remove` in the controller's config; there is no default), and the next call resolves with it at once, without a dialog. `dialogs.optIn(key)` brings it back. Never in critical dialogs. A design system's checkbox: `render.optOutCheckbox` (`label`, `checked`, `onChange`).
- **Create another.** `createAnother: true` on an iterated form adds a "Create another" checkbox to its footer. Checked, `attempt.accept()` keeps the dialog open: the form is reset (`form.reset()`, its `reset` event), a note removed, the focus on the first field, and the loop gets the next record; `attempt.another` says whether it was checked (a form with state of its own resets it there). Unchecked, `accept()` closes as usual. A form that is only awaited closes on its first submit. A design system's checkbox: `render.createAnotherCheckbox` (`label`, `checked`, `onChange`).
- **Progress.** `progress()` shows a bar for a task the caller runs: `using progress = dialogs.progress({ title: "Deleting files", cancelable: true });`, then `progress.update({ value: done / total, status: "Deleting report.pdf" })` (`status`: the current step, a line below the bar) and `progress.signal` for the requests. Leaving the block closes it, also on an error. Without a `value` the bar is indeterminate; without `cancelable` it has no buttons and Escape does nothing.
- **Details.** `details` puts more about the message below it, collapsed behind a "Details" toggle (the text `labelDetails`): an error's stack trace, the files a warning skipped, the items a confirm deletes. Text (its `\n` are line breaks) or content, like `content`. In every dialog but `form`. A "Copy" button copies them as shown: as text, and markup also as HTML (a rich editor keeps a list or a table).
- **Scopes.** Several dialogs can share one modal surface (the backdrop stays up between them), which is handy for wizard-like flows: `using scope = dialogs.scope();`, then `scope.confirm(…)`, `scope.error(…)`; the scope closes at the end of the block (or by `scope.dispose()`). An answered dialog stays, its buttons disabled, until the next one.
- **Cancellation.** Everything flows through `AbortSignal`, at both the scope and per-dialog level. Disposing a scope — or calling `abortAll()` on the controller — settles whatever is still open as canceled, so a caller is never left awaiting a dialog that has gone.

## Installation

```bash
npm install @local/dialogs
```

## A quick look

> Again — sketch, not contract. Details will shift before release.

Dialogs, using the Lit adapter:

```ts
import { createDialogsController } from "@local/dialogs";
import { litDialogAdapter } from "@local/dialogs/lit";

const dialogs = createDialogsController({
  adapter: litDialogAdapter,
  icons: true,
});

// A simple message.
await dialogs.info({ content: "The document has been validated." });

// A confirmation — the result tells you what happened.
const result = await dialogs.confirm({ content: "Continue?" });
if (!result.canceled && result.action === "confirm") {
  // ...proceed
}

// A destructive action is critical.
await dialogs.confirm({
  critical: true,
  title: "Delete user",
  content: "This cannot be undone.",
  buttons: { confirm: "Delete" },
});
```

React gets a provider instead of a hand-wired adapter:

```tsx
import { DialogsProvider, useDialogs } from "@local/dialogs/react";

function App() {
  return (
    <DialogsProvider config={{ icons: true }}>
      <Page />
    </DialogsProvider>
  );
}

function Page() {
  const dialogs = useDialogs();

  return (
    <button
      onClick={async () => {
        const result = await dialogs.form({
          title: "Edit customer",
          content: <CustomerFields />,
        });
        if (!result.canceled) save(result.data);
      }}
    >
      Edit
    </button>
  );
}
```

Content is ordinary JSX rendered by *your* React tree — your context and theme providers are in scope inside a dialog. The elements themselves live where the provider is: it renders a mount point (`<div data-dialogs>`, `display: contents`) after its children. So an app inside a shadow root keeps its dialogs in that shadow root, with its styles. A modal `<dialog>` is in the top layer wherever it is. Without the provider (the vanilla controller), the dialogs go to `document.body`, unless `mountTarget` says otherwise.

A form that validates and saves itself (a form library) is the dialog's form with `<Form confirm={…}>`. On the confirm
click the dialog runs `confirm` instead of its own validation: `{ ok: true }` closes it as confirmed, `{ ok: false }`
keeps it open (focus on the first invalid field), `{ ok: false, error }` keeps it open with `error` as its note; the
button shows its spinner while a returned promise is pending. `<Form>` renders its children only (the dialog has the
`<form>`) and throws outside the content of a form dialog.

```tsx
import { Form } from "@local/dialogs/react";

function CustomerForm({ save }: { save: (values: Customer) => Promise<void> }) {
  const { requestSubmit, field } = useForm(customerSchema, { submit: save }); // e.g. a form library's hook
  return <Form confirm={requestSubmit}>…</Form>;
}

const result = await dialogs.form({ title: "Edit customer", content: <CustomerForm save={saveCustomer} /> });
```

`config` is optional: `<DialogsProvider>` on its own gives you the built-in defaults.

It is also **live**. Change it and the change applies, with no remount and nothing on screen thrown away — it takes effect from the next dialog you open (one already on screen keeps what it opened with, so a half-filled form is never disturbed). There is no change detection behind it, so writing `config={{…}}` inline — a fresh object on every render — is free.

If you don't pass an adapter, a controller is simply **text-only** — it accepts strings and DOM nodes, which is all you need for plenty of cases.

## Rendering adapters

The core describes a dialog and the adapter renders it into the container it was bound to. Because your framework owns that DOM, re-describing an open dialog is a diff rather than a rebuild — which is what keeps a half-filled form intact across an update. Three come in the box:

- **Lit** (`@local/dialogs/lit`, used throughout the demo),
- **React** (`@local/dialogs/react`), where the provider owns the adapter for you,
- **DOM** (`@local/dialogs/dom`) — content is a plain `Node`, no framework involved.

An adapter is required: choosing how content is rendered is a decision no default can make
for you, and a silent fallback only made that decision invisible.

## Accessibility

- Dialogs are modal `<dialog>`s: the focus is trapped inside, the page behind is inert, and the focus returns to where it
  was when the dialog closes. Escape cancels (or acknowledges a message); Enter in a field triggers the primary button,
  never in a critical dialog.
- The details' toggle is a native `<details>` and `<summary>`: a disclosure for the keyboard and screen readers.
- Every button has a visible focus ring for the keyboard; the icon-only buttons (close, maximize) have names ("Close",
  "Maximize", translated).
- An answered dialog that stays on screen while its scope works (e.g. a confirm while the app deletes) disables its
  buttons, and tells a custom button renderer so (`DialogActionButtonRender.disabled`).
- With reduced motion (`prefers-reduced-motion`), the dialogs fade instead of growing or sliding.

## Theming

The dialogs have their own theme type, defaults, and a small factory to build one (`createDialogTheme`). You build a theme with the factory, naming only the tokens you want to change, and pass it to the controller; the defaults are dark-mode aware out of the box.

The exact theming *mechanism* is one of the parts still being cleaned up, so expect the internals here to change even if the public theme shapes mostly hold.

## Internationalisation (optional)

The library's own texts (button labels, default titles) come from the app's i18n through an `I18nAdapter`: `i18n` in the config of `createDialogsController`, or `config.i18n` of the `DialogsProvider`. The namespace is `dialogs`. `translate` returns `null` where there is no translation, and the library uses its English text; its `onChange` re-renders what is on screen. Without an adapter: English.

The translations are MessageFormat 2 messages, one JSON file per language (`@local/dialogs/locales/en.json`, `de.json`), for the app to load into its i18n under the namespace `dialogs`.

## Server-side rendering

Importing the package is side-effect-free with respect to the DOM: no globals like `document` or `HTMLElement` are dereferenced at load time. That means it can sit in an SSR module graph (Next.js and friends) without throwing. The DOM only comes into play once you create a controller in the browser.

## Package layout

- `@local/dialogs` — the main entry
- `@local/dialogs/dom` — the framework-free adapter, plus `h()` for building content
- `@local/dialogs/lit` — the lit-html adapter
- `@local/dialogs/react` — `DialogsProvider`, `useDialogs`, `Form`
- `@local/dialogs/locales/<language>.json` — the translations (MessageFormat 2 messages)

## Development

```bash
npm run dev        # Vite dev server serving the demo — the easiest way to try things by hand
npm run typecheck  # type-check everything
npm test           # the tests (Vitest): Node, and Chromium for the dialogs
npm run coverage   # the tests with coverage, into .generated/coverage
npm run build      # emit the library to dist/
npm run size       # build, then check the bundle sizes against their limits (.size-limit.json)
npm run preview    # preview the built demo
```

The tests are in `src/test/`, by area (`dialogs/`, `react/`, `lit/`, …). Those that need a browser (the
top layer, `showModal()`, animations, focus) are `*.browser.test.ts(x)` and run in a headless Chromium (Playwright);
the rest, e.g. that every entry imports without a DOM, run in Node (`npx vitest run --project node`).

There's a hands-on demo under `src/demo/` that wires the dialogs up with the Lit adapter and, in React, with a component library, which is also the reference for the intended integration pattern.

## Status & caveats

- No published release; the public API is still to be reviewed before `1.0`.
- Names, defaults, and theming details are actively changing.
- It's being built for a real use case first and generalised as it goes, so some rough edges are expected.

Feedback and ideas are very welcome. Just please don't build anything important on it quite yet.

## License

[MIT](./LICENSE).
