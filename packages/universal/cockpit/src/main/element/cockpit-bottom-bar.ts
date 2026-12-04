import type { TemplateResult } from 'lit';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';

import type { Texts } from '../core/texts.js';
import type { NavItem } from '../index.js';
import { badgeDot, badgeLabel } from './badge.js';
import type { CockpitContext, CockpitHost } from './cockpit-context.js';
import { dialogEvents, syncDialog } from './dialogs.js';
import { hamburgerIcon, itemIcon, menuIcon, searchIcon } from './icons.js';

export { BottomBar };

// The bottom bar (`nav="bottom"`, a narrow `auto`, a phone), the phone's top bar, and their sheet with the whole
// sidebar.
class BottomBar {
  readonly #host: CockpitHost;
  readonly #cockpit: CockpitContext;
  // The bottom bar's sheet with the whole navigation (the sidebar), open.
  #open = false;

  constructor(host: CockpitHost, cockpit: CockpitContext) {
    this.#host = host;
    this.#cockpit = cockpit;
  }

  get isOpen(): boolean {
    return this.#open;
  }

  // After each render: the sheet's dialog opened or closed. Its first focus: the close button, then the open item once
  // the nav tree has rendered (in its shadow root; a tree made with the sheet renders after it).
  updated(): void {
    syncDialog(this.#host.renderRoot, '.sheet-dialog', this.#cockpit.layout.mobile && this.#open, () => {
      const tree = this.#cockpit.el('.sheet .nav-tree') as (HTMLElement & { updateComplete?: Promise<unknown> }) | null;

      void tree?.updateComplete?.then(() =>
        tree.shadowRoot?.querySelector<HTMLElement>('.item[aria-current]')?.focus()
      );

      return this.#cockpit.el('.sheet-close');
    });
  }

  readonly open = () => {
    this.#open = true;
    this.#host.requestUpdate();
  };

  readonly close = () => {
    this.#open = false;
    this.#host.requestUpdate();
  };

  // The bottom bar (`nav="bottom"`, or `auto` in a narrow cockpit): the open item takes the whole height, with a bar
  // below it: "Apps" (a sheet with the whole sidebar: the navigation, the user, the footer), the three items used last
  // (in the order of the config, so they do not move with every switch; the open one marked), and the search.
  render(texts: Texts): TemplateResult {
    const order = (item: NavItem) => this.#host.items.indexOf(item);
    const items = this.#cockpit.recentItems.slice(0, 3).sort((a, b) => order(a) - order(b));

    return html`<nav class="bottombar" aria-label=${texts.navigation}>
      <button
        type="button"
        class="bottom-item"
        aria-haspopup="dialog"
        aria-expanded=${this.isOpen}
        @click=${this.open}
      >${menuIcon()}<span class="bottom-label">${texts.navigation}</span></button>
      ${
      repeat(items, (item) => item.id, (item) =>
        html`<button
          type="button"
          class="bottom-item"
          aria-current=${ifDefined(item.id === this.#cockpit.active ? 'page' : undefined)}
          @click=${() => this.#host.open(item.id)}
        >${itemIcon(item, true, badgeDot(item.badge))}<span class="bottom-label">${item.title}</span>${
          badgeLabel(item.badge) === ''
            ? nothing
            : html`<span class="visually-hidden">${badgeLabel(item.badge)}</span>`
        }</button>`)
    }
      ${
      this.#cockpit.searchable
        ? html`<button type="button" class="bottom-item" @click=${this.#cockpit.palette.open}>
          ${searchIcon()}<span class="bottom-label">${texts.searchShort}</span>
        </button>`
        : nothing
    }
    </nav>`;
  }

  // The sheet of the bottom bar: the whole sidebar (navigation, user, footer) in a panel from the bottom, a modal dialog
  // (`updated()`: focus inside, on the open item; Escape and a pointer down outside close it). Choosing an item
  // closes it.
  // The phone's top bar of an app without an app header: ☰ (the sidebar as a drawer), the app's title (the headline on
  // the start page), the search. An app header is that bar itself (the element's `#activeHeader`).
  phoneBar(texts: Texts, active: NavItem | undefined): TemplateResult {
    return html`<div class="phone-bar">
      <button
        type="button"
        class="search-button phone-bar-menu"
        aria-label=${texts.navigation}
        aria-haspopup="dialog"
        aria-expanded=${this.isOpen}
        @click=${this.open}
      >${hamburgerIcon()}</button>
      <span class="phone-bar-title">${active?.title ?? (this.#host.headline || texts.navigation)}</span>
      ${this.#cockpit.searchable ? this.#cockpit.sidebar.searchButton(texts, false) : nothing}
    </div>`;
  }

  sheet(texts: Texts): TemplateResult {
    const open = this.isOpen;
    const events = dialogEvents('.sheet', () => this.isOpen, this.close);

    return html`<dialog
      class="dialog sheet-dialog"
      data-side=${this.#cockpit.layout.phoneTop ? 'start' : 'bottom'}
      aria-labelledby=${`${this.#cockpit.id}-sheet-title`}
      @cancel=${events.cancel}
      @close=${events.close}
      @pointerdown=${events.pointerdown}
    >
      <div class="sheet-backdrop"></div>
      <div class="sheet-layer">
        <div class="sheet">
          <h2 class="visually-hidden" id=${`${this.#cockpit.id}-sheet-title`}>${texts.navigation}</h2>
          ${open ? this.#cockpit.sidebar.render(texts, false, true) : nothing}
        </div>
      </div>
    </dialog>`;
  }
}
