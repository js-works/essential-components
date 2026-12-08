# overlays

`@local/overlays`: dialogs and toasts (`README.md`).

## Conventions

The general rules (`packages/ai`, always copied along with this package):

@../../ai/instructions/common/general.md
@../../ai/instructions/common/typescript.md
@../../ai/instructions/frontend/general.md
@../../ai/instructions/frontend/css.md
@../../ai/instructions/frontend/i18n.md
@../../ai/instructions/frontend/react.md
@../../ai/instructions/frontend/custom-elements.md

This repository's rules for it (see the root's `CLAUDE.md`):

- Tier 1 (for any stack): no UI library, no i18n library (an `I18nAdapter`), its theme a JS object. A tier-2 package may
  depend on it, never the other way round.
- Its default theme follows the design language (`ui.css`, its `ui-*` values; radii: `2px` for controls, `5px` for
  buttons, larger surfaces a bit rounder, dialogs `6px`): the same in every package that has one, never changed in just
  one of them. The `--ui-*` tokens only in its demo, never in `src/main/`.

## Working rules

- Its own code style: double quotes, no dprint; its imports sorted by the repository's Biome, like every package (the
  `.js` suffixes on relative imports are the rule of every package, `typescript.md`).
- The demo rules are in the comment of `src/demo/overlays-demo.ts`.
- `exports` in `package.json` (rather than an alias per package and entry in the root): the entries `.` and `./react`
  have a `source` condition first, their files in `src/`, then the built files in `dist/`. The root's demo resolves
  the package by name (`@local/…`) to its sources by that condition (its `vite.config.ts` and `tsconfig.json`);
  everywhere else, a customer's copy too, the condition is ignored and `dist/` counts.
- The API types live in `src/main/api/` (`typescript.md`):
  - `dialogs/` (`dialog.ts`, `adapter.ts`, `content.ts`, `theme.ts`), `toasts/` (`toast.ts`, `adapter.ts`, `theme.ts`),
    `theme.ts` (`ThemePalette`, `Themes`: both features), `texts.ts` (`OverlaysTextKey`, `OverlaysParams`, read from
    the English texts), `i18n.ts` (`I18nAdapter`, `TextParams`: a verbatim copy of those in `frontend/i18n.md`);
    `index.ts` re-exports them.
  - Per binding entry: `dom/`, `lit/`, `react/` (its `content.ts`, React's `provider.ts` too), each with an `index.ts`
    that re-exports `../index.js` and its own files.
  - The runtime code is beside its feature: `dialogs/theme.ts`, `dialogs/texts.ts` (the internal `TextKey`),
    `dialogs/form-data.ts`, `dialogs/view.ts` (the internal view types), `toasts/theme.ts`, `toasts/view.ts` (the
    policy helpers).
  - Every entry exports values and types flat (`import type { DialogTheme } from "@local/overlays/react"`).
  - Public: all exports of `api/dialogs/dialog.ts` (`DialogAborted`, `DialogAnswered`, `DialogDismissed`: the parts
    of the result types). The controller's own union of every result (`AnyDialogResult`) is internal.
  - `OverlaysConfig` keeps its name.
- The dialogs' methods: `info`, `success`, `warn`, `error` (the messages), `confirm`, `decide`, `form`.
  - Destructive is an option, `critical: true` (`ConfirmDialogConfig`, of `confirm`, `decide` and `form`): a second
    axis across three kinds of dialogs, and it can be computed. On the host `data-critical`; the `icons` policy and
    `wrapContent` get it. No title text of its own (a critical dialog has its own title, e.g. "Delete user").
  - The messages' severity is the kind itself: four methods, the same four names as the toasts'.
- The result's `canceled`: the dialog was called off, by the user (Cancel, Escape, ×) or by the system (`abort()`, a
  signal, a disposed scope: then `aborted: true`), so `if (result.canceled) return;` is always the early return. A
  click on Cancel is an answer too.
- One field for every button of a dialog's footer, `buttons` (`DialogButtons`): a built-in button's key (`ok`, or
  `confirm`, `cancel` and in `decide` `decline`) changes its text, the other roles are a type error; any other key adds
  a button of its own (a text or a `DialogButton`: `text`, `variant`, `validate`), its key the result's `action`
  (inferred). A misspelled role only adds a visible button, so it needs no second field.
  - The order, left to right: Cancel, the own buttons in the order of their keys, then the built-in answers (No, the
    primary button last). The variant is only the look (`DialogButtonVariant`; the renderer's `variant` too), never
    the place.
  - The set of buttons is fixed when the dialog opens; `update({ buttons })` changes the texts it gives (merged by key).
- A form dialog's check by the caller is a function, `validate: (form) => boolean | Promise<boolean>`, after the
  browser's; a form that confirms itself (`FormConfirm`) replaces both.
- `FormAttempt.reject(note)`: a string (the message), or `{ message, title }` when there is a title, so the two
  strings cannot be swapped.
- `nativeValidation`: the controller's config sets the default for its forms (`true` without it, in every binding),
  a dialog's own value wins. An app whose form layer shows its own errors sets `false` once.
- The render overrides (`render` of the controller) are named after what they draw: `actionButton` (every footer
  button, built-in or own: each gives the result's `action`; the close and maximize buttons are buttons too, so not
  `button`), `closeButton`, `maximizeButton`, `note`; their descriptors `DialogActionButtonRender`,
  `DialogCloseButtonRender`, `DialogMaximizeButtonRender`, `DialogNoteRender`.
- The adapter contract (`api/dialogs/adapter.ts`: `DialogAdapterFactory`, `DialogProps`, `DialogButtonView`, …) is
  public and complete, so an adapter of another framework can be written against it.
- The dialog element (`Dialog` in `src/main/dialogs/element/element.ts`) is internal, like the toasts' element: its
  shadow DOM, slots and timings may change; its features are reached through the API.
- A scope: `dialogs.scope(signal?)` (the controller's), disposed by `using` (`[Symbol.dispose]`, no fallback for
  runtimes without it) or by `dispose()` (where the end is not one block, e.g. a React cleanup).
- `FormAttempt.ask(config)` is a confirm dialog in place of the form: the same config (`content`, `title`, `buttons`,
  `critical`) and the same result (`canceled`, `action`), so a dialog and a question are written alike.
  `askDiscard()` is the short form and resolves a `boolean`.
- Tests (`vitest.config.ts`, apart from the demo's `vite.config.js`): `src/test/`, by feature. `*.browser.test.ts(x)`
  run in a headless Chromium (the project `browser`): the dialogs and toasts need the top layer, `showModal()`, the Web
  Animations API and real focus, which jsdom lacks. They drive the public API (`createDialogsController` with
  `domDialogAdapter`, the React provider, the Lit adapters) and find the parts in the shadow DOM
  (`src/test/dialogs/helpers.ts`). The rest runs in Node (the project `node`, also in the root's CI): the texts, the
  themes, `FormDialogData`, and that every entry imports without a DOM (`src/test/server/`).
- `.size-limit.json`: each bundle's limit about 10% above its size; raise it on purpose, not on the side.
- Data constants through `constant(…)` (`src/main/internal/constant.ts`, `typescript.md`).
- An answered dialog that stays on screen (a scope's, until its next dialog or its end, e.g. a critical confirm while
  the app deletes): its buttons are disabled (`DialogButtonView.disabled`, `DialogActionButtonRender.disabled` for a custom
  renderer), but the loading one, which keeps its spinner; Escape and the close button do nothing. Enter neither.
- Keyboard focus: the dialogs' buttons and the close and maximize buttons have a `:focus-visible` ring in the theme's
  `primaryBackground` (they have no outline of their own). The default close button is named by the text
  `labelClose` (`aria-label` and `title`; `DialogCloseButtonRender.label` for a custom one); the loading placeholder by
  `loading`.
- Reduced motion: the dialogs fade only (no grow, no slide, no drop, no swap scale; `reducedMotion()` in
  `src/main/dialogs/element/element.ts`, the drawer's exit in `styles.ts`).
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
- Texts (`frontend/i18n.md`): the English ones of both features in `src/main/texts/en.ts` (the master; no values),
  the namespace `'overlays'`; `textOf(i18n, key)` (`src/main/i18n/texts.ts`) asks the adapter's `translate`, `null`
  (or no adapter): English. The page's language is never read.
  - The adapter: `i18n` of `createDialogsController` and `createToastsController` (a value; the configs are live,
    `configure()` of the toasts too), `config.i18n` of the React `OverlaysProvider` for both: the provider is rendered
    by the app, so the app builds the adapter with its own hooks (no `useI18n` here).
  - Its `onChange`: a dialog scope subscribes while its element is mounted and rebuilds the dialog on screen (content
    and input stay); the toasts' controller subscribes for its life and re-renders the stack. The provider also
    rebuilds the dialog on screen when its `i18n` is a new object (an i18n that only exists inside React), and
    compares it by identity for the toasts.
  - The translations: MessageFormat 2 messages, `locales/en.json`, `locales/de.json` (exported as `@local/overlays/locales/*.json`),
    derived from the master by hand (or the AI); `src/test/texts/texts.test.ts` checks them (`npm test`, Vitest).
- The dialogs' theme: its values are put straight into the dialog's stylesheet (`styleText(theme)` in
  `src/main/dialogs/element/styles.ts`, built once per theme), no `--dialog-*` custom properties on the host (they
  would inherit into the slotted content). The controller merges the caller's tokens over `DEFAULT_DIALOG_THEME` once
  per scope. The template string's `${…}` stay in value positions, so the CSS tooling of `` css`…` `` keeps working.
- The toasts' theme: the same way. `ToastTheme`'s tokens are all optional (`css.md`); the controller merges the
  caller's over `DEFAULT_TOAST_THEME` (`resolveToastTheme`, an internal `ResolvedToastTheme`) and gives the
  theme to its stack container (`setToastTheme` in `src/main/toasts/element.ts`): each toast takes the shadow
  stylesheet of its stack's theme on connect (and at once on a `configure()`). The colors of the slotted action
  buttons (light DOM) are in a `<style>` inside the container (`themedContainerStyles` in `src/main/toasts/styles.ts`),
  scoped to it by a prelude-less `@scope`, with `:scope` in the selectors for the specificity (0,3,1) that beats the
  app's button styles. No custom properties on the container.
- The ready themes are functions (`css.md`), each taking the tokens to put on top (an `undefined` token hides
  nothing), a new object each call: `createToastTheme(theme?)`, `createDialogTheme(theme?)` (the defaults,
  `DEFAULT_TOAST_THEME`, `DEFAULT_DIALOG_THEME`: internal), `createWebawesomeToastTheme(theme?)`,
  `createWebawesomeDialogTheme(theme?)` (`@local/overlays/themes/webawesome`). `createThemes(palette)` stays: it builds
  both themes from a palette, not from a theme. Tests: `src/test/themes/themes.test.ts`.
- No internal helper properties: a value used several times is a JS constant or function in the template string
  (`AFFORDANCE_SIZE`, `darkAccent()` in `src/main/toasts/element.ts`), a value per variant a rule per variant (the
  named widths of the dialogs; the dark appearance's accents per type, also for the action buttons). The demo's
  (`src/demo/react.css`) are plain values.
- No run time custom properties either: the library's code defines and reads none (only theme values may refer to the
  app's or a design system's own, e.g. the Web Awesome theme).
  - The card scale (`size`) is baked into the toasts' shadow stylesheet with the theme (`setToastTheme(container,
    theme, scale)`), the gap and the stack's durations are constants in `src/main/toasts/styles.ts` (`TOAST_GAP_PX`,
    `STACK_SHUFFLE_MS`, `STACK_TOGGLE_MS`; which one: the container's `data-stack-motion`).
  - The stack's layout: the controller measures it (`syncStackIndices`) and sets the real properties inline for the
    current state (`applyStackLayout`: each host's `translate` and `scale`, the container's `height`); the anchored
    edge is `data-stack-from` on the container.
  - The ring: its duration inline on the ring (`animation-duration`), paused by the host attribute `paused` (the
    controller's `setToastsPaused`, while the tab is hidden).
  - The drawer's exit slide: a keyframe per writing direction (`drawer-slide-out`, `drawer-slide-out-rtl` for
    `:dir(rtl)`).
- The default dialog theme reads no custom properties of the page: plain values (`primaryText` `#ffffff`,
  `primaryBackground` `#007EC6`, `secondaryText` `#1f2430`, `successAccent` `#00883c`). The vanilla demo sets its blue
  through the theme (`DEMO_PRIMARY` in `src/demo/demo.ts`).
- The change between a form and its question in place (`FormAttempt.ask`, e.g. the discard question): the box takes
  its new size at once, its content is gone for a moment and then fades in, like a fade out and in without delaying
  the change (300 ms, `ease-out`, the first 30% empty; `#morphQuestion` in `src/main/dialogs/element/element.ts`).
  None with reduced motion.
- The form's scroll position survives its question: the body, hidden while the question shows (`display: none` drops
  a scroll position), gets its `scrollTop` back when the form returns, and the focus goes back without scrolling
  (`preventScroll`; scrolling the focused field into view lands near, but not at the same place). `#syncQuestion` in
  `src/main/dialogs/element/element.ts`.
- A click on a button of a question (`FormAttempt.ask`, e.g. Discard) does not collapse the note: the note is the
  question itself, and its text must not vanish while the dialog fades out. A click in a form still dismisses its note
  first (an error note). (`#asking` in the click handlers of `src/main/dialogs/element/element.ts`.)

## Todo (later)

- Remove the dialog element's styles for `.action-button[data-variant="success"]` (`src/main/dialogs/element/styles.ts`):
  `success` is no button variant (`DialogButtonVariant`), so they never match. The theme token `successAccent` stays
  (the success dialog's icon).

- The dialogs' modality, only if an app needs it: popups of components that append themselves to `document.body`
  (not a popover, not inside the dialog) open behind a modal `<dialog>` (top layer) and are inert there; today the
  fix is per library (`wrapContent` with a portal target). The way proposed (about 150 lines, 120 of tests): our own
  modality on our own DOM only, no `inert` or `aria-hidden` on foreign elements. `dialog.show()` with `aria-modal`, our
  own backdrop (`z-index`), focus guards before and after the dialog (Tab wraps), a `focusin` on the document that
  takes the focus back from the page (not from elements added after the opening: a popup, the toast stack), the newest
  of several open dialogs on top.
- The toasts behind an open dialog: the stack is in `<body>`, so a toast shown while a modal dialog is open lies behind
  its backdrop and is inert (an "Undo" cannot be clicked). Possible: the stack as a popover (`popover="manual"`, top
  layer); first check in the browser whether a popover opened after a modal dialog is clickable or inert.
