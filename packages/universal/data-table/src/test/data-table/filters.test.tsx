import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type {
  FilterValue,
  RowPage,
  RowQuery,
  SavedFilter,
  SaveFilterOptions,
  TableColumn,
} from '../../main/api/react/index.js';
import {
  autocompleteFilter,
  booleanFilter,
  dateRangeFilter,
  numberRangeFilter,
  selectFilter,
  textFilter,
} from '../../main/core/view/column-filters.js';
import { STYLE_SOURCE as baseStylesheet } from '../../main/core/view/styles/index.js';
import type { Person } from './fixture.js';
import {
  chooseFilterOption,
  chooseIn,
  clearSelectionWith,
  click,
  createSource,
  filterControl,
  filterField,
  filterOptions,
  loaded,
  Nav,
  openFilters,
  pageSizeButton,
  pressInFilter,
  renderNav,
  shownIn,
  typeInFilter,
} from './fixture.js';

describe('filters', () => {
  describe('column filters', () => {
    const filteredColumns: readonly TableColumn<Person>[] = [
      { key: 'name', header: 'Name' },
      { key: 'city', header: 'City' },
    ];
    const filteredFilters = { name: textFilter(), city: selectFilter({ options: ['Vienna', 'Berlin'] }) };

    const nameBox = () => filterControl('Name');

    const typeName = (text: string) => typeInFilter('Name', text);

    // Skipped while the filter drawer prototype replaces the filter view (2026-10-09, `FILTER_SIDEBAR` in
    // data-table-view.tsx): it tests the filter view.
    it.skip('makes the filter view only as wide as its filters, ending at the filter button', async () => {
      render(<Nav source={createSource()} rowKey="id" columns={filteredColumns} filters={filteredFilters} />);
      await loaded();

      const view = await openFilters();

      // its own width, at most the room before the end of the button (no layout in jsdom: the button ends at the
      // table's end)
      expect(view.style.width).toMatch(/^calc\(/);
      expect(view.style.maxWidth).toBe('calc(100% - 0px)');
      expect(baseStylesheet).toMatch(/\.data-table__filter-view \{[^}]*justify-self: end;/);
    });

    const filteredWith = (source: ReturnType<typeof createSource>, filters: RowQuery['filters'], timeout = 1000) =>
      waitFor(
        () => expect(source).toHaveBeenLastCalledWith(expect.objectContaining({ filters }), expect.any(AbortSignal)),
        { timeout },
      );

    const pillTexts = () =>
      [...document.querySelectorAll('.data-table__filter-pill-main')].map((pill) => pill.textContent);

    it('has no filter button when no column has a filter, and no filter row at all', async () => {
      const { container } = renderNav();

      await loaded();

      expect(screen.queryByRole('button', { name: 'Filters' })).toBeNull();
      expect(container.querySelector('.data-table__header-row input')).toBeNull();
    });

    // Skipped while the filter drawer prototype replaces the filter view (2026-10-09, `FILTER_SIDEBAR` in
    // data-table-view.tsx): it tests the filter view.
    it.skip('shows the filter view in place of the rows, with one row per filter and the header as its label', async () => {
      const { container } = renderNav({
        filters: filteredFilters,
        columns: [...filteredColumns, { key: 'id', header: 'Id' }],
      });

      await loaded();

      // the filters are not in the header
      expect(screen.queryByRole('textbox', { name: 'Name' })).toBeNull();

      const panel = await openFilters();

      // the grid and the footer stay, visible but faded (they keep their room, so the height stays) and inert; the view
      // lies in the same cell, as a sheet over their top; the toolbar stays, with the filter button pressed
      const stack = container.querySelector('.data-table__stack')!;
      const tableArea = container.querySelector<HTMLElement>('.data-table__table-area')!;

      expect(stack.hasAttribute('data-filtering')).toBe(true);
      expect(tableArea.contains(container.querySelector('.data-table__table'))).toBe(true);
      expect(tableArea.hasAttribute('inert')).toBe(true);
      expect(baseStylesheet).toMatch(/&\[data-filtering\] > \.data-table__table-area \{\s*opacity: 0\.8;/);
      expect(baseStylesheet).toMatch(/\.data-table__filter-view \{[^}]*align-self: start;/);
      // its height is animated (Web Animations, not in jsdom); meanwhile no min height, and the body does not scroll
      expect(baseStylesheet).toMatch(/&\[data-animating\] \{\s*min-height: 0;/);
      expect(panel.parentElement).toBe(stack);
      expect(screen.getByRole('button', { name: 'Filters' }).getAttribute('aria-pressed')).toBe('true');
      // no headline; below the filters Cancel and Apply (Reset and Clear only when they would change something)
      expect(within(panel).queryByText('Filters')).toBeNull();
      expect(panel.querySelector('.data-table__filter-panel-footer')?.textContent).toBe('CancelApply');
      expect([...panel.querySelectorAll('.data-table__filter-panel-label')].map((label) => label.textContent)).toEqual([
        'Name',
        'City',
      ]);
      expect(nameBox()).toBeTruthy();
      expect(filterField('City')).toBeTruthy();
      // the first filter has the focus
      expect(document.activeElement).toBe(nameBox());

      // Cancel brings the rows back, and the focus goes back to the filter button
      click('Cancel');
      expect(stack.hasAttribute('data-filtering')).toBe(false);
      expect(tableArea.hasAttribute('inert')).toBe(false);
      expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Filters' }));
    });

    it('takes its filters from `filters`, in their order, each labeled by the header of its column, else by its key', async () => {
      renderNav({
        columns: [
          { key: 'name', header: 'Name' },
          { key: 'city', header: 'City' },
        ],
        filters: { city: selectFilter({ options: ['Vienna', 'Berlin'] }), nickname: textFilter() },
      });

      await loaded();
      await openFilters();

      expect([...document.querySelectorAll('.data-table__filter-panel-label')].map((label) => label.textContent))
        .toEqual(['City', 'nickname']);
      expect(filterControl('nickname')).toBeTruthy();
      // the field's own label names its control (only for assistive technology: the view shows its own)
      await waitFor(() => expect((filterField('nickname') as HTMLElement & { label: string }).label).toBe('nickname'));
    });

    it('labels a filter by its own label, over the header of its column', async () => {
      renderNav({
        columns: [
          { key: 'name', header: 'Name' },
          { key: 'city', header: 'City' },
        ],
        filters: {
          city: { label: 'Town', filter: selectFilter({ options: ['Vienna', 'Berlin'] }) },
          nickname: { label: 'Nickname', filter: textFilter() },
          name: textFilter(),
        },
      });

      await loaded();
      await openFilters();

      expect([...document.querySelectorAll('.data-table__filter-panel-label')].map((label) => label.textContent))
        .toEqual(['Town', 'Nickname', 'Name']);
      await waitFor(() => expect((filterField('Nickname') as HTMLElement & { label: string }).label).toBe('Nickname'));
    });

    it('shows the localized default placeholder in a text filter, or the one of the app', async () => {
      renderNav({
        columns: [
          { key: 'name', header: 'Name' },
          { key: 'city', header: 'City' },
        ],
        filters: { name: textFilter(), city: textFilter({ placeholder: 'e.g. Vienna' }) },
      });

      await loaded();
      await openFilters();

      expect(filterControl('Name').placeholder).toBe('Filter');
      expect(filterControl('City').placeholder).toBe('e.g. Vienna');
    });

    // Skipped while the filter drawer prototype replaces the filter view (2026-10-09, `FILTER_SIDEBAR` in
    // data-table-view.tsx): it tests the filter view.
    it.skip('applies nothing before Apply, then all filters at once, on the first page', async () => {
      const { source } = renderNav({ columns: filteredColumns, filters: filteredFilters });

      await loaded();
      click('Next page');
      await loaded();

      const calls = source.mock.calls.length;

      await openFilters();
      typeName('  person 0  ');
      await chooseFilterOption('City', 'Vienna');
      await new Promise((resolve) => setTimeout(resolve, 100));
      expect(source.mock.calls.length).toBe(calls);

      click('Apply');

      // the view closes, and the load starts; it only rolls up a moment longer (inert and hidden), then it is removed
      expect(screen.queryByRole('region', { name: 'Filters' })).toBeNull();
      expect(document.querySelector('[data-closing]')?.hasAttribute('inert')).toBe(true);
      await waitFor(() => expect(document.querySelector('[data-closing]')).toBeNull());

      await filteredWith(source, { name: { text: 'person 0', match: 'contains' }, city: 'Vienna' }, 300);
      expect(source.mock.calls.length).toBe(calls + 1);
      expect(source).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1 }), expect.any(AbortSignal));
      // the badge of the filter button counts the active filters
      expect(screen.getByRole('button', { name: 'Filters' }).querySelector('.data-table__filter-badge')?.textContent)
        .toBe(
          '2',
        );
    });

    it('applies on Enter in a text input', async () => {
      const { source } = renderNav({ columns: filteredColumns, filters: filteredFilters });

      await loaded();
      await openFilters();
      typeName('person 07');
      pressInFilter('Name', 'Enter');

      await filteredWith(source, { name: { text: 'person 07', match: 'contains' } }, 300);
    });

    it('throws the draft away when the popup is closed without Apply', async () => {
      const { source } = renderNav({ columns: filteredColumns, filters: filteredFilters });

      await loaded();

      const calls = source.mock.calls.length;

      await openFilters();
      typeName('person 07');
      pressInFilter('Name', 'Escape');
      await waitFor(() => expect(screen.queryByRole('region', { name: 'Filters' })).toBeNull());
      expect(source.mock.calls.length).toBe(calls);

      await openFilters();
      expect((nameBox() as HTMLInputElement).value).toBe('');
    });

    it('closes on a click outside while nothing was changed, and that click does nothing else', async () => {
      const onClick = vi.fn();
      const { source } = renderNav({ columns: filteredColumns, filters: filteredFilters });

      await loaded();
      await openFilters();
      document.body.addEventListener('click', onClick);
      fireEvent.pointerDown(document.body, { button: 0 });
      fireEvent.pointerUp(document.body, { button: 0 });
      fireEvent.click(document.body);
      await waitFor(() => expect(screen.queryByRole('region', { name: 'Filters' })).toBeNull());
      expect(onClick).not.toHaveBeenCalled();
      document.body.removeEventListener('click', onClick);
      expect(source.mock.calls.length).toBeGreaterThan(0);
    });

    it('stays open on a click outside once something was changed, and on a click inside', async () => {
      renderNav({ columns: filteredColumns, filters: filteredFilters });

      await loaded();
      await openFilters();
      fireEvent.pointerDown(nameBox(), { button: 0 });
      expect(screen.getByRole('region', { name: 'Filters' })).toBeTruthy();
      typeName('person 07');
      fireEvent.pointerDown(document.body, { button: 0 });
      expect(screen.getByRole('region', { name: 'Filters' })).toBeTruthy();
    });

    it('gives a plain text filter (no match select by default) `contains`', async () => {
      const { source } = renderNav({ columns: filteredColumns, filters: filteredFilters });

      await loaded();
      await openFilters();
      typeName('ber');
      expect(screen.queryByRole('combobox', { name: 'Match' })).toBeNull();
      click('Apply');
      await filteredWith(source, { name: { text: 'ber', match: 'contains' } }, 300);
    });

    it('lets a text filter with `matchModes` match the start or the end instead, and shows where other text may be', async () => {
      const { source } = renderNav({
        columns: [{ key: 'name', header: 'Name' }, filteredColumns[1]!],
        filters: { name: textFilter({ matchModes: true }), city: filteredFilters.city },
      });

      await loaded();
      await openFilters();

      // a dot after the label of a filter set in the draft (its room always kept)
      const dotOf = (header: string) =>
        [...document.querySelectorAll('.data-table__filter-panel-label')].find((label) => label.textContent === header)!
          .querySelector('.data-table__filter-panel-dot')!;

      expect(dotOf('Name').hasAttribute('data-set')).toBe(false);
      typeName('ber');
      expect(dotOf('Name').hasAttribute('data-set')).toBe(true);
      // the select in the text field's slot `start`, "contains" by default
      expect(
        filterField('Name').querySelector('[slot="start"]')?.contains(screen.getByRole('combobox', { name: 'Match' })),
      )
        .toBe(true);
      const match = screen.getByRole<HTMLInputElement>('combobox', { name: 'Match' });

      expect(match.value).toBe('contains');
      await chooseIn(match, 'starts with');
      expect(match.value).toBe('starts with');
      click('Apply');

      await filteredWith(source, { name: { text: 'ber', match: 'startsWith' } }, 300);

      // the value in a box, the `⋯` only where other text may be (after it)
      const pill = document.querySelector('.data-table__filter-pill-main')!;

      expect(pill.textContent).toBe('Name:ber⋯');
      expect(pill.querySelector('[data-boxed]')?.textContent).toBe('ber');
    });

    it('puts the draft back to the applied filters with Reset, empties it with Clear; Apply applies it', async () => {
      const { source } = renderNav({ columns: filteredColumns, filters: filteredFilters });

      await loaded();
      await openFilters();
      typeName('person 07');
      click('Apply');
      await filteredWith(source, { name: { text: 'person 07', match: 'contains' } }, 300);
      await loaded();

      // Reset shown only while the draft differs from the applied filters, Clear (the × after the drawer's title) only
      // while the draft has a filter
      const inDrawer = (name: string) =>
        within(screen.getByRole('region', { name: 'Filters' })).queryByRole('button', { name }) as
          | HTMLButtonElement
          | null;
      const shown = (name: string) => {
        const button = inDrawer(name);

        return button !== null && !button.disabled;
      };

      await openFilters();
      expect([shown('Reset'), shown('Clear')]).toEqual([false, true]);

      typeName('person 08');
      expect([shown('Reset'), shown('Clear')]).toEqual([true, true]);

      click('Reset');
      expect((nameBox() as HTMLInputElement).value).toBe('person 07');
      expect([shown('Reset'), shown('Clear')]).toEqual([false, true]);

      fireEvent.click(inDrawer('Clear')!);
      expect((nameBox() as HTMLInputElement).value).toBe('');
      expect([shown('Reset'), shown('Clear')]).toEqual([true, false]);
      click('Apply');

      await filteredWith(source, {}, 300);
    });

    it('does not load again for equal filters', async () => {
      const { source } = renderNav({ columns: filteredColumns, filters: filteredFilters });

      await loaded();
      await openFilters();
      typeName('person 07');
      click('Apply');
      await filteredWith(source, { name: { text: 'person 07', match: 'contains' } }, 300);
      await loaded();

      const calls = source.mock.calls.length;

      // the same value once trimmed
      await openFilters();
      typeName('person 07 ');
      click('Apply');
      await new Promise((resolve) => setTimeout(resolve, 100));

      expect(source.mock.calls.length).toBe(calls);
    });

    // Skipped while the filter drawer prototype replaces the filter view (2026-10-09, `FILTER_SIDEBAR` in
    // data-table-view.tsx): it tests the filter view.
    it.skip('shows a pill per active filter: its × removes the filter, Clear all removes them all', async () => {
      const { source } = renderNav({ columns: filteredColumns, filters: filteredFilters });

      await loaded();
      expect(document.querySelector('.data-table__filter-pills')).toBeNull();

      await openFilters();
      typeName('person');
      await chooseFilterOption('City', 'Berlin');
      click('Apply');
      await filteredWith(source, { name: { text: 'person', match: 'contains' }, city: 'Berlin' }, 300);
      await loaded();

      expect(pillTexts()).toEqual(['Name:⋯person⋯', 'City:Berlin']);

      // the pills stay while the filter view is shown, but are disabled
      await openFilters();
      expect(document.querySelector('.data-table__filter-pills')).not.toBeNull();
      expect(document.querySelector('.data-table__filter-pills')?.hasAttribute('inert')).toBe(true);
      click('Cancel');
      expect(document.querySelector('.data-table__filter-pills')?.hasAttribute('inert')).toBe(false);
      expect(pillTexts()).toEqual(['Name:⋯person⋯', 'City:Berlin']);

      fireEvent.click(screen.getAllByRole('button', { name: 'Remove filter' })[1]!);
      await filteredWith(source, { name: { text: 'person', match: 'contains' } }, 300);
      await loaded();
      expect(pillTexts()).toEqual(['Name:⋯person⋯']);

      click('Clear all');
      await filteredWith(source, {}, 300);
      await loaded();
      expect(document.querySelector('.data-table__filter-pills')).toBeNull();
    });

    it('starts with the default filters (only those of a column with a filter); Clear all removes them all', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const { source } = renderNav({
        columns: filteredColumns,
        filters: filteredFilters,
        defaultFilters: { city: 'Berlin', unknown: 'x' },
      });

      await loaded();

      expect(source).toHaveBeenCalledWith(
        { page: 1, pageSize: 10, sort: undefined, search: '', filters: { city: 'Berlin' } },
        expect.any(AbortSignal),
      );
      expect(pillTexts()).toEqual(['City:Berlin']);
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('unknown'));

      click('Clear all');
      await filteredWith(source, {}, 300);
      await loaded();
      expect(document.querySelector('.data-table__filter-pills')).toBeNull();
      warn.mockRestore();
    });

    it('opens the popup with the filter of a pill focused when the pill is clicked', async () => {
      const { source } = renderNav({ columns: filteredColumns, filters: filteredFilters });

      await loaded();
      await openFilters();
      await chooseFilterOption('City', 'Berlin');
      click('Apply');
      await filteredWith(source, { city: 'Berlin' }, 300);
      await loaded();

      // jsdom does not pass the focus on into a field's shadow root (`delegatesFocus`): the field is what is focused
      const focus = vi.spyOn(HTMLElement.prototype, 'focus');

      fireEvent.click(document.querySelector('.data-table__filter-pill-main')!);

      await screen.findByRole('region', { name: 'Filters' });
      await waitFor(() => expect(focus.mock.contexts).toContain(filterField('City')));
      focus.mockRestore();
    });

    it('gives a multiple select filter an array of strings, and summarizes a long list in its pill', async () => {
      const columns: readonly TableColumn<Person>[] = [
        {
          key: 'city',
          header: 'City',
        },
      ];
      const filters = {
        city: selectFilter({ options: ['Vienna', 'Berlin', 'Lisbon', 'Madrid'], multiple: true }),
      };
      const { source } = renderNav({ columns, filters });

      await loaded();
      await openFilters();
      await chooseFilterOption('City', 'Vienna');
      await chooseFilterOption('City', 'Berlin');
      click('Apply');
      await filteredWith(source, { city: ['Vienna', 'Berlin'] }, 300);
      expect(pillTexts()).toEqual(['City:Vienna, Berlin']);
      await loaded();

      await openFilters();
      await chooseFilterOption('City', 'Lisbon');
      click('Apply');
      await filteredWith(source, { city: ['Vienna', 'Berlin', 'Lisbon'] }, 300);
      expect(pillTexts()).toEqual(['City:Vienna+2']);
    });

    describe('autocomplete filter', () => {
      const cities = ['Vienna', 'Berlin', 'Bern', 'Lisbon'];
      const createLoad = () =>
        vi.fn(async (query: string) =>
          cities
            .filter((city) => city.toLowerCase().includes(query.toLowerCase()))
            .map((city) => ({ value: city.toLowerCase(), label: city }))
        );
      // Its list, the chips, the statuses and the aborts are the field's (`@local/forms`, tested there).
      const choose = async (header: string, query: string, option: string) => {
        typeInFilter(header, query);
        await chooseFilterOption(header, option);
      };

      it('loads its options while typing (the query trimmed), and gives the chosen values', async () => {
        const load = createLoad();
        const columns: readonly TableColumn<Person>[] = [
          { key: 'city', header: 'City' },
        ];
        const filters = { city: autocompleteFilter({ load, multiple: true, minQueryLength: 2, maxChips: 1 }) };
        const { source } = renderNav({ columns, filters });

        await loaded();
        await openFilters();

        const field = filterField('City') as HTMLElement & { minQueryLength: number; maxChips: number };

        expect([field.minQueryLength, field.maxChips]).toEqual([2, 1]);
        await choose('City', 'Ber ', 'Berlin');
        expect(load).toHaveBeenLastCalledWith('Ber', expect.any(AbortSignal));
        await choose('City', 'Vi', 'Vienna');
        click('Apply');
        await filteredWith(source, { city: ['berlin', 'vienna'] }, 300);
        expect(pillTexts()).toEqual(['City:Berlin, Vienna']);
      });

      it('keeps the labels of its pill when it is made anew on every render, and gives them back to the field', async () => {
        const load = createLoad();
        const source = createSource();
        // A new filter on every render (no `useMemo`): the table keeps the labels, not the filter.
        const App = (_: { renders: number }) => (
          <Nav
            source={source}
            rowKey="id"
            defaultPageSize={10}
            columns={[{ key: 'city', header: 'City' }]}
            filters={{ city: autocompleteFilter({ load }) }}
          />
        );
        const { rerender } = render(<App renders={0} />);

        await loaded();
        await openFilters();
        await choose('City', 'Ber', 'Berlin');
        click('Apply');
        await filteredWith(source, { city: 'berlin' }, 300);
        rerender(<App renders={1} />);

        expect(pillTexts()).toEqual(['City:Berlin']);
        await loaded();
        await openFilters();
        expect(filterControl('City').value).toBe('Berlin');
      });

      it('chooses with Enter in its open list instead of applying', async () => {
        const load = createLoad();
        const columns: readonly TableColumn<Person>[] = [
          { key: 'city', header: 'City' },
        ];
        const filters = { city: autocompleteFilter({ load }) };
        const { source } = renderNav({ columns, filters });

        await loaded();
        await openFilters();
        typeInFilter('City', 'Lis');
        await waitFor(() => expect(filterOptions('City').length).toBe(1));
        pressInFilter('City', 'ArrowDown');
        pressInFilter('City', 'Enter');
        await waitFor(() => expect(filterControl('City').value).toBe('Lisbon'));
        expect(screen.getByRole('region', { name: 'Filters' })).toBeTruthy();
        click('Apply');
        await filteredWith(source, { city: 'lisbon' }, 300);
        expect(pillTexts()).toEqual(['City:Lisbon']);
      });
    });

    it('shows the placeholder of a select filter only while nothing is selected', async () => {
      const columns: readonly TableColumn<Person>[] = [
        { key: 'city', header: 'City' },
        { key: 'name', header: 'Name' },
      ];
      const filters = {
        city: selectFilter({ options: ['Vienna', 'Berlin'] }),
        name: selectFilter({ options: ['Ann', 'Bob'], multiple: true }),
      };

      renderNav({ columns, filters });

      await loaded();
      await openFilters();

      expect([shownIn('City'), shownIn('Name')]).toEqual(['All', 'All']);
      await chooseFilterOption('City', 'Vienna');
      expect([shownIn('City'), shownIn('Name')]).toEqual(['Vienna', 'All']);
      await chooseFilterOption('Name', 'Ann');
      expect([shownIn('City'), shownIn('Name')]).toEqual(['Vienna', 'Ann']);
    });

    it('gives a number range filter `{ from?, to? }`, inclusive, with an open side when one is empty', async () => {
      const columns: readonly TableColumn<Person>[] = [
        { key: 'id', header: 'Id' },
      ];
      const filters = { id: numberRangeFilter() };
      const { source } = renderNav({ columns, filters });
      const apply = async (from: string, to: string, filters: RowQuery['filters'], pill: string) => {
        await openFilters();
        typeInFilter('Id', from, 0);
        typeInFilter('Id', to, 1);
        click('Apply');
        await filteredWith(source, filters, 300);
        await loaded();
        expect(pillTexts()).toEqual([pill]);
      };

      await loaded();
      await openFilters();

      // each side named by the filter's label too
      const sides = [...filterField('Id').closest('[data-filter-key]')!.querySelectorAll('.data-table__filter-field')];

      await waitFor(() =>
        expect(sides.map((side) => (side as HTMLElement & { label: string }).label)).toEqual(['Id From', 'Id To'])
      );
      click('Cancel');
      await apply('1000', '5000', { id: { from: 1000, to: 5000 } }, 'Id1,000–5,000');
      await apply('1000', '', { id: { from: 1000 } }, 'Id ≥1,000');
      await apply('', '5000', { id: { to: 5000 } }, 'Id ≤5,000');
      await apply('7', '7', { id: { from: 7, to: 7 } }, 'Id =7');
    });

    it('gives a boolean filter true or false, and All removes it', async () => {
      const columns: readonly TableColumn<Person>[] = [
        { key: 'id', header: 'Paid' },
      ];
      const filters = { id: booleanFilter() };
      const { source } = renderNav({ columns, filters });
      // the segmented radio group of `@local/forms`: its radios are in its shadow root
      const radio = (value: string) =>
        filterField('Paid').shadowRoot!.querySelector<HTMLInputElement>(`input[type="radio"][value="${value}"]`)!;

      await loaded();
      await openFilters();
      expect((filterField('Paid') as HTMLElement & { appearance: string }).appearance).toBe('segmented');
      expect(radio('all').checked).toBe(true);
      act(() => radio('no').click());
      click('Apply');
      await filteredWith(source, { id: false }, 300);
      await loaded();
      expect(pillTexts()).toEqual(['Paid:No']);

      await openFilters();
      expect(radio('no').checked).toBe(true);
      act(() => radio('all').click());
      click('Apply');
      await filteredWith(source, {}, 300);
    });

    it('gives a date range filter the range picked in the date field, and clears it', async () => {
      const columns: readonly TableColumn<Person>[] = [
        { key: 'city', header: 'Moved in' },
      ];
      const filters = { city: dateRangeFilter() };
      const { source } = renderNav({ columns, filters });
      // The date field of `@local/forms` in its range mode (its calendars are tested there): what it gives on a pick.
      type RangeField = HTMLElement & { value: string; selectionMode: string; maxSheetCount: number };
      const field = () => filterField('Moved in') as RangeField;
      const pick = (value: string) =>
        act(() => {
          field().value = value;
          field().dispatchEvent(new Event('change'));
        });

      await loaded();
      await openFilters();
      expect([field().selectionMode, field().maxSheetCount, filterControl('Moved in').textContent]).toEqual([
        'dateRange',
        2,
        'All',
      ]);

      // the start alone (the field reports it too) stays in the field, and is no filter yet
      pick('2026-09-14');
      expect(field().value).toBe('2026-09-14');
      expect(document.querySelector('.data-table__filter-panel-dot')?.hasAttribute('data-set')).toBe(false);
      pick('2026-09-14,2026-09-17');
      click('Apply');
      await filteredWith(source, { city: { from: '2026-09-14', to: '2026-09-17' } }, 300);
      await loaded();
      // `formatRange` puts thin spaces around the dash
      expect(pillTexts()[0]).toMatch(/^Moved in:Sep 14\s–\s17, 2026$/);

      await openFilters();
      expect(field().value).toBe('2026-09-14,2026-09-17');
      pick('');
      click('Apply');
      await filteredWith(source, {}, 300);
    });

    it('clears the selection when filters are applied', async () => {
      const { source } = renderNav({ columns: filteredColumns, filters: filteredFilters, selection: 'multi' });

      await loaded();
      await openFilters();
      typeName('person');
      click('Apply');
      await filteredWith(source, { name: { text: 'person', match: 'contains' } }, 300);
      await loaded();

      fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!);
      expect(screen.getByText('1 selected')).toBeTruthy();
      // while the selection bar is shown (the filter button is not), a pill does not open the popup, but its × works
      expect(document.querySelector('button.data-table__filter-pill-main')).toBeNull();

      click('Remove filter');
      await filteredWith(source, {}, 300);
      await loaded();

      expect(screen.queryByText('1 selected')).toBeNull();
    });

    it('keeps the filter button usable while loading and blocks the rest of the table', async () => {
      let calls = 0;

      const source = (query: RowQuery) =>
        ++calls === 1 ? createSource()(query) : new Promise<RowPage<Person>>(() => {});

      renderNav({ columns: filteredColumns, filters: filteredFilters, source });

      await loaded();
      await openFilters();
      typeName('person');
      click('Apply');

      // a new filter started a load that never ends
      expect(screen.getByText('Person 01').closest('[inert]')).not.toBeNull();
      expect(screen.getByRole('button', { name: 'Filters' }).closest('[inert]')).toBeNull();
      expect(screen.getByRole('button', { name: 'Next page' }).closest('[inert]')).not.toBeNull();
    });

    // Skipped while the filter drawer prototype replaces the filter view (2026-10-09, `FILTER_SIDEBAR` in
    // data-table-view.tsx): it tests the filter view.
    it.skip('disables everything of the bar but the filter button while the filter view is shown (the search stays apart)', async () => {
      renderNav({
        columns: [...filteredColumns, { key: 'id', header: 'Id', hideable: true }],
        filters: filteredFilters,
        searchable: true,
        reloadable: true,
        actions: [{ type: 'general', key: 'add', label: 'Add', onClick: vi.fn() }],
      });

      await loaded();

      const panel = await openFilters();
      const disabled = (element: HTMLElement) => element.closest('[inert]') !== null;

      // the search is not part of the filters: it stays in the toolbar, but cannot be used meanwhile
      expect(within(panel).queryByRole('textbox', { name: 'Search' })).toBeNull();
      expect(disabled(screen.getByRole('textbox', { name: 'Search' }))).toBe(true);
      expect(disabled(screen.getByRole('button', { name: 'Reload' }))).toBe(true);
      expect(disabled(screen.getByRole('button', { name: 'Add' }))).toBe(true);
      expect(disabled(screen.getByRole('button', { name: 'Columns' }))).toBe(true);
      expect(disabled(screen.getByRole('button', { name: 'Filters' }))).toBe(false);

      // back to the rows: everything is usable again
      click('Cancel');
      expect(disabled(screen.getByRole('textbox', { name: 'Search' }))).toBe(false);
      expect(disabled(screen.getByRole('button', { name: 'Add' }))).toBe(false);
      expect(disabled(screen.getByRole('button', { name: 'Columns' }))).toBe(false);
    });

    it('says that no rows match the filters, with a way to clear them', async () => {
      const { source } = renderNav({ columns: filteredColumns, filters: filteredFilters });

      await loaded();
      await openFilters();
      typeName('zzz');
      click('Apply');

      expect(await screen.findByText('No rows match these filters')).toBeTruthy();
      expect(pageSizeButton()).toBeNull();

      // the button of the empty state (the × after the filter button is named the same)
      const empty = document.querySelector<HTMLElement>('.data-table__empty-cell')!;

      fireEvent.click(within(empty).getByRole('button', { name: 'Clear filters' }));
      await filteredWith(source, {}, 300);
    });

    it('joins a × to the filter button while filters are active: it removes all of them', async () => {
      const { source } = renderNav({ columns: filteredColumns, filters: filteredFilters });
      const clear = () =>
        document.querySelector('.data-table__filter-button-group')?.querySelector<HTMLElement>(
          '[aria-label="Clear filters"]',
        )
          ?? null;

      await loaded();
      expect(clear()).toBeNull();

      await openFilters();
      typeName('person');
      await chooseFilterOption('City', 'Berlin');
      click('Apply');
      await filteredWith(source, { name: { text: 'person', match: 'contains' }, city: 'Berlin' }, 300);
      await loaded();

      fireEvent.click(clear()!);
      await filteredWith(source, {}, 300);
      await loaded();
      expect(clear()).toBeNull();
    });

    it('clears the filters with the × also while the filter view is shown, and closes the view', async () => {
      const { source } = renderNav({ columns: filteredColumns, filters: filteredFilters });
      const clear = () =>
        document.querySelector('.data-table__filter-button-group')?.querySelector<HTMLElement>(
          '[aria-label="Clear filters"]',
        )
          ?? null;

      await loaded();
      await openFilters();
      typeName('person');
      click('Apply');
      await filteredWith(source, { name: { text: 'person', match: 'contains' } }, 300);
      await loaded();

      await openFilters();
      fireEvent.click(clear()!);
      await filteredWith(source, {}, 300);
      await loaded();
      expect(screen.queryByRole('button', { name: 'Apply' })).toBeNull();
      expect(clear()).toBeNull();
    });

    describe('saved filters (the filter drawer)', () => {
      const mine: SavedFilter = { id: 's1', name: 'Mine', filters: { city: 'Berlin' } };

      // The drawer is a prototype behind a page flag (`data-data-table-filter-drawer` on `<html>`).
      const withDrawer = () => document.documentElement.setAttribute('data-data-table-filter-drawer', '');

      afterEach(() => document.documentElement.removeAttribute('data-data-table-filter-drawer'));

      // The name field of "Save as…" (the column filter "Name" has the same name).
      const nameField = (drawer: HTMLElement) =>
        drawer.querySelector<HTMLInputElement>('.data-table__saved-filter-form input');

      const savedFiltersOf = (items: readonly SavedFilter[] = [mine]) => ({
        items,
        save: vi.fn(
          async (_name: string, _filters: Record<string, FilterValue>, _options: SaveFilterOptions) => {},
        ),
        remove: vi.fn(async (_id: string) => {}),
      });

      it('has no saved filters without `savedFilters`', async () => {
        withDrawer();
        renderNav({ columns: filteredColumns, filters: filteredFilters });
        await loaded();

        const drawer = await openFilters();

        expect(within(drawer).queryByRole('button', { name: 'Save as…' })).toBeNull();
        expect(within(drawer).queryByRole('button', { name: 'Saved filters' })).toBeNull();
      });

      it('saves the draft under a name; Save as… only while the draft has a filter that is not saved', async () => {
        withDrawer();
        const savedFilters = savedFiltersOf([]);

        renderNav({ columns: filteredColumns, filters: filteredFilters, savedFilters });
        await loaded();

        const drawer = await openFilters();
        const saveAs = () => within(drawer).queryByRole('button', { name: 'Save as…' });

        // no menu without saved filters, no Save as… while the draft is empty
        expect(within(drawer).queryByRole('button', { name: 'Saved filters' })).toBeNull();
        expect(saveAs()).toBeNull();

        typeName('person 07');
        fireEvent.click(saveAs()!);

        const name = nameField(drawer)!;

        expect(name.getAttribute('aria-label')).toBe('Name');
        fireEvent.change(name, { target: { value: '  Seven ' } });
        // Enter saves (it does not apply the drawer)
        fireEvent.keyDown(name, { key: 'Enter' });

        await waitFor(() =>
          expect(savedFilters.save).toHaveBeenCalledWith('Seven', { name: { text: 'person 07', match: 'contains' } }, {
            shared: false,
          })
        );
        await waitFor(() => expect(nameField(drawer)).toBeNull());
        expect(screen.getByRole('region', { name: 'Filters' })).toBe(drawer);
      });

      it('shows the message of a failed save and keeps the name', async () => {
        withDrawer();
        const savedFilters = savedFiltersOf([]);

        savedFilters.save.mockRejectedValueOnce(new Error('Name taken'));
        renderNav({ columns: filteredColumns, filters: filteredFilters, savedFilters });
        await loaded();

        const drawer = await openFilters();

        typeName('person 07');
        fireEvent.click(within(drawer).getByRole('button', { name: 'Save as…' }));
        fireEvent.change(nameField(drawer)!, { target: { value: 'Seven' } });
        click('Save');

        expect((await within(drawer).findByRole('alert')).textContent).toBe('Name taken');
        expect(nameField(drawer)!.value).toBe('Seven');
      });

      it('loads a saved filter into the draft (Apply applies it), names the button after it, hides Save as…', async () => {
        withDrawer();
        const { source } = renderNav({
          columns: filteredColumns,
          filters: filteredFilters,
          savedFilters: savedFiltersOf(),
        });

        await loaded();

        const drawer = await openFilters();

        fireEvent.click(within(drawer).getByRole('button', { name: 'Saved filters' }));
        fireEvent.click(await screen.findByRole('menuitem', { name: 'Mine' }));

        expect(shownIn('City')).toBe('Berlin');
        expect(within(drawer).getByRole('button', { name: 'Mine' })).toBeTruthy();
        expect(within(drawer).queryByRole('button', { name: 'Save as…' })).toBeNull();
        click('Apply');

        await filteredWith(source, { city: 'Berlin' }, 300);
      });

      it('shares a saved filter with `sharing`: the Share checkbox, marked and owned ones in the menu', async () => {
        withDrawer();
        const savedFilters = {
          ...savedFiltersOf([
            { ...mine, shared: true },
            { id: 's2', name: 'Team', filters: { city: 'Vienna' }, shared: true, owner: 'Anna', removable: false },
          ]),
          sharing: true,
        };

        renderNav({ columns: filteredColumns, filters: filteredFilters, savedFilters });
        await loaded();

        const drawer = await openFilters();

        fireEvent.click(within(drawer).getByRole('button', { name: 'Saved filters' }));
        // mine: marked as shared, with its ×; Anna's: by her, without one
        expect(await screen.findByRole('menuitem', { name: /^Mine\s*Shared$/ })).toBeTruthy();
        expect(screen.getByRole('menuitem', { name: /^Team\s*Shared\s*by Anna$/ })).toBeTruthy();
        expect(screen.getByRole('menuitem', { name: 'Delete Mine' })).toBeTruthy();
        expect(screen.queryByRole('menuitem', { name: 'Delete Team' })).toBeNull();

        typeName('person 07');
        fireEvent.click(within(drawer).getByRole('button', { name: 'Save as…' }));
        fireEvent.change(nameField(drawer)!, { target: { value: 'Seven' } });
        fireEvent.click(within(drawer).getByRole('checkbox', { name: 'Share' }));
        click('Save');

        await waitFor(() =>
          expect(savedFilters.save).toHaveBeenCalledWith('Seven', { name: { text: 'person 07', match: 'contains' } }, {
            shared: true,
          })
        );
      });

      it('shares and unshares own saved filters in the menu with `setShared`', async () => {
        withDrawer();
        const setShared = vi.fn(async (_id: string, _shared: boolean) => {});
        const savedFilters = {
          ...savedFiltersOf([
            mine,
            { id: 's2', name: 'Team', filters: { city: 'Vienna' }, shared: true, owner: 'Anna', removable: false },
          ]),
          sharing: true,
          setShared,
        };

        renderNav({ columns: filteredColumns, filters: filteredFilters, savedFilters });
        await loaded();

        const drawer = await openFilters();

        fireEvent.click(within(drawer).getByRole('button', { name: 'Saved filters' }));

        const share = await screen.findByRole('menuitemcheckbox', { name: 'Share Mine' });

        expect(share.getAttribute('aria-checked')).toBe('false');
        // its state as a word
        expect(share.textContent).toBe('Private');
        // another user's: no toggle, only the mark
        expect(screen.queryByRole('menuitemcheckbox', { name: 'Share Team' })).toBeNull();
        fireEvent.click(share);

        await waitFor(() => expect(setShared).toHaveBeenCalledWith('s1', true));
        // the menu stays open
        expect(screen.getByRole('menuitemcheckbox', { name: 'Share Mine' })).toBeTruthy();
      });

      it('has them in the filter view too: loads one and saves the draft', async () => {
        // no drawer flag: the filter view
        const savedFilters = savedFiltersOf();
        const { source } = renderNav({ columns: filteredColumns, filters: filteredFilters, savedFilters });

        await loaded();

        const view = await openFilters();

        expect(view.querySelector('.data-table__filter-sidebar-footer[data-place="view"]')).not.toBeNull();
        fireEvent.click(within(view).getByRole('button', { name: 'Saved filters' }));
        fireEvent.click(await screen.findByRole('menuitem', { name: 'Mine' }));
        expect(shownIn('City')).toBe('Berlin');

        typeName('person 07');
        fireEvent.click(within(view).getByRole('button', { name: 'Save as…' }));
        fireEvent.change(nameField(view)!, { target: { value: 'Seven' } });
        click('Save');

        await waitFor(() =>
          expect(savedFilters.save).toHaveBeenCalledWith(
            'Seven',
            { name: { text: 'person 07', match: 'contains' }, city: 'Berlin' },
            { shared: false },
          )
        );
        click('Apply');
        await filteredWith(source, { name: { text: 'person 07', match: 'contains' }, city: 'Berlin' }, 300);
      });

      it('has no Share checkbox without `sharing`', async () => {
        withDrawer();
        renderNav({ columns: filteredColumns, filters: filteredFilters, savedFilters: savedFiltersOf([]) });
        await loaded();

        const drawer = await openFilters();

        typeName('person 07');
        fireEvent.click(within(drawer).getByRole('button', { name: 'Save as…' }));
        expect(within(drawer).queryByRole('checkbox', { name: 'Share' })).toBeNull();
      });

      it('deletes a saved filter with the × after its name', async () => {
        withDrawer();
        const savedFilters = savedFiltersOf();

        renderNav({ columns: filteredColumns, filters: filteredFilters, savedFilters });
        await loaded();

        const drawer = await openFilters();

        fireEvent.click(within(drawer).getByRole('button', { name: 'Saved filters' }));
        fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete Mine' }));

        await waitFor(() => expect(savedFilters.remove).toHaveBeenCalledWith('s1'));
      });
    });
  });

  describe('reload button', () => {
    it('has a Reload button only when the component is reloadable', async () => {
      renderNav({ searchable: true });
      await loaded();

      expect(screen.queryByRole('button', { name: 'Reload' })).toBeNull();
    });

    it('puts the Reload button at the start of the bar, before the search box, also without a search box', async () => {
      const { unmount } = renderNav({ searchable: true, reloadable: true });
      await loaded();

      const reload = screen.getByRole('button', { name: 'Reload' });

      expect(
        reload.compareDocumentPosition(screen.getByRole('textbox', { name: 'Search' }))
          & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
      unmount();

      const { container } = renderNav({
        reloadable: true,
        actions: [{ type: 'general', key: 'add', label: 'Add', onClick: vi.fn() }],
      });
      await loaded();

      // inside the first group of the bar (a fieldset without a box)
      expect(
        container.querySelector('.data-table__toolbar-bar > .data-table__toolbar-group')!.firstElementChild?.className,
      )
        .toBe('data-table__toolbar-reload');
    });

    it('loads the current page again, with the same query', async () => {
      const { source } = renderNav({ reloadable: true, selection: 'multi' });
      await loaded();

      const query = source.mock.lastCall![0];

      fireEvent.click(screen.getByRole('button', { name: 'Reload' }));

      await waitFor(() => expect(source).toHaveBeenCalledTimes(2));
      expect(source.mock.lastCall![0]).toEqual(query);
      await loaded();

      // while rows are selected, the selection bar has taken the place of the bar (and of the Reload button)
      fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!);
      expect(screen.queryByRole('button', { name: 'Reload' })).toBeNull();
    });
  });

  describe('search', () => {
    const searchBox = () => screen.getByRole('textbox', { name: 'Search' });

    const type = (text: string) => fireEvent.change(searchBox(), { target: { value: text } });

    const enter = () => fireEvent.keyDown(searchBox(), { key: 'Enter' });

    const searchedFor = (search: string, timeout = 1000) =>
      waitFor(
        () => expect(source).toHaveBeenLastCalledWith(expect.objectContaining({ search }), expect.any(AbortSignal)),
        { timeout },
      );

    let source: ReturnType<typeof createSource>;

    it('has a search box only when the component is searchable', async () => {
      renderNav();

      await loaded();

      expect(screen.queryByRole('textbox', { name: 'Search' })).toBeNull();
    });

    it('puts the search box left of the action buttons (at the start of the bar)', async () => {
      renderNav({ searchable: true, actions: [{ type: 'general', key: 'add', label: 'Add', onClick: vi.fn() }] });

      await loaded();

      const add = screen.getByRole('button', { name: 'Add' });

      expect(searchBox().compareDocumentPosition(add) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it('does not search while typing, only on Enter, and goes back to the first page', async () => {
      ({ source } = renderNav({ searchable: true }));

      await loaded();

      click('Next page');

      await loaded();

      const calls = source.mock.calls.length;

      type('person 0');

      // neither a pause in typing nor leaving the box searches
      await new Promise((resolve) => setTimeout(resolve, 450));
      fireEvent.blur(searchBox());

      expect(source.mock.calls.length).toBe(calls);

      enter();

      await searchedFor('person 0', 200);

      await loaded();

      expect(source).toHaveBeenLastCalledWith(
        expect.objectContaining({ search: 'person 0', page: 1 }),
        expect.any(AbortSignal),
      );

      expect(screen.getByText('1-9 of 9')).toBeTruthy();
    });

    it('searches at once on Enter, and trims the text', async () => {
      ({ source } = renderNav({ searchable: true }));

      await loaded();

      type('  person 07  ');

      enter();

      await searchedFor('person 07', 200);
    });

    it('clears the search on Escape and when the box is emptied, at once', async () => {
      ({ source } = renderNav({ searchable: true }));

      await loaded();

      type('person 07');

      enter();

      await searchedFor('person 07', 200);

      await loaded();

      fireEvent.keyDown(searchBox(), { key: 'Escape' });

      await searchedFor('', 200);

      expect((searchBox() as HTMLInputElement).value).toBe('');

      await loaded();

      type('person 08');

      enter();

      await searchedFor('person 08', 200);

      await loaded();

      type('');

      await searchedFor('', 200);
    });

    it('gives way to the selection bar while rows are selected, and comes back with the search kept', async () => {
      renderNav({ searchable: true, selection: 'multi' });

      await loaded();

      type('person');

      fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!);

      expect(screen.queryByRole('textbox', { name: 'Search' })).toBeNull();

      clearSelectionWith('pill');

      expect((searchBox() as HTMLInputElement).value).toBe('person');
    });

    it('says that nothing was found for the search, unless custom empty content is given', async () => {
      const first = renderNav({ searchable: true });

      await loaded();

      type('zzz');

      enter();

      expect(await screen.findByText('No results found')).toBeTruthy();

      first.unmount();

      renderNav({ searchable: true, empty: <p>Custom empty content</p> });

      await loaded();

      type('zzz');

      enter();

      expect(await screen.findByText('Custom empty content')).toBeTruthy();

      expect(screen.queryByText('No results found')).toBeNull();
    });

    it('keeps the search box usable while loading and blocks everything else', async () => {
      let calls = 0;
      const source = (query: RowQuery) =>
        ++calls === 1 ? createSource()(query) : new Promise<RowPage<Person>>(() => {});

      renderNav({
        searchable: true,
        source,
        actions: [{ type: 'general', key: 'add', label: 'Add', onClick: vi.fn() }],
      });
      await loaded();

      // a new search starts a load that never ends: the old rows and the footer are still shown
      fireEvent.change(searchBox(), { target: { value: 'person' } });
      fireEvent.keyDown(searchBox(), { key: 'Enter' });

      expect(searchBox().closest('[inert]')).toBeNull();
      expect(screen.getByRole('button', { name: 'Add' }).closest('[inert]')).not.toBeNull();
      expect(screen.getByRole('button', { name: 'Next page' }).closest('[inert]')).not.toBeNull();
    });
  });
});
