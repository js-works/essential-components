import type { TemplateResult } from 'lit';
import { html, nothing } from 'lit';

import { groupsOf, subgroupsOf } from '../core/groups.js';
import { search } from '../core/search.js';
import type { Texts } from '../core/texts.js';
import type { NavItem } from '../index.js';
import { badge } from './badge.js';
import type { CockpitContext, CockpitHost } from './cockpit-context.js';
import { closeIcon, groupIcon, itemIcon, searchIcon } from './icons.js';
import { hasMenu } from './menu-templates.js';

export { StartPage };

// The start page (`startPage`): while no item is open.
class StartPage {
  readonly #host: CockpitHost;
  readonly #cockpit: CockpitContext;
  // The start page's filter (`startPage`).
  #query = '';

  constructor(host: CockpitHost, cockpit: CockpitContext) {
    this.#host = host;
    this.#cockpit = cockpit;
  }

  // The filter is empty again (an item was opened: the start page is whole next time).
  clear(): void {
    this.#query = '';
  }

  // While no item is open: the title and the subtitle, the filter, and every item as a card (its icon, title and
  // description; the dot of an open one, with the taskbar), the pinned ones first, then by folder (`#folders`). In the
  // page's scheme. No greeting. The filter hides the cards that do not match (the search panel's matching, `search()`;
  // their order stays), and the folders without one; Enter opens the first card, Escape clears it, Down goes to the
  // first card.
  render(texts: Texts): TemplateResult {
    const query = this.#query;
    const matching = new Set(search(this.#cockpit.shownItems, query).map(({ item }) => item.id));
    const sections = [
      // The pinned items (`placement`) first, without a heading.
      ...(this.#cockpit.pinnedItems.length > 0
        ? [{ label: undefined, icon: undefined, items: this.#cockpit.pinnedItems }]
        : []),
      ...this.#folders(texts),
    ]
      .map((section) => ({ ...section, items: section.items.filter((item) => matching.has(item.id)) }))
      .filter((section) => section.items.length > 0);
    const setQuery = (value: string) => {
      this.#query = value;
      this.#host.requestUpdate();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const first = sections[0]?.items[0];

      if (event.key === 'Enter' && first !== undefined) {
        event.preventDefault();
        this.#host.open(first.id);
      } else if (event.key === 'Escape' && query !== '') {
        event.preventDefault();
        event.stopPropagation();
        setQuery('');
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        this.#cockpit.el('.start-page-card')?.focus();
      }
    };

    return html`<section class="start-page" aria-label=${texts.startPage}>
      <div class="start-page-inner">
        <header class="start-page-header">
          <div class="start-page-titles">
            <h1 class="start-page-title">${this.#host.headline || texts.navigation}</h1>
            ${
      this.#host.subheadline === '' ? nothing : html`<p class="start-page-subtitle">${this.#host.subheadline}</p>`
    }
          </div>
          ${
      this.#cockpit.searchable
        ? html`<div class="start-page-search">
            ${searchIcon()}
            <input
              type="search"
              class="start-page-search-input"
              placeholder=${texts.searchPlaceholder}
              aria-label=${texts.search}
              autocomplete="off"
              spellcheck="false"
              .value=${query}
              @input=${(event: InputEvent) => setQuery((event.target as HTMLInputElement).value)}
              @keydown=${onKeyDown}
            />
            ${
          query === ''
            ? nothing
            : html`<button
                type="button"
                class="start-page-search-clear"
                aria-label=${texts.searchClear}
                data-tip=${texts.searchClear}
                data-tip-side="bottom"
                @click=${() => {
              setQuery('');
              this.#cockpit.el('.start-page-search-input')?.focus();
            }}
              >${closeIcon()}</button>`
        }
          </div>`
        : nothing
    }
        </header>
        ${
      sections.length === 0 ? html`<p class="start-page-empty" role="status">${texts.searchNoResults}</p>` : nothing
    }
        ${
      sections.map(({ label, icon, items }) =>
        html`<section class="start-page-section">
            ${
          label === undefined
            ? nothing
            : html`<h2 class="start-page-heading">${groupIcon(icon)}<span>${label}</span></h2>`
        }
            <ul class="start-page-grid">${
          items.map((item) =>
            html`<li
              class="start-page-cell"
              ?data-menu=${hasMenu(item.menu)}
              @keydown=${(event: KeyboardEvent) =>
              this.#cockpit.menus.onItemMenuKey(event, this.#cockpit.menus.find(`card:${item.id}`))}
              @contextmenu=${(event: MouseEvent) =>
              this.#cockpit.menus.onItemContextMenu(event, this.#cockpit.menus.find(`card:${item.id}`))}
            ><button type="button" class="start-page-card" @click=${() => this.#host.open(item.id)}>
                ${itemIcon(item, 'framed')}
                <span class="start-page-card-text">
                  <span class="start-page-card-title">${item.title}${
              this.#host.taskbar && this.#cockpit.opened.includes(item.id)
                ? html`<span class="running-dot" aria-hidden="true"></span>`
                : nothing
            }${badge(item.badge)}</span>
                  ${
              item.description === undefined
                ? nothing
                : html`<span class="start-page-card-description">${item.description}</span>`
            }
                </span>
              </button>${this.#cardMenu(texts, item)}</li>`
          )
        }</ul>
          </section>`
      )
    }
      </div>
    </section>`;
  }

  // The menu of a card (the item's `menu`): a ⋯ button in its top right corner, in the page's scheme, like the cards.
  #cardMenu(texts: Texts, item: NavItem): TemplateResult | typeof nothing {
    const menu = this.#cockpit.menus.itemMenu('card', item, { placement: 'bottom-end', focus: '.start-page-card' });

    return menu === undefined || !hasMenu(item.menu)
      ? nothing
      : html`${this.#cockpit.menus.itemMenuButton(texts, item, menu, 'start-page-card-menu')}${
        this.#cockpit.menus.sectionsPopup(menu, { class: 'menu-popup', page: true }, item.menu)
      }`;
  }

  // The folders of the start page, in the order of the groups: a group's items without a subgroup as one folder
  // ("General"), then its subgroups (their names and icons); the pinned and hidden items left out.
  #folders(texts: Texts): Array<{ label: string; icon: string | undefined; items: readonly NavItem[] }> {
    return groupsOf(this.#cockpit.unpinnedItems).flatMap((group) => {
      const { loose, subgroups } = subgroupsOf(group.items);

      return [...(loose.length > 0 ? [{ name: '', items: loose }] : []), ...subgroups].map((folder) => ({
        label: folder.name === '' ? texts.general : folder.name,
        icon: folder.name === '' ? undefined : this.#cockpit.subgroupIcon(group.name, folder.name),
        items: folder.items,
      }));
    });
  }
}
