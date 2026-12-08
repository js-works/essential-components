# Overlays - Dialogs & Toasts

A small, framework-agnostic browser library for **dialogs** (modal info / confirm / decide / form flows) and **toasts** (transient, auto-dismissing messages).

The idea is modest: most apps need a handful of well-behaved dialogs and a decent toast stack, and reaching for a big UI framework (or hand-rolling them for the hundredth time) both feel like too much. Overlays tries to be the small, focused piece in between — it owns the accessibility, focus handling, animation and stacking, and stays out of your way on everything else.

> ⚠️ **Early days.** This is pre-`1.0` and still moving around a lot — public APIs, theming tokens, and defaults may change without notice, and there's no stable release yet. This README is a friendly placeholder; a proper one will be written from scratch once things settle down. The examples below show the current shape of things, but please treat them as a sketch rather than a contract.

## Highlights

- **Framework-agnostic core.** The core owns behaviour — focus, animation, stacking, the form flow — and describes what should be on screen. It has no idea what React or Lit are.
- **Your framework does the rendering.** You hand the controller a small *rendering adapter*, and your framework renders the content and reconciles it. That's what lets an open dialog be updated: change the title while someone is filling in the form and the form is diffed, not rebuilt — what they typed stays. The framework stays a detail on your side of the boundary and never becomes a dependency of the library.
- **Two focused features.** Dialogs and toasts are developed together but kept cleanly separated, each behind its own entry point.
- **Themeable, per feature.** Each feature has its own small theme type with sensible, dark-mode-aware defaults. You override only the tokens you care about.
- **Optional i18n.** The app's i18n through a small adapter (`I18nAdapter`), with the translations as MessageFormat 2 messages (`locales/*.json`).
- **SSR-friendly imports.** Importing the package never touches the DOM, so it's safe to pull into a server/SSR module graph; the DOM is only needed once you actually create a controller in the browser.
- **ESM, typed, no fuss.** Ships as an ESM package with TypeScript types and per-feature subpath exports.

## The two features

### Dialogs

A single controller exposes one-shot methods for the common modal patterns — `info`, `success`, `warn`, `error`, `confirm`, `decide`, and `form` — the last three with `critical: true` for destructive actions (danger styling, no accidental Enter-to-confirm).

A few things it takes care of for you:

- **Typed results.** Each call resolves to a small discriminated union so you always know whether the user acted or canceled before you read any data.
- **Forms with retry.** A form dialog can be awaited for its first valid submit, or iterated (`for await`) so you can validate each attempt server-side and either accept it or reject it in place with an inline notice — without losing what the user typed. The browser's own validation is on by default; `nativeValidation: false` turns it off for every dialog of a controller (an app whose form layer shows its own errors), or for one dialog.
- **Buttons.** `buttons` holds every button of the footer, by key: `buttons: { confirm: "Publish", draft: "Save draft", discard: { text: "Discard", variant: "danger" } }`. A built-in button's key (`ok`, `confirm`, `decline`, `cancel`) changes its text; any other key adds a button of your own, a text or `{ text, variant, validate }` (`variant`: `"secondary"`, `"danger"`, `"link"`). Each ends the dialog with its key as the result's `action`, typed (`"confirm" | "draft" | "discard"`). The order, left to right: Cancel, your own buttons in the order of their keys, then the built-in answers (No, the primary button). In a form, a button of your own validates like confirm unless `validate: false`, and carries the form's data. `update({ buttons: { draft: "Saving…" } })` changes the texts it gives.
- **Unsaved changes.** A form that says it has changes (React: `<Form confirm={…} dirty={isDirty}>`, e.g. the `isDirty` of a form library) makes Cancel, Escape and the close button ask first, in place of the dialog's content (the dialog shrinks to the question and grows back): "Discard your changes?" (Discard, Keep editing; the texts `questionDiscard`, `buttonDiscard`, `buttonKeepEditing`). Escape answers Discard there, so Escape, Escape leaves a changed form; a line below the question says so ("Press Esc to discard them.", the text `hintEscapeDiscards`; only with a keyboard). The close button and Enter answer Keep editing. No config needed. For full control, with `guardClose: true`, Cancel, Escape and the close button of an iterated form only ask to close: the loop gets them as `{ kind: "close" }` attempts and decides (`accept()` closes, `reject()` stays), e.g. after asking "Discard your changes?" with `attempt.askDiscard()` (the library's texts; `attempt.ask(message, { confirm, cancel, critical, title })` for other questions, and `attempt.ask(message, { choices: { save: "Save", discard: { text: "Discard", critical: true }, keep: "Keep editing" } })` for more than two answers: it resolves the chosen id, and the last choice is the safe one that Escape answers): a question in place of the dialog's content, no second dialog on top (also on a submit attempt, e.g. "Overwrite the existing file?"). Only the caller knows what would be lost, so the library asks nothing by itself.
- **Scopes.** Several dialogs can share one modal surface (the backdrop stays up between them), which is handy for wizard-like flows: `using scope = dialogs.scope();`, then `scope.confirm(…)`, `scope.error(…)`; the scope closes at the end of the block (or by `scope.dispose()`). An answered dialog stays, its buttons disabled, until the next one.
- **Cancellation.** Everything flows through `AbortSignal`, at both the scope and per-dialog level. Disposing a scope — or calling `abortAll()` on the controller — settles whatever is still open as canceled, so a caller is never left awaiting a dialog that has gone.

### Toasts

A controller with `info` / `success` / `warn` / `error`, each returning a handle you can later `set` (it replaces the toast) or `dismiss`. There's also a `promise()` helper for the familiar loading → success / error pattern, plus `dismissAll()`, `destroy()`, and `configure()` — which swaps the controller's options (placement, theme, size, appearance, caps) on the *live* stack, so changing where toasts appear doesn't take the visible ones down with it.

The toast stack handles the fiddly bits — placement, a cap on how many are visible at once, hover-to-pause, a pause while the tab is hidden, swipe-to-dismiss (touch and pen; a mouse drag selects the text), the shuffle animation as toasts come and go, and a countdown indicator.

## Installation

```bash
npm install @local/overlays
```

## A quick look

> Again — sketch, not contract. Details will shift before release.

Dialogs, using the Lit adapter:

```ts
import { createDialogsController } from "@local/overlays";
import { litDialogAdapter } from "@local/overlays/lit";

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

Toasts:

```ts
import { createToastsController } from "@local/overlays";
import { litToastAdapter } from "@local/overlays/lit";

const toasts = createToastsController({
  adapter: litToastAdapter,
  placement: "top-end",
  maxVisible: 4,
});

const handle = toasts.success({ message: "Saved." });
handle.dismiss();

// loading → success / error in one call
await toasts.promise(saveThing(), {
  loading: "Saving…",
  success: "Saved.",
  error: "Could not save.",
});
```

React gets a provider instead of a hand-wired adapter:

```tsx
import { OverlaysProvider, useDialogs, useToasts } from "@local/overlays/react";

function App() {
  return (
    <OverlaysProvider
      config={{ dialogs: { icons: true }, toasts: { placement: "top-end" } }}
    >
      <Page />
    </OverlaysProvider>
  );
}

function Page() {
  const dialogs = useDialogs();
  const toasts = useToasts();

  return (
    <button
      onClick={async () => {
        const result = await dialogs.form({
          title: "Edit customer",
          content: <CustomerFields />,
        });
        if (!result.canceled) toasts.success("Saved.");
      }}
    >
      Edit
    </button>
  );
}
```

Content is ordinary JSX rendered by *your* React tree — your context and theme providers are in scope inside a dialog. The elements themselves live where the provider is: it renders a mount point (`<div data-overlays>`, `display: contents`) after its children. So an app inside a shadow root keeps its dialogs and toasts in that shadow root, with its styles. A modal `<dialog>` is in the top layer wherever it is. The toast stack is `position: fixed`: an ancestor of the provider with `transform`, `filter` or `contain` makes it position against that ancestor instead of the viewport. Without the provider (the vanilla controllers), both go to `document.body`, unless `mountTarget` says otherwise.

A form that validates and saves itself (a form library) is the dialog's form with `<Form confirm={…}>`. On the confirm
click the dialog runs `confirm` instead of its own validation: `{ ok: true }` closes it as confirmed, `{ ok: false }`
keeps it open (focus on the first invalid field), `{ ok: false, error }` keeps it open with `error` as its note; the
button shows its spinner while a returned promise is pending. `<Form>` renders its children only (the dialog has the
`<form>`) and throws outside the content of a form dialog.

```tsx
import { Form } from "@local/overlays/react";

function CustomerForm({ save }: { save: (values: Customer) => Promise<void> }) {
  const { requestSubmit, field } = useForm(customerSchema, { submit: save }); // e.g. a form library's hook
  return <Form confirm={requestSubmit}>…</Form>;
}

const result = await dialogs.form({ title: "Edit customer", content: <CustomerForm save={saveCustomer} /> });
```

`config` is optional, and so is either half of it: `<OverlaysProvider>` on its own gives you both features with the built-in defaults.

It is also **live**. Change it and the change applies, with no remount and nothing on screen thrown away — dialog config takes effect from the next dialog you open (one already on screen keeps what it opened with, so a half-filled form is never disturbed), and toast config is applied to the running stack immediately. There is no change detection behind it, so writing `config={{…}}` inline — a fresh object on every render — is free.

If you don't pass an adapter, a controller is simply **text-only** — it accepts strings and DOM nodes, which is all you need for plenty of cases.

## Rendering adapters

The core describes a dialog (or a list of toasts) and the adapter renders it into the container it was bound to. Because your framework owns that DOM, re-describing an open dialog is a diff rather than a rebuild — which is what keeps a half-filled form intact across an update. Three come in the box:

- **Lit** (`@local/overlays/lit`, used throughout the demo),
- **React** (`@local/overlays/react`), where the provider owns the adapters for you,
- **DOM** (`@local/overlays/dom`) — content is a plain `Node`, no framework involved.

An adapter is required: choosing how content is rendered is a decision no default can make
for you, and a silent fallback only made that decision invisible.

## Accessibility

- Dialogs are modal `<dialog>`s: the focus is trapped inside, the page behind is inert, and the focus returns to where it
  was when the dialog closes. Escape cancels (or acknowledges a message); Enter in a field triggers the primary button,
  never in a critical dialog.
- Every button has a visible focus ring for the keyboard; the icon-only buttons (close, maximize) have names ("Close",
  "Maximize", translated).
- An answered dialog that stays on screen while its scope works (e.g. a confirm while the app deletes) disables its
  buttons, and tells a custom button renderer so (`DialogActionButtonRender.disabled`).
- With reduced motion (`prefers-reduced-motion`), the dialogs fade instead of growing or sliding, and the toasts do not
  slide.
- Toasts are announced through two persistent live regions of the stack (polite: info, success, loading; assertive:
  warn, error); the toasts themselves have `role="none"`. A toast pauses its countdown while the pointer is on it and while it has the
  keyboard focus. Escape dismisses the newest toast, unless something else has handled that Escape (a dialog).

## Theming

Theming is split per feature — dialogs and toasts genuinely speak different visual vocabularies, so each has its own theme type, defaults, and a small factory to build one. You build a theme with the factory, naming only the tokens you want to change, and pass it to the controller; the defaults are dark-mode aware out of the box.

The exact theming *mechanism* is one of the parts still being cleaned up, so expect the internals here to change even if the public theme shapes mostly hold.

## Internationalisation (optional)

The library's own texts (button labels, default titles, the toasts' names) come from the app's i18n through an `I18nAdapter`: `i18n` in the config of `createDialogsController` and `createToastsController`, or `config.i18n` of the `OverlaysProvider`. The namespace is `overlays`. `translate` returns `null` where there is no translation, and the library uses its English text; its `onChange` re-renders what is on screen. Without an adapter: English.

The translations are MessageFormat 2 messages, one JSON file per language (`@local/overlays/locales/en.json`, `de.json`), for the app to load into its i18n under the namespace `overlays`.

## Server-side rendering

Importing the package is side-effect-free with respect to the DOM: no globals like `document` or `HTMLElement` are dereferenced at load time. That means it can sit in an SSR module graph (Next.js and friends) without throwing. The DOM only comes into play once you create a controller in the browser.

## Package layout

The package root re-exports both features, and there are subpath exports:

- `@local/overlays` — the main entry (dialogs + toasts)
- `@local/overlays/dom` — the framework-free adapters for both features, plus `h()` for building content
- `@local/overlays/lit` — the lit-html adapters for both features
- `@local/overlays/react` — `OverlaysProvider`, `useDialogs`, `useToasts`
- `@local/overlays/locales/<language>.json` — the translations (MessageFormat 2 messages)

## Development

```bash
npm run dev        # Vite dev server serving the demo — the easiest way to try things by hand
npm run typecheck  # type-check everything
npm test           # the tests (Vitest): Node, and Chromium for the dialogs and toasts
npm run coverage   # the tests with coverage, into .generated/coverage
npm run build      # emit the library to dist/
npm run size       # build, then check the bundle sizes against their limits (.size-limit.json)
npm run preview    # preview the built demo
```

The tests are in `src/test/`, by feature (`dialogs/`, `toasts/`, `react/`, `lit/`, …). Those that need a browser (the
top layer, `showModal()`, animations, focus) are `*.browser.test.ts(x)` and run in a headless Chromium (Playwright);
the rest, e.g. that every entry imports without a DOM, run in Node (`npx vitest run --project node`).

There's a hands-on demo under `src/demo/` that wires both features up with the Lit adapters and a component library, which is also the reference for the intended integration pattern.

## Status & caveats

- No published release; the public API is still to be reviewed before `1.0`.
- Names, defaults, and theming details are actively changing.
- It's being built for a real use case first and generalised as it goes, so some rough edges are expected.

Feedback and ideas are very welcome. Just please don't build anything important on it quite yet.

## License

[MIT](./LICENSE).
