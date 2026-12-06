# menu-kit

The behavior of a menu, headless and without a framework (`createMenu()`): the trigger, the keys, the focus, submenus,
a context menu, and showing and placing the popup. The client renders the items from the menu's state (`render(state)`,
`subscribe()`), with whatever it uses (plain DOM, lit-html, React), and keeps the trigger's look.

## Conventions

The general rules (`packages/ai`, always copied along with this package):

@../../ai/instructions/common/general.md
@../../ai/instructions/common/typescript.md
@../../ai/instructions/frontend/general.md
@../../ai/instructions/frontend/css.md

This repository's rules for it (see the root's `CLAUDE.md`):

- Tier 1 (for any stack): no UI library. A tier-2 package may depend on it, never the other way round.
- No look and no texts of its own: no theme, no i18n (the client renders everything with text).
- A helper package (`frontend/general.md`): the package is the kit (`menu-kit`), what it makes the menu
  (`createMenu()`, `Menu`, `MenuState`).
- The sibling of `combo-kit` (a select, a combobox: the focus stays in the input, the listbox pattern); built the same
  way (the settings, `render` and `subscribe()`, element references for the ARIA, the popover's placement).

## Working rules

- Always add behavior details we decide (also small ones) to this file, in the same step as the code.
- `src/main/api/base.ts`: the API types only (`Menu`, `MenuConfig`, `MenuSettings`, `MenuState`, `MenuHandle`,
  `MenuPlacement`).
- The license: MIT (`LICENSE`).
- Taken from the cockpit's own `Menu` (`packages/universal/cockpit/src/main/element/menu.ts`), framework-free; the
  cockpit and the data table are to use it later.

## Stack

- TypeScript (strict), Vite (library mode), npm. Vanilla DOM, no runtime dependencies.
- Tests: Vitest with jsdom (`src/test/`; `setup.ts` gives jsdom a document's `adoptedStyleSheets` and a no-op
  `scrollIntoView`). The tests render like a client (plain DOM). jsdom has no Popover API: they check the state, the
  ARIA, the focus and the DOM, not the popover. `element-references.test.ts` stands in for the ARIA element references.
- `.npmrc`, `.editorconfig`, dprint (`dprint.json`, line width 120, single quotes) as in the other packages.
- `npm run loc`: the lines of code per part (`scripts/loc.ts`, with `sloc`); `npm run loc:files`: per file.

## Layout

- `src/main/menu/create-menu.ts`: `createMenu` (the state, the trigger, the keys, submenus, the point, the popup).
- `src/main/core/items.ts`: no DOM: the highlight's steps (around the ends, disabled items skipped), the type-ahead's
  match. `core/utils.ts`: `constant`, `withoutUndefined`.
- `src/main/view/styles.ts`: the popup's placement (the only CSS), adopted into the popup's document or shadow root.
- `src/demo/`: `menu-kit-demo.ts` (`MenuKitDemo`, a light DOM element, exported and not registered): a menu button
  (groups, a disabled item, shortcuts), check and radio items (`keepOpen`, the demo keeps their state), a submenu, a
  kebab at the end (`bottom-end`), a context menu on an area (`openAt()`); what is chosen logged below. The demo renders
  like a client (`renderMenu`, by `subscribe()`), its look in `demo.css`. `npm run dev` inside the package; on the root
  page under "Components" ("Menu kit").

## Behavior (decided)

- `createMenu(config)`: the client's `popupContainer`, optional `triggerElement` (none: a context menu or a submenu),
  `anchorElement` (default: the trigger), `parent` (a submenu), `items` (any type `T`), `onSelect`, `render`, the
  accessors. The menu inserts nothing into the client's DOM.
- Headless: `render(state)` (optional) and every listener of `subscribe(listener)` are called on every change
  (`render` also the first time, inside `createMenu`), synchronously. The state (`MenuState`, frozen, a new one each
  time): `open`, `items`, `activeIndex`, `submenuIndex` (the item whose submenu is open: its `aria-expanded`; a bottom
  sheet hides its menu meanwhile), `itemId(index)` (the id the client gives each item's element, `role="menuitem"`,
  `menuitemcheckbox` or `menuitemradio`), `isDisabled(item)`.
- The client's events call the menu: `highlight(index)` (a pointer over an item; `-1` when it leaves the items; a
  disabled one ignored), `select(index)` (a click), `open(at?)`, `openAt(x, y, at?)`, `close(returnFocus?)`, `toggle()`.
- The ARIA: the trigger gets `aria-haspopup="menu"`, `aria-expanded`, and `aria-controls` to the popup; the popup
  `role="menu"`, `tabindex="-1"`, and `aria-activedescendant` to the highlighted item (found by its id inside the popup,
  after each render and again in the next animation frame, for a framework that renders later). By element reference
  (`ariaControlsElements`, `ariaActiveDescendantElement`; they reach out of a shadow root, e.g. a trigger inside a
  component), else by id (a test's DOM; the popup gets an id when it has none). The roles of the items, `aria-checked`
  and `aria-disabled` are the client's.
- The focus: on the popup itself while open (the highlighted item by `aria-activedescendant`), not on the items: the
  client manages no `tabindex`. Closed from the keyboard or by a choice, it goes back: to the trigger (or
  `returnFocus()`, e.g. a tree row whose ⋯ is no tab stop), a submenu's to its parent's popup, a context menu's to
  what had it before.
- The trigger: a click toggles (from the keyboard, Enter or Space, a click without pointer details: at the first item);
  ↓ opens at the first item, ↑ at the last.
- In the popup (only its own keys: `event.target` is the popup): ↑ and ↓ move and wrap around (the WAI menu pattern;
  combo-kit's listbox does not wrap), disabled items skipped; Home, End; typing jumps by the first letters (within
  500 ms one search; the same letter again goes on through the items with it); Enter or Space choose (a submenu's item
  opens it at its first item); Escape closes (the focus back); Tab closes the whole chain without being prevented, so
  the focus moves on from the trigger. A pointer down outside (the trigger, the popup and an open submenu are inside)
  closes it.
- A choice: `onSelect(item)`, after the menu (and its whole chain) closed; `keepOpen(item)` keeps it open (a check or
  radio item; their state is the client's). An item with a submenu (`submenu(item)` gives it) opens it instead (a
  click again closes it).
- Submenus: a menu created with `parent` (a `MenuHandle`: any `Menu<T>`, what does not involve its items), returned by
  the parent's `submenu(item)`. Opened at the parent's item (its element, found by id; moved there again when the
  parent renders a new element), `right-start` by default; → opens it, ← and Escape close it (the focus back on the
  parent's popup). One open at a time; closing the parent closes it; a pointer down in it counts as inside the parent;
  a pointer down on another item of the parent closes it. Its popup must not be inside the parent's popup (its keys and
  clicks would reach the parent). No opening on hover.
- A context menu: `openAt(x, y, at?)` (the pointer's position, or a corner of the focused element from the keyboard:
  the ContextMenu key, Shift+F10, which the client listens for). `data-at-point`, fixed at the point (inline `left`,
  `top`: only known at run time), on the other side of it where there is no room, else moved into the window (8px
  from its edges).
- The popup: a `popover="manual"` in the top layer, marked `data-menu-popup`, placed by CSS anchor positioning (the
  anchor gets an inline `anchor-name`, added to a list it may have, e.g. a tooltip's; the popup `position-anchor`).
  `data-placement` (`MenuPlacement`): `bottom-start` (the default), `bottom-end`, `top-start`, `top-end`, `right-start`,
  `right-end`; the CSS (`:where()`, so the client overrides any of it) flips it where there is no room, `max-height:
  100%` of its room, `margin: 0`, `inset: auto`; hidden when the anchor scrolls out of view. The look is the client's
  (also its gap, `margin`, and a bottom sheet).
- `update()` changes any setting live (an `undefined` field changes nothing); new items close an open submenu and clear
  a highlight past them. `destroy()` gives the elements back (the attributes, the id, the inline styles, the popover).

## Todo

- The cockpit on it (step 2), then the data table (step 3, with combo-kit, in place of Base UI's menus).
- An item that is an action and has a menu of its own (the cockpit's child menus at an item's ⋯: the item opens an
  app, → or the ⋯ the menu): not covered by `submenu` (whose item only opens it). Decide with the cockpit.
- The cockpit's extras, to be checked there: `edge` (a popup touching another element's edge), its nested position
  tries, the bottom sheets (CSS only?).
- A page on the documentation site (`docs/`).
- Its own `package-lock.json` (for a standalone copy).
