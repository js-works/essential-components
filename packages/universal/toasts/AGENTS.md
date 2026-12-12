# toasts

`@local/toasts`: toasts (`README.md`).

## Conventions

The general rules (`packages/ai`, always copied along with this package). Read them before changing anything
here; they apply to this package:

@../../ai/instructions/common/general.md
@../../ai/instructions/common/typescript.md
@../../ai/instructions/frontend/general.md
@../../ai/instructions/frontend/css.md
@../../ai/instructions/frontend/i18n.md
@../../ai/instructions/frontend/react.md
@../../ai/instructions/frontend/custom-elements.md

This repository's rules for it (see the root's `AGENTS.md`):

- Tier 1 (for any stack): no UI library, no i18n library (an `I18nAdapter`), its theme a JS object. A tier-2 package may
  depend on it, never the other way round.
- Its default theme follows the design language (`ui.css`, its `ui-*` values; radii: `2px` for controls, `5px` for
  buttons, larger surfaces a bit rounder, toasts `5px`): the same in every package that has one, never changed in just
  one of them. The card in the field's colors, the accents the status colors (info, also for loading; success,
  warning, danger), all written out with `light-dark()`; the shadow and the opt-in dark card are the toasts' own. The
  `--ui-*` tokens only in its demo, never in `src/main/`.

## Working rules

- Its own code style: double quotes, no dprint; its imports sorted by the repository's Biome, like every package (the
  `.js` suffixes on relative imports are the rule of every package, `typescript.md`).
- The demo rules are in the comment of `src/demo/toasts-demo.ts`.
- `exports` in `package.json` (rather than an alias per package and entry in the root): the entries `.` and `./react`
  have a `source` condition first, their files in `src/`, then the built files in `dist/`. The root's demo resolves
  the package by name (`@local/…`) to its sources by that condition (its `vite.config.ts` and `tsconfig.json`);
  everywhere else, a customer's copy too, the condition is ignored and `dist/` counts.
- The API types live in `src/main/api/` (`typescript.md`):
  - `toasts/` (`toast.ts`, `adapter.ts`, `theme.ts`), `texts.ts` (`ToastsTextKey`, `ToastsParams`, read from the
    English texts), `i18n.ts` (`I18nAdapter`, `TextParams`: a verbatim copy of those in `frontend/i18n.md`);
    `index.ts` re-exports them.
  - Per binding entry: `dom/`, `lit/`, `react/` (its `content.ts`, React's `provider.ts` too), each with an `index.ts`
    that re-exports `../index.js` and its own files.
  - The runtime code is beside its feature: `toasts/theme.ts`, `toasts/view.ts` (the policy helpers).
  - Every entry exports values and types flat (`import type { ToastTheme } from "@local/toasts/react"`).
  - The React provider's config: `ToastsConfig` (the controller's config without `adapter`).
- The toast element is internal: its shadow DOM, slots and timings may change; its features are reached through the
  API.
- Tests (`vitest.config.ts`, apart from the demo's `vite.config.js`): `src/test/`, by feature. `*.browser.test.ts(x)`
  run in a headless Chromium (the project `browser`): the toasts need the Web Animations API and real focus, which
  jsdom lacks. They drive the public API (`createToastsController` with `domToastAdapter`, the React provider, the Lit
  adapter). The rest runs in Node (the project `node`, also in the root's CI): the texts, the theme, and that every
  entry imports without a DOM (`src/test/server/`).
- `.size-limit.json`: each bundle's limit about 10% above its size; raise it on purpose, not on the side.
- Data constants through `constant(…)` (`src/main/internal/constant.ts`, `typescript.md`).
- The toasts' Escape (a `keydown` on the document) ignores an Escape that something else handled
  (`defaultPrevented`, e.g. a dialog's), so one key never closes a dialog and a toast. A toast pauses its countdown
  while it has the focus (`focusin`/`focusout` on the container, the ring by `:focus-within`), like while hovered.
- The toasts are always announced by two persistent live regions of the stack (polite: info, success, loading;
  assertive: warn, error), each toast `role="none"` (set by its element): a screen reader may miss a
  `role="status"`/`"alert"` on a toast that has just been inserted, but announces a change in a live region that was
  there before. No option: the other way only announces worse.
- The countdowns always pause while the tab is hidden (no option: a toast that runs out unseen is never wanted).
- Swipe to dismiss: touch and pen only, always (no option). A mouse drag selects the text (the close button and Escape
  close the toast); a press held still (`LONG_PRESS_MS`, 500 ms) selects the text too, and moving its handles does not
  drag the toast; a move under `SWIPE_SLOP_PX` starts no swipe. Toward the anchored edge only; none when centered.
- A toast's `duration`: milliseconds, `Infinity` to stay (a loading toast's default); not above 0: a `RangeError`.
  `maxVisible`: left out or `Infinity` is no limit; below 1 a `RangeError` (on creation and `configure()`).
- Plural names, the controller controls many toasts: `createToastsController`, `ToastsController`,
  `ToastsControllerConfig`, `useToasts`. No `show({ type, … })`: the five methods (`toasts[type](spec)` for a type
  known at run time). `set()` on the handle and `configure()` replace (a field left out goes back to its default),
  unlike the dialogs' `update()`, which merges. `dismissAll()` closes every toast with its exit animation.
- `title` and an action's `label` take `C | string` like `message`: `C` is the adapter's content and need not
  contain `string` (an own adapter); the automatic titles are strings too (`ToastView.title: C | string | null`).
  `icon` stays `C | false`.
- An action's `onClick` may return a promise (duck-typed, any thenable): `false` keeps the toast; a rejection keeps it
  too and is rethrown from a fresh task (seen, not an unhandled rejection), like a dialog's `validate`.
- The messages' severity is the type itself: `info`, `success`, `warn`, `error` (and `loading`), the same four names
  as the dialogs' messages of `@local/dialogs`.
- Texts (`frontend/i18n.md`): the English ones in `src/main/texts/en.ts` (the master; no values), the namespace
  `'toasts'`; `textOf(i18n, key)` (`src/main/i18n/texts.ts`) asks the adapter's `translate`, `null` (or no adapter):
  English. The page's language is never read.
  - The adapter: `i18n` of `createToastsController` (a value; the config is live, `configure()` too), `config.i18n` of
    the React `ToastsProvider`: the provider is rendered by the app, so the app builds the adapter with its own hooks
    (no `useI18n` here).
  - Its `onChange`: the controller subscribes for its life and re-renders the stack. The provider compares the adapter
    by identity (a new one renders the stack again).
  - The translations: MessageFormat 2 messages, `locales/en.json`, `locales/de.json` (exported as
    `@local/toasts/locales/*.json`), derived from the master by hand (or the AI); `src/test/texts/texts.test.ts` checks
    them (`npm test`, Vitest).
- The theme: its values are put straight into the toasts' shadow stylesheet, no custom properties on the host.
- `ToastTheme`'s tokens are all optional (`css.md`); the controller merges the
  caller's over `DEFAULT_TOAST_THEME` (`resolveToastTheme`, an internal `ResolvedToastTheme`) and gives the
  theme to its stack container (`setToastTheme` in `src/main/toasts/element.ts`): each toast takes the shadow
  stylesheet of its stack's theme on connect (and at once on a `configure()`). The colors of the slotted action
  buttons (light DOM) are in a `<style>` inside the container (`themedContainerStyles` in `src/main/toasts/styles.ts`),
  scoped to it by a prelude-less `@scope`, with `:scope` in the selectors for the specificity (0,3,1) that beats the
  app's button styles. No custom properties on the container.
- The ready theme is a function (`css.md`), taking the tokens to put on top (an `undefined` token hides nothing), a
  new object each call: `createToastTheme(theme?)` (the default, `DEFAULT_TOAST_THEME`: internal); no theme on a UI
  library's variables (`css.md`). Tests: `src/test/themes/themes.test.ts`.
- No internal helper properties: a value used several times is a JS constant or function in the template string
  (`AFFORDANCE_SIZE`, `darkAccent()` in `src/main/toasts/element.ts`), a value per variant a rule per variant (the dark
  appearance's accents per type, also for the action buttons).
- No run time custom properties either: the library's code defines and reads none (only theme values may refer to the
  app's or a design system's own, set by the app).
  - The card scale (`size`) is baked into the toasts' shadow stylesheet with the theme (`setToastTheme(container,
    theme, scale)`), the gap and the stack's durations are constants in `src/main/toasts/styles.ts` (`TOAST_GAP_PX`,
    `STACK_SHUFFLE_MS`, `STACK_TOGGLE_MS`; which one: the container's `data-stack-motion`).
  - The stack's layout: the controller measures it (`syncStackIndices`) and sets the real properties inline for the
    current state (`applyStackLayout`: each host's `translate` and `scale`, the container's `height`); the anchored
    edge is `data-stack-from` on the container.
  - The ring: its duration inline on the ring (`animation-duration`), paused by the host attribute `paused` (the
    controller's `setToastsPaused`, while the tab is hidden).

## Todo (later)

- The toasts behind an open dialog: the stack is in `<body>`, so a toast shown while a modal dialog is open lies behind
  its backdrop and is inert (an "Undo" cannot be clicked). Possible: the stack as a popover (`popover="manual"`, top
  layer); first check in the browser whether a popover opened after a modal dialog is clickable or inert.
