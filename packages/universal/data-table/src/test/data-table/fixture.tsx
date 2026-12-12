import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, vi } from 'vitest';

import type { DataTableProps, RowPage, RowQuery, TableAction, TableColumn } from '../../main/api/react/index.js';
import { STYLE_SOURCE as baseStylesheet } from '../../main/core/view/styles/index.js';
import { createDataTableComponent } from '../../main/react/create-data-table-component.js';

export type { NavProps, Person };
export {
  cellOf,
  chooseFilterOption,
  chooseIn,
  choosePageSize,
  clearSelectionWith,
  click,
  clickCell,
  columns,
  createSource,
  declarationsOf,
  doubleClickCell,
  filterControl,
  filterField,
  filterOptions,
  hover,
  isSelected,
  loaded,
  mockHeaderWidths,
  Nav,
  openFilters,
  pageSizeButton,
  people,
  pressInFilter,
  renderNav,
  selectionActions,
  selectorsInMedia,
  shownIn,
  slowSource,
  sourceRules,
  sourceSheet,
  typeInFilter,
};

// The component under test: created without a configuration (English texts, the default theme).
const Nav = createDataTableComponent();

type Person = { id: number; name: string; city: string };

const people: readonly Person[] = Array.from({ length: 60 }, (_, index) => ({
  id: index + 1,
  name: `Person ${String(index + 1).padStart(2, '0')}`,
  city: index % 2 === 0 ? 'Vienna' : 'Berlin',
}));

const columns: readonly TableColumn<Person>[] = [
  { key: 'name', header: 'Name', sortable: true },
  { key: 'city', header: 'City' },
];

function createSource() {
  return vi.fn(async (query: RowQuery): Promise<RowPage<Person>> => {
    const text = query.search.toLowerCase();
    const { name: nameFilter, city: cityFilter } = query.filters;
    const sorted = people
      .filter((person) => text === '' || `${person.name} ${person.city}`.toLowerCase().includes(text))
      .filter((person) => {
        // A text filter is `{ text, match }`.
        if (typeof nameFilter !== 'object' || nameFilter === null || Array.isArray(nameFilter)) {
          return true;
        }

        const { text: needle, match } = nameFilter as { text?: unknown; match?: unknown };
        const name = person.name.toLowerCase();

        if (typeof needle !== 'string') {
          return true;
        }

        return match === 'startsWith'
          ? name.startsWith(needle.toLowerCase())
          : match === 'endsWith'
          ? name.endsWith(needle.toLowerCase())
          : name.includes(needle.toLowerCase());
      })
      .filter((person) =>
        typeof cityFilter === 'string'
          ? person.city === cityFilter
          : !Array.isArray(cityFilter) || cityFilter.includes(person.city)
      );

    if (query.sort) {
      const key = query.sort.key as keyof Person;
      const factor = query.sort.direction === 'asc' ? 1 : -1;

      sorted.sort((a, b) => factor * String(a[key]).localeCompare(String(b[key]), undefined, { numeric: true }));
    }

    return {
      rows: sorted.slice((query.page - 1) * query.pageSize, query.page * query.pageSize),
      total: sorted.length,
    };
  });
}

// The rules of the stylesheet as written: with its `var(--param-…)` (the document has the stylesheet of a theme, with
// the theme's values, scoped to its tables; see core/stylesheet.ts).
let sourceSheet: CSSStyleSheet | undefined;

function sourceRules(): CSSRule[] {
  if (sourceSheet === undefined) {
    sourceSheet = new CSSStyleSheet();
    sourceSheet.replaceSync(baseStylesheet);
  }

  return [...sourceSheet.cssRules];
}

// The declarations of the stylesheet rules for a selector. jsdom cannot compute every property (for example a border
// shorthand with var(), or scrollbar-gutter), so such rules are checked in the stylesheet itself.
function declarationsOf(selector: string): string {
  return sourceRules()
    .filter((rule): rule is CSSStyleRule => rule instanceof CSSStyleRule && rule.selectorText === selector)
    .map((rule) => rule.cssText)
    .join(' ');
}

// The selection mode follows from the actions (there is no selection prop). Tests that need a mode ask for it with the
// test-only option `selection`, and get an action that needs exactly that mode.
const selectionActions = {
  multi: { type: 'multiRow', key: 'test-selection-multi', label: 'Rows action', onClick: () => {} },
  single: { type: 'singleRow', key: 'test-selection-single', label: 'Row action', show: 'toolbar', onClick: () => {} },
} as const satisfies Record<'multi' | 'single', TableAction<Person>>;

type NavProps = Partial<DataTableProps<Person>> & { selection?: keyof typeof selectionActions };

// The selectors of all style rules inside a media query with the given condition.
function selectorsInMedia(condition: RegExp): string[] {
  return sourceRules()
    .filter((rule): rule is CSSMediaRule => rule instanceof CSSMediaRule && condition.test(rule.media.mediaText))
    .flatMap((rule) => [...rule.cssRules])
    .filter((rule): rule is CSSStyleRule => rule instanceof CSSStyleRule)
    .map((rule) => rule.selectorText);
}

// The tooltips of the libraries open on hover: send all the events they may listen to.
function hover(element: HTMLElement): void {
  act(() => {
    for (const type of ['pointerover', 'pointerenter', 'mouseover', 'mouseenter', 'mousemove']) {
      element.dispatchEvent(new MouseEvent(type, { bubbles: type !== 'mouseenter' && type !== 'pointerenter' }));
    }
  });
}

async function loaded(): Promise<void> {
  await waitFor(() => expect(document.querySelector('[aria-busy="true"]')).toBeNull());
}

function click(name: string): void {
  fireEvent.click(screen.getByRole('button', { name }));
}

// The two buttons of the selection bar that clear the selection, both named "Clear selection": the pill on the left,
// the "deselect" button on the right.
function clearSelectionWith(button: 'pill' | 'close'): void {
  const [pill, close] = screen.getAllByRole('button', { name: 'Clear selection' });

  fireEvent.click((button === 'pill' ? pill : close)!);
}

// Chooses an option in a select (Base UI): opens its list when it is not open yet, and clicks the option.
async function chooseIn(trigger: HTMLElement, option: string): Promise<void> {
  if (screen.queryByRole('option', { name: option }) === null) {
    fireEvent.click(trigger);
  }

  // Base UI chooses an option on the pointer sequence of a real mouse, not on a bare click event.
  const item = await screen.findByRole('option', { name: option });

  fireEvent.pointerMove(item, { pointerType: 'mouse' });
  fireEvent.pointerDown(item, { pointerType: 'mouse', button: 0 });
  fireEvent.mouseDown(item);
  fireEvent.pointerUp(item, { pointerType: 'mouse', button: 0 });
  fireEvent.mouseUp(item);
  fireEvent.click(item, { detail: 1 });
}

// The page size button of the footer ("10 per page").
function pageSizeButton(): HTMLElement | null {
  return screen.queryByRole('button', { name: / per page$/ });
}

// Chooses a page size in the footer: its menu, then the size.
async function choosePageSize(size: number): Promise<void> {
  fireEvent.click(pageSizeButton()!);
  fireEvent.click(await screen.findByRole('menuitemradio', { name: String(size) }));
}

// Opens the filter view (in place of the rows) with the filter button of the toolbar.
async function openFilters(): Promise<HTMLElement> {
  // A view closed before rolls up first (with the lists it left open: jsdom has no outside press that closes them).
  await waitFor(() => expect(document.querySelector('[data-closing]')).toBeNull());
  fireEvent.click(screen.getByRole('button', { name: 'Filters' }));

  return screen.findByRole('region', { name: 'Filters' });
}

// The field of the filter with this label, in the filter view or the drawer: a field of `@local/forms` (its control
// is in its shadow root).
function filterField(label: string): HTMLElement {
  const row = [...document.querySelectorAll('[data-filter-key]')].find((candidate) =>
    candidate.querySelector('.data-table__filter-panel-label')?.textContent === label
  );
  const field = row?.querySelector<HTMLElement>('.data-table__filter-field');

  if (field == null) {
    throw new Error(`No filter field "${label}"`);
  }

  return field;
}

// The control of a filter's field (its input, the date field's button), the `index`th field of the filter.
function filterControl(label: string, index = 0): HTMLInputElement {
  const row = filterField(label).closest('[data-filter-key]')!;
  const field = row.querySelectorAll<HTMLElement>('.data-table__filter-field')[index]!;

  return field.shadowRoot!.querySelector<HTMLInputElement>('[part="input"]')!;
}

// Types into a filter's text or number field (as the browser does: the value, then `input`).
function typeInFilter(label: string, text: string, index = 0): void {
  const input = filterControl(label, index);

  act(() => {
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  });
}

// Presses a key in a filter's control; the event leaves its shadow root, as in the browser.
function pressInFilter(label: string, key: string): void {
  act(() => {
    filterControl(label).dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, composed: true }),
    );
  });
}

// The options of the open list of a filter's field.
function filterOptions(label: string): HTMLElement[] {
  return [...filterField(label).shadowRoot!.querySelectorAll<HTMLElement>('[role="option"]')];
}

// Chooses an option in the select (or the autocomplete) filter with this label: opens its list when it is not open
// yet, and clicks the option. A multiple select adds it to the chosen ones.
async function chooseFilterOption(label: string, option: string): Promise<void> {
  const input = filterControl(label);

  if (input.getAttribute('aria-expanded') !== 'true') {
    act(() => {
      input.focus();
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    });
  }

  const item = await waitFor(() => {
    const found = filterOptions(label).find((candidate) => candidate.textContent?.startsWith(option));

    expect(found).toBeTruthy();

    return found!;
  });

  act(() => {
    item.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, cancelable: true }));
    item.click();
  });
}

// What a select filter shows: the chosen options (the input, or the values as text), else its placeholder.
function shownIn(label: string): string {
  const input = filterControl(label);
  const text = filterField(label).shadowRoot!.querySelector('[part="values"]')?.textContent ?? '';

  return text !== ''
    ? text
    : input.value !== ''
    ? input.value
    : input.placeholder;
}

// jsdom has no layout: the widths of the column headers by their text (0 for anything else), for what measures them.
function mockHeaderWidths(widths: Record<string, number>) {
  const original = HTMLElement.prototype.getBoundingClientRect;

  return vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function(this: HTMLElement) {
    const text = this.getAttribute('role') === 'columnheader' ? this.textContent ?? '' : '';

    return { ...original.call(this), width: widths[text.trim()] ?? 0 } as DOMRect;
  });
}

function renderNav(props: NavProps = {}) {
  const { selection, actions = [], ...rest } = props;
  const source = createSource();
  const view = render(
    <Nav
      source={source}
      rowKey="id"
      columns={columns}
      defaultPageSize={10}
      actions={selection === undefined ? actions : [...actions, selectionActions[selection]]}
      {...rest}
    />,
  );

  return { source, ...view };
}

afterEach(() => {
  vi.useRealTimers();
});

// A source whose load of `slow` (a page, or a page size) waits until `finish` is called.
const slowSource = (slow: (query: RowQuery) => boolean) => {
  let finish = () => {};
  const source = vi.fn(async (query: RowQuery): Promise<RowPage<Person>> => {
    if (slow(query)) {
      await new Promise<void>((resolve) => {
        finish = resolve;
      });
    }

    return { rows: people.slice((query.page - 1) * query.pageSize, query.page * query.pageSize), total: 60 };
  });

  return { source, finish: () => finish() };
};

// Row click selects on all of a data cell (its free space, its text, custom content), but not on a control in it.
const cellOf = (text: string) => screen.getByText(text).closest<HTMLElement>('[role="cell"]')!;
const clickCell = (text: string, init?: MouseEventInit) => fireEvent.click(cellOf(text), init);
const isSelected = (text: string) => cellOf(text).closest('[role="row"]')?.getAttribute('aria-selected') === 'true';
// What a browser really fires for a double click. The second mouse down already carries detail 2: that is where
// the browser first says it is a double click, before the second click and the double click event.
const doubleClickCell = (text: string) => {
  const cell = cellOf(text);

  fireEvent.click(cell, { detail: 1 });
  fireEvent.mouseDown(cell, { detail: 2 });
  fireEvent.click(cell, { detail: 2 });
  fireEvent.doubleClick(cell, { detail: 2 });
};
