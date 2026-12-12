# menu-kit

The behavior of a menu, without a framework (`createMenu()`): the trigger, the keys, the focus, submenus, a context
menu, and showing and placing the popup. On top of it, a ready, themeable popup menu (`createPopupMenu()`) of items of
a fixed type (`MenuEntry`), which builds its submenus itself. Or, headless, the client renders items of any type from
the menu's state (`render(state)`, `subscribe()`), with whatever it uses (plain DOM, lit-html, React). The trigger's
look is the client's either way.

## Conventions

The general rules (`packages/ai`, always copied along with this package). Read them before changing anything
here; they apply to this package:

@../../ai/instructions/common/general.md
@../../ai/instructions/common/typescript.md
@../../ai/instructions/frontend/general.md
@../../ai/instructions/frontend/css.md
@../../ai/instructions/frontend/i18n.md

This repository's rules for it (see the root's `AGENTS.md`):

- Tier 1 (for any stack): no UI library. A tier-2 package may depend on it, never the other way round.
- A look and texts only in the popup menu (`createPopupMenu()`): the default theme follows the design language
  (`ui.css`, its `ui-*` values), the same as in every package that has one; a UI library's theme belongs to its tier-2
  package. Its only text is a sheet's "Back to …" (an `I18nAdapter`); every other text is the app's. The headless core
  has neither.
- A helper package (`frontend/general.md`): the package is the kit (`menu-kit`), what it makes the menu
  (`createMenu()`, `Menu`, `MenuState`).
- The sibling of `combo-kit` (a select, a combobox: the focus stays in the input, the listbox pattern); built the same
  way (the settings, `render` and `subscribe()`, element references for the ARIA, the popover's placement).

## Working rules

- Always add behavior details we decide (also small ones) to this file, in the same step as the code.
- `src/main/api/`: the API types only. `base.ts` (`Menu`, `MenuConfig`, `MenuSettings`, `MenuState`, `MenuHandle`,
  `MenuPlacement`), `popup.ts` (`MenuItem`, `SubmenuItem`, `MenuSection`, `MenuEntry`, `PopupMenu`, `PopupMenuConfig`,
  `PopupMenuSettings`), `theme.ts` (`MenuTheme`), `texts.ts` (`MenuTextKey`, `MenuParams`), `i18n.ts` (a verbatim copy
  of the types in `frontend/i18n.md`).
- The license: MIT (`LICENSE`).
- Taken from the cockpit's own `Menu` (`packages/universal/cockpit/src/main/element/menu.ts`), framework-free; the
  data table uses it (headless, its own React adapter). The cockpit keeps its own: a Lit element needs adapter code for the kit (a registry
  of popup menus, controllers for headless ones), and its menus draw items the popup menu cannot (the current app,
  descriptions, host icons), so moving it saved no code.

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
  match. `core/texts.ts`: the localizer. `core/utils.ts`: `constant`, `withoutUndefined`.
- `src/main/texts/en.ts`: the English texts (the master); the MF2 messages in `locales/en.json` and `de.json`
  (namespace `menuKit`, exported as `./locales/*.json`).
- `src/main/popup/create-popup-menu.ts`: `createPopupMenu` (the rows of the entries, the submenus, the rendering).
- `src/main/themes/default.ts`: `createMenuTheme` and the default theme (internal `DEFAULT_THEME`).
- `src/main/view/`: `styles.ts` (the popup's placement, and adopting a stylesheet into the popup's document or shadow
  root), `popup-styles.ts` (the popup menu's look, with the theme's `var(--param-…)` put in).
- `src/demo/`: `menu-kit-demo.ts` (`MenuKitDemo`, a light DOM element, exported and not registered), a "Sheets"
  switch (`update({ sheet })` on every popup menu), popup menus
  (`createPopupMenu()`): a menu button (icons, shortcuts, sections, a disabled and a danger item), checkbox and radio
  items (the demo keeps their state, `update({ items })`), a submenu (a detail, one nested more), a theme of its own
  (checkboxes of two-color icons), item menus (apps with a ⋯ each), a kebab at the end (`bottom-end`), a context menu on an area (`openAt()`); and "Own
  rendering": the headless way (`createMenu()`, `renderMenu` by `subscribe()`, with a submenu; its look in
  `demo.css`). What is chosen logged below. `npm run dev` inside the package; on the
  root page under "Components" ("Menu kit").

## Behavior (decided)

- `createMenu(config)`: the client's `popupContainer`, optional `triggerElement` (none: a context menu or a submenu),
  `anchorElement` (default: the trigger), `parent` (a submenu), `items` (any type `T`), `onSelect`, `render`, the
  accessors. The menu inserts nothing into the client's DOM.
- Headless: `render(state)` (optional) and every listener of `subscribe(listener)` are called on every change
  (`render` also the first time, inside `createMenu`), synchronously. The state (`MenuState`, frozen, a new one each
  time): `open`, `items`, `activeIndex`, `submenuIndex` (the item whose submenu or item menu is open: its
  `aria-expanded`; a sheet hides its menu meanwhile), `itemId(index)` (the id the client gives each item's element, `role="menuitem"`,
  `menuitemcheckbox` or `menuitemradio`), `isDisabled(item)`.
- The client's events call the menu: `highlight(index)` (a pointer over an item; `-1` when it leaves the items; a
  disabled one ignored), `select(index)` (a click), `toggleItemMenu(index)` (an item's ⋯), `open(at?)` (`at`: `'first'`, `'last'`), `openAt(x, y, at?)`, `close(returnFocus?)`, `toggle()`.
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
- An item menu (`itemMenu(item)`, a menu created with `parent`, like a submenu): the menu of an item that stays an
  action (choosing it calls `onSelect`). → (only when the item has no submenu), the ContextMenu key and Shift+F10 on
  the highlighted item open it at its first item; `toggleItemMenu(index)` (the client's ⋯; a click again closes it)
  without a highlight. Placed, closed and counted like a submenu (`submenuIndex`, ← and Escape, one at a time). The
  popup prevents the browser's own context menu.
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
  100%` of its room, `margin: 0`, `inset: auto`; hidden when the anchor scrolls out of view. The look is the popup
  menu's, or a headless client's (also its gap, `margin`, and a bottom sheet).
- A child menu of the popup menu (a submenu, an item menu; `data-child` on its popup) never opens on the other side
  of its item: on its right, its first item level with the item; else upwards, its last item level with it; else
  below the item, else above it, its end at the item's end, over the parent's items (`--menu-popup-up`, `-below`,
  `-above`: global `@position-try` names, the same for every theme). So it works in a narrow window too. A headless
  client keeps the core's flips (`:where()`) or writes its own.
- A popup at another element's edge (a flyout touching the sidebar's right edge, a dropdown whose top is the bottom
  of a toolbar): no setting, the client's CSS. The placement rules are `:where()`, so the client names its element
  and moves the popup's edge there; the name must be in the popup's tree (anchor names are tree-scoped: the same
  document or shadow root). A popup menu's own gap (`margin: 4px`) goes too, for a popup that touches the edge
  (`margin: 0`).
  ```css
  .sidebar { anchor-name: --sidebar; }
  .flyout[data-placement^='right'] { left: anchor(--sidebar right); }
  .toolbar { anchor-name: --toolbar; }
  .dropdown[data-placement^='bottom'] { top: anchor(--toolbar bottom); }
  ```
- A popup as wide as its anchor (a select-like list): the client's CSS, like the edge.
  ```css
  .group-select[data-placement] { width: anchor-size(width); min-width: 0; }
  ```
- The popup menu: `createPopupMenu({ items, container, triggerElement?, anchorElement?, placement?,
  returnFocus?, sheet?, theme?, i18n? })` gives a `PopupMenu` (`open`, `openAt`, `close`, `toggle`, `update`,
  `destroy`).
  - The items (`MenuEntry`): a `MenuItem` (`label`, `icon?`, `shortcut?`, `detail?`, `kind?` `'action' | 'checkbox' |
    'radio'`, `checked?`, `danger?`, `disabled?`, `onSelect?`, `menu?`: its item menu), a
    `SubmenuItem` (`label`, `icon?`, `detail?`,
    `disabled?`, `submenu`: entries; it only opens the submenu, so it has no `onSelect`, `kind` or `checked`), or a
    `MenuSection` (`{ label?, items }`). Items next to each other without a section are one section; a line between
    sections, a section's `label` its heading (`role="group"` with `aria-labelledby`). A fixed type: a menu's
    items are written for the menu, they are not the app's data (a combo's are).
  - Built on `createMenu()` with internal rows (an item, its section): `getLabel` the label, `isDisabled`,
    `keepOpen` for checkbox and radio items (their `checked` is the app's: new items by `update({ items })`), a choice
    calls the item's `onSelect`.
  - The container: an empty element of the client, whose content the menu owns; it adds nothing outside it (in a
    React or Lit tree, the framework owns the container's parent and siblings). In it, the menu's popup (a `div`, the
    first child), then the submenus' and item menus' popups (a menu per `SubmenuItem` or `MenuItem.menu`, `parent`),
    siblings in the order they are built, never inside a popup (their keys and clicks would reach it), nested ones in
    turn. The popups are popovers in the top layer, so the container's place in the layout does not matter. New items
    build the children again; `destroy()` destroys them all and removes their popups (the container left empty).
  - The rendering, on every change, anew: an item a grid row of the mark (`menu-popup__mark`, only when an item of
    the popup is a checkbox or radio item: `data-marks`), the icon (`menu-popup__icon`, only when an item has one:
    `data-icons`; the item's CSS image as an inline `mask-image`, only known at run time; an item without one keeps
    the room empty, `data-empty`, painted nothing), the label (cut with an
    ellipsis) and the end (`menu-popup__end`: the detail, the shortcut as `<kbd>`, or the submenu's arrow). The roles
    `menuitem`, `menuitemcheckbox`, `menuitemradio`; `aria-checked`, `aria-disabled`, `data-danger`, `data-active`;
    a submenu item `aria-haspopup="menu"` and `aria-expanded`. An item with `menu`: a ⋯ at the end
    (`menu-popup__item-menu-button`, a `span`: no button inside a menu item; its click toggles the item menu and does
    not choose the item), shown on hover, on the highlighted item, while its menu is open (`data-item-menu-open`, the
    item highlighted meanwhile) and always without hover; drawn as a mask (`itemMenuButtonIcon`, `…Color`). A pointer over an item highlights it, leaving the popup
    clears it, a click chooses it.
  - The look: `theme` (`MenuTheme`, CSS values, `<area><state><cssProperty>`; default `createMenuTheme()`), of the
    menu and its submenus: a stylesheet per theme (its `var(--param-…)` replaced, no custom properties), adopted into
    the popups' document or shadow root, scoped to `.menu-popup[data-theme='n']` (each popup gets the class and the
    theme's number, so menus with different themes share a document). The popup: border, background, shadow, `margin:
    4px` (a submenu, `right-…`: `-4px 2px`, its first item level with its parent's), `padding: 3px`, `minWidth`,
    its own `maxHeight` (within its room), scrolling (`overscroll-behavior: none`). The highlighted item shows a ring
    while the popup has the focus from the keyboard (`:focus-visible`, `itemFocusRingColor`). The danger color is the
    login's error color, the design language has none.
  - The marks of checkbox and radio items (`checkboxMark…`, `radioMark…`; `…Unchecked…` for an unchecked item, e.g. an
    empty box, `none` by default): an icon and its color, and a second layer behind it (`…SecondaryIcon`,
    `…SecondaryColor`, for a two-color icon; `none`), each a CSS image drawn as a `mask` (`::after`, the secondary
    `::before`) filled with its color; a layer whose icon is `none` gets no rule (a mask of `none` would fill the whole
    square). The defaults: a tick and a dot in the accent. The submenu's arrow: `submenuArrowIcon`,
    `submenuArrowColor`.
  - Sheets (`sheet: true`, switchable by `update({ sheet })`; the app decides when, e.g. by its own layout): every
    menu of it a sheet at the bottom of the window (`data-sheet`; `position: fixed`, not at its anchor or point), as
    wide as it, at most 85% of its height, rounded on top (`sheetBorderRadius`), room for the home indicator
    (`safe-area-inset-bottom`), rows of 44px, the page dimmed by its shadow (`sheetBackdropColor`; a popover has no
    backdrop, a pointer down there closes it), sliding up (none with reduced motion). A child sheet lies over its
    parent, which is hidden meanwhile (`data-covered`, by `submenuIndex`); its first entry is "Back to {label}" (the
    item that opened it; an arrow back, `data-back`, its own section), which closes it and puts the focus back on the
    parent. Switching builds the children again.
  - The texts (namespace `menuKit`; only `backTo`): read on each render, no subscription to the adapter's `onChange`
    (they only show while a sheet is open).
- `update()` changes any setting live (an `undefined` field changes nothing); new items close an open submenu and clear
  a highlight past them. `destroy()` gives the elements back (the attributes, the id, the inline styles, the popover).

## Todo

- The ARIA of an item with an item menu: nothing tells assistive tech that → opens a menu (not `aria-haspopup`: the
  item's own action is not to open it). To be decided with the data table.
- Whether a child menu of the popup menu may open on the other side of its item after all (the core's flip, before
  the fallbacks below and above): decide once the data table and other apps use it.
- A page on the documentation site (`docs/`).
- Its own `package-lock.json` (for a standalone copy).
