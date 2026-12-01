import type { PropertyValues, TemplateResult } from 'lit';
import { html, LitElement, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

import { I18nController } from '../core/i18n-controller.js';
import type { Texts } from '../core/texts.js';
import { textsOf } from '../core/texts.js';
import type {
  AppHeaderClassConfig,
  AppHeaderCrumb,
  AppHeaderElement,
  AppHeaderLink,
  AppHeaderNavigateDetail,
  AppHeaderStep,
  CockpitTheme,
} from '../index.js';
import { addAnchorName, removeAnchorName, TIP_ANCHOR } from './anchors.js';
import type { AppHeaderConnection, AppHeaderNavigation } from './app-header-connection.js';
import { APP_HEADER_CONNECT } from './app-header-connection.js';
import { appHeaderStyles } from './app-header-styles.js';
import { arrowLeftIcon, arrowRightIcon, checkIcon, chevronDownIcon, hamburgerIcon, homeIcon } from './icons.js';
import { Menu } from './menu.js';
import { menuPopup } from './menu-templates.js';

export { AppHeaderElementBase };

let instances = 0;

// The header of an app, a Lit element (see `AppHeaderElement`). It never changes the URL by itself: its links are
// real `<a href>`, and a plain click on one (or a choice in a menu) fires the cancelable `navigate` first; Back and
// Forward fire `back` and `forward`. A router adapter cancels them and moves its router; else the browser does it
// (follows the link, `history.back()`).
//
// Slots: `icon` (in place of the `icon` markup, e.g. a framework's icon), `end` (the host's parts, e.g. a user menu),
// `crumb-<index>` (in place of a crumb's `label`), `back-page` and `forward-page` (their text in place of the step's
// `page`, read when the tooltip shows).
class AppHeaderElementBase extends LitElement implements AppHeaderElement {
  static override properties = {
    icon: {},
    heading: {},
    switcher: { attribute: false },
    activeSwitcherItem: { attribute: 'active-switcher-item' },
    modules: { attribute: false },
    activeModule: { attribute: 'active-module' },
    homeHref: { attribute: 'home-href' },
    crumbs: { attribute: false },
    back: { attribute: false },
    forward: { attribute: false },
    theme: { attribute: false },
  };

  declare icon: string;
  declare heading: string;
  declare switcher: readonly AppHeaderLink[];
  declare activeSwitcherItem: string;
  declare modules: readonly AppHeaderLink[];
  declare activeModule: string;
  declare homeHref: string;
  declare crumbs: readonly AppHeaderCrumb[];
  declare back: AppHeaderStep | null;
  declare forward: AppHeaderStep | null;
  // Its first value the config's; the stylesheet is built from it (`appHeaderStyles()`): no custom properties.
  declare theme: CockpitTheme;

  readonly #sheet = new CSSStyleSheet();
  readonly #id = `app-header${++instances}`;
  readonly #switcherMenu: Menu;
  readonly #modulesMenu: Menu;
  // The cockpit around it (`connectedCallback`), and its navigation (`null`: no ☰).
  #connection: AppHeaderConnection | undefined;
  #navigation: AppHeaderNavigation | null = null;
  readonly #i18n: I18nController;
  #tip: { text: string; target: HTMLElement } | undefined;
  #tipTarget: HTMLElement | undefined;
  #tipTimer: ReturnType<typeof setTimeout> | undefined;
  // The element that has the tooltip's anchor name.
  #tipAnchor: HTMLElement | undefined;

  constructor(config: AppHeaderClassConfig) {
    super();
    this.icon = '';
    this.heading = '';
    this.switcher = [];
    this.activeSwitcherItem = '';
    this.modules = [];
    this.activeModule = '';
    this.homeHref = '#';
    this.crumbs = [];
    this.back = null;
    this.forward = null;
    this.theme = config.theme ?? {};
    this.#i18n = new I18nController(this, config.i18n);
    this.#switcherMenu = new Menu(this, `${this.#id}-switcher`, {
      placement: 'bottom-start',
      selected: () => this.activeSwitcherItem || undefined,
      onSelect: (id) => this.#follow(this.switcher.find((link) => link.id === id)?.href),
    });
    this.#modulesMenu = new Menu(this, `${this.#id}-modules`, {
      placement: 'bottom-start',
      selected: () => this.activeModule || undefined,
      onSelect: (id) => this.#follow(this.modules.find((link) => link.id === id)?.href),
    });
  }

  // Inside a cockpit: it takes the header (`app-header-connection.ts`); in its phone layout with a top bar, the header
  // shows the navigation's ☰ at its start, so the two make one bar.
  override connectedCallback(): void {
    super.connectedCallback();

    const connection: AppHeaderConnection = {
      setNavigation: (navigation) => {
        if (
          navigation?.open !== this.#navigation?.open || navigation?.scheme !== this.#navigation?.scheme
          || navigation?.inset !== this.#navigation?.inset
        ) {
          this.#navigation = navigation;
          this.requestUpdate();
        }
      },
    };

    this.#connection = connection;
    this.dispatchEvent(new CustomEvent(APP_HEADER_CONNECT, { bubbles: true, composed: true, detail: connection }));
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#connection?.disconnect?.();
    this.#connection = undefined;
    this.#navigation = null;
    this.#switcherMenu.close();
    this.#modulesMenu.close();
    this.#hideTip();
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
      this.#sheet.replaceSync(appHeaderStyles(this.theme));
    }
  }

  protected override updated(): void {
    for (const menu of [this.#switcherMenu, this.#modulesMenu]) {
      menu.rendered();
    }

    this.#placeTip();
  }

  // The `icon` markup, or an icon in the slot `icon`.
  get #hasIcon(): boolean {
    return this.icon !== '' || this.querySelector(':scope > [slot=\'icon\']') !== null;
  }

  get #texts(): Texts {
    return textsOf(this.#i18n.adapter);
  }

  // --- Navigation ----------------------------------------------------------------------------------------------------

  // Fires `navigate`; not canceled, the browser goes there.
  #navigate(href: string): boolean {
    const detail: AppHeaderNavigateDetail = { href };

    return this.dispatchEvent(new CustomEvent('navigate', { detail, cancelable: true }));
  }

  // A choice in a menu (no link to follow): the browser goes there unless `navigate` is canceled.
  #follow(href: string | undefined): void {
    if (href !== undefined && this.#navigate(href)) {
      location.assign(href);
    }
  }

  // A plain click on a link (not a middle click, not with a modifier: those open it elsewhere, as the browser does).
  readonly #onLinkClick = (event: MouseEvent) => {
    const link = event.currentTarget as HTMLAnchorElement;

    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    if (!this.#navigate(link.getAttribute('href') ?? '')) {
      event.preventDefault();
    }
  };

  readonly #onBack = () => {
    this.#hideTip();

    if (this.dispatchEvent(new CustomEvent('back', { cancelable: true }))) {
      history.back();
    }
  };

  readonly #onForward = () => {
    this.#hideTip();

    if (this.dispatchEvent(new CustomEvent('forward', { cancelable: true }))) {
      history.forward();
    }
  };

  // --- Tooltips ------------------------------------------------------------------------------------------------------

  // Back and Forward: after a short delay on hover, at once on focus. Their text is read when it shows (the slotted
  // page may have changed since the last render).
  readonly #onTipEnter = (event: Event) => {
    const target = (event.target as Element).closest<HTMLElement>('[data-tip]');

    if (target === this.#tipTarget) {
      return;
    }

    this.#hideTip();

    if (target === null || target.matches(':disabled')) {
      return;
    }

    this.#tipTarget = target;
    this.#tipTimer = setTimeout(() => {
      this.#tip = { text: this.#tipText(target.dataset['tip'] as 'back' | 'forward'), target };
      this.requestUpdate();
    }, event.type === 'focusin' ? 0 : 400);
  };

  readonly #onTipOut = (event: Event) => {
    const next = (event as PointerEvent | FocusEvent).relatedTarget as Element | null;

    if (this.#tipTarget !== undefined && next !== null && this.#tipTarget.contains(next)) {
      return;
    }

    this.#hideTip();
  };

  #hideTip(): void {
    clearTimeout(this.#tipTimer);
    this.#tipTarget = undefined;

    if (this.#tip !== undefined) {
      this.#tip = undefined;
      this.requestUpdate();
    }
  }

  // "Back to <page>", the page from the slot (`back-page`), else the step's `page`; without one "Back".
  #tipText(key: 'back' | 'forward'): string {
    const texts = this.#texts;
    const slotted = this.querySelector(`:scope > [slot='${key}-page']`)?.textContent?.trim() ?? '';
    const page = slotted || ((key === 'back' ? this.back : this.forward)?.page ?? '');

    if (key === 'back') {
      return page === '' ? texts.headerBack : texts.headerBackTo({ page });
    }

    return page === '' ? texts.headerForward : texts.headerForwardTo({ page });
  }

  // Placed by CSS anchor positioning at its target (its anchor name, `TIP_ANCHOR`).
  #placeTip(): void {
    const target = this.#tip?.target;

    if (this.#tipAnchor !== target) {
      if (this.#tipAnchor !== undefined) {
        removeAnchorName(this.#tipAnchor, TIP_ANCHOR);
      }

      if (target !== undefined) {
        addAnchorName(target, TIP_ANCHOR);
      }

      this.#tipAnchor = target;
    }

    const tooltip = this.renderRoot.querySelector<HTMLElement>('.tooltip');

    if (target === undefined || tooltip === null || !target.isConnected) {
      return;
    }

    if (!tooltip.matches(':popover-open')) {
      tooltip.showPopover();
    }
  }

  // --- Render --------------------------------------------------------------------------------------------------------

  protected override render(): TemplateResult {
    const texts = this.#texts;

    // The popups after the header: the header is the container of the container queries, which makes it the
    // containing block of `position: fixed` inside it. Its content in a bar (a container query cannot style the
    // container itself): on a phone, with crumbs, the line and the breadcrumb become one row (`app-header-styles.ts`).
    // In the cockpit's phone top bar, over the cockpit's padding at the sides (a value of the cockpit: inline).
    return html`<header
      class="header"
      style=${ifDefined(this.#navigation === null ? undefined : `margin-inline: -${this.#navigation.inset}px`)}
      @pointerover=${this.#onTipEnter}
      @pointerout=${this.#onTipOut}
      @focusin=${this.#onTipEnter}
      @focusout=${this.#onTipOut}
    >
      <div
        class="bar"
        ?data-crumbs=${this.crumbs.length > 0}
        data-navigation-scheme=${ifDefined(this.#navigation?.scheme)}
      >
      <div class="line">
        ${
      this.#navigation === null
        ? nothing
        : html`<button
            type="button"
            class="navigation-button"
            aria-label=${texts.navigation}
            @click=${() => this.#navigation?.open()}
          >${hamburgerIcon()}</button>`
    }
        <span class="app-icon" aria-hidden="true" ?hidden=${!this.#hasIcon}><slot
          name="icon"
          @slotchange=${() => this.requestUpdate()}
        >${this.icon === '' ? nothing : unsafeHTML(this.icon)}</slot></span>
        ${this.#title()}
        <nav class="modules" aria-label=${texts.headerModules}>${this.#tabs()}</nav>
        ${this.#modulesTrigger(texts)}
        <div class="end">
          <slot name="end"></slot>
          ${this.#history(texts)}
        </div>
      </div>
      ${this.#crumbs(texts)}
      </div>
    </header>
    ${this.#switcherPopup()} ${this.#modulesPopup()}
    ${
      this.#tip === undefined
        ? nothing
        : html`<div class="tooltip" role="tooltip" popover="manual">${this.#tip.text}</div>`
    }`;
  }

  // The title; with a switcher a button that opens it (the title and a chevron).
  #title(): TemplateResult {
    const menu = this.#switcherMenu;

    if (this.switcher.length === 0) {
      return html`<span class="title">${this.heading}</span>`;
    }

    return html`<button
      type="button"
      class="title title--switcher"
      id=${menu.triggerId}
      aria-haspopup="menu"
      aria-expanded=${menu.open ? 'true' : 'false'}
      aria-controls=${menu.popupId}
      title=${this.#texts.headerSwitchApp}
      data-state=${menu.open ? 'open' : 'closed'}
      @click=${menu.toggle}
      @keydown=${menu.onTriggerKeyDown}
    >${this.heading}${chevronDownIcon()}</button>`;
  }

  #tabs(): TemplateResult[] {
    return this.modules.map((module) => {
      const active = module.id === this.activeModule;

      return html`<a
        class="tab"
        href=${module.href}
        aria-current=${ifDefined(active ? 'page' : undefined)}
        ?data-active=${active}
        @click=${this.#onLinkClick}
      >${module.label}</a>`;
    });
  }

  // The modules as a menu on a narrow header (CSS shows it in place of the tabs): the current one and a chevron.
  #modulesTrigger(texts: Texts): TemplateResult | typeof nothing {
    const menu = this.#modulesMenu;

    if (this.modules.length === 0) {
      return nothing;
    }

    return html`<button
      type="button"
      class="modules-trigger"
      id=${menu.triggerId}
      aria-haspopup="menu"
      aria-expanded=${menu.open ? 'true' : 'false'}
      aria-controls=${menu.popupId}
      aria-label=${texts.headerModules}
      data-state=${menu.open ? 'open' : 'closed'}
      @click=${menu.toggle}
      @keydown=${menu.onTriggerKeyDown}
    >${
      this.modules.find((module) => module.id === this.activeModule)?.label ?? texts.headerModules
    }${chevronDownIcon()}</button>`;
  }

  #history(texts: Texts): TemplateResult {
    return html`<div class="history">
      <button
        type="button"
        class="history-button"
        aria-label=${texts.headerBack}
        data-tip="back"
        ?disabled=${this.back === null}
        @click=${this.#onBack}
      >${arrowLeftIcon()}</button>
      <button
        type="button"
        class="history-button"
        aria-label=${texts.headerForward}
        data-tip="forward"
        ?disabled=${this.forward === null}
        @click=${this.#onForward}
      >${arrowRightIcon()}</button>
    </div>`;
  }

  // "Home" (a link to the start page), then the crumbs; the last one is the current page (no link). Without crumbs,
  // "Home" is the current page.
  #crumbs(texts: Texts): TemplateResult {
    const home = html`${homeIcon()}<span>${texts.headerHome}</span>`;
    const last = this.crumbs.length - 1;

    return html`<nav class="crumbs" aria-label=${texts.headerBreadcrumb}>
      <ol class="crumb-list">
        <li class="crumb crumb--home">${
      last < 0
        ? html`<span class="crumb-current" aria-current="page">${home}</span>`
        : html`<a class="crumb-link" href=${this.homeHref} @click=${this.#onLinkClick}>${home}</a>`
    }</li>
        ${
      this.crumbs.map((crumb, index) => {
        const label = html`<slot name=${`crumb-${index}`}>${crumb.label}</slot>`;

        return html`<li class="crumb"><span class="crumb-separator" aria-hidden="true">›</span>${
          index === last || crumb.href === undefined
            ? html`<span class="crumb-current" aria-current=${
              ifDefined(index === last ? 'page' : undefined)
            }>${label}</span>`
            : html`<a class="crumb-link" href=${crumb.href} @click=${this.#onLinkClick}>${label}</a>`
        }</li>`;
      })
    }
      </ol>
    </nav>`;
  }

  #switcherPopup(): TemplateResult | typeof nothing {
    return this.switcher.length === 0
      ? nothing
      : this.#menuPopup(this.#switcherMenu, this.switcher, this.activeSwitcherItem, true);
  }

  #modulesPopup(): TemplateResult | typeof nothing {
    return this.modules.length === 0
      ? nothing
      : this.#menuPopup(this.#modulesMenu, this.modules, this.activeModule, false);
  }

  // A menu of links (the switcher, the modules): the current one checked; with `details`, each link's icon and
  // description.
  #menuPopup(menu: Menu, links: readonly AppHeaderLink[], current: string, details: boolean): TemplateResult {
    return menuPopup(
      menu,
      'menu-popup',
      links.map((link) =>
        html`<div
          class="menu-item"
          role="menuitemradio"
          aria-checked=${link.id === current ? 'true' : 'false'}
          id=${menu.itemId(link.id)}
          data-value=${link.id}
          ?data-highlighted=${menu.highlighted === link.id}
          ?data-checked=${link.id === current}
        >
          ${
          details
            ? html`<span class="menu-icon" aria-hidden="true">${
              link.icon === undefined ? nothing : unsafeHTML(link.icon)
            }</span>`
            : nothing
        }
          ${
          details && link.description !== undefined
            ? html`<span class="menu-text"><span class="menu-label">${link.label}</span><span class="menu-description">${link.description}</span></span>`
            : html`<span class="menu-label">${link.label}</span>`
        }
          <span class="menu-check" ?data-checked=${link.id === current}>${checkIcon()}</span>
        </div>`
      ),
    );
  }
}
