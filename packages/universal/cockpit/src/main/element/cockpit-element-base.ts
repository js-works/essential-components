import type { PropertyValues, TemplateResult } from 'lit';
import { html, LitElement, nothing } from 'lit';
import { html as staticHtml, unsafeStatic } from 'lit/static-html.js';

import type { Group } from '../core/groups.js';
import { groupsOf, subgroupsOf } from '../core/groups.js';
import { I18nController, setElementI18nAdapter } from '../core/i18n-controller.js';
import type { Texts } from '../core/texts.js';
import { textsOf } from '../core/texts.js';
import type {
  CockpitAction,
  CockpitClassConfig,
  CockpitElement,
  CockpitNavigateDetail,
  CockpitTheme,
  MenuSection,
  NavDensity,
  NavGroup,
  NavItem,
  NavLayout,
  NavScheme,
  NavSubgroup,
  SignedInUser,
} from '../index.js';
import type { NavTreeChoices } from '../nav-tree/nav-tree-element-base.js';
import { embedNavTree } from '../nav-tree/nav-tree-element-base.js';
import { navTreeTagFor } from '../nav-tree/nav-tree-tag.js';
import type { AppFrameConnection, AppFrameNavigation } from './app-frame-connection.js';
import { APP_FRAME_CONNECT } from './app-frame-connection.js';
import { BottomBar } from './cockpit-bottom-bar.js';
import type { CockpitContext, CockpitLayout } from './cockpit-context.js';
import { Footer } from './cockpit-footer.js';
import { CockpitMenus } from './cockpit-menus.js';
import { Palette } from './cockpit-palette.js';
import { PaneMenu } from './cockpit-pane-menu.js';
import { Sidebar } from './cockpit-sidebar.js';
import { StartPage } from './cockpit-start-page.js';
import { statusViewTagFor } from './cockpit-status-view.js';
import { Tooltip } from './cockpit-tooltip.js';
import { Topbar } from './cockpit-topbar.js';
import { fitDialogs } from './dialogs.js';
import { layoutStyles, styles } from './styles/index.js';
import type { Task, TaskEventDetail, TaskMoveEventDetail } from './taskbar-element.js';
import { taskbarTagFor } from './taskbar-element.js';

export { CockpitElementBase };

type Status = 'loading' | 'ready' | 'failed';

// The sidebar adapts to the number of items: up to `FEW` every item is listed, the groups are plain headings, no
// "Recent"; more: "Recent" on top and the groups collapsible (closed by default above `MANY`, except the open item's).
const FEW = 8;
// Narrower than this (the cockpit's own width), the sidebar is always a rail, the topbar too, and `auto` the bottom bar.
const NARROW = 768;
// The padding around the open app in a phone's layout (px): less than beside a sidebar, every pixel counts there; an
// app frame in the phone's top bar reaches over it.
const PHONE_PADDING = 12;
// Narrower than this (a phone), every navigation is a phone's: the topbars a top bar with ☰ (the app's header in it),
// the others the bottom bar; a rail would take a fifth of the width.
const PHONE = 600;
// How many items "Recent" shows by default (`recentCount`), and how many it remembers.
const RECENT = 5;
const RECENT_STORED = 20;

let instances = 0;

// The cockpit, a Lit element. Its own UI in its shadow root (styled by `STYLES`); the mini-apps are its light-DOM
// children, shown through the default slot (their CSS is often global, which would not reach into a shadow root).
// The menus and the group select are `Menu`s (`menu.ts`), placed by CSS anchor positioning; the search and the bottom
// bar's sheet are modal `<dialog>`s; the tooltips are one element, placed the same way.
//
// - The first segment of the URL hash is the id of the open item (`#board-manager/…`; the rest belongs to the item). No
//   hash, or an unknown first segment at the start: `defaultItem`, else the first item. Opening an item pushes a history
//   entry.
// - An item is created when it is opened the first time (after its `load()`), and then kept: the others get `hidden`.
//   Its element gets `data-hash-segment` (its id), so tabs inside it know their level.
/**
 * The cockpit: the navigation of the mini-apps and the open one.
 *
 * @customElement
 * @slot - The open mini-app (the cockpit puts it there itself).
 * @slot logo - In place of the default logo (four squares in the accent).
 * @slot sidebar-end - At the bottom of the sidebar, above the footer (e.g. global switches); not in the rail or the topbar.
 * @slot banner - Above everything, as wide as the cockpit: system banners (several stack).
 * @event navigate - The user opens an item (`detail.id`; `''` the start page); cancelable: a router cancels it and sets `active`.
 */
class CockpitElementBase extends LitElement implements CockpitElement {
  static override properties = {
    headline: {},
    subheadline: {},
    items: { attribute: false },
    groups: { attribute: false },
    groupDisplay: { attribute: 'group-display' },
    actions: { attribute: false },
    menu: { attribute: false },
    user: { attribute: false },
    userMenu: { attribute: false },
    defaultItem: { attribute: 'default-item' },
    search: {},
    collapsibleGroups: { attribute: 'collapsible-groups' },
    recentCount: { attribute: 'recent-count', type: Number },
    taskbar: { type: Boolean, reflect: true },
    active: {},
    nav: { reflect: true },
    navScheme: { attribute: 'nav-scheme', reflect: true },
    density: { reflect: true },
    startPage: { attribute: 'start-page', type: Boolean, reflect: true },
    theme: { attribute: false },
  };

  // The data and the parts of the cockpit (see `CockpitElement`), all switchable live.
  declare headline: string;
  declare subheadline: string;
  declare items: readonly NavItem[];
  declare groups: readonly NavGroup[];
  declare groupDisplay: 'sections' | 'select';
  declare actions: readonly CockpitAction[];
  declare menu: readonly MenuSection[];
  declare user: SignedInUser | null;
  declare userMenu: readonly MenuSection[];
  declare defaultItem: string;
  declare search: 'auto' | 'always' | 'never';
  declare collapsibleGroups: 'auto' | 'never';
  declare recentCount: number;
  declare taskbar: boolean;

  // The attribute `active`: the open item's id (see `CockpitElement`).
  declare active: string;

  // The attribute `nav`: `side` (the default), `top` (one line, two-pane menus), `top-switcher` (one line,
  // one dropdown with the open item), `bottom` (a bar at the bottom) or `auto` (the sidebar, the bottom bar when
  // narrow). An unknown value is the sidebar.
  declare nav: NavLayout;

  // The attribute `nav-scheme`: the navigation always dark (the default), or like the page (only CSS: `:host([nav-scheme])`).
  declare navScheme: NavScheme;

  // The attribute `density`: the sidebar's rows and gaps, `compact`, `normal` (the default) or `comfortable` (only CSS:
  // `:host([density])`).
  declare density: NavDensity;

  // The attribute `start-page`: a start page while no item is open, switchable live. Switched off on the start page: `defaultItem`, else the first item, opens.
  declare startPage: boolean;

  // The theme: its first value the config's `theme`, switchable live (a new object). The stylesheet is built from it
  // (`styles()`, `#themeSheet`); the values only known at run time (the resized sidebar, the switcher's panel) are in a
  // second one (`layoutStyles()`, `#layoutSheet`). No custom properties.
  declare theme: CockpitTheme;
  readonly #themeSheet = new CSSStyleSheet();
  readonly #layoutSheet = new CSSStyleSheet();
  #layoutText = '';
  readonly #id = `cockpit${++instances}`;
  readonly #elements = new Map<string, HTMLElement>();

  // The app frames inside the apps (`app-frame-connection.ts`), with the app each is in: in the phone's top bar, the
  // open app's header has the ☰ (the cockpit's own bar is left out).
  readonly #headers = new Map<AppFrameConnection, HTMLElement>();
  // The app frames that show their tree: around the open app's, the cockpit leaves out its padding on top and at the
  // start.
  readonly #treeHeaders = new Set<AppFrameConnection>();
  #headersNavigation: AppFrameNavigation | null = null;
  readonly #status = new Map<string, Status>();

  // The tag of the taskbar (`taskbar`): an internal one of this cockpit class, registered on first use.
  #taskbarTag: string | undefined;
  #statusViewTag: string | undefined;

  // The choices in the nav trees (their open folders), shared by all of them while the cockpit lives.
  readonly #treeChoices: NavTreeChoices = { open: {}, chosen: undefined };

  // Whether an item was shown yet: `active` empty is the default item at the start, the start page later.
  #shownOnce = false;

  // The nav tree's tag (the expanded sidebar's items, the sheet's): internal, once per cockpit class.
  readonly #navTreeTag: string;
  #active: string | undefined;

  // The open items (created, or being loaded), the one used last first: closing the open one shows the next.
  #used: string[] = [];

  // The same, in the order they were opened: the taskbar's entries.
  #opened: string[] = [];
  #recent: string[];
  #narrow = false;
  #phone = false;
  #resizeObserver: ResizeObserver | undefined;
  readonly #i18n: I18nController;

  // The parts of the cockpit, each with its own state (`cockpit-*.ts`).
  readonly #menus: CockpitMenus;
  readonly #sidebar: Sidebar;
  readonly #footer: Footer;
  readonly #topbar: Topbar;
  readonly #paneMenu: PaneMenu;
  readonly #bottomBar: BottomBar;
  readonly #palette: Palette;
  readonly #startPage: StartPage;
  readonly #tooltip: Tooltip;

  constructor(config: CockpitClassConfig) {
    super();
    this.addEventListener(APP_FRAME_CONNECT, this.#onHeaderConnect);
    this.nav = 'side';
    this.navScheme = 'dark';
    this.density = 'normal';
    this.headline = '';
    this.subheadline = '';
    this.items = [];
    this.groups = [];
    this.groupDisplay = 'sections';
    this.actions = [];
    this.menu = [];
    this.user = null;
    this.userMenu = [];
    this.defaultItem = '';
    this.search = 'auto';
    this.collapsibleGroups = 'auto';
    this.recentCount = RECENT;
    this.taskbar = false;
    this.active = '';
    this.startPage = false;
    this.theme = config.theme ?? {};
    this.#i18n = new I18nController(this, config.i18n);
    this.#recent = [];
    this.#navTreeTag = navTreeTagFor(this.constructor, config.i18n === undefined ? {} : { i18n: config.i18n });

    const cockpit = this.#context();

    this.#menus = new CockpitMenus(this, cockpit);
    this.#sidebar = new Sidebar(this, cockpit, this.#navTreeTag);
    this.#footer = new Footer(this, cockpit);
    this.#topbar = new Topbar(this, cockpit);
    this.#paneMenu = new PaneMenu(this, cockpit);
    this.#bottomBar = new BottomBar(this, cockpit);
    this.#palette = new Palette(this, cockpit);
    this.#startPage = new StartPage(this, cockpit);
    this.#tooltip = new Tooltip(this);
  }

  // What the parts share (`CockpitContext`), read when they use it.
  #context(): CockpitContext {
    const element = this;

    return {
      get id() {
        return element.#id;
      },
      get texts() {
        return element.#texts;
      },
      get layout() {
        return element.#layout;
      },
      get active() {
        return element.#active;
      },
      get opened() {
        return element.#opened;
      },
      get recentItems() {
        return element.#recentItems;
      },
      get shownItems() {
        return element.#shownItems;
      },
      get pinnedItems() {
        return element.#pinnedItems;
      },
      get unpinnedItems() {
        return element.#unpinnedItems;
      },
      get groupedItems() {
        return element.#groupedItems;
      },
      get pinnedFolders() {
        return element.#pinnedFolders;
      },
      get searchable() {
        return element.#searchable;
      },
      get many() {
        return element.#many;
      },
      itemOf: (id) => this.#itemOf(id),
      subgroupIcon: (group, subgroup) => this.#subgroupIcon(group, subgroup),
      labelOf: (group) => this.#labelOf(group),
      el: (selector) => this.#el(selector),
      openStartPage: () => this.#openStartPage(),
      get menus() {
        return element.#menus;
      },
      get sidebar() {
        return element.#sidebar;
      },
      get footer() {
        return element.#footer;
      },
      get topbar() {
        return element.#topbar;
      },
      get paneMenu() {
        return element.#paneMenu;
      },
      get bottomBar() {
        return element.#bottomBar;
      },
      get palette() {
        return element.#palette;
      },
      get startPage() {
        return element.#startPage;
      },
    };
  }

  get activeItem(): NavItem | undefined {
    return this.#itemOf(this.#active);
  }

  // Opens an item (from the navigation, the search, or the host's code): `navigate`, then (not canceled) `active`.
  open(id: string): void {
    if (this.#itemOf(id) !== undefined) {
      this.#navigate(id);
    }
  }

  // The user (or `open()`) asks for an item (`''`: the start page): a cancelable `navigate`; not canceled, the cockpit
  // opens it itself (`active`). A router cancels it and sets `active` once it has navigated.
  #navigate(id: string): boolean {
    const detail: CockpitNavigateDetail = { id };
    const go = this.dispatchEvent(new CustomEvent('navigate', { detail, bubbles: true, cancelable: true }));

    if (go) {
      this.active = id;
    }

    return go;
  }

  // Closes an open item: its element is removed (its state is lost). The open one: the one used before it is shown. The
  // last open item stays (the cockpit always shows one), except with a start page (`startPage`): then that is shown.
  close(id: string): void {
    if (!this.#used.includes(id) || (this.#used.length < 2 && !this.startPage)) {
      return;
    }

    this.#used = this.#used.filter((other) => other !== id);
    this.#opened = this.#opened.filter((other) => other !== id);
    this.#elements.get(id)?.remove();
    this.#elements.delete(id);
    this.#status.delete(id);

    if (this.#active === id && this.#used[0] !== undefined) {
      this.#navigate(this.#used[0]);
    } else if (this.#active === id) {
      this.#openStartPage();
    } else {
      this.requestUpdate();
    }
  }

  // The start page (`startPage`): no item open (`navigate` with the id `''`, like opening an item). Its filter gets the
  // focus.
  #openStartPage(): void {
    if (!this.startPage) {
      return;
    }

    this.#navigate('');
    void this.updateComplete.then(() => this.#el('.start-page-search-input')?.focus());
  }

  override connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener('keydown', this.#onShortcut);
    document.addEventListener('pointerdown', this.#paneMenu.onPointerDownOutside, true);
    window.addEventListener('resize', this.#fitDialogs);
    window.addEventListener('scroll', this.#fitDialogs, { capture: true, passive: true });
    this.#sync();
  }

  // Shows what `active` asks for, once there are items: its item; empty or unknown, at the start the default item
  // (`defaultItem`, else the first, or the start page; `active` then set to it), later the start page (with
  // `startPage`), else the default item.
  #sync(): void {
    if (this.items.length === 0) {
      return;
    }

    const asked = this.#itemOf(this.active)?.id;
    const target = asked ?? (this.#shownOnce && this.startPage ? undefined : this.#defaultItem);

    if (target !== this.#active || !this.#shownOnce) {
      this.#show(target);
    }

    if (asked === undefined && target !== undefined && !this.#shownOnce) {
      this.active = target;
    }

    this.#shownOnce = true;
  }

  // New items: the open items no longer there are closed (the open one: the one used before it, else the default, by
  // `navigate`).
  #itemsChanged(): void {
    const gone = this.#used.filter((id) => this.#itemOf(id) === undefined);

    if (gone.length === 0) {
      return;
    }

    for (const id of gone) {
      this.#elements.get(id)?.remove();
      this.#elements.delete(id);
      this.#status.delete(id);
    }

    this.#used = this.#used.filter((id) => !gone.includes(id));
    this.#opened = this.#opened.filter((id) => !gone.includes(id));

    if (this.#active !== undefined && gone.includes(this.#active)) {
      this.#navigate(this.#used[0] ?? this.#defaultItem ?? '');
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#palette.closed();
    document.removeEventListener('keydown', this.#onShortcut);
    document.removeEventListener('pointerdown', this.#paneMenu.onPointerDownOutside, true);
    window.removeEventListener('resize', this.#fitDialogs);
    window.removeEventListener('scroll', this.#fitDialogs, { capture: true });
    this.#resizeObserver?.disconnect();
    this.#menus.closeAll();
  }

  protected override firstUpdated(_changed: PropertyValues): void {
    const frame = this.renderRoot.querySelector('.frame');

    if (frame !== null) {
      this.#resizeObserver = new ResizeObserver(() => {
        const width = (frame as HTMLElement).offsetWidth;
        const narrow = width < NARROW;
        const phone = width < PHONE;

        if (narrow !== this.#narrow || phone !== this.#phone) {
          this.#narrow = narrow;
          this.#phone = phone;
          this.requestUpdate();
        }

        this.#topbar.measure();
        this.#fitDialogs();
      });
      this.#resizeObserver.observe(frame);
    }
  }

  // The theme's stylesheet, then the layout's (see `theme`).
  protected override createRenderRoot(): HTMLElement | DocumentFragment {
    const root = super.createRenderRoot();

    if (root instanceof ShadowRoot) {
      root.adoptedStyleSheets = [this.#themeSheet, this.#layoutSheet];
    }

    return root;
  }

  // The start page switched off while it is shown (after the start: `connectedCallback` chose already): an item opens.
  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('items') && this.isConnected && this.#shownOnce) {
      this.#itemsChanged();
    }

    if ((changed.has('items') || changed.has('active')) && this.isConnected) {
      this.#sync();
    }

    if (changed.has('theme')) {
      this.#themeSheet.replaceSync(styles(this.theme));
    }

    const layout = layoutStyles(this.#sidebar.width, this.#palette.switcherLeft);

    if (layout !== this.#layoutText) {
      this.#layoutText = layout;
      this.#layoutSheet.replaceSync(layout);
    }

    if (changed.has('startPage') && !this.startPage && this.hasUpdated && this.#active === undefined) {
      const id = this.#defaultItem;

      if (id !== undefined) {
        this.#navigate(id);
      }
    }
  }

  protected override updated(): void {
    // The nav trees take the cockpit's adapter (also one set for this element, e.g. by the React wrapper), and share the
    // user's choices (the open folders: the sidebar's, the sheet's, "Recent", also a tree made again).
    for (const view of this.renderRoot.querySelectorAll<HTMLElement>('.load-failed')) {
      setElementI18nAdapter(view, this.#i18n.adapter);
    }

    for (const tree of this.renderRoot.querySelectorAll<HTMLElement>('.nav-tree')) {
      setElementI18nAdapter(tree, this.#i18n.adapter);
      embedNavTree(tree, this.#treeChoices, this.#layout.mobile);
    }

    // The app frames' ☰ and colors: only in the phone's top bar.
    const navigation = this.#headerNavigation;

    if (this.#headersNavigation?.scheme !== navigation?.scheme) {
      this.#headersNavigation = navigation;

      for (const connection of this.#headers.keys()) {
        connection.setNavigation(navigation);
      }
    }

    this.#bottomBar.updated();
    this.#palette.updated();
    this.#tooltip.place();
    this.#topbar.measure();

    this.#menus.rendered();
  }

  // The open dialogs follow the cockpit (a resize, a scroll).
  readonly #fitDialogs = () => fitDialogs(this.renderRoot);

  // The default item (`active` empty at the start): `defaultItem`, else the first item; with a start page, that.
  get #defaultItem(): string | undefined {
    return this.#itemOf(this.defaultItem)?.id
      ?? (this.startPage ? undefined : this.#shownItems[0]?.id);
  }

  #itemOf(id: string | undefined): NavItem | undefined {
    return id === undefined ? undefined : this.items.find((item) => item.id === id);
  }

  // Shows an item; none (an unknown id), with a start page (`startPage`): that.
  #show(id: string | undefined): void {
    const item = this.#itemOf(id);

    if (item === undefined) {
      if (this.startPage) {
        this.#active = undefined;
        this.#bottomBar.close();
        this.#paneMenu.close();

        for (const element of this.#elements.values()) {
          element.hidden = true;
        }
      }

      this.requestUpdate();
      return;
    }

    this.#active = item.id;
    this.#sidebar.showGroup(item.group ?? '');
    // The start page is whole again next time.
    this.#startPage.clear();
    // An item chosen in the bottom bar's sheet closes it, one chosen in a two-pane menu that.
    this.#bottomBar.close();
    this.#paneMenu.close();
    this.#recent = [item.id, ...this.#recent.filter((other) => other !== item.id)].slice(0, RECENT_STORED);
    this.#used = [item.id, ...this.#used.filter((other) => other !== item.id)];

    if (!this.#opened.includes(item.id)) {
      this.#opened = [...this.#opened, item.id];
    }

    for (const [other, element] of this.#elements) {
      element.hidden = other !== item.id;
    }

    if (!this.#elements.has(item.id)) {
      void this.#create(item);
    }

    this.requestUpdate();
  }

  async #create(item: NavItem): Promise<void> {
    if (this.#status.get(item.id) === 'loading') {
      return;
    }

    this.#status.set(item.id, 'loading');
    this.requestUpdate();

    try {
      await item.load?.();

      // Closed meanwhile (the taskbar), or created by a second load after a close and a new open.
      if (this.#status.get(item.id) !== 'loading' || this.#elements.has(item.id)) {
        return;
      }

      const element = document.createElement(item.element);

      for (const [name, value] of Object.entries(item.attributes ?? {})) {
        element.setAttribute(name, value);
      }

      element.setAttribute('data-hash-segment', item.id);
      element.hidden = this.#active !== item.id;
      this.#elements.set(item.id, element);
      this.append(element);
      this.#status.set(item.id, 'ready');
    } catch (error) {
      console.error(`cockpit: the item "${item.id}" could not be loaded.`, error);
      this.#status.set(item.id, 'failed');
    }

    this.requestUpdate();
  }

  get #texts(): Texts {
    return textsOf(this.#i18n.adapter);
  }

  get #many(): boolean {
    return this.#shownItems.length > FEW;
  }

  // The items of the navigation, the search and the start page: all but the hidden ones (`placement`).
  get #shownItems(): readonly NavItem[] {
    return this.items.filter((item) => item.placement !== 'hidden');
  }

  // The pinned items (`placement: 'pinned'`): entries of their own, first.
  get #pinnedItems(): readonly NavItem[] {
    return this.items.filter((item) => item.placement === 'pinned');
  }

  // The items neither hidden nor pinned themselves (the start page's folders).
  get #unpinnedItems(): readonly NavItem[] {
    return this.items.filter((item) => item.placement === undefined);
  }

  // The items in the groups of the topbar and the rail: neither hidden nor pinned, nor in a pinned folder.
  get #groupedItems(): readonly NavItem[] {
    return this.#unpinnedItems.filter((item) =>
      item.subgroup === undefined || this.#subgroupOf(item.group ?? '', item.subgroup)?.placement !== 'pinned'
    );
  }

  // The pinned folders (`groups[].subgroups[].placement`), with their items (not the pinned ones), in the order of the
  // items: in the topbar and the rail after the pinned items, each one entry.
  get #pinnedFolders(): Array<{ parent: string; group: Group }> {
    return groupsOf(this.#unpinnedItems).flatMap((group) =>
      subgroupsOf(group.items).subgroups
        .filter((subgroup) => this.#subgroupOf(group.name, subgroup.name)?.placement === 'pinned')
        .map((subgroup) => ({ parent: group.name, group: subgroup }))
    );
  }

  // The search panel: by `search` (`auto`: with more than `FEW` items); always with the item switcher (it is its list).
  get #searchable(): boolean {
    return this.#layout.switcher || this.search === 'always' || (this.search === 'auto' && this.#many);
  }

  // The navigation's layout (`CockpitLayout`): by the attribute `nav` and the cockpit's own width.
  get #layout(): CockpitLayout {
    const top = this.nav === 'top' || this.nav === 'top-switcher';
    const topbar = top && !this.#narrow;
    const phoneTop = this.#phone && top;
    const bottom = this.nav === 'bottom' || (this.nav === 'auto' && this.#narrow) || (this.#phone && !phoneTop);
    const mobile = bottom || phoneTop;

    return {
      narrow: this.#narrow,
      topbar,
      switcher: topbar && this.nav === 'top-switcher',
      paneMenus: topbar && this.nav === 'top',
      bottom,
      phoneTop,
      mobile,
      rail: !topbar && !mobile && (this.#sidebar.collapsed || this.#narrow || this.#palette.isOpen),
    };
  }

  // What the app frames get (`app-frame-connection.ts`): in the phone's top bar the ☰ and the navigation's colors.
  get #headerNavigation(): AppFrameNavigation | null {
    return this.#layout.phoneTop ? { open: this.#bottomBar.open, scheme: this.navScheme, inset: PHONE_PADDING } : null;
  }

  // Whether the open app has an app frame (in the phone's top bar it has the ☰).
  get #activeHeader(): boolean {
    const app = this.#active === undefined ? undefined : this.#elements.get(this.#active);

    return app !== undefined && [...this.#headers.values()].includes(app);
  }

  // Whether the open app's app frame shows its tree.
  get #activeTree(): boolean {
    const app = this.#active === undefined ? undefined : this.#elements.get(this.#active);

    return app !== undefined && [...this.#treeHeaders].some((connection) => this.#headers.get(connection) === app);
  }

  // An app frame inside an app: the cockpit takes it (an outer cockpit does not), gives it the ☰ in the phone's top
  // bar, and forgets it when it is disconnected.
  readonly #onHeaderConnect = (event: Event) => {
    const connection = (event as CustomEvent<AppFrameConnection>).detail;
    const app = event.composedPath().find((target): target is HTMLElement =>
      target instanceof HTMLElement && target.parentElement === this
    );

    if (app === undefined) {
      return;
    }

    event.stopPropagation();
    this.#headers.set(connection, app);
    connection.disconnect = () => {
      this.#headers.delete(connection);
      this.#treeHeaders.delete(connection);
      this.requestUpdate();
    };
    connection.treeChange = (tree) => {
      if (tree) {
        this.#treeHeaders.add(connection);
      } else {
        this.#treeHeaders.delete(connection);
      }

      this.requestUpdate();
    };
    connection.setNavigation(this.#headerNavigation);
    this.requestUpdate();
  };

  get #recentItems(): NavItem[] {
    return this.#recent.flatMap((id) => this.#itemOf(id) ?? []).filter((item) => item.placement !== 'hidden')
      .slice(0, Math.max(0, this.recentCount));
  }

  // A subgroup's extra data in the config's `groups` (its icon, its placement).
  #subgroupOf(group: string, subgroup: string): NavSubgroup | undefined {
    return this.groups.find((candidate) => candidate.name === group)?.subgroups?.find((candidate) =>
      candidate.name === subgroup
    );
  }

  #subgroupIcon(group: string, subgroup: string): string | undefined {
    return this.#subgroupOf(group, subgroup)?.icon;
  }

  #labelOf(group: Group): string {
    return group.name === '' ? this.#texts.navTreeOther : group.name;
  }

  // Ctrl+K (⌘K on a Mac) opens the search, wherever the focus is. Escape closes an open two-pane menu, wherever the focus
  // is (inside the cockpit, it goes back to its entry).
  readonly #onShortcut = (event: KeyboardEvent) => {
    // A menu inside it (an item's) closes first.
    if (event.key === 'Escape' && this.#paneMenu.openKey !== undefined && !event.defaultPrevented) {
      event.preventDefault();
      this.#paneMenu.close(this.matches(':focus-within'));
      return;
    }

    if (
      this.#searchable && (event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'k'
    ) {
      event.preventDefault();
      this.#palette.open();
    }
  };

  #el(selector: string): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>(selector);
  }

  protected override render(): TemplateResult {
    const texts = this.#texts;
    const topbar = this.#layout.topbar;
    const bottom = this.#layout.bottom;
    const phoneTop = this.#layout.phoneTop;
    const rail = this.#layout.rail;
    const active = this.#itemOf(this.#active);
    const status = active === undefined ? 'ready' : this.#status.get(active.id) ?? 'loading';
    // The host's banners (the slot `banner`, e.g. a system banner) above all of it, as wide as the cockpit.
    return html`
      <div class="banners"><slot name="banner"></slot></div>
      <div
        class="mount"
        data-layout=${topbar ? 'topbar' : bottom ? 'bottom' : phoneTop ? 'phone-top' : 'sidebar'}
        data-nav-style=${this.#layout.switcher ? 'switcher' : 'tabs'}
        ?data-palette-from-expanded=${this.#palette.fromExpanded}
        ?data-palette-closing=${this.#palette.isClosing}
        @pointerover=${this.#tooltip.onEnter}
        @pointerout=${this.#tooltip.onOut}
        @focusin=${this.#tooltip.onEnter}
        @focusout=${this.#tooltip.onOut}
        @pointerdown=${{ handleEvent: this.#tooltip.onLeave, capture: true }}
      >
        <div
          class="frame"
          ?data-rail=${rail}
          ?data-resizing=${this.#sidebar.resizing}
        >
          ${
      topbar
        ? this.#topbar.render(texts)
        : phoneTop
        ? this.#activeHeader ? nothing : this.#bottomBar.phoneBar(texts, active)
        : bottom
        ? nothing
        : this.#sidebar.render(texts, rail)
    }
          <main
            class="main"
            ?data-app-frame=${phoneTop && this.#activeHeader}
            ?data-app-frame-tree=${this.#activeTree}
          >
            <slot></slot>
            ${active === undefined && this.startPage ? this.#startPage.render(texts) : nothing}
            ${
      status === 'loading'
        ? html`<div class="state" role="status"><span class="spinner" aria-hidden="true"></span>${texts.loading}</div>`
        : status === 'failed'
        ? this.#loadFailed(texts, active)
        : nothing
    }
          </main>
          ${this.taskbar && !this.#layout.mobile ? this.#taskbar() : nothing}
          ${bottom ? this.#bottomBar.render(texts) : nothing}
        </div>
        ${this.#layout.mobile ? this.#bottomBar.sheet(texts) : nothing}
        ${this.#searchable ? this.#palette.render(texts) : nothing}
        ${this.#tooltip.render()}
      </div>
    `;
  }

  // The taskbar below the open item (`taskbar: true`): the open items in the order they were opened; the last one
  // cannot be closed, except with a start page (`startPage`). None open: no taskbar.
  #taskbar(): TemplateResult | typeof nothing {
    if (this.#opened.length === 0) {
      return nothing;
    }

    const closable = this.#opened.length > 1 || this.startPage;
    const tasks: Task[] = this.#opened.flatMap((id) => {
      const item = this.#itemOf(id);

      return item === undefined
        ? []
        : [{ id: item.id, title: item.title, ...(item.icon === undefined ? {} : { icon: item.icon }), closable }];
    });

    const tag = unsafeStatic(this.#taskbarTag ??= taskbarTagFor(this.constructor));

    return staticHtml`<${tag}
      class="taskbar"
      .tasks=${tasks}
      .active=${this.#active}
      .allClosable=${this.startPage}
      .theme=${this.theme}
      .texts=${this.#texts}
      @task-select=${(event: CustomEvent<TaskEventDetail>) => this.open(event.detail.id)}
      @task-close=${(event: CustomEvent<TaskEventDetail>) => this.close(event.detail.id)}
      @task-move=${(event: CustomEvent<TaskMoveEventDetail>) => this.#moveTask(event.detail.id, event.detail.index)}
    ></${tag}>`;
  }

  // An item that could not be loaded: the status view's error, "It could not be loaded." and a button to try again.
  #loadFailed(texts: Texts, item: NavItem | undefined): TemplateResult {
    const tag = unsafeStatic(this.#statusViewTag ??= statusViewTagFor(this.constructor));

    return staticHtml`<div class="state" role="alert"><${tag}
      class="load-failed"
      kind="error"
      .message=${texts.loadFailed}
      .actionLabel=${texts.retry}
      .cockpitTheme=${this.theme}
      @action=${() => {
      if (item !== undefined) {
        this.#status.delete(item.id);
        void this.#create(item);
      }
    }}
    ></${tag}></div>`;
  }

  // A task dragged (or moved by the keys) to another place of the taskbar.
  #moveTask(id: string, index: number): void {
    if (!this.#opened.includes(id)) {
      return;
    }

    const others = this.#opened.filter((other) => other !== id);

    this.#opened = [...others.slice(0, index), id, ...others.slice(index)];
    this.requestUpdate();
  }
}
