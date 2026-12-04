import type { TemplateResult } from 'lit';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { html as staticHtml, unsafeStatic } from 'lit/static-html.js';

import type { Group } from '../core/groups.js';
import { groupsOf, subgroupsOf } from '../core/groups.js';
import type { Texts } from '../core/texts.js';
import type { CockpitTheme, NavItem, NavTreeItem, NavTreeNavigateDetail } from '../index.js';
import { badge, badgeDot, badgeLabel } from './badge.js';
import type { CockpitContext, CockpitHost } from './cockpit-context.js';
import { shortcutLabel } from './cockpit-palette.js';
import {
  checkIcon,
  closeIcon,
  gridIcon,
  groupIcon,
  initialsIcon,
  itemIcon,
  searchIcon,
  selectorIcon,
} from './icons.js';
import { Menu } from './menu.js';

export { Sidebar };

// The sidebar adapts to the number of items: above `MANY` the rail shows only the recent items and the open one.
const MANY = 30;
// The icons of the sidebar: white strokes in the dark sidebar (`sidebarIcon` of `themeValues()`), for the nav tree.
const SIDEBAR_ICON_COLOR = 'light-dark(#1f2328, #fff)';
// The sidebar's width when resized: between these, in px.
const MIN_WIDTH = 200;
const MAX_WIDTH = 420;

// An item's accessible name where only its badge's dot shows (the rail): its title, then what the badge says.
const withBadge = (item: NavItem) => {
  const label = badgeLabel(item.badge);

  return label === '' ? item.title : `${item.title}, ${label}`;
};

const clamp = (value: number) => Math.round(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, value)));

// The sidebar: the brand, the search button, the navigation (the nav trees; in the rail icons and flyouts), the
// group select, the resize handle; collapsed to the rail by the user.
class Sidebar {
  readonly #host: CockpitHost;
  readonly #cockpit: CockpitContext;
  // The nav tree's theme, made from the cockpit's (`#treeTheme`).
  #navTreeTheme: { of: CockpitTheme; theme: CockpitTheme } | undefined;
  // The nav tree's tag (the expanded sidebar's items, the sheet's): internal, once per cockpit class.
  readonly #navTreeTag: string;
  // Collapsed to the rail by the user.
  #collapsed = false;
  // The width the user resized it to; none: the theme's.
  #width: number | undefined;
  #resizing = false;
  // The group of the select (`groupDisplay: 'select'`): the open item's, and the user may look into another one.
  #selectedGroup: string | undefined;

  constructor(host: CockpitHost, cockpit: CockpitContext, navTreeTag: string) {
    this.#host = host;
    this.#cockpit = cockpit;
    this.#navTreeTag = navTreeTag;
  }

  get collapsed(): boolean {
    return this.#collapsed;
  }

  get width(): number | undefined {
    return this.#width;
  }

  get resizing(): boolean {
    return this.#resizing;
  }

  // The group select shows the group `name` (the open item's).
  showGroup(name: string): void {
    this.#selectedGroup = name;
  }

  toggleCollapsed = () => {
    this.#collapsed = !this.#collapsed;
    this.#host.requestUpdate();
  };

  // `sheet`: in the bottom bar's sheet (the whole sidebar, without its resize handle and toggle; a close button in
  // place of the search, which the bottom bar has).
  render(texts: Texts, rail: boolean, sheet = false): TemplateResult {
    return html`<aside class="sidebar">
            ${rail || sheet ? nothing : this.#resizeHandle(texts)}
            <div class="brand">
              ${this.brand(texts, sheet ? undefined : rail)}
              ${
      sheet
        ? html`${
          this.#cockpit.searchable && this.#cockpit.layout.phoneTop ? this.searchButton(texts, false) : nothing
        }<button
              type="button"
              class="search-button sheet-close"
              aria-label=${texts.closeSheet}
              @click=${this.#cockpit.bottomBar.close}
            >${closeIcon()}</button>`
        : this.#cockpit.searchable && !rail
        ? this.searchButton(texts, rail)
        : nothing
    }
            </div>
            ${this.#cockpit.searchable && rail ? this.searchButton(texts, rail) : nothing} ${
      this.#navigation(texts, rail)
    }
            <div class="sidebar-end"><slot name="sidebar-end"></slot></div>
            ${this.#host.user === null ? nothing : this.#cockpit.footer.userRow(texts, rail, this.#host.user)}
            ${this.#cockpit.footer.render(texts, rail)}
          </aside>`;
  }

  // The logo (the slot `logo`), the title and the subtitle. With a start page (`startPage`), the logo is a button that
  // opens it, in every layout (only a pointer, no tooltip). Else, in the sidebar (not when it is always a rail, below
  // 768px), the logo is a button that toggles the sidebar, like the footer's toggle.
  brand(texts: Texts, rail?: boolean): TemplateResult {
    const logo = html`<slot name="logo"><span class="brand-logo" aria-hidden="true">${gridIcon()}</span></slot>`;
    const label = rail ? texts.sidebarExpand : texts.sidebarCollapse;

    return html`${
      this.#host.startPage
        ? html`<button type="button" class="brand-start-page" aria-label=${texts.startPage} @click=${() =>
          this.#cockpit.openStartPage()}>${logo}</button>`
        : rail === undefined || this.#cockpit.layout.narrow
        ? logo
        : html`<button
          type="button"
          class="brand-toggle"
          aria-label=${label}
          aria-expanded=${!rail}
          data-tip=${label}
          data-tip-side=${rail ? 'right' : 'bottom'}
          @click=${this.toggleCollapsed}
        >${logo}</button>`
    }
      <span class="brand-text">
        <span class="brand-title">${this.#host.headline || texts.navigation}</span>
        ${this.#host.subheadline === '' ? nothing : html`<span class="brand-subtitle">${this.#host.subheadline}</span>`}
      </span>`;
  }

  // The search: an icon button with a tooltip ("Search items (Ctrl K)"); next to the title, or below the logo in the rail.
  searchButton(texts: Texts, rail: boolean): TemplateResult {
    return html`<button
      type="button"
      class="search-button"
      aria-label=${texts.search}
      data-tip="${texts.search} (${shortcutLabel()})"
      data-tip-side=${rail ? 'right' : 'bottom'}
      @click=${this.#cockpit.palette.open}
    >${searchIcon()}</button>`;
  }

  // The handle on the sidebar's right edge: drag it to resize the sidebar; Left and Right (Shift: more) do it from the
  // keyboard; a double click goes back to the default width.
  #resizeHandle(texts: Texts): TemplateResult {
    const current = () => this.#cockpit.el('.sidebar')?.getBoundingClientRect().width ?? MIN_WIDTH;
    const set = (width: number | undefined, _done: boolean) => {
      this.#width = width;
      this.#host.requestUpdate();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) {
        return;
      }

      event.preventDefault();

      const handle = event.currentTarget as HTMLElement;
      const startX = event.clientX;
      const startWidth = current();
      let last = startWidth;

      handle.setPointerCapture(event.pointerId);
      this.#resizing = true;

      const move = (moveEvent: PointerEvent) => {
        last = clamp(startWidth + moveEvent.clientX - startX);
        set(last, false);
      };
      const up = () => {
        handle.removeEventListener('pointermove', move);
        handle.removeEventListener('pointerup', up);
        handle.removeEventListener('pointercancel', up);
        this.#resizing = false;
        set(last, true);
      };

      handle.addEventListener('pointermove', move);
      handle.addEventListener('pointerup', up);
      handle.addEventListener('pointercancel', up);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const step = event.shiftKey ? 48 : 16;
      const delta = ({ ArrowLeft: -step, ArrowRight: step } as Record<string, number | undefined>)[event.key];

      if (delta !== undefined) {
        event.preventDefault();
        set(clamp(current() + delta), true);
      }
    };

    return html`<div
      class="resize-handle"
      role="separator"
      aria-orientation="vertical"
      aria-label=${texts.sidebarResize}
      aria-valuemin=${MIN_WIDTH}
      aria-valuemax=${MAX_WIDTH}
      aria-valuenow=${ifDefined(this.#width)}
      tabindex="0"
      @pointerdown=${onPointerDown}
      @keydown=${onKeyDown}
      @dblclick=${() => set(undefined, true)}
    ></div>`;
  }

  // Up and Down move between the buttons of the navigation, Home and End to the first and the last.
  readonly #onNavKeyDown = (event: KeyboardEvent) => {
    // A nav tree moves inside itself (it prevents the key); at its ends the key comes here, to go on to the next one.
    if (event.defaultPrevented) {
      return;
    }

    const nav = event.currentTarget as HTMLElement;
    const buttons = [...nav.querySelectorAll<HTMLElement>('button, .nav-tree')]
      .flatMap((target) =>
        target.classList.contains('nav-tree')
          ? [...(target.shadowRoot?.querySelectorAll<HTMLElement>('.item, button') ?? [])]
          : [target]
      )
      .filter((button) => button.offsetParent !== null && button.closest('[inert]') === null);
    const index = buttons.indexOf(event.composedPath()[0] as HTMLElement);
    const next = ({
      ArrowDown: buttons[index + 1],
      ArrowUp: buttons[index - 1],
      Home: buttons[0],
      End: buttons.at(-1),
    } as Record<string, HTMLElement | undefined>)[event.key];

    if (index >= 0 && next !== undefined) {
      event.preventDefault();
      next.focus();
    }
  };

  #item(item: NavItem, rail: boolean): TemplateResult {
    const current = item.id === this.#cockpit.active;
    return html`<button
      type="button"
      class="item"
      aria-current=${ifDefined(current ? 'page' : undefined)}
      aria-label=${ifDefined(rail ? withBadge(item) : undefined)}
      title=${ifDefined(rail ? undefined : item.description)}
      data-tip=${ifDefined(rail ? item.title : undefined)}
      @click=${() => this.#host.open(item.id)}
    >${this.#iconAndTitle(item, rail, html`<span class="item-title">${item.title}</span>`)}</button>`;
  }

  // An item's icon and title. With the taskbar, an open item (one of its tasks) gets a dot, like the open one in the
  // search panel: right after its title (the end of the row is kept for its badge); in the rail (`rail`: no titles, the
  // framed initials without an icon) on the corner of its icon, its badge's dot on the other corner. `framed`: the framed initials without an icon (the flyouts).
  #iconAndTitle(item: NavItem, rail: boolean, title: unknown, framed = false): TemplateResult {
    const dot = this.#host.taskbar && this.#cockpit.opened.includes(item.id)
      ? html`<span class="running-dot" aria-hidden="true"></span>`
      : nothing;

    return rail
      ? html`${itemIcon(item, 'framed', html`${dot}${badgeDot(item.badge)}`)}${title}`
      : html`${itemIcon(item, framed ? 'framed' : false)}${title}${dot}${badge(item.badge)}`;
  }

  #section(label: string, items: TemplateResult[]): TemplateResult {
    return html`<section class="section">
      ${label === '' ? html`<hr class="section-rule" />` : html`<h2 class="section-label">${label}</h2>`}
      <ul class="list">${items}</ul>
    </section>`;
  }

  // The items of a group in the rail: the items without a subgroup as icons, each subgroup as one button with a flyout.
  // (The expanded sidebar's tree is the nav tree: `#navTree`.)
  #railTree(group: Group): TemplateResult[] {
    const { loose, subgroups } = subgroupsOf(group.items);

    return [
      ...loose.map((item) => html`<li>${this.#item(item, true)}</li>`),
      ...subgroups.map((subgroup) =>
        html`<li>${
          this.#flyout(
            `sub:${group.name}/${subgroup.name}`,
            { name: subgroup.name, items: subgroup.items.map(({ subgroup: _subgroup, ...item }) => item) },
            subgroup.name,
            this.#cockpit.subgroupIcon(group.name, subgroup.name),
          )
        }</li>`
      ),
    ];
  }

  // The nav tree of the expanded sidebar and the sheet (an internal element, `navTreeTagFor`): the items as links
  // (`#<id>`); a click opens the item (`open()`: its history entry), the link itself is not followed. The open items
  // (with the taskbar) are marked.
  #navTree(items: readonly NavItem[], collapsibleGroups: boolean): TemplateResult {
    const tag = unsafeStatic(this.#navTreeTag);
    const treeItems = items.map((item): NavTreeItem => ({
      id: item.id,
      title: item.title,
      href: `#${item.id}`,
      ...(item.icon === undefined ? {} : { icon: item.icon }),
      ...(item.description === undefined ? {} : { description: item.description }),
      ...(item.group === undefined ? {} : { group: item.group }),
      ...(item.subgroup === undefined ? {} : { subgroup: item.subgroup }),
      ...(item.menu === undefined ? {} : { menu: item.menu }),
      ...(item.badge === undefined ? {} : { badge: item.badge }),
    }));

    return staticHtml`<${tag}
      class="nav-tree"
      .items=${treeItems}
      .groups=${this.#host.groups}
      .active=${this.#cockpit.active ?? ''}
      .marked=${this.#host.taskbar ? this.#cockpit.opened : []}
      .collapsibleGroups=${collapsibleGroups}
      .density=${this.#host.density}
      .theme=${this.#treeTheme()}
      @navigate=${(event: CustomEvent<NavTreeNavigateDetail>) => {
      event.preventDefault();
      this.#host.open(event.detail.id);
    }}
    ></${tag}>`;
  }

  // The nav tree's theme: the cockpit's, its icons in the sidebar's white strokes. A new object only with a new theme
  // (the tree rewrites its stylesheet for a new one).
  #treeTheme(): CockpitTheme {
    if (this.#navTreeTheme?.of !== this.#host.theme) {
      this.#navTreeTheme = {
        of: this.#host.theme,
        theme: { ...this.#host.theme, navTreeIconColor: SIDEBAR_ICON_COLOR },
      };
    }

    return this.#navTreeTheme.theme;
  }

  // The expanded sidebar (and the bottom bar's sheet) ignores pinning (it shows every item in its group anyway); the
  // rail has the pinned items (`placement`) first, as icons, not in their subgroup's flyout, then the pinned folders,
  // each its flyout button.
  #navigation(texts: Texts, rail: boolean): TemplateResult {
    const items = this.#cockpit.shownItems;
    const many = this.#cockpit.many;
    const groups = groupsOf(rail ? this.#cockpit.groupedItems : items);
    const pinned = rail
      ? [
        ...this.#cockpit.pinnedItems.map((item) => html`<li>${this.#item(item, rail)}</li>`),
        ...this.#cockpit.pinnedFolders.map(({ parent, group }) =>
          html`<li>${
            this.#flyout(
              `sub:${parent}/${group.name}`,
              { name: group.name, items: group.items.map(({ subgroup: _subgroup, ...item }) => item) },
              group.name,
              this.#cockpit.subgroupIcon(parent, group.name),
            )
          }</li>`
        ),
      ]
      : [];
    const nav = (content: unknown) =>
      html`<nav class="nav" aria-label=${texts.navigation} @keydown=${this.#onNavKeyDown}>${
        pinned.length > 0 ? this.#section('', pinned) : nothing
      }${content}</nav>`;

    // The rail of many items: the structure of the sidebar without the headings (a group has no icon): the items as
    // icons, each subgroup as one button with a flyout, a rule between the groups. Above `MANY` items it would be too
    // long: the recent items and the open one (the search finds the rest).
    if (rail && many) {
      if (items.length <= MANY) {
        return nav(
          html`<ul class="list">${
            groups.map((group, index) =>
              html`${index === 0 ? nothing : html`<li><hr class="section-rule" /></li>`}${this.#railTree(group)}`
            )
          }</ul>`,
        );
      }

      const shown = this.#cockpit.recentItems.filter((item) => item.placement !== 'pinned');
      const active = this.#cockpit.itemOf(this.#cockpit.active);

      if (active !== undefined && !shown.some((item) => item.id === active.id)) {
        shown.unshift(active);
      }

      return nav(html`<ul class="list">${shown.map((item) => html`<li>${this.#item(item, rail)}</li>`)}</ul>`);
    }

    // The rail of a few items: each group a section without a heading (a rule between them).
    if (rail) {
      return nav(html`${groups.map((group) => this.#section('', this.#railTree(group)))}`);
    }

    // One group at a time: the select on top, the items of the chosen group below it (without its heading).
    if (this.#host.groupDisplay === 'select' && groups.length > 1) {
      const group = groups.find((candidate) => candidate.name === this.#selectedGroup) ?? groups[0];

      return html`${this.#groupSelect(texts, groups, group?.name ?? '')}
      ${
        nav(group === undefined ? nothing : this.#navTree(group.items.map(({ group: _group, ...item }) => item), false))
      }`;
    }

    // With many items, "Recent" first: a nav tree of its own, its items under one heading (without their folders).
    const recent = many ? this.#cockpit.recentItems : [];

    return nav(html`${
      recent.length === 0
        ? nothing
        : this.#navTree(recent.map(({ subgroup: _subgroup, ...item }) => ({ ...item, group: texts.recent })), false)
    }${this.#navTree(items, many && this.#host.collapsibleGroups !== 'never')}`);
  }

  // A group (or a subgroup) in the rail: its button (its name as the tooltip), and a panel with its items (the items
  // without a subgroup first, then each subgroup with its name as a heading), at the button, touching the sidebar.
  #flyout(key: string, group: Group, label: string, icon: string | undefined): TemplateResult {
    const menu: Menu = this.#cockpit.menus.menu(key, {
      placement: 'right-start',
      edge: '.sidebar',
      openChild: (id) => this.#cockpit.menus.openChild(menu, id),
      onSelect: (id) => this.#host.open(id),
    });
    const { loose, subgroups } = subgroupsOf(group.items);
    const current = group.items.some((item) => item.id === this.#cockpit.active);
    // Icons only on the items, not on the headings: an item without one gets its framed initials.
    const entry = (item: NavItem) =>
      html`<div
        class="flyout-item"
        role="menuitem"
        id=${menu.itemId(item.id)}
        data-value=${item.id}
        ?data-highlighted=${menu.highlighted === item.id}
        ?data-current=${item.id === this.#cockpit.active}
      >${this.#iconAndTitle(item, false, item.title, true)}${
        this.#cockpit.menus.childMenuButton(this.#cockpit.menus.childMenu(menu, item))
      }</div>`;

    return html`
      <button
        type="button"
        class="item"
        aria-label=${label}
        aria-current=${ifDefined(current ? 'true' : undefined)}
        data-tip=${label}
        id=${menu.triggerId}
        aria-haspopup="menu"
        aria-expanded=${menu.open}
        aria-controls=${menu.popupId}
        data-state=${menu.open ? 'open' : 'closed'}
        @click=${menu.toggle}
        @keydown=${menu.onTriggerKeyDown}
      >${
      icon === undefined ? html`<span class="tile" aria-hidden="true">${initialsIcon(label)}</span>` : groupIcon(icon)
    }</button>
      ${
      this.#cockpit.menus.popup(
        menu,
        { class: 'flyout' },
        html`<div class="flyout-title">${label}</div>
          ${loose.map(entry)}
          ${
          subgroups.map((subgroup, index) => {
            const labelId = `${menu.popupId}-group-${index}`;

            return html`<div role="group" aria-labelledby=${labelId}>
              <div class="flyout-label" id=${labelId}>${subgroup.name}</div>
              ${subgroup.items.map(entry)}
            </div>`;
          })
        }`,
      )
    }${this.#cockpit.menus.childMenuPopups(menu, group.items)}
    `;
  }

  // A `Menu` as a list to choose from (`listbox`): it opens at the chosen group.
  #groupSelect(texts: Texts, groups: Group[], value: string): TemplateResult {
    const menu = this.#cockpit.menus.menu('group-select', {
      placement: 'bottom-start',
      sameWidth: true,
      selected: () => value,
      onSelect: (next) => {
        this.#selectedGroup = next;
        this.#host.requestUpdate();
      },
    });
    const current = groups.find((group) => group.name === value);

    return html`
      <button
        type="button"
        class="group-select"
        aria-label=${texts.group}
        id=${menu.triggerId}
        aria-haspopup="listbox"
        aria-expanded=${menu.open}
        aria-controls=${menu.popupId}
        data-state=${menu.open ? 'open' : 'closed'}
        @click=${menu.toggle}
        @keydown=${menu.onTriggerKeyDown}
      >
        <span class="group-select-value">${current === undefined ? '' : this.#cockpit.labelOf(current)}</span>
        ${current === undefined ? nothing : html`<span class="group-count">${current.items.length}</span>`}
        <span class="group-select-icon">${selectorIcon()}</span>
      </button>
      ${
      this.#cockpit.menus.popup(
        menu,
        { class: 'select-popup', listbox: true },
        html`<div class="select-list">${
          groups.map((group) => {
            const selected = group.name === value;

            return html`<div
              class="select-item"
              role="option"
              aria-selected=${selected}
              id=${menu.itemId(group.name)}
              data-value=${group.name}
              ?data-highlighted=${menu.highlighted === group.name}
            >
              <span class="select-indicator" ?hidden=${!selected}>${checkIcon()}</span>
              <span class="select-item-text">${this.#cockpit.labelOf(group)}</span>
              <span class="select-item-count">${group.items.length}</span>
            </div>`;
          })
        }</div>`,
      )
    }
    `;
  }
}
