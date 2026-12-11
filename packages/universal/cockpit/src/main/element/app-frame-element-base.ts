import type { PropertyValues, TemplateResult } from 'lit';
import { html, LitElement, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

import { I18nController } from '../core/i18n-controller.js';
import type { Texts } from '../core/texts.js';
import { textsOf } from '../core/texts.js';
import type {
  AppFrameClassConfig,
  AppFrameCrumb,
  AppFrameElement,
  AppFrameFolder,
  AppFrameLink,
  AppFrameModule,
  AppFrameNav,
  AppFrameNavigateDetail,
  AppFrameStep,
  CockpitTheme,
} from '../index.js';
import { addAnchorName, removeAnchorName, TIP_ANCHOR } from './anchors.js';
import type { AppFrameConnection, AppFrameNavigation } from './app-frame-connection.js';
import { APP_FRAME_CONNECT } from './app-frame-connection.js';
import { appFrameStyles } from './app-frame-styles.js';
import {
  arrowLeftIcon,
  arrowRightIcon,
  checkIcon,
  chevronDownIcon,
  chevronIcon,
  hamburgerIcon,
  homeIcon,
  initialsIcon,
  panelIcon,
} from './icons.js';
import { Menu } from './menu.js';
import { menuPopup } from './menu-templates.js';

export { AppFrameElementBase };

let instances = 0;

// The frame's own width (px; its `ResizeObserver`): below `RAIL`, the tree is always a rail; below `PHONE`, there is no
// tree (its modules are the narrow header's menu, as with tabs).
const RAIL = 1024;
const PHONE = 720;

const NAVS: readonly string[] = ['tabs', 'tree'];
const isNav = (value: unknown): value is AppFrameNav => NAVS.includes(value as string);
const isFolder = (module: AppFrameModule): module is AppFrameFolder => 'children' in module;

// The frame of an app, a Lit element (see `AppFrameElement`). It never changes the URL by itself: its links are
// real `<a href>`, and a plain click on one (or a choice in a menu) fires the cancelable `navigate` first; Back and
// Forward fire `back` and `forward`. A router adapter cancels them and moves its router; else the browser does it
// (follows the link, `history.back()`).
//
// Slots: the default one (the app's content, below the header; it fills the rest and scrolls itself), `icon` (in
// place of the `icon` markup, e.g. a framework's icon), `end` (the host's parts, e.g. a user menu),
// `crumb-<index>` (in place of a crumb's `label`), `back-page` and `forward-page` (their text in place of the step's
// `page`, read when the tooltip shows), `module-icon-<id>` (in place of a module's `icon`, in the tree and the rail).
/**
 * The frame of a mini-app: its header (icon, title, modules, breadcrumb, Back and Forward) and its content.
 *
 * @customElement
 * @slot - The app's content, below the header; it fills the rest and scrolls itself.
 * @slot icon - In place of the `icon` markup (e.g. a framework's icon).
 * @slot end - The host's parts at the end of the header (e.g. a user menu).
 * @slot crumb-<index> - In place of a crumb's `label` (e.g. a name that is loaded).
 * @slot back-page - The text of "Back to …", in place of the step's `page`.
 * @slot forward-page - The text of "Forward to …", in place of the step's `page`.
 * @slot module-icon-<id> - In place of a module's `icon`, in the tree and the rail.
 * @event navigate - A plain click on a link (`detail.href`); cancelable: a router cancels it and navigates itself.
 * @event back - Back was clicked; cancelable: not canceled, `history.back()`.
 * @event forward - Forward was clicked; cancelable: not canceled, `history.forward()`.
 * @event collapse-change - The user collapsed or expanded the tree (`collapsed` changed); the host keeps it.
 */
class AppFrameElementBase extends LitElement implements AppFrameElement {
  static override properties = {
    nav: { noAccessor: true, reflect: true },
    collapsed: { type: Boolean, reflect: true },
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

  declare collapsed: boolean;
  declare icon: string;
  declare heading: string;
  declare switcher: readonly AppFrameLink[];
  declare activeSwitcherItem: string;
  declare modules: readonly AppFrameModule[];
  declare activeModule: string;
  declare homeHref: string;
  declare crumbs: readonly AppFrameCrumb[];
  declare back: AppFrameStep | null;
  declare forward: AppFrameStep | null;
  // Its first value the config's; the stylesheet is built from it (`appFrameStyles()`): no custom properties.
  declare theme: CockpitTheme;

  readonly #sheet = new CSSStyleSheet();
  readonly #id = `app-frame${++instances}`;
  readonly #switcherMenu: Menu;
  readonly #modulesMenu: Menu;
  // The menus of the folders, by placement and id (a tab's dropdown, a rail button's flyout).
  readonly #folderMenus = new Map<string, Menu>();
  // The folders the user opened or closed in the tree; the others are open while they hold the current module.
  readonly #folderOpen = new Map<string, boolean>();
  #nav: AppFrameNav = 'tabs';
  #width = 0;
  #resizeObserver: ResizeObserver | undefined;
  // The cockpit around it (`connectedCallback`), and its navigation (`null`: no ☰).
  #connection: AppFrameConnection | undefined;
  #navigation: AppFrameNavigation | null = null;
  // The tree as last told to the cockpit (`treeChange`).
  #reportedTree = false;
  readonly #i18n: I18nController;
  // `data-tip`: `back`, `forward` (their texts), else the text itself (the rail's). Beside the tree, else below.
  #tip: { text: string; target: HTMLElement; side: 'bottom' | 'right' } | undefined;
  #tipTarget: HTMLElement | undefined;
  #tipTimer: ReturnType<typeof setTimeout> | undefined;
  // The element that has the tooltip's anchor name.
  #tipAnchor: HTMLElement | undefined;

  constructor(config: AppFrameClassConfig) {
    super();
    this.collapsed = false;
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
      onSelect: (id) => this.#follow(this.#links.find((link) => link.id === id)?.href),
    });
  }

  get nav(): AppFrameNav {
    return this.#nav;
  }

  // An invalid value throws; an invalid attribute is the default (`attributeChangedCallback` below).
  set nav(value: AppFrameNav) {
    if (!isNav(value)) {
      throw new RangeError(`Unknown nav: ${String(value)}`);
    }

    const old = this.#nav;

    this.#nav = value;
    this.requestUpdate('nav', old);
  }

  override attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    if (name === 'nav') {
      this.nav = isNav(value) ? value : 'tabs';
    } else {
      super.attributeChangedCallback(name, old, value);
    }
  }

  // Inside a cockpit: it takes the header (`app-frame-connection.ts`); in its phone layout with a top bar, the header
  // shows the navigation's ☰ at its start, so the two make one bar.
  override connectedCallback(): void {
    super.connectedCallback();

    const connection: AppFrameConnection = {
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
    this.dispatchEvent(new CustomEvent(APP_FRAME_CONNECT, { bubbles: true, composed: true, detail: connection }));

    // Only a change of the layout renders again.
    this.#resizeObserver = new ResizeObserver(() => {
      const before = this.#band;

      this.#width = this.getBoundingClientRect().width;

      if (this.#band !== before) {
        this.requestUpdate();
      }
    });
    this.#resizeObserver.observe(this);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#connection?.disconnect?.();
    this.#connection = undefined;
    this.#navigation = null;
    this.#reportedTree = false;
    this.#resizeObserver?.disconnect();
    this.#resizeObserver = undefined;

    for (const menu of this.#menus) {
      menu.close();
    }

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
      this.#sheet.replaceSync(appFrameStyles(this.theme));
    }
  }

  protected override updated(): void {
    for (const menu of this.#menus) {
      menu.rendered();
    }

    if (this.#tree !== this.#reportedTree) {
      this.#reportedTree = this.#tree;
      this.#connection?.treeChange?.(this.#tree);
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

  get #menus(): Menu[] {
    return [this.#switcherMenu, this.#modulesMenu, ...this.#folderMenus.values()];
  }

  // The layout by the width; not measured yet (`0`): wide.
  get #band(): 'wide' | 'rail' | 'phone' {
    return this.#width === 0 || this.#width >= RAIL ? 'wide' : this.#width >= PHONE ? 'rail' : 'phone';
  }

  // The tree is shown (`nav="tree"`, not on a phone), and as a rail.
  get #tree(): boolean {
    return this.#nav === 'tree' && this.#band !== 'phone';
  }

  get #rail(): boolean {
    return this.#tree && (this.collapsed || this.#band === 'rail');
  }

  // Every link among the modules, also those in folders.
  get #links(): AppFrameLink[] {
    return this.modules.flatMap((module) => (isFolder(module) ? module.children : [module]));
  }

  #holdsActive(folder: AppFrameFolder): boolean {
    return folder.children.some((child) => child.id === this.activeModule);
  }

  #folderIsOpen(folder: AppFrameFolder): boolean {
    return this.#folderOpen.get(folder.id) ?? this.#holdsActive(folder);
  }

  // A folder's menu (`tab`: the dropdown of its tab; `rail`: the flyout of its rail button), made on first use.
  #folderMenu(folder: AppFrameFolder, place: 'tab' | 'rail'): Menu {
    const key = `${place}:${folder.id}`;
    let menu = this.#folderMenus.get(key);

    if (menu === undefined) {
      menu = new Menu(this, `${this.#id}-${place}-${this.#folderMenus.size}`, {
        placement: place === 'tab' ? 'bottom-start' : 'right-start',
        selected: () => this.activeModule || undefined,
        onSelect: (id) => this.#follow(this.#links.find((link) => link.id === id)?.href),
      });
      this.#folderMenus.set(key, menu);
    }

    return menu;
  }

  readonly #toggleCollapsed = () => {
    this.#hideTip();
    this.collapsed = !this.collapsed;
    this.dispatchEvent(new Event('collapse-change', { bubbles: true }));
  };

  // --- Navigation ----------------------------------------------------------------------------------------------------

  // Fires `navigate`; not canceled, the browser goes there.
  #navigate(href: string): boolean {
    const detail: AppFrameNavigateDetail = { href };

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
      const kind = target.dataset['tip'];

      this.#tip = {
        text: kind === 'back' || kind === 'forward' ? this.#tipText(kind) : (kind ?? ''),
        target,
        side: target.closest('.tree') === null ? 'bottom' : 'right',
      };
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
    const tree = this.#tree;

    // The popups after the frame: the header is the container of the container queries, which makes it the containing
    // block of `position: fixed` inside it. Its content in a bar (a container query cannot style the container
    // itself): on a phone, with crumbs, the line and the breadcrumb become one row (`app-frame-styles.ts`). In the
    // cockpit's phone top bar, over the cockpit's padding at the sides (a value of the cockpit: inline). With the tree,
    // the line holds the breadcrumb, the slot `end` and Back and Forward; the icon and the title are on the tree.
    return html`<div class="frame" ?data-tree=${tree} ?data-rail=${this.#rail}>
      ${tree ? this.#treeNav(texts) : nothing}
      <div class="column">
        <header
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
            ?data-tree=${tree}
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
            ${
      tree ? nothing : html`${this.#appIcon()}${this.#title()}
            <nav class="modules" aria-label=${texts.headerModules}>${this.#tabs()}</nav>
            ${this.#modulesTrigger(texts)}`
    }
            <div class="end">
              <slot name="end"></slot>
              ${this.#history(texts)}
            </div>
          </div>
          ${this.#crumbs(texts)}
          </div>
        </header>
        <div class="content"><slot></slot></div>
      </div>
    </div>
    ${this.#switcherPopup()} ${tree ? nothing : this.#modulesPopup()} ${this.#folderPopups(tree)}
    ${
      this.#tip === undefined
        ? nothing
        : html`<div class="tooltip" role="tooltip" popover="manual" data-side=${this.#tip.side}>${this.#tip.text}</div>`
    }`;
  }

  // The app's icon on its tile (the `icon` markup, or the slot `icon`); hidden without one.
  #appIcon(): TemplateResult {
    return html`<span class="app-icon" aria-hidden="true" ?hidden=${!this.#hasIcon}><slot
      name="icon"
      @slotchange=${() => this.requestUpdate()}
    >${this.icon === '' ? nothing : unsafeHTML(this.icon)}</slot></span>`;
  }

  // The tree (`nav="tree"`): on top the icon and the title (in the rail only the icon, which expands it), the modules
  // (a folder opens and closes; in the rail an icon each, a folder a button with a flyout), at the bottom the toggle
  // (not while the width makes it a rail).
  #treeNav(texts: Texts): TemplateResult {
    const rail = this.#rail;
    const toggleLabel = rail ? texts.sidebarExpand : texts.sidebarCollapse;
    const forced = this.#band === 'rail';

    return html`<nav
      class="tree"
      aria-label=${texts.headerModules}
      @pointerover=${this.#onTipEnter}
      @pointerout=${this.#onTipOut}
      @focusin=${this.#onTipEnter}
      @focusout=${this.#onTipOut}
    >
      <div class="tree-brand">
        ${
      forced || !this.#hasIcon
        ? this.#appIcon()
        : html`<button
              type="button"
              class="tree-brand-toggle"
              aria-label=${toggleLabel}
              aria-expanded=${rail ? 'false' : 'true'}
              @click=${this.#toggleCollapsed}
            >${this.#appIcon()}</button>`
    }
        ${rail ? nothing : this.#title()}
      </div>
      <ul class="tree-list">${this.modules.map((module) => this.#treeModule(module, rail))}</ul>
      ${
      forced ? nothing : html`<button
            type="button"
            class="tree-toggle"
            aria-label=${toggleLabel}
            aria-expanded=${rail ? 'false' : 'true'}
            data-tip=${toggleLabel}
            @click=${this.#toggleCollapsed}
          >${panelIcon()}</button>`
    }
    </nav>`;
  }

  // A module's icon in the tree: its markup or its slot; in the rail, framed initials without one.
  #moduleIcon(module: AppFrameModule, rail: boolean): TemplateResult {
    const slotted = this.querySelector(`:scope > [slot='module-icon-${module.id}']`) !== null;
    const fallback = module.icon !== undefined ? unsafeHTML(module.icon) : rail ? initialsIcon(module.label) : nothing;

    return html`<span
      class="tree-icon"
      aria-hidden="true"
      ?hidden=${!slotted && module.icon === undefined && !rail}
    ><slot name=${`module-icon-${module.id}`} @slotchange=${() => this.requestUpdate()}>${fallback}</slot></span>`;
  }

  #treeModule(module: AppFrameModule, rail: boolean): TemplateResult {
    if (!isFolder(module)) {
      return html`<li>${this.#treeLink(module, rail, false)}</li>`;
    }

    const active = this.#holdsActive(module);

    if (rail) {
      const menu = this.#folderMenu(module, 'rail');

      return html`<li><button
        type="button"
        class="tree-item"
        id=${menu.triggerId}
        aria-label=${module.label}
        aria-haspopup="menu"
        aria-expanded=${menu.open ? 'true' : 'false'}
        aria-controls=${menu.popupId}
        data-tip=${module.label}
        data-state=${menu.open ? 'open' : 'closed'}
        ?data-active=${active}
        @click=${menu.toggle}
        @keydown=${menu.onTriggerKeyDown}
      >${this.#moduleIcon(module, true)}</button></li>`;
    }

    const open = this.#folderIsOpen(module);

    return html`<li>
      <button
        type="button"
        class="tree-item tree-folder"
        aria-expanded=${open ? 'true' : 'false'}
        ?data-holds-active=${active && !open}
        @click=${() => {
      this.#folderOpen.set(module.id, !open);
      this.requestUpdate();
    }}
      >${this.#moduleIcon(module, false)}<span class="tree-label">${module.label}</span>${chevronIcon()}</button>
      <ul class="tree-children" ?hidden=${!open}>${
      module.children.map((child) => html`<li>${this.#treeLink(child, false, true)}</li>`)
    }</ul>
    </li>`;
  }

  #treeLink(link: AppFrameLink, rail: boolean, child: boolean): TemplateResult {
    const active = link.id === this.activeModule;

    return html`<a
      class="tree-item"
      href=${link.href}
      aria-current=${ifDefined(active ? 'page' : undefined)}
      aria-label=${ifDefined(rail ? link.label : undefined)}
      data-tip=${ifDefined(rail ? link.label : undefined)}
      ?data-active=${active}
      ?data-child=${child}
      @click=${this.#onLinkClick}
    >${child ? nothing : this.#moduleIcon(link, rail)}${
      rail ? nothing : html`<span class="tree-label">${link.label}</span>`
    }</a>`;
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
      if (isFolder(module)) {
        const menu = this.#folderMenu(module, 'tab');

        return html`<button
          type="button"
          class="tab tab--folder"
          id=${menu.triggerId}
          aria-haspopup="menu"
          aria-expanded=${menu.open ? 'true' : 'false'}
          aria-controls=${menu.popupId}
          data-state=${menu.open ? 'open' : 'closed'}
          ?data-active=${this.#holdsActive(module)}
          @click=${menu.toggle}
          @keydown=${menu.onTriggerKeyDown}
        >${module.label}${chevronDownIcon()}</button>`;
      }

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
      this.#links.find((link) => link.id === this.activeModule)?.label ?? texts.headerModules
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

  // The narrow header's menu of the modules: a folder's links under its label.
  #modulesPopup(): TemplateResult | typeof nothing {
    const menu = this.#modulesMenu;

    if (this.modules.length === 0) {
      return nothing;
    }

    return menuPopup(
      menu,
      'menu-popup',
      this.modules.map((module) =>
        isFolder(module)
          ? html`<div class="menu-group-label">${module.label}</div>${
            module.children.map((child) => this.#menuItem(menu, child, this.activeModule, false))
          }`
          : this.#menuItem(menu, module, this.activeModule, false)
      ),
    );
  }

  // The folders' menus: the tabs' dropdowns, the rail's flyouts.
  #folderPopups(tree: boolean): unknown[] {
    return this.modules.filter(isFolder).map((folder) => {
      const menu = this.#folderMenu(folder, tree ? 'rail' : 'tab');

      return tree && !this.#rail ? nothing : this.#menuPopup(menu, folder.children, this.activeModule, false);
    });
  }

  // A menu of links (the switcher, a folder): the current one checked; with `details`, each link's icon and
  // description.
  #menuPopup(menu: Menu, links: readonly AppFrameLink[], current: string, details: boolean): TemplateResult {
    return menuPopup(menu, 'menu-popup', links.map((link) => this.#menuItem(menu, link, current, details)));
  }

  #menuItem(menu: Menu, link: AppFrameLink, current: string, details: boolean): TemplateResult {
    return html`<div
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
    </div>`;
  }
}
