import type { TemplateResult } from 'lit';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

import type { Group } from '../core/groups.js';
import { groupsOf, subgroupsOf } from '../core/groups.js';
import type { Texts } from '../core/texts.js';
import type { NavItem, SignedInUser } from '../index.js';
import { badge } from './badge.js';
import type { CockpitContext, CockpitHost } from './cockpit-context.js';
import { shortcutLabel } from './cockpit-palette.js';
import { chevronIcon, initialsOf, itemIcon, selectorIcon } from './icons.js';
import { Menu } from './menu.js';
import { hasMenu, sectionsOf } from './menu-templates.js';

export type { Entry };
export { entryKey, Topbar };

// An entry of the topbar's line: an item, a group (with more than one group, or with pinned items: a two-pane menu), or
// a subgroup (a dropdown of its items).
type Entry =
  | { kind: 'item'; item: NavItem }
  | { kind: 'group'; group: Group }
  | { kind: 'subgroup'; parent: string; group: Group };

// The key of an entry of the line (and of its two-pane menu).
function entryKey(entry: Entry): string {
  return entry.kind === 'item'
    ? `item:${entry.item.id}`
    : entry.kind === 'group'
    ? `group:${entry.group.name}`
    : `sub:${entry.parent}/${entry.group.name}`;
}

// Whether any of the items has an icon (a menu of them then has an icon slot).
const hasIcons = (items: readonly NavItem[]) => items.some((item) => item.icon !== undefined);

// The topbar (`nav="top"`, `top-switcher`): one line with the brand, the pinned items as tabs, the groups (two-pane
// menus) or a single group's entries, "More", the search, the footer's actions and the user.
class Topbar {
  readonly #host: CockpitHost;
  readonly #cockpit: CockpitContext;
  // How many entries of each line of the topbar do not fit (they go into its "More" menu), by the line's key.
  readonly #overflow = new Map<string, number>();

  constructor(host: CockpitHost, cockpit: CockpitContext) {
    this.#host = host;
    this.#cockpit = cockpit;
  }

  // The lines of the topbar wrap their entries into a hidden second row: those are counted, and shown in a "More" menu.
  measure(): void {
    let changed = false;

    for (const line of this.#host.renderRoot.querySelectorAll<HTMLElement>('[data-overflow]')) {
      const items = [...line.children] as HTMLElement[];
      const top = items[0]?.offsetTop ?? 0;
      const hidden = items.filter((item) => item.offsetTop > top + 1).length;
      const key = line.dataset['overflow'] ?? '';

      if ((this.#overflow.get(key) ?? 0) !== hidden) {
        this.#overflow.set(key, hidden);
        changed = true;
      }
    }

    if (changed) {
      this.#host.requestUpdate();
    }
  }

  // The topbar (`nav="top"`, one line): a dark line with the logo and the title, the pinned items (`placement`) as
  // tabs, the groups as entries, each opening a two-pane menu, and on the right the search, the footer's actions and
  // menu, and the user. With one group and no pinned items, its items (and subgroup dropdowns) are the entries. Entries
  // that do not fit go into a "More" menu at the end of the line. `top-switcher`: one dropdown in place of them.
  render(texts: Texts): TemplateResult {
    const groups = groupsOf(this.#cockpit.groupedItems);
    // The pinned items, then the pinned folders (each a dropdown of its items).
    const pinned: Entry[] = [
      ...this.#cockpit.pinnedItems.map((item) => ({ kind: 'item' as const, item })),
      ...this.#cockpit.pinnedFolders.map(({ parent, group }) => ({ kind: 'subgroup' as const, parent, group })),
    ];
    const many = groups.length > 1 || (pinned.length > 0 && groups.length > 0);
    const group = groups[0];
    const switcher = this.#cockpit.layout.switcher;
    const panes = this.#cockpit.layout.paneMenus && many;
    const top: Entry[] = [
      ...pinned,
      ...(many
        ? groups.map((candidate) => ({ kind: 'group' as const, group: candidate }))
        : group === undefined
        ? []
        : this.#entries(group)),
    ];
    const user = this.#host.user;

    return html`<header class="topbar" ?data-panes=${panes}>
      <div class="top-line">
        <div class="brand">${this.#cockpit.sidebar.brand(texts)}</div>
        ${switcher ? this.#switcherButton(texts) : nothing}
        ${
      switcher
        ? html`<div class="line"></div>`
        : html`<nav class="line" aria-label=${texts.navigation} @keydown=${this.#onLineKeyDown}>${
          this.#line('top', top, texts)
        }</nav>`
    }
        ${this.#cockpit.searchable && !switcher ? this.#cockpit.sidebar.searchButton(texts, false) : nothing} ${
      this.#cockpit.footer.render(texts, false, true)
    }
        ${user === null ? nothing : this.#topUser(texts, user)}
      </div>
      ${panes ? this.#cockpit.paneMenu.render(top, texts) : nothing}
    </header>`;
  }

  // The item switcher: the open item (its icon and title) as a dropdown button; it opens the search panel at it.
  #switcherButton(texts: Texts): TemplateResult {
    const active = this.#cockpit.itemOf(this.#cockpit.active);
    const label = `${texts.switchItem} (${shortcutLabel()})`;

    return html`<button
      type="button"
      class="switcher"
      aria-haspopup="dialog"
      aria-expanded=${this.#cockpit.palette.isOpen}
      aria-label=${active === undefined ? label : `${active.title}: ${label}`}
      data-tip=${label}
      data-tip-side="bottom"
      @click=${this.#cockpit.palette.open}
    >
      ${active === undefined ? nothing : itemIcon(active)}
      <span class="switcher-title">${active?.title ?? texts.switchItem}</span>
      ${selectorIcon()}
    </button>`;
  }

  // The entries of a group: its items without a subgroup, then its subgroups.
  #entries(group: Group): Entry[] {
    const { loose, subgroups } = subgroupsOf(group.items);

    return [
      ...loose.map((item) => ({ kind: 'item' as const, item })),
      ...subgroups.map((subgroup) => ({ kind: 'subgroup' as const, parent: group.name, group: subgroup })),
    ];
  }

  // A line of entries; Left and Right (Home, End) move between them. Those that wrap are hidden (the line is one row
  // high) and listed in the "More" menu.
  #line(key: string, entries: Entry[], texts: Texts): TemplateResult {
    const hidden = Math.min(this.#overflow.get(key) ?? 0, entries.length);

    return html`<ul class="line-list" data-overflow=${key}>${
      repeat(entries, (entry) => entryKey(entry), (entry) => html`<li>${this.#entry(entry)}</li>`)
    }</ul>
      ${hidden > 0 ? this.#lineMore(key, entries.slice(entries.length - hidden), texts) : nothing}`;
  }

  readonly #onLineKeyDown = (event: KeyboardEvent) => {
    const nav = event.currentTarget as HTMLElement;
    const list = nav.querySelector<HTMLElement>(':scope > .line-list');

    if (list === null) {
      return;
    }

    const top = (list.firstElementChild as HTMLElement | null)?.offsetTop ?? 0;
    // The entries that fit, then the "More" button after the list.
    const buttons = [
      ...[...list.querySelectorAll<HTMLButtonElement>(':scope > li')].filter((item) => item.offsetTop <= top + 1)
        .map((item) => item.querySelector<HTMLButtonElement>('.tab')),
      nav.querySelector<HTMLButtonElement>(':scope > .tab--more'),
    ].filter((button) => button != null);
    const index = buttons.indexOf(event.composedPath()[0] as HTMLButtonElement);
    const next = ({
      ArrowRight: buttons[index + 1],
      ArrowLeft: buttons[index - 1],
      Home: buttons[0],
      End: buttons.at(-1),
    } as Record<string, HTMLButtonElement | undefined>)[event.key];

    if (index >= 0 && next !== undefined) {
      event.preventDefault();
      next.focus();
    }
  };

  #entry(entry: Entry): TemplateResult {
    if (entry.kind === 'item') {
      const { item } = entry;
      // Its menu (`menu`): a ⋯ button at the tab's end, in room the tab keeps for it, shown on hover and with the focus
      // in it (always on a touch screen). The right
      // click, the ContextMenu key and Shift+F10 on the tab open it too; the focus back on the tab; a click on the tab
      // still opens the item and closes the menu. A dropdown of the line, like the others.
      const menu = this.#cockpit.menus.itemMenu('tab-item', item, {
        placement: 'bottom-start',
        anchor: '.line-list > li',
        edge: '.top-line',
        focus: '.tab',
      });
      return html`<button
        type="button"
        class="tab"
        aria-current=${ifDefined(item.id === this.#cockpit.active ? 'page' : undefined)}
        title=${ifDefined(item.description)}
        ?data-menu=${menu !== undefined}
        @click=${() => {
        menu?.close();
        this.#host.open(item.id);
      }}
        @keydown=${(event: KeyboardEvent) => this.#cockpit.menus.onItemMenuKey(event, menu)}
        @contextmenu=${(event: MouseEvent) => this.#cockpit.menus.onItemContextMenu(event, menu)}
      >${itemIcon(item)}<span class="tab-title">${item.title}</span>${badge(item.badge)}</button>${
        menu === undefined || !hasMenu(item.menu)
          ? nothing
          : html`${this.#cockpit.menus.itemMenuButton(this.#cockpit.texts, item, menu, 'tab-menu')}${
            this.#cockpit.menus.sectionsPopup(menu, { class: 'menu-popup', drop: true }, item.menu)
          }`
      }`;
    }

    if (entry.kind === 'group') {
      return this.#cockpit.paneMenu.entry(entry.group);
    }

    // A subgroup: a dropdown of its items.
    const { parent, group } = entry;
    const menu: Menu = this.#cockpit.menus.menu(`tab:${parent}/${group.name}`, {
      placement: 'bottom-start',
      edge: '.top-line',
      openChild: (id) => this.#cockpit.menus.openChild(menu, id),
      onSelect: (id) => this.#host.open(id),
    });
    const current = group.items.some((item) => item.id === this.#cockpit.active);

    // No icon: a dropdown in the line is text only, like the groups.
    return html`<button
        type="button"
        class="tab tab--menu"
        aria-current=${ifDefined(current ? 'true' : undefined)}
        id=${menu.triggerId}
        aria-haspopup="menu"
        aria-expanded=${menu.open}
        aria-controls=${menu.popupId}
        data-state=${menu.open ? 'open' : 'closed'}
        @click=${menu.toggle}
        @keydown=${menu.onTriggerKeyDown}
      ><span class="tab-title">${group.name}</span>${chevronIcon()}</button>
      ${
      this.#cockpit.menus.popup(
        menu,
        { class: 'menu-popup', drop: true },
        group.items.map((item) => this.#itemMenuEntry(menu, item, hasIcons(group.items))),
      )
    }${this.#cockpit.menus.childMenuPopups(menu, group.items)}`;
  }

  // An item of a dropdown of the line; `icons`: the menu has an icon slot (some of its items have an icon), so the
  // titles stay aligned.
  #itemMenuEntry(menu: Menu, item: NavItem, icons: boolean): TemplateResult {
    const child = this.#cockpit.menus.childMenu(menu, item);

    return html`<div
      class="menu-item"
      role="menuitem"
      id=${menu.itemId(item.id)}
      data-value=${item.id}
      ?data-highlighted=${menu.highlighted === item.id}
      ?data-current=${item.id === this.#cockpit.active}
    >${
      icons
        ? html`<span class="menu-icon menu-icon--item" aria-hidden="true">${
          item.icon === undefined ? nothing : unsafeHTML(item.icon)
        }</span>`
        : nothing
    }<span class="menu-label">${item.title}</span>${this.#cockpit.menus.childMenuButton(child)}</div>`;
  }

  // The "More" menu of the line: its hidden entries (a group or a subgroup lists its items under its name).
  #lineMore(key: string, entries: Entry[], texts: Texts): TemplateResult {
    const menu: Menu = this.#cockpit.menus.menu(`more:${key}`, {
      placement: 'bottom-end',
      edge: '.top-line',
      openChild: (id) => this.#cockpit.menus.openChild(menu, id),
      onSelect: (id) => this.#host.open(id),
    });
    const current = entries.some((entry) =>
      entry.kind === 'item'
        ? entry.item.id === this.#cockpit.active
        : entry.group.items.some((item) => item.id === this.#cockpit.active)
    );
    const icons = hasIcons(entries.flatMap((entry) => entry.kind === 'item' ? [entry.item] : entry.group.items));

    return html`<button
        type="button"
        class="tab tab--more"
        aria-current=${ifDefined(current ? 'true' : undefined)}
        id=${menu.triggerId}
        aria-haspopup="menu"
        aria-expanded=${menu.open}
        aria-controls=${menu.popupId}
        data-state=${menu.open ? 'open' : 'closed'}
        @click=${menu.toggle}
        @keydown=${menu.onTriggerKeyDown}
      ><span class="tab-title">${texts.more}</span>${chevronIcon()}</button>
      ${
      this.#cockpit.menus.popup(
        menu,
        { class: 'menu-popup', drop: true },
        entries.map((entry) =>
          entry.kind === 'item'
            ? this.#itemMenuEntry(menu, entry.item, icons)
            : html`<div class="menu-group-label">${
              entry.kind === 'group' ? this.#cockpit.labelOf(entry.group) : entry.group.name
            }</div>
              ${entry.group.items.map((item) => this.#itemMenuEntry(menu, item, icons))}`
        ),
      )
    }${
      this.#cockpit.menus.childMenuPopups(
        menu,
        entries.flatMap((entry) => entry.kind === 'item' ? [entry.item] : entry.group.items),
      )
    }`;
  }

  // The user in the top line: the avatar (the name as the tooltip); with `userMenu` a button that opens it below,
  // with the name and the second line on top.
  #topUser(texts: Texts, user: SignedInUser): TemplateResult {
    const sections = this.#host.userMenu;
    const avatar = user.avatar === undefined
      ? html`<span class="avatar" aria-hidden="true">${initialsOf(user.name).toUpperCase()}</span>`
      : html`<img class="avatar" src=${user.avatar} alt="" />`;

    if (sectionsOf(sections).length === 0) {
      return html`<div class="top-user" aria-label=${user.name} data-tip=${user.name} data-tip-side="bottom">${avatar}</div>`;
    }

    const menu = this.#cockpit.menus.menu('user', {
      placement: 'bottom-end',
      edge: '.top-line',
      onSelect: (value) => this.#cockpit.menus.select(sections, value),
    });

    return html`<button
        type="button"
        class="top-user"
        aria-label="${texts.account}: ${user.name}"
        data-tip=${user.name}
        data-tip-side="bottom"
        id=${menu.triggerId}
        aria-haspopup="menu"
        aria-expanded=${menu.open}
        aria-controls=${menu.popupId}
        data-state=${menu.open ? 'open' : 'closed'}
        @click=${menu.toggle}
        @keydown=${menu.onTriggerKeyDown}
      >${avatar}</button>
      ${
      this.#cockpit.menus.sectionsPopup(
        menu,
        { class: 'menu-popup', drop: true },
        sections,
        html`<div class="menu-user">
            <span class="user-name">${user.name}</span>
            ${user.detail === undefined ? nothing : html`<span class="user-detail">${user.detail}</span>`}
          </div>
          <div class="menu-separator" role="separator"></div>`,
      )
    }`;
  }
}
