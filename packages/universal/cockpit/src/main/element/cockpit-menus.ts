import type { TemplateResult } from 'lit';
import { html, nothing } from 'lit';

import type { Texts } from '../core/texts.js';
import type { MenuSection, NavItem } from '../index.js';
import type { CockpitContext, CockpitHost } from './cockpit-context.js';
import { dotsIcon } from './icons.js';
import type { MenuOptions } from './menu.js';
import { Menu } from './menu.js';
import type { SubmenuOf } from './menu-templates.js';
import { hasMenu, menuBack, menuPopup, menuSections, selectMenuItem, submenuPopups } from './menu-templates.js';

export type { PopupLook };
export { CockpitMenus };

// The looks of a menu's panel (`popup`).
const LOOKS = Object.freeze(['drop', 'flush', 'sheet', 'page', 'nested'] as const);

// A menu's popup: its class, and its look (`popup`).
type PopupLook = { class: string; listbox?: boolean } & { [K in (typeof LOOKS)[number]]?: boolean };

// The cockpit's menus (`Menu`s, by key: made on first use and kept), their popups, and the items' menus (`menu`
// of a `NavItem`) outside the trees.
class CockpitMenus {
  readonly #host: CockpitHost;
  readonly #cockpit: CockpitContext;
  // The menus, by key (`menu`).
  readonly #byKey = new Map<string, Menu>();

  constructor(host: CockpitHost, cockpit: CockpitContext) {
    this.#host = host;
    this.#cockpit = cockpit;
  }

  // The menu `key` (made on first use and kept: its state), with this render's options: where it opens, and what
  // choosing an item does. The templates render its trigger, `popup` and its items with its ids (`menu.ts`).
  menu(key: string, options: MenuOptions): Menu {
    let menu = this.#byKey.get(key);

    if (menu === undefined) {
      menu = new Menu(this.#host, `${this.#cockpit.id}-${key.replace(/[^a-z0-9]+/gi, '-')}`, options);
      this.#byKey.set(key, menu);
    }

    menu.options = options;

    return menu;
  }

  // A menu made already (`menu`), by its key.
  find(key: string): Menu | undefined {
    return this.#byKey.get(key);
  }

  // After each render: each menu shows or hides its popup, and closes when its trigger is gone.
  rendered(): void {
    for (const menu of this.#byKey.values()) {
      menu.rendered();
    }
  }

  closeAll(): void {
    for (const menu of this.#byKey.values()) {
      menu.close();
    }
  }

  // The popup of a menu (`menuPopup()`): `drop`, `flush`, `sheet`, `page` (the page's scheme, not the navigation's),
  // `nested` (a menu opened inside the topbar's or the rail's menus):
  // its look, as the panel's modifiers (`menu-popup--drop`, …; `styles.ts`). A list to choose from (the group select):
  // `listbox`.
  popup(
    menu: Menu,
    panel: PopupLook,
    content: unknown,
  ): TemplateResult {
    // With the bottom bar (a phone), every menu is a bottom sheet (not a list to choose from: the group select keeps
    // its place below its button), with the menus' plain look (the page's for the start page's).
    const bottomSheet = this.#cockpit.layout.mobile && panel.listbox !== true;
    const looks = LOOKS.filter((look) => panel[look] === true && (!bottomSheet || look === 'page'))
      .map((look) => ` menu-popup--${look}`)
      .join('');

    return menuPopup(menu, `${panel.class}${looks}`, content, panel.listbox === true, bottomSheet);
  }

  #menuItems(menu: Menu, sections: readonly MenuSection[]): TemplateResult[] {
    return menuSections(menu, sections, this.#submenuOf);
  }

  // A menu of the host's sections (`popup`, `content` before its items: e.g. the user's name), then the popups of
  // its open submenus: on the right of their items, in the navigation's look (`nested`), or the page's; in a bottom
  // sheet over their parent, "Back" first.
  sectionsPopup(
    menu: Menu,
    panel: PopupLook,
    sections: readonly MenuSection[],
    content: unknown = nothing,
  ): TemplateResult {
    const look = panel.page === true ? { page: true } : { nested: true };

    return html`${this.popup(menu, panel, html`${content}${this.#menuItems(menu, sections)}`)}${
      submenuPopups(
        menu,
        sections,
        this.#submenuOf,
        (submenu, items, item) =>
          this.popup(
            submenu,
            { class: 'menu-popup', ...look },
            this.#cockpit.layout.mobile
              ? html`${menuBack(submenu, item.label, this.#cockpit.texts.menuBackTo({ menu: item.label }))}${items}`
              : items,
          ),
      )
    }`;
  }

  // The submenu of an item with a `menu` (`MenuItem`) in the menu `parent`: at the item, on its right; a choice closes
  // the whole menu.
  readonly #submenuOf: SubmenuOf = (parent, item) =>
    this.menu(`sub:${parent.triggerId}:${item.id}`, {
      placement: 'right-start',
      anchor: '.menu-item',
      parent,
      onSelect: (value) => {
        parent.root.close(true);
        this.select(item.menu ?? [], value);
      },
    });

  // The item `value` was chosen: its `onSelect`, and the menu renders again (a choice's check moves).
  select(sections: readonly MenuSection[], value: string): void {
    selectMenuItem(sections, value);
    this.#host.requestUpdate();
  }

  // The menu of an item (its `menu`) in a place outside the trees (`card`, `pane`, `tab`; the trees have the nav tree's
  // own): a `Menu` by `<place>:<id>`, choosing an item calls its `onSelect`. Closed from the keyboard, the focus goes
  // back to the element of `focus` (the closest around the trigger, or inside its parent: the card, the row's button).
  itemMenu(
    place: string,
    item: NavItem,
    options: { placement: MenuOptions['placement']; anchor?: string; edge?: string; focus: string },
  ): Menu | undefined {
    const sections = item.menu;

    if (!hasMenu(sections)) {
      return undefined;
    }

    return this.menu(`${place}:${item.id}`, {
      placement: options.placement,
      ...(options.anchor === undefined ? {} : { anchor: options.anchor }),
      ...(options.edge === undefined ? {} : { edge: options.edge }),
      returnFocus: (trigger) =>
        trigger.closest<HTMLElement>(options.focus) ?? trigger.parentElement?.querySelector<HTMLElement>(options.focus)
          ?? null,
      onSelect: (value) => this.select(sections, value),
    });
  }

  // The ⋯ button of an item's menu (`actionsFor`, its label; no tooltip: the ⋯ says enough): no tab stop (the right click, the ContextMenu key
  // and Shift+F10 on the item open it too: `onItemMenuKey`, `onItemContextMenu`).
  itemMenuButton(texts: Texts, item: NavItem, menu: Menu, className: string): TemplateResult {
    const label = texts.actionsFor({ title: item.title });

    return html`<button
      type="button"
      class="item-menu-button ${className}"
      tabindex="-1"
      aria-label=${label}
      id=${menu.triggerId}
      aria-haspopup="menu"
      aria-expanded=${menu.open}
      aria-controls=${menu.popupId}
      data-state=${menu.open ? 'open' : 'closed'}
      @click=${menu.toggle}
      @keydown=${menu.onTriggerKeyDown}
    >${dotsIcon()}</button>`;
  }

  // The ContextMenu key and Shift+F10 open an item's menu at its first item.
  onItemMenuKey(event: KeyboardEvent, menu: Menu | undefined): void {
    if (menu !== undefined && (event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey))) {
      event.preventDefault();
      event.stopPropagation();
      menu.show('first');
    }
  }

  // The right click opens it (from the keyboard it may be open already: its keydown came first).
  onItemContextMenu(event: MouseEvent, menu: Menu | undefined): void {
    if (menu !== undefined) {
      event.preventDefault();

      if (!menu.open) {
        menu.show(event.button === 2 ? undefined : 'first');
      }
    }
  }

  // The menu of an item inside a menu (a dropdown of the line, "More", a flyout of the rail): a child of that menu
  // (`MenuOptions.parent`), at the item, on its right. Its trigger: the ⋯ at the item's end (`childMenuButton`); from
  // the keyboard, Right (the ContextMenu key, Shift+F10) on the highlighted item opens it (the parent's `openChild`:
  // `openChild`), Left closes it.
  childMenu(parent: Menu, item: NavItem): Menu | undefined {
    const sections = item.menu;

    return hasMenu(sections)
      ? this.menu(`child:${parent.triggerId}:${item.id}`, {
        placement: 'right-start',
        anchor: '.menu-item, .flyout-item',
        parent,
        // A choice closes the parent too (the whole menu).
        onSelect: (value) => {
          parent.close(true);
          this.select(sections, value);
        },
      })
      : undefined;
  }

  // The parent's `openChild`: the child menu of its item `id`, if it has one, opened at its first item.
  openChild(parent: Menu, id: string): boolean {
    const child = this.#byKey.get(`child:${parent.triggerId}:${id}`);

    child?.show('first');

    return child !== undefined;
  }

  // The ⋯ of an item with a menu inside a menu: not a button (a menu item holds no other control; the keys open it),
  // its click does not choose the item.
  childMenuButton(child: Menu | undefined): TemplateResult | typeof nothing {
    return child === undefined ? nothing : html`<span
      class="item-menu-button menu-item-menu"
      aria-hidden="true"
      id=${child.triggerId}
      data-state=${child.open ? 'open' : 'closed'}
      @click=${(event: MouseEvent) => {
      event.stopPropagation();
      child.toggle(event);
    }}
    >${dotsIcon()}</span>`;
  }

  // The popups of the child menus of `items` (only the open one), after the parent's popup (not inside it: its clicks
  // and keys would reach the parent).
  childMenuPopups(parent: Menu, items: readonly NavItem[]): TemplateResult[] {
    return items.flatMap((item) => {
      const child = this.#byKey.get(`child:${parent.triggerId}:${item.id}`);

      return child?.open === true && hasMenu(item.menu)
        ? [this.sectionsPopup(child, { class: 'menu-popup', nested: true }, item.menu)]
        : [];
    });
  }
}
