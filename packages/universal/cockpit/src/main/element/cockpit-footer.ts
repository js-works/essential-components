import type { TemplateResult } from 'lit';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

import type { Texts } from '../core/texts.js';
import type { ActionChoices, CockpitAction, MenuSection, SignedInUser } from '../index.js';
import type { CockpitContext, CockpitHost } from './cockpit-context.js';
import { checkIcon, dotsVerticalIcon, initialsOf, panelIcon } from './icons.js';
import type { MenuOptions } from './menu.js';
import { Menu } from './menu.js';
import { sectionsOf } from './menu-templates.js';

export { Footer };

// The sidebar's footer and user row (the host's actions, its kebab menu, the user's menu); the footer's segments
// also in the topbar's line.
class Footer {
  readonly #host: CockpitHost;
  readonly #cockpit: CockpitContext;

  constructor(host: CockpitHost, cockpit: CockpitContext) {
    this.#host = host;
    this.#cockpit = cockpit;
  }

  // The signed-in user, above the footer: the avatar, the name and a second line. With a menu (`userMenu`), the row is a
  // button that opens it to the right of the sidebar, touching it; in the rail only the avatar (the name as the tooltip).
  userRow(texts: Texts, rail: boolean, user: SignedInUser): TemplateResult {
    const sections = this.#host.userMenu;
    const avatar = user.avatar === undefined
      ? html`<span class="avatar" aria-hidden="true">${initialsOf(user.name).toUpperCase()}</span>`
      : html`<img class="avatar" src=${user.avatar} alt="" />`;
    const content = html`
      ${avatar}
      <span class="user-text">
        <span class="user-name">${user.name}</span>
        ${user.detail === undefined ? nothing : html`<span class="user-detail">${user.detail}</span>`}
      </span>
    `;

    if (sectionsOf(sections).length === 0) {
      return html`<div class="user-row">
        <div class="user-button" aria-label=${ifDefined(rail ? user.name : undefined)} data-tip=${
        ifDefined(rail ? user.name : undefined)
      }>${content}</div>
      </div>`;
    }

    const menu = this.#cockpit.menus.menu('user', {
      // In the bottom bar's sheet (the sidebar as wide as the screen): above the user row, as wide as it.
      ...(this.#cockpit.layout.mobile
        ? { placement: 'top-start' as const, sameWidth: true }
        : { placement: 'right-end' as const, edge: '.sidebar' }),
      onSelect: (value) => this.#cockpit.menus.select(sections, value),
    });

    return html`<div class="user-row">
      <button
        type="button"
        class="user-button"
        aria-label="${texts.account}: ${user.name}"
        data-tip=${ifDefined(rail ? user.name : undefined)}
        id=${menu.triggerId}
        aria-haspopup="menu"
        aria-expanded=${menu.open}
        aria-controls=${menu.popupId}
        data-state=${menu.open ? 'open' : 'closed'}
        @click=${menu.toggle}
        @keydown=${menu.onTriggerKeyDown}
      >
        ${content}
        <svg class="icon icon--chevron-right" viewBox="0 0 24 24" aria-hidden="true"><path d="m10 7 5 5-5 5" /></svg>
      </button>
      ${this.#cockpit.menus.sectionsPopup(menu, { class: 'menu-popup', flush: true }, sections)}
    </div>`;
  }

  // The footer of the sidebar: a dark bar of segments: the sidebar's toggle, the host's actions (icon buttons; with
  // `choices` a menu of options), and a kebab button with the host's menu. Its menus are plain panels: with the sidebar
  // expanded a sheet on top of the footer, as wide as the sidebar; in the rail to the right, touching the sidebar.
  // In the topbar, the same segments (without the toggle) at the right end of the top line, their menus below them.
  render(texts: Texts, rail: boolean, topbar = false): TemplateResult {
    const actions = this.#host.actions;
    const sections = this.#host.menu;
    const side = topbar ? 'bottom' : rail ? 'right' : 'top';
    // Where its menus open: below the top line; to the right of the rail; on top of the footer, as wide as it.
    const where: Pick<MenuOptions, 'placement' | 'anchor' | 'edge' | 'sameWidth'> = topbar
      ? { placement: 'bottom-end', edge: '.top-line' }
      : rail
      ? { placement: 'right-end', edge: '.sidebar' }
      : { placement: 'top-start', anchor: '.footer', sameWidth: true };
    const look = { drop: topbar, flush: !topbar, sheet: !rail && !topbar };

    // A button of the footer that opens `menu`.
    const menuButton = (menu: Menu, label: string, icon: unknown, more = false) =>
      html`<button
        type="button"
        class=${more ? 'footer-button footer-more' : 'footer-button'}
        aria-label=${label}
        data-tip=${label}
        data-tip-side=${side}
        id=${menu.triggerId}
        aria-haspopup="menu"
        aria-expanded=${menu.open}
        aria-controls=${menu.popupId}
        data-state=${menu.open ? 'open' : 'closed'}
        @click=${menu.toggle}
        @keydown=${menu.onTriggerKeyDown}
      >${icon}</button>`;

    // An action with a menu of sections: like the kebab's menu, at this button.
    const sectionMenu = (action: CockpitAction, sections: readonly MenuSection[]) => {
      const menu = this.#cockpit.menus.menu(`action:${action.id}`, {
        ...where,
        onSelect: (value) => this.#cockpit.menus.select(sections, value),
      });

      return html`${menuButton(menu, action.label, this.#actionIcon(action))}${
        this.#cockpit.menus.sectionsPopup(menu, { class: 'menu-popup menu-popup--choices', ...look }, sections)
      }`;
    };

    const choiceMenu = (action: CockpitAction, choices: ActionChoices) => {
      const menu = this.#cockpit.menus.menu(`choice:${action.id}`, {
        ...where,
        onSelect: (value) => {
          choices.onChange(value);
          this.#host.requestUpdate();
        },
      });
      const current = choices.options.find((option) => option.value === choices.value());
      const label = current === undefined ? action.label : `${action.label}: ${current.label}`;

      return html`${menuButton(menu, label, this.#actionIcon(action))}${
        this.#cockpit.menus.popup(
          menu,
          { class: 'menu-popup menu-popup--choices', ...look },
          html`<div class="menu-group-label">${action.label}</div>
            ${
            choices.options.map((option) => {
              const checked = option.value === choices.value();

              return html`<div
                class="menu-item"
                role="menuitemradio"
                aria-checked=${checked}
                id=${menu.itemId(option.value)}
                data-value=${option.value}
                ?data-highlighted=${menu.highlighted === option.value}
                ?data-checked=${checked}
              >
                <span class="menu-icon menu-check" ?data-checked=${checked}>${checkIcon()}</span>
                <span class="menu-label">${option.label}</span>
              </div>`;
            })
          }`,
        )
      }`;
    };

    const more = sectionsOf(sections).length === 0 ? undefined : this.#cockpit.menus.menu('more', {
      ...where,
      onSelect: (value) => this.#cockpit.menus.select(sections, value),
    });

    return html`<div class=${
      topbar ? 'top-actions' : 'footer'
    } role="toolbar" aria-label=${texts.sidebarActions} aria-orientation=${rail ? 'vertical' : 'horizontal'}>
      ${
      this.#cockpit.layout.narrow || topbar
        ? nothing
        : html`<button
          type="button"
          class="footer-button footer-toggle"
          aria-label=${rail ? texts.sidebarExpand : texts.sidebarCollapse}
          aria-expanded=${!rail}
          data-tip=${rail ? texts.sidebarExpand : texts.sidebarCollapse}
          data-tip-side=${side}
          @click=${this.#cockpit.sidebar.toggleCollapsed}
        >${panelIcon()}</button>`
    }
      <div class="footer-actions">
        ${
      actions.map((action) =>
        action.menu !== undefined
          ? sectionMenu(action, action.menu)
          : action.choices === undefined
          ? html`<button
            type="button"
            class="footer-button"
            aria-label=${action.label}
            data-tip=${action.label}
            data-tip-side=${side}
            @click=${() => action.onSelect?.()}
          >${this.#actionIcon(action)}</button>`
          : choiceMenu(action, action.choices)
      )
    }
      </div>
      ${
      more === undefined
        ? nothing
        : html`${menuButton(more, texts.more, dotsVerticalIcon(), true)}${
          this.#cockpit.menus.sectionsPopup(more, { class: 'menu-popup', ...look }, sections)
        }`
    }
    </div>`;
  }

  #actionIcon(action: CockpitAction): TemplateResult {
    return html`<span class="footer-icon" aria-hidden="true">${unsafeHTML(action.icon)}</span>${
      action.badge === true ? html`<span class="footer-badge" aria-hidden="true"></span>` : nothing
    }`;
  }
}
