import type { PropertyValues, TemplateResult } from 'lit';
import { html, LitElement, nothing, svg } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

import type { Group } from '../core/groups.js';
import { groupsOf, subgroupsOf } from '../core/groups.js';
import { I18nController } from '../core/i18n-controller.js';
import { textsOf } from '../core/texts.js';
import { badge } from '../element/badge.js';
import { checkIcon, dotsIcon, selectorIcon } from '../element/icons.js';
import { Menu } from '../element/menu.js';
import type { SubmenuOf } from '../element/menu-templates.js';
import {
  hasMenu,
  menuBack,
  menuPopup,
  menuSections,
  sectionsOf,
  selectMenuItem,
  submenuPopups,
} from '../element/menu-templates.js';
import type {
  CockpitTheme,
  MenuSection,
  NavDensity,
  NavGroup,
  NavTreeClassConfig,
  NavTreeElement,
  NavTreeGroupDisplay,
  NavTreeItem,
  NavTreeNavigateDetail,
} from '../index.js';
import { navTreeStyles } from './nav-tree-styles.js';

export type { NavTreeChoices };
export { embedNavTree, NavTreeElementBase };

// Above this many items, collapsible groups start closed (but the active item's and the one without a name).
const MANY = 30;

let instances = 0;

// What the user chose in a tree, kept while it lives (see `#choices`).
type NavTreeChoices = { open: Record<string, boolean>; chosen: string | undefined };

const embed = Symbol('embed');

// The navigation tree, a Lit element (see `NavTreeElement`). The grouping is the cockpit's (`core/groups.ts`).
/**
 * The navigation tree: groups, folders and their items as links.
 *
 * @customElement
 * @slot top - Fixed above the list (e.g. a title, a filter).
 * @slot bottom - Fixed below the list (e.g. links, a user row).
 * @event navigate - A plain click on an item (`detail.id`, `detail.href`; bubbling, composed); cancelable: a router cancels it and navigates itself.
 */
class NavTreeElementBase extends LitElement implements NavTreeElement {
  static override properties = {
    items: { attribute: false },
    groups: { attribute: false },
    active: {},
    marked: { attribute: false },
    collapsibleGroups: { type: Boolean, attribute: 'collapsible-groups', reflect: true },
    groupDisplay: { attribute: 'group-display', reflect: true },
    density: { reflect: true },
    theme: { attribute: false },
  };

  declare items: readonly NavTreeItem[];
  declare groups: readonly NavGroup[];
  declare active: string;
  declare marked: readonly string[];
  declare collapsibleGroups: boolean;
  declare groupDisplay: NavTreeGroupDisplay;
  declare density: NavDensity;
  declare theme: CockpitTheme;

  readonly #sheet = new CSSStyleSheet();
  readonly #i18n: I18nController;
  // What the user chose, while the element lives (nothing is remembered across visits): the groups and folders opened
  // or closed (`open`, by `group` and `group/folder`), the group shown with `group-display="select"` (`chosen`, else
  // the active item's). The cockpit gives its trees one, so they agree (`embedNavTree`, internal).
  #choices: NavTreeChoices = { open: {}, chosen: undefined };
  // Inside the cockpit (`embedNavTree`): its list no scroll area of its own (the cockpit's sidebar scrolls; a scroll
  // area that cannot scroll, with `overscroll-behavior: none`, would keep the wheel from it).
  #embedded = false;
  // Its rows' menus as bottom sheets (inside the cockpit's bottom bar).
  #bottomSheets = false;
  // Whether the slots `top` and `bottom` have content.
  #hasTop = false;
  #hasBottom = false;
  // The group select's list (a `Menu` of the cockpit: a listbox, its keys, placed by CSS anchor positioning; its
  // positioner a popover, in the top layer).
  readonly #select: Menu;
  readonly #id: string;
  // The rows' menus (`menu` of an item or a folder), by `item:<id>` and `folder:<group>/<folder>`: made on first use
  // and kept while their row is rendered, with the sections of the latest render.
  readonly #rowMenus = new Map<string, { menu: Menu; sections: readonly MenuSection[] }>();
  #renderedRows = new Set<string>();
  #rowMenuCount = 0;
  // The submenus of the row menus' items (`MenuItem.menu`), by the parent's trigger and the item.
  readonly #submenus = new Map<string, Menu>();

  constructor(config: NavTreeClassConfig) {
    super();
    this.items = [];
    this.groups = [];
    this.active = '';
    this.marked = [];
    this.collapsibleGroups = false;
    this.groupDisplay = 'sections';
    this.density = 'normal';
    this.theme = config.theme ?? {};
    this.#i18n = new I18nController(this, config.i18n);
    this.#id = `nav-tree${++instances}`;
    this.#select = new Menu(this, `${this.#id}-group`, {
      placement: 'bottom-start',
      sameWidth: true,
      onSelect: () => {},
    });
  }

  // Internal (`embedNavTree`): a tree of the cockpit, its choices shared with the cockpit's other trees; its rows' menus
  // as bottom sheets (the cockpit's bottom bar).
  [embed](choices: NavTreeChoices, bottomSheets: boolean): void {
    if (choices !== this.#choices || !this.#embedded || bottomSheets !== this.#bottomSheets) {
      this.#choices = choices;
      this.#embedded = true;
      this.#bottomSheets = bottomSheets;
      this.requestUpdate();
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#select.close();

    for (const { menu } of this.#rowMenus.values()) {
      menu.close();
    }
  }

  protected override createRenderRoot(): HTMLElement | DocumentFragment {
    const root = super.createRenderRoot();

    if (root instanceof ShadowRoot) {
      root.adoptedStyleSheets = [this.#sheet];
    }

    return root;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('theme')) {
      this.#sheet.replaceSync(navTreeStyles(this.theme));
    }

    // A new active item in another group: the select shows its group.
    if (changed.has('active')) {
      const group = this.items.find((item) => item.id === this.active)?.group;

      if (group !== undefined || this.items.some((item) => item.id === this.active)) {
        this.#choose(group ?? '', false);
      }
    }
  }

  // The menus show their popups (`rendered()`); the menus of rows no longer rendered are dropped.
  protected override updated(): void {
    for (const [key, { menu }] of this.#rowMenus) {
      if (!this.#renderedRows.has(key) && !menu.open) {
        this.#rowMenus.delete(key);
      }
    }

    const rowMenus = [...this.#rowMenus.values()].map((entry) => entry.menu);

    for (const [key, submenu] of this.#submenus) {
      if (!rowMenus.includes(submenu.root)) {
        this.#submenus.delete(key);
      }
    }

    for (const menu of [this.#select, ...rowMenus, ...this.#submenus.values()]) {
      menu.rendered();
    }
  }

  #choose(group: string, render = true): void {
    this.#choices.chosen = group;

    if (render) {
      this.requestUpdate();
    }
  }

  #setOpen(key: string, open: boolean): void {
    this.#choices.open = { ...this.#choices.open, [key]: open };

    this.requestUpdate();
  }

  #folder(group: string, folder: string) {
    return this.groups.find((each) => each.name === group)?.subgroups?.find((each) => each.name === folder);
  }

  // The menu of a row, with this render's sections. Below the row, at its end; closed from the keyboard, the focus goes
  // back to the row (its ⋯ button is no tab stop).
  #rowMenu(key: string, sections: readonly MenuSection[]): Menu {
    let entry = this.#rowMenus.get(key);

    if (entry === undefined) {
      const menu: Menu = new Menu(this, `${this.#id}-menu${++this.#rowMenuCount}`, {
        placement: 'bottom-end',
        anchor: '.row',
        returnFocus: (trigger) =>
          trigger.closest('.row')?.querySelector<HTMLElement>('.item, .subgroup-trigger') ?? null,
        onSelect: (value) => {
          selectMenuItem(this.#rowMenus.get(key)?.sections ?? [], value);
          this.requestUpdate();
        },
      });

      entry = { menu, sections };
      this.#rowMenus.set(key, entry);
    }

    entry.sections = sections;
    this.#renderedRows.add(key);

    return entry.menu;
  }

  // A row with a menu: the link or the folder's toggle, the menu's inline items as icon buttons (`MenuItem.inline`, at
  // most two; no tab stops: they are in the menu too), and the ⋯ button that opens the menu (not shown when every item
  // is an inline one; it stays the menu's trigger). The right click, the ContextMenu key and Shift+F10 on the row open
  // the menu too (from the keyboard at its first item).
  #row(menu: Menu, sections: readonly MenuSection[], title: string, content: TemplateResult): TemplateResult {
    const items = sectionsOf(sections).flatMap((section) => section.items);
    const inline = items
      .filter((item) =>
        item.inline === true && item.icon !== undefined && item.checked === undefined && !hasMenu(item.menu)
      )
      .slice(0, 2);
    const dots = inline.length < items.length;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey)) {
        event.preventDefault();
        menu.show('first');
      }
    };
    // From the keyboard the menu may be open already (its keydown came first).
    const onContextMenu = (event: MouseEvent) => {
      event.preventDefault();

      if (!menu.open) {
        menu.show(event.button === 2 ? undefined : 'first');
      }
    };

    return html`<div
      class="row"
      data-buttons=${inline.length + (dots ? 1 : 0)}
      ?data-inline=${inline.length > 0}
      @keydown=${onKeyDown}
      @contextmenu=${onContextMenu}
    >
      ${content}
      <span class="row-actions">${
      inline.map((item) =>
        html`<button
          type="button"
          class="row-action"
          tabindex="-1"
          aria-label=${item.label}
          title=${item.label}
          @click=${() => {
          menu.close();
          item.onSelect?.();
          this.requestUpdate();
        }}
        >${unsafeHTML(item.icon ?? '')}</button>`
      )
    }<button
        type="button"
        class="row-menu"
        tabindex="-1"
        ?hidden=${!dots}
        aria-label=${textsOf(this.#i18n.adapter).actionsFor({ title })}
        id=${menu.triggerId}
        aria-haspopup="menu"
        aria-expanded=${menu.open}
        aria-controls=${menu.popupId}
        data-state=${menu.open ? 'open' : 'closed'}
        @click=${menu.toggle}
        @keydown=${menu.onTriggerKeyDown}
      >${dotsIcon()}</button></span>
    </div>`;
  }

  // The popup of the open row menu (at most one is open).
  #rowMenuPopup(): TemplateResult | typeof nothing {
    const entry = [...this.#rowMenus.values()].find(({ menu }) => menu.open);

    if (entry === undefined) {
      return nothing;
    }

    const { menu, sections } = entry;

    const sheets = this.#bottomSheets;

    return html`${menuPopup(menu, 'menu-popup', menuSections(menu, sections, this.#submenuOf), false, sheets)}${
      submenuPopups(menu, sections, this.#submenuOf, (submenu, items, item) =>
        menuPopup(
          submenu,
          'menu-popup',
          sheets
            ? html`${
              menuBack(submenu, item.label, textsOf(this.#i18n.adapter).menuBackTo({ menu: item.label }))
            }${items}`
            : items,
          false,
          sheets,
        ))
    }`;
  }

  // The submenu of an item with a `menu` (`MenuItem`) in the menu `parent`: at the item, on its right; a choice closes
  // the whole menu.
  readonly #submenuOf: SubmenuOf = (parent, item) => {
    const key = `${parent.triggerId}:${item.id}`;
    const options = {
      placement: 'right-start' as const,
      anchor: '.menu-item',
      parent,
      onSelect: (value: string) => {
        parent.root.close(true);
        selectMenuItem(item.menu ?? [], value);
        this.requestUpdate();
      },
    };
    let submenu = this.#submenus.get(key);

    if (submenu === undefined) {
      submenu = new Menu(this, `${this.#id}-submenu${++this.#rowMenuCount}`, options);
      this.#submenus.set(key, submenu);
    }

    submenu.options = options;

    return submenu;
  };

  // A plain click (no modifier, the main button) fires `navigate`; canceled, the browser does not follow the link.
  #click(event: MouseEvent, item: NavTreeItem): void {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    const detail: NavTreeNavigateDetail = { id: item.id, href: item.href };
    const go = this.dispatchEvent(
      new CustomEvent('navigate', { detail, bubbles: true, composed: true, cancelable: true }),
    );

    if (!go) {
      event.preventDefault();
    }
  }

  // Up and Down (Home, End) move between the links and the toggles that are shown. At an end the key is left alone (not
  // prevented), so a host can go on (the cockpit: to its next tree).
  readonly #onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      this.#onSideKey(event);
      return;
    }

    const targets = [...this.renderRoot.querySelectorAll<HTMLElement>('.item, button:not(.row-menu, .row-action)')]
      .filter((
        target,
      ) => target.offsetParent !== null && target.closest('[inert]') === null);
    const index = targets.indexOf(event.composedPath()[0] as HTMLElement);
    const next = ({
      ArrowDown: targets[index + 1],
      ArrowUp: targets[index - 1],
      Home: targets[0],
      End: targets.at(-1),
    } as Record<string, HTMLElement | undefined>)[event.key];

    if (index >= 0 && next !== undefined && next !== targets[index]) {
      event.preventDefault();
      next.focus();
    }
  };

  // Right and Left, as in a tree (in a right-to-left page the other way round): on a closed group or folder Right opens
  // it, Left goes to its parent's toggle; on an open one Right goes to its first item, Left closes it; on an item Left
  // goes to its group's or folder's toggle.
  #onSideKey(event: KeyboardEvent): void {
    const target = event.composedPath()[0];

    if (!(target instanceof HTMLElement) || !this.renderRoot.contains(target)) {
      return;
    }

    const rtl = getComputedStyle(this).direction === 'rtl';
    const inward = (event.key === 'ArrowRight') !== rtl;
    // The toggle of the group or folder around an element: the one before its items' box (in a row with a menu, that
    // row's). A toggle's items' box: the one after it (after its row).
    const toggleOf = (element: Element | null | undefined) =>
      element?.classList.contains('row') ? element.querySelector<HTMLElement>('.subgroup-trigger') : element as
        | HTMLElement
        | null
        | undefined;
    const parentToggle = (element: HTMLElement) =>
      toggleOf(element.parentElement?.closest('.collapse')?.previousElementSibling);
    const collapseOf = (toggle: HTMLElement) =>
      (toggle.parentElement?.classList.contains('row') ? toggle.parentElement : toggle).nextElementSibling;
    const isToggle = target.matches('.group-trigger, .subgroup-trigger');
    let next: HTMLElement | null | undefined;

    if (isToggle) {
      const open = target.getAttribute('aria-expanded') === 'true';

      if (inward && !open) {
        target.click();
      } else if (inward) {
        next = collapseOf(target)?.querySelector<HTMLElement>('.item, button:not(.row-menu, .row-action)');
      } else if (open) {
        target.click();
      } else {
        next = parentToggle(target);
      }
    } else if (target.matches('.item') && !inward) {
      next = parentToggle(target);
    } else {
      return;
    }

    event.preventDefault();
    next?.focus();
  }

  // Whether the slots `top` and `bottom` have content (an element, or text that is not only white space): their room
  // only then.
  #slotChange(event: Event): void {
    const slot = event.target as HTMLSlotElement;
    const filled = slot.assignedNodes().some((node) =>
      node.nodeType === Node.ELEMENT_NODE || (node.textContent ?? '').trim() !== ''
    );

    if (filled !== (slot.name === 'top' ? this.#hasTop : this.#hasBottom)) {
      if (slot.name === 'top') {
        this.#hasTop = filled;
      } else {
        this.#hasBottom = filled;
      }

      this.requestUpdate();
    }
  }

  // The fixed parts (the slot `top`, the group select; the slot `bottom`) around the list, which scrolls when the host
  // gives the tree a height.
  protected override render(): TemplateResult {
    this.#renderedRows = new Set();

    const { select, tree } = this.#content();

    return html`<div class="layout" @keydown=${this.#onKeyDown}>
      <div class="top" ?hidden=${!this.#hasTop}><slot name="top" @slotchange=${this.#slotChange}></slot></div>
      ${select}
      <div class="scroll" ?data-embedded=${this.#embedded}>${tree}</div>
      <div class="bottom" ?hidden=${!this.#hasBottom}><slot name="bottom" @slotchange=${this.#slotChange}></slot></div>
    </div>${this.#rowMenuPopup()}`;
  }

  #content(): { select: TemplateResult | typeof nothing; tree: TemplateResult } {
    const other = textsOf(this.#i18n.adapter).navTreeOther;
    const groups = groupsOf(this.items);
    const activeGroup = this.items.find((item) => item.id === this.active)?.group ?? '';

    // One group at a time: the select on top, the chosen group's items below it (without its heading).
    if (this.groupDisplay === 'select' && groups.length > 1) {
      const chosen = groups.find((group) => group.name === this.#choices.chosen) ?? groups[0]!;

      return {
        select: this.#groupSelect(groups, chosen, other),
        tree: html`<div class="tree">
          <section class="section"><ul class="list">${this.#folders(chosen)}</ul></section>
        </div>`,
      };
    }

    return {
      select: nothing,
      tree: html`<div class="tree">${
        groups.map((group) => {
          const label = group.name === '' ? (groups.length > 1 && this.collapsibleGroups ? other : '') : group.name;
          const list = this.#folders(group);

          if (!this.collapsibleGroups || label === '') {
            return html`<section class="section">
            ${label === '' ? html`<hr class="section-rule" />` : html`<h2 class="section-label">${label}</h2>`}
            <ul class="list">${list}</ul>
          </section>`;
          }

          const open = this.#choices.open[group.name]
            ?? (this.items.length <= MANY || group.name === activeGroup || group.name === '');

          return html`<div class="group">
          <button type="button" class="group-trigger" aria-expanded=${open} @click=${() =>
            this.#setOpen(group.name, !open)}>
            ${chevron()}
            <span class="group-name">${label}</span>
            <span class="group-count">${group.items.length}</span>
          </button>
          ${collapse(open, html`<ul class="list">${list}</ul>`)}
        </div>`;
        })
      }</div>`,
    };
  }

  // The select of `group-display="select"`: the chosen group and its count; its list all groups with theirs.
  #groupSelect(groups: readonly Group<NavTreeItem>[], chosen: Group<NavTreeItem>, other: string): TemplateResult {
    const menu = this.#select;
    const labelOf = (group: Group<NavTreeItem>) => (group.name === '' ? other : group.name);

    menu.options = {
      ...menu.options,
      selected: () => chosen.name,
      onSelect: (name) => this.#choose(name),
    };

    return html`
      <button
        type="button"
        class="group-select"
        aria-label=${textsOf(this.#i18n.adapter).group}
        id=${menu.triggerId}
        aria-haspopup="listbox"
        aria-expanded=${menu.open}
        aria-controls=${menu.popupId}
        data-state=${menu.open ? 'open' : 'closed'}
        @click=${menu.toggle}
        @keydown=${menu.onTriggerKeyDown}
      >
        <span class="group-select-value">${labelOf(chosen)}</span>
        <span class="group-count">${chosen.items.length}</span>
        <span class="group-select-icon">${selectorIcon()}</span>
      </button>
      ${
      menuPopup(
        menu,
        'select-popup',
        html`<div class="select-list">${
          groups.map((group) => {
            const selected = group.name === chosen.name;

            return html`<div
              class="select-item"
              role="option"
              aria-selected=${selected}
              id=${menu.itemId(group.name)}
              data-value=${group.name}
              ?data-highlighted=${menu.highlighted === group.name}
            >
              <span class="select-indicator" ?hidden=${!selected}>${checkIcon()}</span>
              <span class="select-item-text">${labelOf(group)}</span>
              <span class="select-item-count">${group.items.length}</span>
            </div>`;
          })
        }</div>`,
        true,
      )
    }
    `;
  }

  // The items of a group: those without a folder, then each folder (collapsible, open by default) with its items.
  #folders(group: Group<NavTreeItem>): TemplateResult[] {
    const { loose, subgroups } = subgroupsOf(group.items);

    return [
      ...loose.map((item) => html`<li>${this.#item(item)}</li>`),
      ...subgroups.map((folder) => {
        const key = `${group.name}/${folder.name}`;
        const open = this.#choices.open[key] ?? true;
        const { icon, menu } = this.#folder(group.name, folder.name) ?? {};
        const toggle = html`<button type="button" class="subgroup-trigger" aria-expanded=${open} @click=${() =>
          this.#setOpen(key, !open)}>
            ${chevron()}
            ${
          icon === undefined ? nothing : html`<span class="group-icon" aria-hidden="true">${unsafeHTML(icon)}</span>`
        }
            <span class="subgroup-name">${folder.name}</span>
            <span class="subgroup-count">${folder.items.length}</span>
          </button>`;

        return html`<li>
          ${hasMenu(menu) ? this.#row(this.#rowMenu(`folder:${key}`, menu), menu, folder.name, toggle) : toggle}
          ${
          collapse(
            open,
            html`<ul class="list subgroup-list">${folder.items.map((item) => html`<li>${this.#item(item)}</li>`)}</ul>`,
          )
        }
        </li>`;
      }),
    ];
  }

  #item(item: NavTreeItem): TemplateResult {
    const link = this.#link(item);

    return hasMenu(item.menu)
      ? this.#row(this.#rowMenu(`item:${item.id}`, item.menu), item.menu, item.title, link)
      : link;
  }

  #link(item: NavTreeItem): TemplateResult {
    return html`<a
      class="item"
      href=${item.href}
      aria-current=${ifDefined(item.id === this.active ? 'page' : undefined)}
      title=${ifDefined(item.description)}
      @click=${(event: MouseEvent) => this.#click(event, item)}
    >${
      item.icon === undefined ? nothing : html`<span class="tile" aria-hidden="true">${unsafeHTML(item.icon)}</span>`
    }<span class="item-title">${item.title}</span>${
      this.marked.includes(item.id) ? html`<span class="dot" aria-hidden="true"></span>` : nothing
    }${badge(item.badge)}</a>`;
  }
}

// Tabler's `chevron-right` (MIT): turned down while open.
// The items of a group or a folder, sliding open and closed (`.collapse`, a grid row from `0fr` to `1fr`); closed, not
// reachable (`inert`) and hidden from assistive technology.
const collapse = (open: boolean, content: TemplateResult) =>
  html`<div class="collapse" ?data-open=${open} ?inert=${!open} aria-hidden=${open ? 'false' : 'true'}>
    <div class="collapse-inner">${content}</div>
  </div>`;

const chevron = () =>
  html`<svg class="chevron" viewBox="0 0 24 24" aria-hidden="true">${svg`<path d="m9 6 6 6-6 6" />`}</svg>`;

// Internal, not part of the public API: a tree inside the cockpit. Its list is no scroll area (the cockpit's sidebar
// scrolls), and one object of choices for its trees (the sidebar's, its sheet's, "Recent"), so a folder opened in one
// is open in the others, also in a tree made again (another layout).
function embedNavTree(tree: Element, choices: NavTreeChoices, bottomSheets = false): void {
  if (tree instanceof NavTreeElementBase) {
    tree[embed](choices, bottomSheets);
  }
}
