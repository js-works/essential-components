# combo-kit

The behavior of a select, combobox or autocomplete, headless and without a framework (`createCombo()`): the input's
keys and typing, loading, the selection, and showing and placing the popup. The client renders the popup's content and
the chips from the combo's state (`render(state)`), with whatever it uses (plain DOM, lit-html, React), and keeps the
field around them: its label, frame, form value and validation.

## Conventions

The general rules (`packages/ai`, always copied along with this package):

@../../ai/instructions/common/general.md
@../../ai/instructions/common/typescript.md
@../../ai/instructions/frontend/general.md
@../../ai/instructions/frontend/css.md

This repository's rules for it (see the root's `CLAUDE.md`):

- Tier 1 (for any stack): no UI library. A tier-2 package may depend on it, never the other way round.
- No look and no texts of its own: no theme, no i18n (the client renders everything with text).
- A helper package (`frontend/general.md`): the package is the kit (`combo-kit`), what it makes the combo
  (`createCombo()`, `Combo`, `ComboState`).

## Working rules

- Always add behavior details we decide (also small ones) to this file, in the same step as the code.
- `src/main/api/base.ts`: the API types only (`Combo`, `ComboConfig`, `ComboSettings`, `ComboState`, `ComboItems`,
  `ComboItemSource`).
- The license: MIT (`LICENSE`).
- Inspired by picoui's `ui-select`, `ui-combobox` and `ui-autocomplete` (one engine here for all three), and by an
  older headless prototype (`initAutocomplete` with a controller whose state the client renders).

## Stack

- TypeScript (strict), Vite (library mode), npm. Vanilla DOM, no runtime dependencies.
- Tests: Vitest with jsdom (`src/test/`; `setup.ts` gives jsdom a document's `adoptedStyleSheets` and a no-op
  `scrollIntoView`). The tests render like a client (plain DOM). jsdom has no Popover API: they check the state, the
  ARIA and the DOM, not the popover.
- `.npmrc`, `.editorconfig`, dprint (`dprint.json`, line width 120, single quotes) as in the other packages.
- `npm run loc`: the lines of code per part (`scripts/loc.ts`, with `sloc`; checked by `tsconfig.scripts.json`);
  `npm run loc:files`: per file.

## Layout

- `src/main/combo/create-combo.ts`: `createCombo` (the state, the keys, loading, picking, the popup).
- `src/main/core/`: no DOM. `options.ts` (the order by group, the highlight's steps, the type-ahead's match),
  `utils.ts`.
- `src/main/view/styles.ts`: the popup's placement (the only CSS), adopted into the popup's document or shadow root.
- `src/demo/`: `combo-kit-demo.ts` (`ComboKitDemo`, a light DOM element, exported and not registered): a field per
  example (a select with groups and disabled options, a combobox of strings, a multiple one with chips, an async
  autocomplete, two-line options), its picks' values below. The demo renders like a client: the popup's listbox
  (headings per group, a tick, the status line) and the chips (`renderPopup`, `renderChips`), by `subscribe()`; its
  look in `demo.css`. The select has a chevron (`toggle()`), the autocomplete a `minQueryLength` of 2; a "Disabled"
  switch changes every combo (`update()`).
  `npm run dev` inside the package; on the root page under "Components" ("Combo kit").

## Behavior (decided)

- `createCombo(config)`: the client's `inputElement` and `popupContainer`, optional `anchorElement` (default: the
  input; e.g. the field's frame), `items`, `render`, the accessors, `selected` (the start). The combo inserts nothing
  into the client's DOM (React or Lit own it).
- Headless: `render(state)` (optional) is called on every change (also the first time, inside `createCombo`),
  synchronously, and so is every listener of `subscribe(listener)` (several; React's `useSyncExternalStore` with
  `combo.state`; returns the unsubscribe). The
  state (`ComboState`, frozen, a new one each time): `open` (the popup is shown), `query`, `options` (in the order to
  show), `activeIndex`, `selected`, `loading` (a load slower than 100 ms), `error`, `multiple`, `disabled`,
  `listboxId` and `optionId(index)` (the ids the client gives its `role="listbox"` and `role="option"` elements: the
  input's `aria-controls` and `aria-activedescendant`), `isSelected(item)`, `isDisabled(item)`.
- The client's events call the combo: `highlight(index)` (a pointer over an option; a disabled one is ignored),
  `pick(index)` (a click), `remove(item)` (a chip's remove button), `open()`, `close()`, `toggle()` (a chevron
  button; `open()` puts the focus into the input, whose blur closes the popup again). A press in the popup keeps the
  focus in the input (the combo prevents its `pointerdown`); a chip's button is the client's, so it does the same.
- The ARIA links (`aria-controls` to the listbox, `aria-activedescendant` to the highlighted option): the combo finds
  the client's elements inside the popup by their ids (`listboxId`, `optionId()`), after each render and again in the
  next animation frame (for a framework that renders later), and links them by element reference
  (`ariaControlsElements`, `ariaActiveDescendantElement`). Such a reference reaches from inside a shadow root out to
  its ancestors' trees, so `inputElement` may be a field component's inner input (in its shadow root) while the popup
  is in the page; ids would only work within one tree. Without element references (a test's DOM), the ids as
  attributes. So any field component with a real `<input>` is supported: the client passes that input.
- After a keyboard move, the highlighted option is scrolled into view (`scrollIntoView({ block: 'nearest' })`) in the
  next animation frame, by its id inside the popup: a framework may render later than `render` is called.
- `open` (and so the popover) only with something to show: options, `loading`, `error`, or typed text (then the
  client says "No matches"). `aria-expanded` follows it.
- The popup: the container becomes a `popover="manual"` in the top layer (never clipped, also inside a dialog),
  marked `data-combo-popup`, placed by CSS anchor positioning: the anchor gets an inline `anchor-name`, the popup
  `position-anchor` (a name per combo, only known at run time; inline, in the anchor's tree, since the names are
  tree-scoped). The combo's only CSS (`:where()`, so the client overrides any of it): below the anchor, above it where
  there is more room (`position-try-order: most-height`), at least as wide, `max-height: 100%` of its room,
  `margin: 0`, `inset: auto`; hidden when the anchor scrolls out of view. The look (border, background, padding,
  scrolling, its own `max-height`, `margin-block`) is the client's.
- Items: any type `T`. An array (filtered by `filter`, at once; default: the label contains the text, any case) or a
  source `(query, { signal }) => T[] | Promise<T[]>`, which filters itself: called with `''` on opening (the old
  options are gone at once), on typing after `debounce` ms without a keystroke (200 by default; the old options stay
  meanwhile), the older query aborted. The options of the current query are reused on reopening.
- `minQueryLength` (0 by default): with less typed text (trimmed), no options and no load; the popup stays closed.
- Accessors: `getValue` (identity; default the item), `getLabel` (default `String(item)`: the input's text, the
  type-ahead, the default filter), `getGroup` (orders the options by group, the groups in the order they first appear;
  the client draws the headings), `isDisabled`.
- The state's `selected` is the picked items, not their values: an async source's value alone has no label.
  `onChange` only for the user's changes; `setSelected()` sets them from outside without it. `update()` changes any
  setting live (an `undefined` field changes nothing); new items refresh an open popup. `destroy()` gives the
  elements back as they were (the input's attributes, `readOnly`, the inline styles, the popover).
- The combo sets on the input: `role="combobox"`, `aria-haspopup`, `aria-expanded`, `aria-controls`,
  `aria-activedescendant`, `aria-autocomplete="list"` (editable), `autocomplete="off"`, `readOnly` (a select) and
  `disabled` (`disabled`).
- Keyboard and selection (the WAI-ARIA combobox pattern):
  - `editable: false` is a plain select: the input read-only, typing jumps to an option by its first letters (within
    500 ms one search; the same letter again goes through the options with it).
  - ↓/↑ open (the selected option highlighted, else the first or last) and move (no wrap, disabled ones skipped);
    Alt+↓ opens without a highlight, Alt+↑ closes; PageDown/PageUp by 10; Home/End: the caret (a select: the first or
    last option).
  - Enter picks; open without a highlight it closes; closed, it submits the form (a select: opens). Space: a select
    opens or picks.
  - Escape closes (closed, an editable one clears the typed text). Tab closes without picking.
  - Backspace in an empty input removes the last pick (`multiple`).
  - Typing opens, filters and highlights the first match; no preview of the highlighted option in the input.
  - A click on the input opens (a select's toggles).
  - Single: a pick sets the value, shows its label and closes; unpicked text goes back to the label on blur; an
    emptied input clears the value (on blur). Multiple: a pick toggles, the popup stays open, the typed text clears
    (the whole list again), the highlight stays on the toggled option.

## Todo

- Not decided yet, left out until a field needs them: creatable values (text that matches no option).
- A Lit adapter (a `ReactiveController` that creates the combo in `hostConnected`, destroys it in
  `hostDisconnected` and requests an update on each state), like the prototype's `LitAutocompleteController`.
- Not taken from the prototype: any input-like element (`HTMLElement & { value: string }`): the ARIA would sit on a
  component's host, not on its real input. The client passes the real input instead (see the ARIA links).
- A page on the documentation site (`docs/`).
- Its own `package-lock.json` (for a standalone copy).
