import type { TemplateResult } from 'lit';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';

import type { Group } from '../core/groups.js';
import { subgroupsOf } from '../core/groups.js';
import type { Texts } from '../core/texts.js';
import type { NavItem } from '../index.js';
import { badge } from './badge.js';
import type { CockpitContext, CockpitHost } from './cockpit-context.js';
import type { Entry } from './cockpit-topbar.js';
import { entryKey } from './cockpit-topbar.js';
import { chevronIcon, groupIcon, itemIcon } from './icons.js';
import { hasMenu } from './menu-templates.js';

export { PaneMenu };

// A pane of a two-pane menu of the topbar: a subgroup (`key` its name), or a
// group's items without a subgroup (`key` '', no heading).
type Pane = { key: string; heading?: string; icon?: string | undefined; items: readonly NavItem[] };

// The two-pane menus of the topbar (`nav="top"`): the groups in the line are its entries (`entry`), each opening a menu
// below it (`render`): its subgroups on the left, the shown one's items on the right.
class PaneMenu {
  readonly #host: CockpitHost;
  readonly #cockpit: CockpitContext;
  // The group of the top line whose two-pane menu is open (`nav="top"`), by its key (`#entryKey`).
  #openKey: string | undefined;

  // The two-pane menu: the subgroup shown in its right pane (`#paneShown`); undefined: the open item's, else the first.
  #paneShown: string | undefined;

  #paneTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(host: CockpitHost, cockpit: CockpitContext) {
    this.#host = host;
    this.#cockpit = cockpit;
  }

  // The key of the open menu's entry; none: closed.
  get openKey(): string | undefined {
    return this.#openKey;
  }

  // The disclosure pattern of site navigation (WAI): the groups in the top line are buttons (`aria-expanded`) that open
  // the group's menu. A click opens and closes; while one is open, hovering another group switches to it; Down opens it
  // and goes into it. Escape, a click outside, the focus leaving the topbar and choosing an item close it.
  entry(group: Group): TemplateResult {
    const key = entryKey({ kind: 'group', group });
    const open = this.#openKey === key;
    const current = group.items.some((item) => item.id === this.#cockpit.active);

    return html`<button
      type="button"
      class="tab tab--menu"
      data-panel-entry=${key}
      aria-expanded=${open}
      aria-controls=${`${this.#cockpit.id}-panel`}
      aria-current=${ifDefined(current ? 'true' : undefined)}
      @click=${() => this.#toggle(key)}
      @pointerenter=${(event: PointerEvent) => {
      // Switching while one is open (the mouse only: a touch is a click).
      if (event.pointerType === 'mouse' && this.#openKey !== undefined && this.#openKey !== key) {
        this.#toggle(key);
      }
    }}
      @keydown=${(event: KeyboardEvent) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        this.#toggle(key, true);
        // Its shown subgroup (the first in the document), else (one column) its first item.
        void this.#host.updateComplete.then(() =>
          this.#cockpit.el('[data-panel] .pane-tab[aria-selected="true"], [data-panel] .panel-item')?.focus()
        );
      }
    }}
    ><span class="tab-title">${this.#cockpit.labelOf(group)}</span>${chevronIcon()}</button>`;
  }

  #toggle(key: string, open = this.#openKey !== key): void {
    this.#openKey = open ? key : undefined;
    this.#paneShown = undefined;
    clearTimeout(this.#paneTimer);
    this.#host.requestUpdate();
  }

  // Closes the open two-pane menu; `focus`: back to its entry (Escape).
  close(focus = false): void {
    const key = this.#openKey;

    if (key === undefined) {
      return;
    }

    this.#openKey = undefined;
    this.#host.requestUpdate();

    if (focus) {
      this.#cockpit.el(`[data-panel-entry="${CSS.escape(key)}"]`)?.focus();
    }
  }

  // A pointer down outside the panel and its entries closes it (also on the topbar's other buttons).
  readonly onPointerDownOutside = (event: PointerEvent) => {
    if (this.#openKey === undefined) {
      return;
    }

    const path = event.composedPath();
    const inside = path.some((target) =>
      target instanceof Element && (target.hasAttribute('data-panel') || target.hasAttribute('data-panel-entry'))
    );

    if (!inside) {
      this.close();
    }
  };

  // The open entry of the top line (a group or a subgroup), if any.
  #openGroup(entries: Entry[]): Group | undefined {
    const entry = entries.find((candidate) => candidate.kind === 'group' && entryKey(candidate) === this.#openKey);

    return entry?.kind === 'group' ? entry.group : undefined;
  }

  // The panes of a group's menu: its items without a subgroup (no heading, `key` ''), then one per subgroup (its name
  // and icon).
  #panes(group: Group): Pane[] {
    const { loose, subgroups } = subgroupsOf(group.items);

    return [
      ...(loose.length > 0 ? [{ key: '', items: loose }] : []),
      ...subgroups.map((subgroup) => ({
        key: subgroup.name,
        heading: subgroup.name,
        icon: this.#cockpit.subgroupIcon(group.name, subgroup.name),
        items: subgroup.items,
      })),
    ];
  }

  // The focus has left the topbar (not to nowhere: a click on a panel's free space): the panel closes.
  readonly #onFocusOut = (event: FocusEvent) => {
    const next = event.relatedTarget as Node | null;
    const topbar = this.#cockpit.el('.topbar');

    if (next !== null && topbar !== null && !topbar.contains(next)) {
      this.close();
    }
  };

  // An item of a panel: its icon, its title (the dot of an open one, with the taskbar) and its description; with a menu
  // (`menu`), a ⋯ button at its end, its menu on the right of the row, its first entry level with it (the panel stays
  // open: the popup lies inside it).
  #item(item: NavItem, texts: Texts): TemplateResult {
    const menu = this.#cockpit.menus.itemMenu('pane', item, {
      placement: 'right-start',
      anchor: '.panel-row',
      focus: '.panel-item',
    });

    return html`<li
      class="panel-row"
      ?data-menu=${menu !== undefined}
      @keydown=${(event: KeyboardEvent) => this.#cockpit.menus.onItemMenuKey(event, menu)}
      @contextmenu=${(event: MouseEvent) => this.#cockpit.menus.onItemContextMenu(event, menu)}
    ><button
      type="button"
      class="panel-item"
      aria-current=${ifDefined(item.id === this.#cockpit.active ? 'page' : undefined)}
      @click=${() => this.#host.open(item.id)}
    >${itemIcon(item)}<span class="panel-text"><span class="panel-title">${item.title}${
      this.#host.taskbar && this.#cockpit.opened.includes(item.id)
        ? html`<span class="running-dot" aria-hidden="true"></span>`
        : nothing
    }</span>${
      item.description === undefined ? nothing : html`<span class="panel-description">${item.description}</span>`
    }</span>${badge(item.badge)}</button>${
      menu === undefined || !hasMenu(item.menu)
        ? nothing
        : html`${this.#cockpit.menus.itemMenuButton(texts, item, menu, 'panel-item-menu')}${
          this.#cockpit.menus.sectionsPopup(menu, { class: 'menu-popup', nested: true }, item.menu)
        }`
    }</li>`;
  }

  #heading(column: Pane): TemplateResult | typeof nothing {
    return column.heading === undefined
      ? nothing
      : html`<h3 class="panel-heading">${groupIcon(column.icon)}<span>${column.heading}</span></h3>`;
  }

  // The menu of the open group, below its entry: on the left its subgroups (its items without a subgroup first, as
  // "General"), on the right the items of the shown one, with their descriptions. The left pane is a vertical tablist,
  // the right one its tabpanel; all right panes lie in one grid cell (the hidden ones invisible), so the menu keeps its
  // height while switching. A group of one column (e.g. one subgroup): only the right pane, with its heading.
  render(entries: Entry[], texts: Texts): TemplateResult {
    const group = this.#openGroup(entries);
    const id = `${this.#cockpit.id}-panel`;

    if (group === undefined) {
      return html`<div class="pane-menu" id=${id} data-panel hidden></div>`;
    }

    const columns = this.#panes(group);
    const activeColumn = columns.find((column) => column.items.some((item) => item.id === this.#cockpit.active));
    const shown = columns.find((column) => column.key === this.#paneShown) ?? activeColumn ?? columns[0];
    const single = columns.length === 1;
    // Below its entry: the entry's left edge, from the topbar's (the menu's containing block).
    const left =
      (this.#cockpit.el(`[data-panel-entry="${CSS.escape(this.#openKey ?? '')}"]`)?.getBoundingClientRect().left ?? 0)
      - (this.#cockpit.el('.topbar')?.getBoundingClientRect().left ?? 0);

    return html`<div
      class="pane-menu"
      id=${id}
      data-panel
      role="group"
      aria-label=${this.#cockpit.labelOf(group)}
      ?data-single=${single}
      style=${styleMap({ left: `${left}px` })}
      @keydown=${this.#onKeyDown}
      @focusout=${this.#onFocusOut}
    >
      ${
      single
        ? nothing
        : html`<div class="pane-tabs" role="tablist" aria-orientation="vertical">${
          columns.map((column) => {
            const selected = column === shown;
            const current = column === activeColumn;

            return html`<button
              type="button"
              class="pane-tab"
              role="tab"
              id=${`${id}-tab-${column.key.replace(/[^a-z0-9]+/gi, '-')}`}
              aria-selected=${selected}
              aria-controls=${`${id}-pane`}
              tabindex=${selected ? 0 : -1}
              ?data-current=${current}
              @click=${() => this.#showPane(column.key)}
              @focus=${() => this.#showPane(column.key)}
              @pointerenter=${(event: PointerEvent) => {
              // After a moment: a mouse on its way to the right pane does not switch.
              if (event.pointerType === 'mouse') {
                clearTimeout(this.#paneTimer);
                this.#paneTimer = setTimeout(() => this.#showPane(column.key), 120);
              }
            }}
              @pointerleave=${() => clearTimeout(this.#paneTimer)}
            >${groupIcon(column.icon)}<span class="pane-tab-title">${
              column.heading ?? texts.general
            }</span>${chevronIcon()}</button>`;
          })
        }</div>`
    }
      <div class="pane-stack">${
      columns.map((column) =>
        html`<div
            class="pane"
            id=${ifDefined(column === shown ? `${id}-pane` : undefined)}
            role=${ifDefined(single ? undefined : 'tabpanel')}
            aria-labelledby=${ifDefined(single ? undefined : `${id}-tab-${column.key.replace(/[^a-z0-9]+/gi, '-')}`)}
            ?data-shown=${column === shown}
            ?inert=${column !== shown}
          >
            ${single ? this.#heading(column) : nothing}
            <ul class="panel-list">${column.items.map((item) => this.#item(item, texts))}</ul>
          </div>`
      )
    }</div>
    </div>`;
  }

  #showPane(key: string): void {
    clearTimeout(this.#paneTimer);

    if (this.#paneShown !== key) {
      this.#paneShown = key;
      this.#host.requestUpdate();
    }
  }

  // Up and Down (Home, End) in a pane (on the left they also show the subgroup); Right from the left pane to the first
  // item on the right, Left back to the shown subgroup. Escape: the element's `#onShortcut`.
  readonly #onKeyDown = (event: KeyboardEvent) => {
    const target = event.composedPath()[0] as Element;
    const tabs = [...this.#host.renderRoot.querySelectorAll<HTMLButtonElement>('.pane-tab')];
    const items = [...this.#host.renderRoot.querySelectorAll<HTMLButtonElement>('.pane[data-shown] .panel-item')];
    const inTabs = target.classList.contains('pane-tab');
    const buttons = inTabs ? tabs : items;
    const index = buttons.indexOf(target as HTMLButtonElement);

    if (index < 0) {
      return;
    }

    const selectedTab = tabs.find((tab) => tab.getAttribute('aria-selected') === 'true');
    const next = ({
      ArrowDown: buttons[index + 1],
      ArrowUp: buttons[index - 1],
      Home: buttons[0],
      End: buttons.at(-1),
      ArrowRight: inTabs ? items[0] : undefined,
      ArrowLeft: inTabs ? undefined : selectedTab,
    } as Record<string, HTMLButtonElement | undefined>)[event.key];

    if (next !== undefined) {
      event.preventDefault();
      // A tab shows its pane when focused (`@focus`); the right pane's items exist already.
      next.focus();
    }
  };
}
