# dialogs

`@local/dialogs`: dialogs (`README.md`).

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
  buttons, larger surfaces a bit rounder, dialogs `6px`): the same in every package that has one, never changed in just
  one of them. The `--ui-*` tokens only in its demo, never in `src/main/`.

## Working rules

- Its own code style: double quotes, no dprint; its imports sorted by the repository's Biome, like every package (the
  `.js` suffixes on relative imports are the rule of every package, `typescript.md`).
- The demo rules are in the comment of `src/demo/dialogs-demo.ts`.
- `exports` in `package.json` (rather than an alias per package and entry in the root): the entries `.` and `./react`
  have a `source` condition first, their files in `src/`, then the built files in `dist/`. The root's demo resolves
  the package by name (`@local/…`) to its sources by that condition (its `vite.config.ts` and `tsconfig.json`);
  everywhere else, a customer's copy too, the condition is ignored and `dist/` counts.
- The API types live in `src/main/api/` (`typescript.md`):
  - `dialogs/` (`dialog.ts`, `adapter.ts`, `content.ts`, `theme.ts`), `texts.ts` (`DialogsTextKey`, `DialogsParams`,
    read from the English texts), `i18n.ts` (`I18nAdapter`, `TextParams`: a verbatim copy of those in `frontend/i18n.md`);
    `index.ts` re-exports them.
  - Per binding entry: `dom/`, `lit/`, `react/` (its `content.ts`, React's `provider.ts` too), each with an `index.ts`
    that re-exports `../index.js` and its own files.
  - The runtime code is beside its feature: `dialogs/theme.ts`, `dialogs/form-data.ts`, `dialogs/view.ts` (the
    internal view types).
  - The controller (`dialogs/controller/`): `controller.ts` (the controller, its scopes, a dialog on screen),
    `buttons.ts` (the buttons of each kind and their order), `form-flow.ts` (a form's submits and requests to close),
    `attempt-queue.ts` (the queue to the caller's `for await`), `async.ts` (signals, values that may be promises).
  - The element (`dialogs/element/`): `element.ts` (the custom element and its registration), `mount.ts` (the mount
    layer between the controller, the adapter and the element), `styles.ts` (its stylesheet and timings), `icons.ts`,
    `scroll-lock.ts` (the page's scroll lock while a dialog is open).
  - The adapters (`bindings/dom/`, `lit/`, `react/`) call the render overrides through `bindings/overrides.ts`
    (`slottedOverrides`, `noteContent`, internal): each adapter only puts the results into wrappers of their slots.
  - No `any`: the controller and the mount layer are generic on the content type `C`; the dialog element, which
    never touches content, reads its props as `DialogProps<object>`.
  - Every entry exports values and types flat (`import type { DialogTheme } from "@local/dialogs/react"`).
  - Public: all exports of `api/dialogs/dialog.ts` (`DialogAborted`, `DialogAnswered`, `DialogDismissed`: the parts
    of the result types). The controller's own union of every result (`AnyDialogResult`) is internal.
  - The React provider's config: `DialogsConfig` (the controller's config without `adapter`).
- The dialog element's tag: `internal-dialogs-dialog-<n>` (`custom-elements.md`), registered on first use.
- The dialogs' methods: `info`, `success`, `warn`, `error` (the messages), `confirm`, `decide`, `form`, `progress`.
  - Destructive is an option, `critical: true` (`ConfirmDialogConfig`, of `confirm`, `decide` and `form`): a second
    axis across three kinds of dialogs, and it can be computed. On the host `data-critical`; the `icons` policy and
    `wrapContent` get it. No title text of its own (a critical dialog has its own title, e.g. "Delete user").
  - The messages' severity is the kind itself: four methods, the same four names as `@local/toasts`'.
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
- `details` (`DialogViewConfig`): more about the message, collapsed below the body's parts in a native `<details>`
  (shadow side, the slot `details`; its toggle the text `labelDetails`, `DialogProps.detailsLabel`), closed when a
  dialog opens, also the next one of a scope. Text or content. Not in `form` (`FormDialogConfig` omits it; the
  controller drops it there, also from an `update()`): a form's content is the form.
  - 1em below the parts above it (the body's gap and a margin of its own), so it stands apart from the message.
  - The toggle in the text's color, with a chevron of our own (turned down while open; the native marker hidden).
  - Opening and closing animate the height and opacity (300 ms, `linear`, `#toggleDetails` in `element.ts`): the summary's
    click is ours, since a native `<details>` changes at once. None with reduced motion.
  - The content's box is at most `12em` high and scrolls (`overscroll-behavior: none`).
  - Always copyable, no option: a "Copy" button on the toggle's line, at the inline end, while open (the texts
    `labelCopy`, `labelCopied`; "Copied" with a check for 2 s, a live region). It copies what is shown: the text
    (`innerText`), and for markup also its HTML (one `ClipboardItem`, `text/plain` and `text/html`, so a rich editor
    keeps a list or a table); plain text only as text (as HTML its line breaks would collapse). A denied copy changes
    nothing.
- `progress` (`ProgressDialogConfig`, `ProgressDialogHandle`): a task of the caller's, driven by a handle, not run by
  the dialog: `update({ value, content })`, `signal`, `dispose()` (`using`). The caller's code runs the task, so its
  errors stay its own (the dialogs never turn an error into a result), and leaving the block closes the dialog, also
  on an error. No result, so the handle is no promise.
  - `status` (a string): what the task does right now, one line below the bar (small, muted, cut off with "…",
    the full text as its tooltip), also the bar's `aria-valuetext`; `content` above says what the task is.
  - `value` from 0 to 1 (clamped); without one the bar is indeterminate (a running stripe; a still, faint bar with
    reduced motion). The bar after the body's parts, `role="progressbar"` named by the title, in percent.
  - `cancelable` (default `false`: no buttons, no close button, Escape does nothing; `DialogProps.closable`). With
    it a Cancel button (`buttons.cancel`), the close button and Escape abort `signal`; the dialog stays, answered
    (its Cancel spinning), until disposed. Enter triggers nothing. An abort (its `abortSignal`, the scope's end)
    closes it at once and aborts `signal` too.
  - In a scope a disposed one stays like an answered dialog, until the next one or the scope's end; the next dialog
    replaces it even before it is disposed. Only the dialog on screen renders (`currentDialog` in the scope), so a
    late `update()` of a replaced one does nothing.
  - The default title `titleProgress` ("Please wait"); no icon of its own.
- The opt-out ("Don't ask again"), `optOutKey` (`DialogOptOutConfig`): a checkbox at the start of the footer's
  button line (on a line above the buttons when narrow): "Don't ask again" in `confirm` and `decide`, "Don't show
  again" in the messages (the texts `labelDontAskAgain`, `labelDontShowAgain`). Checked, the answer (not Cancel, not
  an abort) is kept; the next call with the key resolves with it at once, without a dialog. A kept answer the dialog
  no longer has asks again, so does a failed `get` (its error reported).
  - Ignored in critical dialogs (no type error: `critical` may be computed): a destructive action always asks. Not
    in `form` and `progress`.
  - Where the answers are kept is the app's: `optOutStore` (`DialogOptOutStore`: `get`, `set`, `remove`, each may
    return a promise) in the controller's config. No default (a browser's storage is not the user's): a key
    without a store throws a `TypeError`. `optIn(key)` of the controller forgets one; by key only (the app knows
    its keys).
  - Its state is the controller's (per dialog, unchecked at first; `DialogProps.optOut`, `onOptOutChange`), so the
    default checkbox and a custom one render the same; the answer is kept in `showDialog` when the dialog
    resolves. A custom one: `render.optOutCheckbox` (`DialogOptOutCheckboxRender`: `label`, `checked`,
    `onChange`), slotted in the default's place (the slot `check`), only for a dialog with an opt-out.
- "Create another" (`FormDialogConfig.createAnother`): a checkbox in the footer's place of the opt-out (forms have
  none, so they never meet: one element, `.check-box`, the slot `check`, the event `dialog-check-change`; the text
  `labelCreateAnother`). Unchecked when the dialog opens, not remembered. Checked, `FormAttempt.accept()` resets the
  form natively (`form.reset()`), drops the note, focuses as on open (`focusStart`) and keeps the dialog open;
  `attempt.another` tells the caller, whose controlled state the library cannot reset. Needs the loop: an awaited form
  closes on its first submit. A custom one: `render.createAnotherCheckbox` (`DialogCreateAnotherCheckboxRender`).
- `disableInvalidConfirm` (a form's, the controller's default; `false` without): the buttons that validate look
  disabled while the form is not valid, only the look (`aria-disabled`, `DialogButtonView.invalid`,
  `DialogActionButtonRender.invalid`): a click still validates and shows what is missing (a really disabled button
  gives no reason, takes no focus, and screen readers skip it).
  - Valid: the browser's constraints, read by the element from each field's `validity` (not `checkValidity()`,
    whose `invalid` events a form library may answer) after each render and on every input, reported to the
    controller (`onValidityChange`); not with `nativeValidation` off. And the content's own say
    (`DialogAdapter.isValid`; React `<Form valid>`, which asks for a render when it changes). Not `validate`: a
    check at the click.
- `FormAttempt.reject(note)`: a string (the message), or `{ message, title }` when there is a title, so the two
  strings cannot be swapped.
- `nativeValidation`: the controller's config sets the default for its forms (`true` without it, in every binding),
  a dialog's own value wins. An app whose form layer shows its own errors sets `false` once.
- The render overrides (`render` of the controller) are named after what they draw: `actionButton` (every footer
  button, built-in or own: each gives the result's `action`; the close and maximize buttons are buttons too, so not
  `button`), `closeButton`, `maximizeButton`, `note`, `optOutCheckbox`, `createAnotherCheckbox`; their descriptors
  `DialogActionButtonRender`, `DialogCloseButtonRender`, `DialogMaximizeButtonRender`, `DialogNoteRender`,
  `DialogOptOutCheckboxRender`, `DialogCreateAnotherCheckboxRender`.
- The adapter contract (`api/dialogs/adapter.ts`: `DialogAdapterFactory`, `DialogProps`, `DialogButtonView`, …) is
  public and complete, so an adapter of another framework can be written against it.
- The dialog element (`Dialog` in `src/main/dialogs/element/element.ts`) is internal: its
  shadow DOM, slots and timings may change; its features are reached through the API.
- A scope: `dialogs.scope(signal?)` (the controller's), disposed by `using` (`[Symbol.dispose]`, no fallback for
  runtimes without it) or by `dispose()` (where the end is not one block, e.g. a React cleanup).
- `FormAttempt.ask(config)` is a confirm dialog in place of the form: the same config (`content`, `title`, `buttons`,
  `critical`) and the same result (`canceled`, `action`), so a dialog and a question are written alike.
  `askDiscard()` is the short form and resolves a `boolean`.
- Tests (`vitest.config.ts`, apart from the demo's `vite.config.js`): `src/test/`, by feature. `*.browser.test.ts(x)`
  run in a headless Chromium (the project `browser`): the dialogs need the top layer, `showModal()`, the Web
  Animations API and real focus, which jsdom lacks. They drive the public API (`createDialogsController` with
  `domDialogAdapter`, the React provider, the Lit adapter) and find the parts in the shadow DOM
  (`src/test/dialogs/helpers.ts`). The rest runs in Node (the project `node`, also in the root's CI): the texts, the
  theme, `FormDialogData`, and that every entry imports without a DOM (`src/test/server/`).
- `npm run loc` (`scripts/loc.mts`): the library's lines by area (API types, controller, element, its styles, each
  adapter), split into code, CSS (the `css` template literals), comments and empty lines; the tests and the demo in a
  line each. `loc:src` and `loc:json` stay on `sloc`.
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
- Texts (`frontend/i18n.md`): the English ones in `src/main/texts/en.ts` (the master; no values), the namespace
  `'dialogs'`; `textOf(i18n, key)` (`src/main/i18n/texts.ts`) asks the adapter's `translate`, `null`
  (or no adapter): English. The page's language is never read.
  - The adapter: `i18n` of `createDialogsController` (a value; the config is live), `config.i18n` of the React
    `DialogsProvider`: the provider is rendered by the app, so the app builds the adapter with its own hooks (no
    `useI18n` here).
  - Its `onChange`: a dialog scope subscribes while its element is mounted and rebuilds the dialog on screen (content
    and input stay). The provider also rebuilds the dialog on screen when its `i18n` is a new object (an i18n that
    only exists inside React).
  - The translations: MessageFormat 2 messages, `locales/en.json`, `locales/de.json` (exported as `@local/dialogs/locales/*.json`),
    derived from the master by hand (or the AI); `src/test/texts/texts.test.ts` checks them (`npm test`, Vitest).
- The dialogs' theme: its values are put straight into the dialog's stylesheet (`styleText(theme)` in
  `src/main/dialogs/element/styles.ts`, built once per theme), no `--dialog-*` custom properties on the host (they
  would inherit into the slotted content). The controller merges the caller's tokens over `DEFAULT_DIALOG_THEME` once
  per scope. The template string's `${…}` stay in value positions, so the CSS tooling of `` css`…` `` keeps working.
- The ready theme is a function (`css.md`), taking the tokens to put on top (an `undefined` token hides nothing), a
  new object each call: `createDialogTheme(theme?)` (the default, `DEFAULT_DIALOG_THEME`: internal); no theme on a UI
  library's variables (`css.md`). Tests: `src/test/themes/themes.test.ts`.
- The sizes of the named widths are theme tokens (`mediumWidth`, `wideWidth`, `extraWideWidth`): an app sets them once,
  a dialog only picks a name (`width`); no free CSS length per dialog. `"default"` is each surface's own: a drawer is
  `"medium"`, a centered dialog fits its text (its 26em a cap on the line length, not a width: no token).
- No internal helper properties: a value used several times is a JS constant or function in the template string, a
  value per variant a rule per variant (the named widths of the dialogs). The demo's
  (`src/demo/react.css`) are plain values.
- No run time custom properties either: the library's code defines and reads none (only theme values may refer to the
  app's or a design system's own, set by the app).
  - The drawer's exit slide: a keyframe per writing direction (`drawer-slide-out`, `drawer-slide-out-rtl` for
    `:dir(rtl)`).
- The default dialog theme reads no custom properties of the page: plain values (`primaryText` `#ffffff`,
  `primaryBackground` `#007EC6`, `secondaryText` `#1f2430`, `successAccent` `#00883c`). The demo's primary buttons use
  the design language's accent through the theme (`DEMO_PRIMARY` in `src/demo/demo.ts`: `var(--ui-color-accent)`).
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

- The dialogs' modality, only if an app needs it: popups of components that append themselves to `document.body`
  (not a popover, not inside the dialog) open behind a modal `<dialog>` (top layer) and are inert there; today the
  fix is per library (`wrapContent` with a portal target). The way proposed (about 150 lines, 120 of tests): our own
  modality on our own DOM only, no `inert` or `aria-hidden` on foreign elements. `dialog.show()` with `aria-modal`, our
  own backdrop (`z-index`), focus guards before and after the dialog (Tab wraps), a `focusin` on the document that
  takes the focus back from the page (not from elements added after the opening: a popup, a toast stack), the newest
  of several open dialogs on top.
