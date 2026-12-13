/** @jsxRuntime classic */
/** @jsx h */
/** @jsxFrag Fragment */
import type {
  AnyTableController,
  FooterMode,
  PagerPosition,
  RowActionLook,
  SavedFilters,
  SelectionAppearance,
  TableDensity,
  TableLayout,
} from '../../api/data-table/index.js';
import { checkedValue, enumAttribute } from '../shared/attributes.js';
import { UiElementsConfigLink } from '../shared/ui-elements-config.js';
import { askUiElementsConfig } from '../shared/ui-elements-context.js';
import { constant } from '../shared/utils.js';
import { h, render } from '../shared/vdom/vdom.js';
import type { ControllerLink } from './controller.js';
import { linkOf } from './controller.js';
import type { ContextTarget, TableSettings } from './state/table-model.js';
import { DEFAULT_PAGE_SIZE, TableModel } from './state/table-model.js';
import { adoptTableStyleSheet, themeIdOf } from './stylesheet.js';
import { DataTableView } from './view/data-table-view.js';
import { filterKeyOwner, focusFilter } from './view/filter-drawer.js';
import { RowDrag } from './view/row-drag.js';
import { isTextEditingTarget, listenToRows } from './view/row-events.js';
import { listenForTips } from './view/tooltip.js';

export { DataTableElement };

const DENSITIES = constant(['compact', 'normal', 'comfortable'] as const satisfies readonly TableDensity[]);
const LAYOUTS = constant(['auto', 'table', 'cards'] as const satisfies readonly TableLayout[]);
const FOOTER_MODES = constant(['always', 'auto', 'never'] as const satisfies readonly FooterMode[]);
const PAGER_POSITIONS = constant(['footer', 'toolbar'] as const satisfies readonly PagerPosition[]);
const ROW_ACTION_LOOKS = constant(['icon', 'label', 'iconAndLabel'] as const satisfies readonly RowActionLook[]);
const SELECTION_APPEARANCES = constant(['neutral', 'accent'] as const satisfies readonly SelectionAppearance[]);

const OBSERVED_ATTRIBUTES = constant([
  'density',
  'layout',
  'footer',
  'pager-position',
  'striped',
  'searchable',
  'reloadable',
  'show-total',
  'selectable-groups',
  'row-action-look',
  'selection-appearance',
  'page-size',
]);

// Below this width of the table (px; 36rem at a 16px root) its rows are cards, with the layout `auto`.
const CARDS_BELOW = 576;

/**
 * A data table: the rows of a source, page by page, with sorting, a search, filters, a selection and actions, row
 * details, groups, moving rows and editing a row. What it shows comes from its `controller`
 * (`createDataTableController()`); how, from its attributes. It renders into its light DOM, so the app's CSS reaches
 * what the app puts into cells; its theme and adapter come from the nearest `UiElementsProviderElement`.
 *
 * The app registers it under a tag of its choice:
 * ```html
 * <app-data-table searchable reloadable striped></app-data-table>
 * ```
 */
class DataTableElement extends HTMLElement {
  static readonly observedAttributes = OBSERVED_ATTRIBUTES;

  readonly #link: UiElementsConfigLink;

  readonly #drag: RowDrag;

  #controllerLink: ControllerLink<unknown> | undefined;

  #model: TableModel<unknown> | undefined;

  #pageSizeOptions: readonly number[] | undefined;

  #savedFilters: SavedFilters | undefined;

  // The app's nodes of this render, by the id of their place (`data-content`), and the ids of all nodes ever placed.
  #placed = new Map<string, Node>();

  readonly #placeIds = new WeakMap<Node, string>();

  #lastPlaceId = 0;

  #renderPending = false;

  // The drawer was open at the last render: it takes the focus when it opens, and gives it back when it closes.
  #drawerWasOpen = false;

  #editWasOpen: number | undefined;

  #cleanups: (() => void)[] = [];

  constructor() {
    super();

    this.#link = new UiElementsConfigLink({
      config: () => this.#configChanged(),
      texts: () => this.#textsChanged(),
    });

    this.#drag = new RowDrag({
      grid: () => this.#grid(),
      lineCount: () => this.#model?.view().lines.length ?? 0,
      enabled: () => this.#model?.view().canReorder === true,
      move: (from, slot) => this.#model?.moveLine(from, slot),
    });
  }

  /**
   * The table's parts and remote control (`createDataTableController()`); `null` for none (an empty element). One
   * controller serves one element at a time: a controller another element has throws an `Error`, anything that is no
   * controller a `TypeError`.
   */
  get controller(): AnyTableController | null {
    return this.#controller;
  }

  set controller(controller: AnyTableController | null) {
    const link = controller === null ? undefined : linkOf(controller);

    if (link !== undefined && link.element !== undefined && link.element !== this) {
      throw new Error('This data table controller is already used by another data table: use one per table.');
    }

    this.#stop();

    if (this.#controllerLink !== undefined) {
      this.#controllerLink.element = undefined;
    }

    this.#controller = controller;
    this.#controllerLink = link;

    if (link !== undefined) {
      link.element = this;
    }

    // No controller, no table.
    if (controller === null) {
      this.replaceChildren();
    }

    if (this.isConnected) {
      this.#start();
    }
  }

  #controller: AnyTableController | null = null;

  /** The rows' vertical padding: `normal` (the default), `compact` or `comfortable`. */
  get density(): TableDensity {
    return enumAttribute(this.getAttribute('density'), DENSITIES, 'normal');
  }

  set density(value: TableDensity) {
    this.setAttribute('density', checkedValue(value, DENSITIES, 'density'));
  }

  /**
   * The rows as a table or as cards: `auto` (the default: cards in a narrow table, and the user may choose in the
   * column menu), or fixed as `table` or `cards` (no choice then).
   */
  get layout(): TableLayout {
    return enumAttribute(this.getAttribute('layout'), LAYOUTS, 'auto');
  }

  set layout(value: TableLayout) {
    this.setAttribute('layout', checkedValue(value, LAYOUTS, 'layout'));
  }

  /**
   * The footer with the pager: `auto` (the default: only with something to page or to choose), `always` (with rows)
   * or `never`.
   */
  get footer(): FooterMode {
    return enumAttribute(this.getAttribute('footer'), FOOTER_MODES, 'auto');
  }

  set footer(value: FooterMode) {
    this.setAttribute('footer', checkedValue(value, FOOTER_MODES, 'footer'));
  }

  /** Where the pager is: in the `footer` (the default), or at the end of the `toolbar` (no footer then). */
  get pagerPosition(): PagerPosition {
    return enumAttribute(this.getAttribute('pager-position'), PAGER_POSITIONS, 'footer');
  }

  set pagerPosition(value: PagerPosition) {
    this.setAttribute('pager-position', checkedValue(value, PAGER_POSITIONS, 'pagerPosition'));
  }

  /** Every other row with a background. */
  get striped(): boolean {
    return this.hasAttribute('striped');
  }

  set striped(value: boolean) {
    this.toggleAttribute('striped', Boolean(value));
  }

  /** A search box in the toolbar (the source gets its text as `query.search`). */
  get searchable(): boolean {
    return this.hasAttribute('searchable');
  }

  set searchable(value: boolean) {
    this.toggleAttribute('searchable', Boolean(value));
  }

  /** A Reload button in the toolbar. */
  get reloadable(): boolean {
    return this.hasAttribute('reloadable');
  }

  set reloadable(value: boolean) {
    this.toggleAttribute('reloadable', Boolean(value));
  }

  /** The total number of rows after the title. */
  get showTotal(): boolean {
    return this.hasAttribute('show-total');
  }

  set showTotal(value: boolean) {
    this.toggleAttribute('show-total', Boolean(value));
  }

  /** A checkbox in every group header that selects the group's rows (with multi selection). */
  get selectableGroups(): boolean {
    return this.hasAttribute('selectable-groups');
  }

  set selectableGroups(value: boolean) {
    this.toggleAttribute('selectable-groups', Boolean(value));
  }

  /** What a row's action shows when it has an icon and a label: the `icon` (the default), the `label`, or both. */
  get rowActionLook(): RowActionLook {
    return enumAttribute(this.getAttribute('row-action-look'), ROW_ACTION_LOOKS, 'icon');
  }

  set rowActionLook(value: RowActionLook) {
    this.setAttribute('row-action-look', checkedValue(value, ROW_ACTION_LOOKS, 'rowActionLook'));
  }

  /** A selected row's background: `neutral` (the default) or tinted in the `accent`. */
  get selectionAppearance(): SelectionAppearance {
    return enumAttribute(this.getAttribute('selection-appearance'), SELECTION_APPEARANCES, 'neutral');
  }

  set selectionAppearance(value: SelectionAppearance) {
    this.setAttribute('selection-appearance', checkedValue(value, SELECTION_APPEARANCES, 'selectionAppearance'));
  }

  /**
   * The rows per page: the attribute is what the table starts with (25 without it), the property what it has now
   * (the user may choose another in the footer). Setting it loads the first page; not a positive integer throws a
   * `RangeError`.
   */
  get pageSize(): number {
    return this.#model?.pageSize ?? this.#initialPageSize();
  }

  set pageSize(value: number) {
    if (!Number.isInteger(value) || value < 1) {
      throw new RangeError(`Invalid pageSize: ${String(value)} (a positive integer)`);
    }

    this.setAttribute('page-size', String(value));
    this.#model?.changePageSize(value);
  }

  /** The page sizes the footer offers; `null` (the default): 10, 25, 50, 100. The current size is always among them. */
  get pageSizeOptions(): readonly number[] | null {
    return this.#pageSizeOptions ?? null;
  }

  set pageSizeOptions(value: readonly number[] | null) {
    this.#pageSizeOptions = value ?? undefined;
    this.#requestRender();
  }

  /**
   * Saved filters in the filter drawer: the list the app stores, and how to save, remove and share one; `null` (the
   * default) for none. A changed list is set again.
   */
  get savedFilters(): SavedFilters | null {
    return this.#savedFilters ?? null;
  }

  set savedFilters(value: SavedFilters | null) {
    this.#savedFilters = value ?? undefined;
    this.#requestRender();
  }

  connectedCallback(): void {
    this.#link.connect(this);
    this.#start();
  }

  disconnectedCallback(): void {
    this.#stop();
    this.#link.disconnect();
  }

  attributeChangedCallback(): void {
    this.#requestRender();
  }

  /** Internal: asks the provider again. */
  [askUiElementsConfig](): void {
    this.#link.ask();
  }

  // The table lives while the element is connected and has a controller: its state (the page, the search, the
  // selection) starts anew with each start.
  #start(): void {
    const link = this.#controllerLink;

    if (link === undefined || this.#model !== undefined) {
      return;
    }

    const model = new TableModel<unknown>({
      options: () => link.options,
      settings: () => this.#settings(),
      i18n: () => this.#link.i18n,
      pageSize: this.#initialPageSize(),
      grid: () => this.#grid(),
      render: () => this.#requestRender(),
      selectionChanged: () => {
        for (const listener of link.selectionListeners) {
          listener(model.selection.selectedRows);
        }
      },
    });

    this.#model = model;
    link.model = model;

    adoptTableStyleSheet(this, this.#link.theme);
    this.#listen();
    model.start();
    this.#renderNow();
  }

  #stop(): void {
    for (const cleanup of this.#cleanups) {
      cleanup();
    }

    this.#cleanups = [];
    this.#model?.dispose();
    this.#model = undefined;

    if (this.#controllerLink !== undefined) {
      this.#controllerLink.model = undefined;
    }
  }

  #settings(): TableSettings {
    return {
      density: this.density,
      layout: this.hasAttribute('layout') ? this.layout : undefined,
      footer: this.footer,
      pagerPosition: this.pagerPosition,
      striped: this.striped,
      searchable: this.searchable,
      reloadable: this.reloadable,
      showTotal: this.showTotal,
      selectableGroups: this.selectableGroups,
      rowActionLook: this.rowActionLook,
      selectionAppearance: this.selectionAppearance,
      pageSizeOptions: this.#pageSizeOptions,
      savedFilters: this.#savedFilters,
    };
  }

  // A missing or invalid attribute is the default.
  #initialPageSize(): number {
    const value = Number(this.getAttribute('page-size'));

    return Number.isInteger(value) && value >= 1 ? value : DEFAULT_PAGE_SIZE;
  }

  #grid(): HTMLElement | null {
    return this.querySelector<HTMLElement>(':scope > .data-table .data-table__grid');
  }

  // A provider's new theme or adapter.
  #configChanged(): void {
    if (this.#model !== undefined) {
      adoptTableStyleSheet(this, this.#link.theme);
      this.#textsChanged();
    }
  }

  // Another language: the app's content is asked again.
  #textsChanged(): void {
    this.#model?.refreshContent();
    this.#requestRender();
  }

  // The listeners that live as long as the table: on the element itself, so they see whatever is rendered.
  #listen(): void {
    const model = () => this.#model;

    // Before the context menu element sees the event: its entries are those of the row or group header clicked.
    const contextMenu = (event: MouseEvent) => this.#prepareContextMenu(event);
    const keyDown = (event: KeyboardEvent) => this.#keyDown(event);
    const pointerDown = (event: PointerEvent) => this.#pointerDownOutside(event);
    const escape = (event: KeyboardEvent) => this.#escapeElsewhere(event);

    // Below the cards' breakpoint, an `auto` table shows cards.
    const observer = new ResizeObserver(([entry]) => {
      if (entry !== undefined) {
        this.#model?.setNarrow(entry.contentRect.width > 0 && entry.contentRect.width < CARDS_BELOW);
        // The filter pills may wrap differently now.
        this.#placeDrawer();
      }
    });

    observer.observe(this);
    this.addEventListener('contextmenu', contextMenu, { capture: true });
    this.addEventListener('keydown', keyDown);
    document.addEventListener('pointerdown', pointerDown, { capture: true });
    document.addEventListener('keydown', escape);

    this.#cleanups = [
      listenToRows(this, model),
      listenForTips(this, () => this.querySelector<HTMLElement>(':scope > .data-table > .data-table__tooltip')),
      () => observer.disconnect(),
      () => this.removeEventListener('contextmenu', contextMenu, { capture: true }),
      () => this.removeEventListener('keydown', keyDown),
      () => document.removeEventListener('pointerdown', pointerDown, { capture: true }),
      () => document.removeEventListener('keydown', escape),
    ];
  }

  // The context menu of a row (or its detail row, or its card) or of a group header: the table's context menu element
  // gets the entries for what was clicked, and opens. Without entries (no actions for it, a control of its own, the
  // edited row) the browser's own menu shows.
  #prepareContextMenu(event: MouseEvent): void {
    const menu = this.querySelector<HTMLElement & { items: readonly unknown[] }>('.data-table__context-menu');
    const origin = event.target instanceof Element ? event.target : null;
    const element = origin?.closest<HTMLElement>('[data-row-key], [data-group-key]');

    if (menu === null || this.#model === undefined) {
      return;
    }

    const target: ContextTarget | undefined = element == null || element.hasAttribute('data-edit-form')
      ? undefined
      : element.dataset['groupKey'] !== undefined
      ? { type: 'group', key: element.dataset['groupKey'] }
      : { type: 'row', key: element.dataset['rowKey'] ?? '' };

    menu.items = target === undefined || isTextEditingTarget(origin) ? [] : this.#model.contextMenuOf(target);
  }

  // The keys of the open edit form and of the open filter drawer: Enter in a text input confirms (saves the row,
  // applies the filters), Escape cancels. Not the keys of a popup inside them (a select's list, a date picker): it
  // chooses or closes there.
  #keyDown(event: KeyboardEvent): void {
    const model = this.#model;
    const origin = event.target instanceof Element ? event.target : null;

    if (model === undefined || origin === null || event.defaultPrevented || event.isComposing) {
      return;
    }

    const owner = filterKeyOwner(event);
    const inForm = origin.closest('[data-edit-form]') !== null;
    const inDrawer = origin.closest('[data-filter-drawer]') !== null;

    if (event.key === 'Enter' && owner === 'input' && (inForm || inDrawer)) {
      event.preventDefault();

      if (inForm) {
        model.edit.save();
      } else {
        model.drawer.apply();
      }
    } else if (
      event.key === 'Escape' && owner !== 'popup' && (model.edit.current !== undefined || model.drawer.isOpen)
    ) {
      event.preventDefault();
      event.stopPropagation();

      if (model.edit.current !== undefined) {
        model.edit.cancel();
      } else {
        model.drawer.close();
      }
    }
  }

  // A press outside the open filter drawer closes it, but only while nothing was changed since it opened (else the
  // draft would be lost by accident). Not outside: the drawer, its popups, and the filter button (it toggles).
  #pointerDownOutside(event: PointerEvent): void {
    const drawer = this.#model?.drawer;

    if (drawer === undefined || !drawer.isOpen || drawer.isChanged || event.button !== 0) {
      return;
    }

    const inside = event.composedPath().some((node) =>
      node instanceof Element
      && (node.hasAttribute('data-filter-drawer') || node.hasAttribute('popover')
        || node.classList.contains('data-table__filter-button-group'))
    );

    if (inside) {
      return;
    }

    // The click that closes it does nothing else (a row is not selected by it).
    const swallow = (click: MouseEvent) => {
      click.stopPropagation();
      click.preventDefault();
    };

    document.addEventListener('click', swallow, { capture: true });
    document.addEventListener(
      'pointerup',
      () => setTimeout(() => document.removeEventListener('click', swallow, { capture: true })),
      { capture: true, once: true },
    );
    drawer.close();
  }

  // Escape closes the open filter drawer also while the focus is elsewhere on the page (after a click on a disabled
  // part). Not the Escape of a popup (it closes the popup), nor one handled already (the table's own stops it).
  #escapeElsewhere(event: KeyboardEvent): void {
    const drawer = this.#model?.drawer;

    if (
      drawer?.isOpen === true && event.key === 'Escape' && !event.defaultPrevented && !event.isComposing
      && filterKeyOwner(event) !== 'popup'
    ) {
      drawer.close();
    }
  }

  // The open filter drawer covers the toolbar's bar and the filter pills too: it reaches up by the distance from the
  // top of the bar (or of the pills, without a bar) to its own place, measured after each render and when the table
  // changes its size. When it has just opened, it is also decided whether its filters get two columns: when one
  // column would scroll (before it reaches up: it grows by that, so the filters may scroll by that much less).
  #placeDrawer(): void {
    const drawer = this.querySelector<HTMLElement>(':scope > .data-table > .data-table__stack > .data-table__drawer');
    const state = this.#model?.drawer;

    if (drawer === null || state === undefined) {
      return;
    }

    const toolbar = this.querySelector(':scope > .data-table > .data-table__toolbar');
    const top = toolbar?.querySelector('.data-table__bar') ?? toolbar?.querySelector('.data-table__pills');
    const stack = drawer.parentElement;

    const reach = top == null || stack === null
      ? 0
      : Math.max(0, stack.getBoundingClientRect().top - top.getBoundingClientRect().top);

    if (state.twoColumns === undefined) {
      const body = drawer.querySelector('.data-table__drawer-body');

      state.layOut(body !== null && body.scrollHeight - body.clientHeight > reach + 1);
    }

    drawer.style.top = `${-reach}px`;
  }

  // Many changes in one task give one render.
  #requestRender(): void {
    if (this.#model === undefined || this.#renderPending) {
      return;
    }

    this.#renderPending = true;

    queueMicrotask(() => {
      this.#renderPending = false;
      this.#renderNow();
    });
  }

  #renderNow(): void {
    const model = this.#model;

    if (model === undefined) {
      return;
    }

    this.#placed = new Map();

    const context = { view: model.view(), model, drag: this.#drag, place: (node: Node) => this.#place(node) };

    render(<DataTableView context={context} themeId={themeIdOf(this.#link.theme)} />, this);
    this.#fillPlaces();
    this.#placeDrawer();
    this.#moveFocus(context.view);
  }

  // The place of a node of the app in the tree: its id, the same on every render.
  #place(node: Node): string {
    let id = this.#placeIds.get(node);

    if (id === undefined) {
      id = String(++this.#lastPlaceId);
      this.#placeIds.set(node, id);
    }

    this.#placed.set(id, node);

    return id;
  }

  // After a render: each place gets its node (the virtual DOM leaves a place's content alone).
  #fillPlaces(): void {
    for (const place of this.querySelectorAll<HTMLElement>('[data-content]')) {
      const node = this.#placed.get(place.dataset['content'] ?? '');

      if (node !== undefined && (place.firstChild !== node || place.childNodes.length !== 1)) {
        place.replaceChildren(node);
      }
    }
  }

  // The filter drawer and the edit form take the focus when they open: the drawer's clicked filter (a pill) or its
  // first one, the form's first editor.
  #moveFocus(
    view: { drawer: { isOpen: boolean; focusKey: string | undefined }; edit: { id: number } | undefined },
  ): void {
    if (view.drawer.isOpen && !this.#drawerWasOpen) {
      focusFilter(this.querySelector('[data-filter-drawer]'), view.drawer.focusKey);
    }

    if (view.edit !== undefined && view.edit.id !== this.#editWasOpen) {
      this.querySelector<HTMLElement>('[data-edit-form] .data-table__editor, [data-edit-form] [data-content] *')
        ?.focus();
    }

    this.#drawerWasOpen = view.drawer.isOpen;
    this.#editWasOpen = view.edit?.id;
  }
}
