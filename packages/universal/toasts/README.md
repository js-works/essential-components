# Toasts

A small, framework-agnostic browser library for **toasts**: transient, auto-dismissing messages.

The idea is modest: most apps need a decent toast stack, and reaching for a big UI framework (or hand-rolling one for the hundredth time) both feel like too much. This library tries to be the small, focused piece in between — it owns the accessibility, animation and stacking, and stays out of your way on everything else.

> ⚠️ **Early days.** This is pre-`1.0` and still moving around a lot — public APIs, theming tokens, and defaults may change without notice, and there's no stable release yet. The examples below show the current shape of things, but please treat them as a sketch rather than a contract.

## Highlights

- **Framework-agnostic core.** The core owns behaviour — timing, animation, stacking — and describes what should be on screen. It has no idea what React or Lit are.
- **Your framework does the rendering.** You hand the controller a small *rendering adapter*, and your framework renders the content.
- **Themeable.** A small theme type with sensible, dark-mode-aware defaults. You override only the tokens you care about.
- **Optional i18n.** The app's i18n through a small adapter (`I18nAdapter`), with the translations as MessageFormat 2 messages (`locales/*.json`).
- **SSR-friendly imports.** Importing the package never touches the DOM; the DOM is only needed once you create a controller in the browser.
- **ESM, typed, no fuss.** Ships as an ESM package with TypeScript types and a subpath export per binding.

## Toasts

A controller with `info` / `success` / `warn` / `error`, each returning a handle you can later `set` (it replaces the toast) or `dismiss`. There's also a `promise()` helper for the familiar loading → success / error pattern, plus `dismissAll()`, `destroy()`, and `configure()` — which swaps the controller's options (placement, theme, size, appearance, caps) on the *live* stack, so changing where toasts appear doesn't take the visible ones down with it.

The toast stack handles the fiddly bits — placement, a cap on how many are visible at once, hover-to-pause, a pause while the tab is hidden, swipe-to-dismiss (touch and pen; a mouse drag selects the text), the shuffle animation as toasts come and go, and a countdown indicator.

## Installation

```bash
npm install @local/toasts
```

## A quick look

With the Lit adapter:

```ts
import { createToastsController } from "@local/toasts";
import { litToastAdapter } from "@local/toasts/lit";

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
import { ToastsProvider, useToasts } from "@local/toasts/react";

function App() {
  return (
    <ToastsProvider config={{ placement: "top-end" }}>
      <Page />
    </ToastsProvider>
  );
}

function Page() {
  const toasts = useToasts();
  return <button onClick={() => toasts.success({ message: "Saved." })}>Save</button>;
}
```

Content is ordinary JSX rendered by *your* React tree. The stack lives where the provider is: it renders a mount point (`<div data-toasts>`, `display: contents`) after its children, so an app inside a shadow root keeps its toasts in that shadow root, with its styles. The stack is `position: fixed`: an ancestor of the provider with `transform`, `filter` or `contain` makes it position against that ancestor instead of the viewport. Without the provider (the vanilla controller), it goes to `document.body`, unless `mountTarget` says otherwise.

`config` is optional and **live**: it is applied to the running stack immediately. It is compared by value, so writing `config={{…}}` inline — a fresh object on every render — is free.

## Rendering adapters

The core describes the list of toasts and the adapter renders it into the container it was bound to. Three come in the box:

- **Lit** (`@local/toasts/lit`, used in the demo),
- **React** (`@local/toasts/react`), where the provider owns the adapter for you,
- **DOM** (`@local/toasts/dom`) — content is a string or a plain `Node`, no framework involved.

## Accessibility

- Toasts are announced through two persistent live regions of the stack (polite: info, success, loading; assertive:
  warn, error); the toasts themselves have `role="none"`.
- A toast pauses its countdown while the pointer is on it and while it has the keyboard focus. Escape dismisses the
  newest toast, unless something else has handled that Escape (e.g. a dialog).
- With reduced motion (`prefers-reduced-motion`), the toasts do not slide.

## Theming

The toasts have their own theme type, defaults, and a small factory to build one (`createToastTheme`). You build a theme with the factory, naming only the tokens you want to change, and pass it to the controller; the defaults are dark-mode aware out of the box.

## Internationalisation (optional)

The library's own texts (the close button's name, the titles and names of the types) come from the app's i18n through an `I18nAdapter`: `i18n` in the config of `createToastsController`, or `config.i18n` of the `ToastsProvider`. The namespace is `toasts`. `translate` returns `null` where there is no translation, and the library uses its English text; its `onChange` re-renders the stack. Without an adapter: English.

The translations are MessageFormat 2 messages, one JSON file per language (`@local/toasts/locales/en.json`, `de.json`), for the app to load into its i18n under the namespace `toasts`.

## Package layout

- `@local/toasts` — the main entry
- `@local/toasts/dom` — the framework-free adapter, plus `h()` for building content
- `@local/toasts/lit` — the lit-html adapter
- `@local/toasts/react` — `ToastsProvider`, `useToasts`
- `@local/toasts/locales/<language>.json` — the translations (MessageFormat 2 messages)

## Development

```bash
npm run dev        # Vite dev server serving the demo
npm run typecheck  # type-check everything
npm test           # the tests (Vitest): Node, and Chromium for the toasts
npm run coverage   # the tests with coverage, into .generated/coverage
npm run build      # emit the library to dist/
npm run size       # build, then check the bundle sizes against their limits (.size-limit.json)
npm run preview    # preview the built demo
```

The tests are in `src/test/`, by area (`toasts/`, `react/`, `lit/`, …). Those that need a browser are
`*.browser.test.ts(x)` and run in a headless Chromium (Playwright); the rest run in Node
(`npx vitest run --project node`).

## Status & caveats

- No published release; the public API is still to be reviewed before `1.0`.
- Names, defaults, and theming details are actively changing.

## License

[MIT](./LICENSE).
