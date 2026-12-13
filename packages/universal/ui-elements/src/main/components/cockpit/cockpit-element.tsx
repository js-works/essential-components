/** @jsxRuntime classic */
/** @jsx h */
/** @jsxFrag Fragment */
import type {
  CockpitNav,
  MenuEntry,
  NavTreeFolder,
  NavTreeItem,
  NavTreeNavigateDetail,
  TopBarAction,
  TopBarUser,
} from '../../index.js';
import { ButtonElement } from '../button/button-element.js';
import { MenuButtonElement } from '../menu-button/menu-button-element.js';
import { foldersOf, groupsOf } from '../nav-tree/groups.js';
import { NavTreeElement } from '../nav-tree/nav-tree-element.js';
import { checkedValue, enumAttribute } from '../shared/attributes.js';
import { isFilled } from '../shared/elements.js';
import { createRegistry } from '../shared/registry.js';
import { createLocalizer } from '../shared/texts.js';
import { UiElementsConfigLink } from '../shared/ui-elements-config.js';
import { askUiElementsConfig } from '../shared/ui-elements-context.js';
import { constant } from '../shared/utils.js';
import type { VElement } from '../shared/vdom/types.js';
import { h, render } from '../shared/vdom/vdom.js';
import { TextFieldElement } from '../text-field/text-field-element.js';
import { TopBarElement } from '../top-bar/top-bar-element.js';
import { initialsOf, userMenuOf } from '../top-bar/user.js';
import { cockpitStyleSheet } from './styles.js';

export { CockpitElement };

const NAVS = constant(['top', 'side'] as const);

// Narrower than this (its own width, in px), the navigation is a drawer.
const NARROW = 720;

const topBarTag = createRegistry('cockpit-top-bar', () => class extends TopBarElement {});
const navTreeTag = createRegistry('cockpit-nav-tree', () => class extends NavTreeElement {});
const buttonTag = createRegistry('cockpit-button', () => class extends ButtonElement {});
const menuButtonTag = createRegistry('cockpit-menu-button', () => class extends MenuButtonElement {});
const textFieldTag = createRegistry('cockpit-text-field', () => class extends TextFieldElement {});

// A section of the start page: the items without a group (no heading), a group's items without a folder (the group's
// name), a folder (its name and icon).
type StartSection = { key: string; label: string; icon: string | undefined; items: readonly NavTreeItem[] };

type Localizer = ReturnType<typeof createLocalizer>;

/**
 * The frame of an app: its navigation (a top bar, or a sidebar with a nav tree; in a narrow window a drawer), the
 * app's content (the default slot) beside it, and a start page of the navigation's items as cards. One set of data
 * for all of them (`items`, `folders`, `active`; `actions`, `user`, `userMenu`).
 *
 * It fills its container (the app gives the height, e.g. `100dvh`); only the content scrolls. It never changes the
 * URL or `active` itself: a plain click on an item, a card or the brand fires the cancelable `navigate`
 * (`NavTreeNavigateDetail`, bubbling, composed; the brand's with the id `''`), which the app's router answers.
 *
 * The app registers it under a tag of its choice:
 * ```html
 * <app-cockpit headline="Back Office" active="employees" start-page><main>…</main></app-cockpit>
 * ```
 *
 * @slot - The app's content.
 * @slot logo - Before the headline.
 * @slot end - The app's own in the navigation: in the top bar before the actions, in the sidebar above its foot.
 * @customElement
 */
class CockpitElement extends HTMLElement {
  static readonly observedAttributes = ['headline', 'subheadline', 'active', 'nav', 'start-page', 'start-href'];

  readonly #link: UiElementsConfigLink;

  readonly #root: HTMLElement;

  readonly #resizes: ResizeObserver | undefined;

  #items: readonly NavTreeItem[] = [];

  #folders: readonly NavTreeFolder[] = [];

  #actions: readonly TopBarAction[] = [];

  #user: TopBarUser | null = null;

  #userMenu: readonly MenuEntry[] = [];

  #narrow = false;

  #drawerOpen = false;

  #filter = '';

  #hasLogo = false;

  #hasEnd = false;

  #scheduled = false;

  constructor() {
    super();

    this.#link = new UiElementsConfigLink({
      config: () => {
        this.shadowRoot!.adoptedStyleSheets = [cockpitStyleSheet(this.#link.theme)];
        this.#render();
      },
      texts: () => this.#render(),
    });

    const root = this.attachShadow({ mode: 'open' });

    root.adoptedStyleSheets = [cockpitStyleSheet(this.#link.theme)];
    this.#root = document.createElement('div');
    this.#root.style.display = 'contents';
    root.append(this.#root);

    this.#resizes = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(([entry]) => {
      const narrow = (entry?.contentRect.width ?? Infinity) < NARROW;

      if (narrow !== this.#narrow) {
        this.#narrow = narrow;
        this.#drawerOpen = false;
        this.#render();
      }
    });

    // A choice in the navigation closes the drawer.
    this.addEventListener('navigate', () => {
      if (this.#drawerOpen) {
        this.#drawerOpen = false;
        this.#schedule();
      }
    });

    for (const property of ['items', 'folders', 'actions', 'user', 'userMenu'] as const) {
      this.#upgradeProperty(property);
    }

    this.#render();
  }

  /** The app's name, in the navigation and as the start page's title; `''`: none. */
  get headline(): string {
    return this.getAttribute('headline') ?? '';
  }

  set headline(value: string) {
    this.setAttribute('headline', value);
  }

  /** Beside or below the app's name, muted; the start page's second line. */
  get subheadline(): string {
    return this.getAttribute('subheadline') ?? '';
  }

  set subheadline(value: string) {
    this.setAttribute('subheadline', value);
  }

  /** The navigation: the nav tree's items (see `NavTreeElement`, `TopBarElement`). */
  get items(): readonly NavTreeItem[] {
    return this.#items;
  }

  set items(value: readonly NavTreeItem[]) {
    this.#items = Object.freeze([...value]);
    this.#schedule();
  }

  /** The folders' icons and menus, by their name and group. */
  get folders(): readonly NavTreeFolder[] {
    return this.#folders;
  }

  set folders(value: readonly NavTreeFolder[]) {
    this.#folders = Object.freeze([...value]);
    this.#schedule();
  }

  /** The id of the active item; `''` (the default): none (with `startPage`: the start page shows). */
  get active(): string {
    return this.getAttribute('active') ?? '';
  }

  set active(value: string) {
    this.setAttribute('active', value);
  }

  /** The attribute `nav`: `top` (the default) or `side`; in a narrow cockpit (below 720px) always a drawer. */
  get nav(): CockpitNav {
    return enumAttribute(this.getAttribute('nav'), NAVS, 'top');
  }

  set nav(value: CockpitNav) {
    this.setAttribute('nav', checkedValue(value, NAVS, 'nav'));
  }

  /**
   * The start page (the attribute `start-page`): while no item is active, the items as cards (with a filter) in
   * place of the app's content, and the brand is a link to it (`startHref`).
   */
  get startPage(): boolean {
    return this.hasAttribute('start-page');
  }

  set startPage(value: boolean) {
    this.toggleAttribute('start-page', value);
  }

  /** The link of the brand with a start page (the attribute `start-href`, `#` by default). */
  get startHref(): string {
    return this.getAttribute('start-href') ?? '#';
  }

  set startHref(value: string) {
    this.setAttribute('start-href', value);
  }

  /** The icon buttons of the navigation (see `TopBarAction`). */
  get actions(): readonly TopBarAction[] {
    return this.#actions;
  }

  set actions(value: readonly TopBarAction[]) {
    this.#actions = Object.freeze([...value]);
    this.#schedule();
  }

  /** The signed-in user; `null` (the default): none. */
  get user(): TopBarUser | null {
    return this.#user;
  }

  set user(value: TopBarUser | null) {
    this.#user = value;
    this.#schedule();
  }

  /** The menu of the user. */
  get userMenu(): readonly MenuEntry[] {
    return this.#userMenu;
  }

  set userMenu(value: readonly MenuEntry[]) {
    this.#userMenu = Object.freeze([...value]);
    this.#schedule();
  }

  connectedCallback(): void {
    this.#link.connect(this);
    this.#resizes?.observe(this);
  }

  disconnectedCallback(): void {
    this.#link.disconnect();
    this.#resizes?.disconnect();
  }

  attributeChangedCallback(name: string): void {
    // An item was opened: the start page's filter starts empty the next time.
    if (name === 'active' && this.active !== '') {
      this.#filter = '';
    }

    this.#schedule();
  }

  /** Internal: React's provider asks again (see `askUiElementsConfig`). */
  [askUiElementsConfig](): void {
    this.#link.ask();
  }

  // A property set before the element was upgraded is an own property of the instance that hides our accessor.
  #upgradeProperty(property: string): void {
    if (Object.hasOwn(this, property)) {
      const value: unknown = Reflect.get(this, property);

      Reflect.deleteProperty(this, property);
      Reflect.set(this, property, value);
    }
  }

  // One render for the changes of a task's step (several properties set in a row).
  #schedule(): void {
    if (!this.#scheduled) {
      this.#scheduled = true;
      queueMicrotask(() => {
        this.#scheduled = false;
        this.#render();
      });
    }
  }

  // A plain click (no modifier, the main button) fires `navigate`; canceled, the browser does not follow the link.
  #click(event: MouseEvent, id: string, href: string): void {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    const detail: NavTreeNavigateDetail = { id, href };

    if (!this.dispatchEvent(new CustomEvent('navigate', { detail, bubbles: true, composed: true, cancelable: true }))) {
      event.preventDefault();
    }
  }

  #setDrawer(open: boolean): void {
    if (open !== this.#drawerOpen) {
      this.#drawerOpen = open;
      this.#render();
    }
  }

  // The drawer is a modal dialog: opened and closed after the render, by its state.
  #syncDrawer(): void {
    const drawer = this.#root.querySelector<HTMLDialogElement>('.drawer');

    if (drawer === null || typeof drawer.showModal !== 'function' || !drawer.isConnected) {
      return;
    }

    if (this.#drawerOpen && !drawer.open) {
      drawer.showModal();
    } else if (!this.#drawerOpen && drawer.open) {
      drawer.close();
    }
  }

  #render(): void {
    const text = createLocalizer(this.#link.i18n);
    const start = this.startPage && this.active === '';
    const layout = this.#narrow ? 'narrow' : this.nav;

    const content = (
      <div class="content" key="content">
        {start ? this.#startPage(text) : null}
        <slot hidden={start} />
      </div>
    );

    render(
      <div class="frame" data-layout={layout}>
        {layout === 'top' ? this.#topBar() : layout === 'side' ? this.#sidebar(text, false) : this.#head(text)}
        {content}
        {layout === 'narrow'
          ? (
            <dialog
              class="drawer"
              key="drawer"
              aria-label={text('cockpitNavigation', null)}
              onclose={() => this.#setDrawer(false)}
              onclick={(event: MouseEvent) => {
                // A click on the backdrop (the dialog itself, not what is in it).
                if (event.target === event.currentTarget) {
                  this.#setDrawer(false);
                }
              }}
            >
              {this.#drawerOpen ? this.#sidebar(text, true) : null}
            </dialog>
          )
          : null}
      </div>,
      this.#root,
    );

    this.#syncDrawer();
  }

  // The top bar, with the app's slots passed on to it.
  #topBar(): VElement {
    return h(
      topBarTag(),
      {
        class: 'bar',
        key: 'top',
        headline: this.headline,
        subheadline: this.subheadline,
        active: this.active,
        startHref: this.startPage ? this.startHref : '',
        items: this.#items,
        folders: this.#folders,
        actions: this.#actions,
        user: this.#user,
        userMenu: this.#userMenu,
      },
      <slot name="logo" slot="logo" />,
      <slot name="end" slot="end" />,
    );
  }

  // The narrow layout's head line: the button of the drawer, the app's name.
  #head(text: Localizer): VElement {
    return (
      <header class="head" key="head">
        {h(
          buttonTag(),
          {
            class: 'icon-button',
            type: 'button',
            variant: 'subtle',
            'aria-label': text('cockpitOpenNavigation', null),
            'aria-expanded': String(this.#drawerOpen),
            onclick: () => this.#setDrawer(true),
          },
          <span class="action-icon" data-icon="menu" aria-hidden="true" />,
        )}
        {this.startPage
          ? (
            <a
              class="head-title"
              href={this.startHref}
              onclick={(event: MouseEvent) => this.#click(event, '', this.startHref)}
            >
              {this.headline}
            </a>
          )
          : <span class="head-title">{this.headline}</span>}
      </header>
    );
  }

  // The sidebar (`nav="side"`, and the drawer's content): the brand, the nav tree, the app's slot `end`, and a foot
  // with the user and the actions.
  #sidebar(text: Localizer, drawer: boolean): VElement {
    const user = this.#user;

    const brand = [
      <span class="logo" aria-hidden="true" hidden={!this.#hasLogo}>
        <slot
          name="logo"
          onslotchange={(event: Event) => {
            this.#hasLogo = isFilled(event.target as HTMLSlotElement);
            this.#render();
          }}
        />
      </span>,
      <span class="brand-text">
        <span class="title">{this.headline}</span>
        {this.subheadline === '' ? null : <span class="subtitle">{this.subheadline}</span>}
      </span>,
    ];

    const close = drawer
      ? h(
        buttonTag(),
        {
          class: 'icon-button',
          type: 'button',
          variant: 'subtle',
          'aria-label': text('cockpitCloseNavigation', null),
          onclick: () => this.#setDrawer(false),
        },
        <span class="action-icon" data-icon="close" aria-hidden="true" />,
      )
      : null;

    return (
      <aside class="sidebar" key="sidebar">
        <div class="brand" hidden={this.headline === '' && !drawer}>
          {this.startPage
            ? (
              <a
                class="brand-link"
                style="display: contents; color: inherit; text-decoration: none"
                href={this.startHref}
                onclick={(event: MouseEvent) => this.#click(event, '', this.startHref)}
              >
                {brand}
              </a>
            )
            : brand}
          {close}
        </div>
        <nav class="nav" aria-label={text('cockpitNavigation', null)}>
          {h(navTreeTag(), {
            class: 'tree',
            active: this.active,
            items: this.#items,
            folders: this.#folders,
          })}
        </nav>
        <div class="sidebar-end" data-filled={this.#hasEnd ? '' : undefined}>
          <slot
            name="end"
            onslotchange={(event: Event) => {
              this.#hasEnd = isFilled(event.target as HTMLSlotElement);
              this.#render();
            }}
          />
        </div>
        {user === null && this.#actions.length === 0 ? null : (
          <div class="sidebar-foot">
            {user === null ? null : this.#userRow(user, text)}
            <div class="actions">{this.#actions.map((action) => this.#action(action))}</div>
          </div>
        )}
      </aside>
    );
  }

  // The user's row: the avatar, the name and the second line; with a menu a button that opens it above.
  #userRow(user: TopBarUser, text: Localizer): VElement {
    const content = [
      user.avatar === undefined
        ? <span class="avatar" aria-hidden="true">{initialsOf(user.name)}</span>
        : <img class="avatar" src={user.avatar} alt="" />,
      <span class="user-text">
        <span class="user-name">{user.name}</span>
        {user.detail === undefined ? null : <span class="user-detail">{user.detail}</span>}
      </span>,
    ];

    return this.#userMenu.length === 0 ? <div class="user">{content}</div> : h(
      menuButtonTag(),
      {
        class: 'user',
        variant: 'subtle',
        placement: 'top-start',
        chevronless: true,
        'aria-label': text('topBarAccount', { name: user.name }),
        items: userMenuOf(user, this.#userMenu),
      },
      ...content,
    );
  }

  #action(action: TopBarAction): VElement {
    const icon = <span class="action-icon" style={`mask-image: ${action.icon}`} aria-hidden="true" />;
    const props = {
      key: action.id,
      class: 'action',
      variant: 'subtle',
      title: action.label,
      'aria-label': action.label,
    };

    return action.menu === undefined
      ? h(buttonTag(), { ...props, type: 'button', onclick: () => action.onSelect?.() }, icon)
      : h(menuButtonTag(), { ...props, placement: 'top-end', chevronless: true, items: action.menu }, icon);
  }

  // The sections of the start page whose items match the filter (every word in the label, the description, the group
  // or the folder).
  #startSections(): StartSection[] {
    const words = this.#filter.toLowerCase().split(/\s+/).filter((word) => word !== '');

    const matches = (item: NavTreeItem) => {
      const hay = [item.label, item.description, item.group, item.folder].join(' ').toLowerCase();

      return words.every((word) => hay.includes(word));
    };

    return groupsOf(this.#items)
      .flatMap((group): StartSection[] => {
        const { loose, folders } = foldersOf(group.items);

        return [
          { key: `group:${group.name}`, label: group.name, icon: undefined, items: loose },
          ...folders.map((folder) => ({
            key: `folder:${group.name}/${folder.name}`,
            label: folder.name,
            icon: this.#folders.find((each) => each.name === folder.name && (each.group ?? '') === group.name)?.icon,
            items: folder.items,
          })),
        ];
      })
      .map((section) => ({ ...section, items: section.items.filter(matches) }))
      .filter((section) => section.items.length > 0);
  }

  // The start page: the title and the filter, then the items as cards by folder. Enter in the filter opens the first
  // card, Escape clears it, Down goes to the first card.
  #startPage(text: Localizer): VElement {
    const sections = this.#startSections();
    const firstCard = () => this.#root.querySelector<HTMLElement>('.card');

    return (
      <div class="start" key="start">
        <div class="start-top">
          <div>
            <h1 class="start-title">{this.headline}</h1>
            {this.subheadline === '' ? null : <p class="start-subtitle">{this.subheadline}</p>}
          </div>
          {h(textFieldTag(), {
            class: 'start-filter',
            label: text('cockpitFilter', null),
            placeholder: text('cockpitFilter', null),
            clearable: true,
            value: this.#filter,
            oninput: (event: Event) => {
              this.#filter = (event.currentTarget as TextFieldElement).value;
              this.#render();
            },
            onkeydown: (event: KeyboardEvent) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                firstCard()?.click();
              } else if (event.key === 'Escape' && this.#filter !== '') {
                event.preventDefault();
                this.#filter = '';
                this.#render();
              } else if (event.key === 'ArrowDown') {
                event.preventDefault();
                firstCard()?.focus();
              }
            },
          })}
        </div>
        {sections.length === 0 ? <p class="start-empty" role="status">{text('cockpitNoMatches', null)}</p> : null}
        {sections.map((section) => (
          <section class="start-section" key={section.key}>
            {section.label === '' ? null : (
              <h2 class="start-heading">
                {section.icon === undefined
                  ? null
                  : <span class="icon" style={`mask-image: ${section.icon}`} aria-hidden="true" />}
                <span>{section.label}</span>
              </h2>
            )}
            <ul class="cards">
              {section.items.map((item) => (
                <li key={item.id}>
                  <a
                    class="card"
                    href={item.href}
                    onclick={(event: MouseEvent) => this.#click(event, item.id, item.href)}
                  >
                    <span class="card-icon" data-icon={item.icon === undefined ? undefined : ''} aria-hidden="true">
                      {item.icon === undefined
                        ? initialsOf(item.label)
                        : <span class="icon" style={`mask-image: ${item.icon}`} />}
                    </span>
                    <span class="card-text">
                      <span class="card-label">{item.label}</span>
                      {item.description === undefined
                        ? null
                        : <span class="card-description">{item.description}</span>}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    );
  }
}
