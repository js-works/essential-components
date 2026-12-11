# combo-kit

The behavior of a select, combobox or autocomplete, without a framework (`createCombo()`): the input's keys and typing,
loading, the selection, and showing and placing the popup. On top of it, a ready, themeable popup (`comboPopup()`, a
`render`): the client gives only an option's content. Or, headless, the client renders the popup's content from the
combo's state (`render(state, combo)`), with whatever it uses (plain DOM, lit-html, React). The client keeps the field
around it either way: its label, frame, chips, form value and validation.

## Conventions

The general rules (`packages/ai`, always copied along with this package). Read them before changing anything
here; they apply to this package:

@../../ai/instructions/common/general.md
@../../ai/instructions/common/typescript.md
@../../ai/instructions/frontend/general.md
@../../ai/instructions/frontend/css.md
@../../ai/instructions/frontend/i18n.md

This repository's rules for it (see the root's `AGENTS.md`):

- Tier 1 (for any stack): no UI library, no i18n library (an `I18nAdapter`). A tier-2 package may depend on it, never
  the other way round.
- A look and texts only in the popup (`comboPopup()`): the default theme follows the design language (`ui.css`, its
  `ui-*` values), the same as in every package that has one; a UI library's theme belongs to its tier-2 package. The
  headless core has neither.
- A helper package (`frontend/general.md`): the package is the kit (`combo-kit`), what it makes the combo
  (`createCombo()`, `Combo`, `ComboState`).

## Working rules

- Always add behavior details we decide (also small ones) to this file, in the same step as the code.
- `src/main/api/`: the API types only. `base.ts` (`Combo`, `ComboConfig`, `ComboSettings`, `ComboState`, `ComboRender`,
  `ComboItems`, `ComboItemSource`), `popup.ts` (`ComboPopupConfig`), `theme.ts` (`ComboTheme`,
  `ComboSelectionMarkPosition`), `texts.ts`
  (`ComboTextKey`, `ComboParams`), `i18n.ts` (a verbatim copy of the types in `frontend/i18n.md`).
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
- `src/main/popup/combo-popup.ts`: `comboPopup` (the library's popup).
- `src/main/core/`: no DOM. `options.ts` (the order by group, the highlight's steps, the type-ahead's match),
  `texts.ts` (the localizer), `utils.ts`.
- `src/main/view/`: `styles.ts` (the popup's placement, and adopting a stylesheet into the popup's document or shadow
  root), `popup-styles.ts` (the library popup's look, with the theme's `var(--param-…)` put in).
- `src/main/themes/default.ts`: `createComboTheme` and the default theme (internal `DEFAULT_THEME`).
- `src/main/texts/en.ts`: the English texts (the master); the MF2 messages in `locales/en.json` and `de.json`.
- `src/demo/`: `combo-kit-demo.ts` (`ComboKitDemo`, a light DOM element, exported and not registered): a field per
  example (a select with groups and disabled options, a combobox of strings, a multiple one with chips, an async
  autocomplete, two-line options by `renderOption`, a theme of its own, and "Own rendering": the headless popup),
  its picks' values below. The popups are the library's (`comboPopup()`), except "Own rendering" (`renderPopup`, its
  look in `demo.css`); the chips the demo's (`renderChips`). The select has a chevron (`toggle()`), the autocomplete
  a `minQueryLength` of 2, the theme example checkboxes at the end of a multiple one (two-color icons); a
  "Disabled" switch changes every combo (`update()`), a "Language" select the popups' texts (English, German from
  `locales/de.json`).
  `npm run dev` inside the package; on the root page under "Components" ("Combo kit").

## Behavior (decided)

- `createCombo(config)`: the client's `inputElement` and `popupContainer`, optional `anchorElement` (default: the
  input; e.g. the field's frame), `items`, `render`, the accessors, `selected` (the start). The combo inserts nothing
  into the client's DOM (React or Lit own it), except what `comboPopup()` renders into the popup container.
- `render(state, combo)` (optional) is called on every change (also the first time, inside `createCombo`; `combo` is
  there already), synchronously, and so is every listener of `subscribe(listener)` (several; React's
  `useSyncExternalStore` with `combo.state`; returns the unsubscribe). `combo.popupContainer` is the config's. The
  state (`ComboState`, frozen, a new one each time): `open` (the popup is shown), `query`, `options` (in the order to
  show), `activeIndex`, `selected`, `loading` (a load slower than 100 ms), `error`, `multiple`, `disabled`,
  `listboxId` and `optionId(index)` (the ids the client gives its `role="listbox"` and `role="option"` elements: the
  input's `aria-controls` and `aria-activedescendant`), `isSelected(item)`, `isDisabled(item)`, `getLabel(item)`,
  `getGroup(item)` (the settings').
- The library's popup: `comboPopup({ theme, i18n, renderOption })` gives a `render`. It renders into the popup
  container, on every change, anew: the listbox (`aria-multiselectable`), a `role="group"` with its heading where
  the group changes, the options (`aria-selected`, `aria-disabled`, `data-active`; the selection mark, an empty
  `combo-popup__selection-mark` drawn by the theme's CSS, and the content, `combo-popup__option-content`:
  `renderOption(item)`, a string or a `Node`, default the label), a pointer over an option highlights it, a click
  picks it; and the status line (`role="status"`): a failed load, "Loading…" while there are no options yet,
  "No matches" for typed text, else hidden. The status element stays from render to render (only the listbox is
  new), its text set only when it changed: a live region is announced when its text changes, not when it appears. The chips stay the client's (a `render` of its own calls the popup's and
  renders them).
  - The look: `theme` (`ComboTheme`, CSS values, `<area><state><cssProperty>`; default `createComboTheme()`):
    a stylesheet per theme (its `var(--param-…)` replaced, no custom properties), adopted into the popup's
    document or shadow root, scoped to `.combo-popup[data-theme='n']` (the container gets the class and the theme's
    number, so popups with different themes share a document). The container has the look: border, background,
    shadow, `padding: 3px`, `margin-block: 4px`, its own `maxHeight` (within the room beside the anchor), scrolling
    (`overscroll-behavior: none`). BEM inside: `combo-popup__listbox`, `__group`, `__group-label`, `__option`,
    `__selection-mark`, `__option-content`, `__status`.
  - An option's look: `optionActive…` (highlighted), `optionSelected…` (picked: background, text color, font
    weight; none by default, only the mark), `optionSelectedActiveBackgroundColor` (both; default the highlight's).
  - The selection mark (`selectionMark…`: a tick, a checkbox or any shape): its position
    (`'start' | 'end' | 'none'`, turned into `order` and `display`; a hidden unpicked mark keeps its room, so the
    options line up), its icon and color, and a second layer behind it (`…SecondaryIcon`, `…SecondaryColor`, for a
    two-color icon; `none`). An icon is a CSS image drawn as a `mask` (`::after`, the secondary `::before`) filled
    with its color; a layer with the icon `none` is not drawn (a mask of `none` would fill the whole square).
    The single mode: shown on picked options only. The multiple mode (`selectionMarkMultiple…`): its five keys are
    optional, taken from the single mode's; an unpicked option there has its own (`selectionMarkMultipleUnselected…`,
    e.g. an empty box; `none` by default). The default: the design language's tick at the start, in both modes.
  - The texts (namespace `comboKit`; `loading`, `noMatches`, `loadError`): read on each render, no subscription to
    the adapter's `onChange` (they only show while the popup is open; an empty `update()` renders again).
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
  popup says "No matches"). `aria-expanded` follows it.
- The popup: the container becomes a `popover="manual"` in the top layer (never clipped, also inside a dialog),
  marked `data-combo-popup`, placed by CSS anchor positioning: the anchor gets an inline `anchor-name`, the popup
  `position-anchor` (a name per combo, only known at run time; inline, in the anchor's tree, since the names are
  tree-scoped). The combo's only CSS (`:where()`, so the client overrides any of it): below the anchor, above it where
  there is more room (`position-try-order: most-height`), at least as wide, `max-height: 100%` of its room,
  `margin: 0`, `inset: auto`; hidden when the anchor scrolls out of view. The look (border, background, padding,
  scrolling, its own `max-height`, `margin-block`) is `comboPopup()`'s, or a headless client's.
- Items: any type `T`. An array (filtered by `filter`, at once; default: the label contains the text, any case) or a
  source `(query, { signal }) => T[] | Promise<T[]>`, which filters itself: called with `''` on opening (the old
  options are gone at once), on typing after `debounce` ms without a keystroke (200 by default; the old options stay
  meanwhile), the older query aborted. The options of the current query are reused on reopening.
- `minQueryLength` (0 by default): with less typed text (trimmed), no options and no load; the popup stays closed.
- Accessors: `getValue` (identity; default the item), `getLabel` (default `String(item)`: the input's text, the
  type-ahead, the default filter, the popup's default option content), `getGroup` (orders the options by group, the
  groups in the order they first appear; the popup draws the headings), `isDisabled`.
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
