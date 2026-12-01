import type { TemplateResult } from 'lit';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

import type { MenuItem, MenuSection } from '../index.js';
import { checkIcon, chevronIcon } from './icons.js';
import type { Menu } from './menu.js';
import { MENU_BACK } from './menu.js';

export type { SubmenuOf };
export { hasMenu, menuBack, menuPopup, menuSections, sectionsOf, selectMenuItem, submenuPopups };

// The submenu of an item with a `menu` in the menu `parent`: a child menu (`MenuOptions.parent`), made and kept by the
// element.
type SubmenuOf = (parent: Menu, item: MenuItem) => Menu;

// The sections of a menu with their items, the empty ones left out.
const sectionsOf = (sections: readonly MenuSection[]) =>
  sections
    .map((section) =>
      ('items' in section ? section : { label: undefined, items: section }) as {
        label?: string | undefined;
        items: readonly MenuItem[];
      }
    )
    .filter((section) => section.items.length > 0);

// Whether a menu has any item (else it gets no button).
const hasMenu = (sections: readonly MenuSection[] | undefined): sections is readonly MenuSection[] =>
  sections !== undefined && sectionsOf(sections).length > 0;

// The popup of a menu, for every element of the package: its positioner (a popover, placed by CSS anchor positioning,
// `placement-styles.ts`; shown by the menu's `rendered()` while open) and the panel with the items (`content`), its
// look by `className` (e.g. `menu-popup`, with an element's own modifiers). A list to choose from (a group select):
// `listbox`, its positioner `select-positioner`. `bottomSheet`: at the bottom of the window, as wide as it (a phone:
// `placement-styles.ts`), hidden while a submenu covers it.
function menuPopup(
  menu: Menu,
  className: string,
  content: unknown,
  listbox = false,
  bottomSheet = false,
): TemplateResult {
  return html`<div
    class=${listbox ? 'select-positioner' : 'menu-positioner'}
    id=${menu.positionerId}
    popover="manual"
    data-placement=${menu.options.placement}
    ?data-edge=${menu.options.edge !== undefined}
    ?data-same-width=${menu.options.sameWidth === true}
    ?data-child=${menu.options.parent !== undefined}
    ?data-bottom-sheet=${bottomSheet}
    ?data-covered=${bottomSheet && menu.childOpen}
  >
    <div
      class=${className}
      id=${menu.popupId}
      role=${listbox ? 'listbox' : 'menu'}
      tabindex="-1"
      aria-labelledby=${menu.triggerId}
      aria-activedescendant=${ifDefined(menu.highlighted === undefined ? undefined : menu.itemId(menu.highlighted))}
      @keydown=${menu.onPopupKeyDown}
      @pointermove=${menu.onPopupPointerMove}
      @pointerleave=${menu.onPopupPointerLeave}
      @click=${menu.onPopupClick}
    >${content}</div>
  </div>`;
}

// The sections of a menu, separated by lines, each with its label. An item with `checked` is a radio option: the check
// (on the checked one) in a column of its own, then its icon (when it has one), then its label. An item with a `menu`
// opens it (`submenuOf`): its `detail` and a chevron at its end, the chevron the submenu's trigger (`data-submenu`, how
// `Menu` finds it). The cockpit's and the nav tree's (each styles the classes in its own stylesheet).
function menuSections(menu: Menu, sections: readonly MenuSection[], submenuOf?: SubmenuOf): TemplateResult[] {
  return sectionsOf(sections).flatMap((section, index) => [
    ...(index > 0 ? [html`<div class="menu-separator" role="separator"></div>`] : []),
    ...(section.label === undefined ? [] : [html`<div class="menu-group-label">${section.label}</div>`]),
    ...section.items.map((item) => {
      if (item.checked !== undefined) {
        const checked = item.checked();

        return html`<div
          class="menu-item"
          role="menuitemradio"
          aria-checked=${checked}
          id=${menu.itemId(item.id)}
          data-value=${item.id}
          ?data-highlighted=${menu.highlighted === item.id}
          ?data-checked=${checked}
        >
          <span class="menu-icon menu-check" ?data-checked=${checked}>${checkIcon()}</span>
          ${
          item.icon === undefined
            ? nothing
            : html`<span class="menu-icon" aria-hidden="true">${unsafeHTML(item.icon)}</span>`
        }
          <span class="menu-label">${item.label}</span>
          ${detailOf(item)}
        </div>`;
      }

      if (submenuOf !== undefined && hasMenu(item.menu)) {
        const submenu = submenuOf(menu, item);

        return html`<div
          class="menu-item"
          role="menuitem"
          aria-haspopup="menu"
          aria-expanded=${submenu.open}
          id=${menu.itemId(item.id)}
          data-value=${item.id}
          ?data-highlighted=${menu.highlighted === item.id}
          ?data-open=${submenu.open}
        >
          <span class="menu-icon" aria-hidden="true">${item.icon === undefined ? nothing : unsafeHTML(item.icon)}</span>
          <span class="menu-label">${item.label}</span>
          ${detailOf(item)}
          <span class="menu-submenu" id=${submenu.triggerId} data-submenu aria-hidden="true">${chevronIcon()}</span>
        </div>`;
      }

      return html`<div
        class="menu-item"
        role="menuitem"
        id=${menu.itemId(item.id)}
        data-value=${item.id}
        ?data-highlighted=${menu.highlighted === item.id}
      >
        <span class="menu-icon" aria-hidden="true">${item.icon === undefined ? nothing : unsafeHTML(item.icon)}</span>
        <span class="menu-label">${item.label}</span>
        ${detailOf(item)}
        ${item.shortcut === undefined ? nothing : html`<kbd class="key">${item.shortcut}</kbd>`}
      </div>`;
    }),
  ]);
}

const detailOf = (item: MenuItem) =>
  item.detail === undefined ? nothing : html`<span class="menu-detail">${item.detail}</span>`;

// The popups of the open submenus of `sections` (and of theirs), after the parent's popup, not inside it (its clicks
// and keys would reach the parent); each drawn by `popup` (the element's look).
function submenuPopups(
  parent: Menu,
  sections: readonly MenuSection[],
  submenuOf: SubmenuOf,
  popup: (submenu: Menu, content: unknown, item: MenuItem) => TemplateResult,
): TemplateResult[] {
  return sectionsOf(sections).flatMap((section) =>
    section.items.flatMap((item) => {
      if (!hasMenu(item.menu)) {
        return [];
      }

      const submenu = submenuOf(parent, item);

      return submenu.open
        ? [
          popup(submenu, menuSections(submenu, item.menu, submenuOf), item),
          ...submenuPopups(submenu, item.menu, submenuOf, popup),
        ]
        : [];
    })
  );
}

// A submenu's first entry in a bottom sheet (it covers its parent there): back to the parent, with the label of the
// submenu's item (`label`), then a line.
function menuBack(menu: Menu, label: string, ariaLabel: string): TemplateResult {
  return html`<div
      class="menu-item menu-back"
      role="menuitem"
      aria-label=${ariaLabel}
      id=${menu.itemId(MENU_BACK)}
      data-value=${MENU_BACK}
      ?data-highlighted=${menu.highlighted === MENU_BACK}
    >
      <span class="menu-icon" aria-hidden="true">${chevronIcon()}</span>
      <span class="menu-label">${label}</span>
    </div>
    <div class="menu-separator" role="separator"></div>`;
}

// The item `value` of a menu was chosen: its `onSelect`.
function selectMenuItem(sections: readonly MenuSection[], value: string): void {
  for (const section of sectionsOf(sections)) {
    section.items.find((item) => item.id === value)?.onSelect?.();
  }
}
