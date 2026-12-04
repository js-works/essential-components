import type { TemplateResult } from 'lit';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { groupsOf, subgroupsOf } from '../core/groups.js';
import type { Match } from '../core/search.js';
import { search } from '../core/search.js';
import type { Texts } from '../core/texts.js';
import type { CockpitContext, CockpitHost } from './cockpit-context.js';
import { dialogEvents, syncDialog } from './dialogs.js';
import { closeIcon, itemIcon, searchIcon } from './icons.js';

export { Palette, shortcutLabel };

// The search's shortcut, as the tooltips show it.
const shortcutLabel = () => /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent) ? '⌘K' : 'Ctrl K';

// The search (command palette): a modal dialog with the search field, the recent items and all items by group; in
// the sidebar layout it slides in next to the rail. Also the item switcher's panel (`nav="top-switcher"`).
class Palette {
  readonly #host: CockpitHost;
  readonly #cockpit: CockpitContext;
  #open = false;
  // The search was opened with the sidebar expanded: its layer moves along while the sidebar collapses.
  #fromExpanded = false;
  // The left edge of the switcher's button, where its panel opens (px from the frame's left).
  #switcherLeft: number | undefined;

  // The search slides out (sidebar layout): its dialog stays open until the animation ends.
  #closing: ReturnType<typeof setTimeout> | undefined;

  #query = '';

  #index = 0;

  constructor(host: CockpitHost, cockpit: CockpitContext) {
    this.#host = host;
    this.#cockpit = cockpit;
  }

  get isOpen(): boolean {
    return this.#open;
  }

  get fromExpanded(): boolean {
    return this.#fromExpanded;
  }

  get switcherLeft(): number | undefined {
    return this.#switcherLeft;
  }

  // Sliding out (the sidebar layout): its dialog stays open until the animation ends.
  get isClosing(): boolean {
    return this.#closing !== undefined;
  }

  // After each render: the dialog opened or closed, the field focused.
  updated(): void {
    syncDialog(
      this.#host.renderRoot,
      '.palette-dialog',
      this.#open || this.isClosing,
      () => this.#cockpit.el('.palette-input'),
    );
  }

  // With the sidebar expanded, it collapses to the rail first, then the search slides in.
  readonly open = () => {
    if (this.#open) {
      return;
    }

    // The switcher's panel opens at its button (its left edge, from the frame's).
    this.#switcherLeft = this.#cockpit.layout.switcher
      ? Math.max(
        0,
        (this.#cockpit.el('.switcher')?.getBoundingClientRect().left ?? 0)
          - (this.#cockpit.el('.frame')?.getBoundingClientRect().left ?? 0),
      )
      : undefined;

    this.#fromExpanded = !this.#cockpit.layout.rail && !this.#cockpit.layout.topbar && !this.#cockpit.layout.mobile;
    this.closed();
    this.#cockpit.menus.closeAll();
    this.#cockpit.bottomBar.close();
    this.#cockpit.paneMenu.close();
    this.#open = true;
    this.#query = '';
    this.#index = Math.max(0, this.#cockpit.recentItems.findIndex((item) => item.id === this.#cockpit.active));
    this.#host.requestUpdate();
  };

  readonly close = () => {
    this.#open = false;

    // A fallback, in case its animation does not end (e.g. not running in a hidden tab).
    if (!this.#cockpit.layout.topbar && !this.#cockpit.layout.mobile) {
      clearTimeout(this.#closing);
      this.#closing = setTimeout(this.closed, 600);
    }

    this.#host.requestUpdate();
  };

  // The search's slide out has ended.
  readonly closed = () => {
    if (this.#closing !== undefined) {
      clearTimeout(this.#closing);
      this.#closing = undefined;
      this.#host.requestUpdate();
    }
  };

  // The search for items: a dark panel as high as the cockpit, right next to the rail (the sidebar collapses while it
  // is open), over the open item (darkened). Without a query: the recent items, then all items by group. Up and Down
  // choose, Enter opens, Escape closes. A modal dialog (`updated()`: focus inside, on the field; Escape and a pointer
  // down outside close it).
  render(texts: Texts): TemplateResult {
    // The pinned items too, in their groups; not the hidden ones.
    const items = this.#cockpit.shownItems;
    const recent = this.#cockpit.recentItems;
    const events = dialogEvents('.palette', () => this.isOpen, this.close);
    const sections: { label: string; matches: readonly Match[] }[] = this.#query.trim() !== ''
      ? [{ label: '', matches: search(items, this.#query) }]
      : [
        ...(recent.length > 0 ? [{ label: texts.recent, matches: recent.map((item) => ({ item })) }] : []),
        ...groupsOf(items).flatMap((group) => {
          const label = group.name === '' ? texts.navTreeOther : group.name;

          if (!this.#cockpit.layout.switcher) {
            return [{ label, matches: group.items.map((item) => ({ item })) }];
          }

          // The switcher's list: also by subgroup ("Group › Subgroup").
          const { loose, subgroups } = subgroupsOf(group.items);

          return [
            ...(loose.length > 0 ? [{ label, matches: loose.map((item) => ({ item })) }] : []),
            ...subgroups.map((subgroup) => ({
              label: `${label} › ${subgroup.name}`,
              matches: subgroup.items.map((item) => ({ item })),
            })),
          ];
        }),
      ];
    const flat = sections.flatMap((section) => section.matches);
    const current = flat[Math.min(this.#index, flat.length - 1)];
    const listId = `${this.#cockpit.id}-results`;
    const choose = (id: string) => {
      this.close();
      this.#host.open(id);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const step = ({ ArrowDown: 1, ArrowUp: -1, PageDown: 8, PageUp: -8 } as Record<string, number | undefined>)[
        event.key
      ];

      if (step !== undefined && flat.length > 0) {
        event.preventDefault();
        this.#index = Math.max(0, Math.min(flat.length - 1, this.#index + step));
        this.#host.requestUpdate();
        void this.#host.updateComplete.then(() =>
          this.#cockpit.el('.palette-option[data-current]')?.scrollIntoView({ block: 'nearest' })
        );
      } else if (event.key === 'Enter' && current !== undefined) {
        event.preventDefault();
        choose(current.item.id);
      }
    };

    let position = -1;

    return html`<dialog
      class="dialog palette-dialog"
      aria-labelledby=${`${this.#cockpit.id}-search-title`}
      @cancel=${events.cancel}
      @close=${events.close}
      @pointerdown=${events.pointerdown}
    >
      <div class="backdrop"></div>
      <div class="palette-layer">
        <div
          class="palette"
          @animationend=${(event: AnimationEvent) => {
      if (event.target === event.currentTarget) {
        this.closed();
      }
    }}
        >
          <h2 class="visually-hidden" id=${`${this.#cockpit.id}-search-title`}>${texts.search}</h2>
          <div class="palette-field">
            ${searchIcon()}
            <input
              class="palette-input"
              type="text"
              role="combobox"
              aria-expanded="true"
              aria-controls=${listId}
              aria-activedescendant=${ifDefined(current === undefined ? undefined : `${listId}-${current.item.id}`)}
              aria-autocomplete="list"
              autocomplete="off"
              spellcheck="false"
              placeholder=${texts.searchPlaceholder}
              .value=${this.#query}
              @input=${(event: InputEvent) => {
      this.#query = (event.target as HTMLInputElement).value;
      this.#index = 0;
      this.#host.requestUpdate();
    }}
              @keydown=${onKeyDown}
            />
            <button
              type="button"
              class="search-button"
              aria-label=${texts.closeSheet}
              @click=${this.close}
            >${closeIcon()}</button>
          </div>
          <div id=${listId} class="palette-list" role="listbox" aria-label=${texts.search}>
            ${flat.length === 0 ? html`<p class="palette-empty">${texts.searchNoResults}</p>` : nothing}
            ${
      sections.map((section) =>
        section.matches.length === 0
          ? nothing
          : html`<div role="group" aria-label=${ifDefined(section.label || undefined)}>
          ${section.label === '' ? nothing : html`<div class="palette-section">${section.label}</div>`}
          ${
            section.matches.map((match) => {
              position += 1;

              const at = position;
              const isCurrent = match === current;
              const { title, group, subgroup } = match.item;

              return html`<div
              id=${ifDefined(isCurrent ? `${listId}-${match.item.id}` : undefined)}
              class="palette-option"
              role="option"
              aria-selected=${isCurrent}
              ?data-current=${isCurrent}
              @mousemove=${() => {
                if (this.#index !== at) {
                  this.#index = at;
                  this.#host.requestUpdate();
                }
              }}
              @click=${() => choose(match.item.id)}
            >
              ${itemIcon(match.item)}
              <span class="palette-text">
                <span class="palette-title">${
                match.title === undefined
                  ? title
                  : html`${title.slice(0, match.title.start)}<mark>${
                    title.slice(match.title.start, match.title.end)
                  }</mark>${title.slice(match.title.end)}`
              }</span>
                ${
                match.item.description === undefined
                  ? nothing
                  : html`<span class="palette-description">${match.item.description}</span>`
              }
              </span>
              ${
                group !== undefined && section.label === ''
                  ? html`<span class="palette-group">${
                    subgroup === undefined ? group : `${group} › ${subgroup}`
                  }</span>`
                  : nothing
              }
              ${
                match.item.id === this.#cockpit.active
                  ? html`<span class="palette-dot" aria-hidden="true"></span>`
                  : nothing
              }
            </div>`;
            })
          }
        </div>`
      )
    }
          </div>
          <footer class="palette-footer">
            <span><kbd class="key">↑</kbd><kbd class="key">↓</kbd> ${texts.searchHintMove}</span>
            <span><kbd class="key">↵</kbd> ${texts.searchHintOpen}</span>
            <span><kbd class="key">Esc</kbd> ${texts.searchHintClose}</span>
            <span class="palette-count">${
      texts.items({ count: this.#query.trim() === '' ? items.length : flat.length })
    }</span>
          </footer>
        </div>
      </div>
    </dialog>`;
  }
}
