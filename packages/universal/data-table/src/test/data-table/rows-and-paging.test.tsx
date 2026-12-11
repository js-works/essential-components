import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { RowPage, RowQuery } from '../../main/api/react/index.js';
import { STYLE_SOURCE as baseStylesheet } from '../../main/core/view/styles/index.js';
import type { Person } from './fixture.js';
import {
  choosePageSize,
  click,
  createSource,
  declarationsOf,
  hover,
  loaded,
  pageSizeButton,
  people,
  renderNav,
  slowSource,
  sourceRules,
} from './fixture.js';

describe('rows and paging', () => {
  it('shows the rows, the item range and the page count', async () => {
    renderNav();

    expect(await screen.findByText('Person 01')).toBeTruthy();
    expect(screen.getByText('1-10 of 60')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Page 6' })).toBeTruthy();
  });

  it('asks the source for the first page with the default sort', async () => {
    const { source } = renderNav({ defaultSort: { key: 'name', direction: 'desc' } });

    await loaded();

    expect(source).toHaveBeenCalledWith(
      { page: 1, pageSize: 10, sort: { key: 'name', direction: 'desc' }, search: '', filters: {} },
      expect.any(AbortSignal),
    );
    expect(screen.getByText('Person 60')).toBeTruthy();
  });

  it('shows the sort hint as a tooltip, not as a native title', async () => {
    renderNav();

    await loaded();

    const header = screen.getByRole('columnheader', { name: /Name/ });

    // our own elements never use the native title attribute as a tooltip

    expect(header.querySelector('[title]')).toBeNull();

    hover(screen.getByRole('button', { name: /Name/ }));

    expect(await screen.findByText('Sort ascending', {}, { timeout: 2000 })).toBeTruthy();
  });

  it('sorts ascending first, then toggles to descending', async () => {
    const { source } = renderNav();

    await loaded();
    click('Name');
    await loaded();

    expect(source).toHaveBeenLastCalledWith(
      expect.objectContaining({ sort: { key: 'name', direction: 'asc' } }),
      expect.any(AbortSignal),
    );

    click('Name');
    await loaded();

    expect(source).toHaveBeenLastCalledWith(
      expect.objectContaining({ sort: { key: 'name', direction: 'desc' } }),
      expect.any(AbortSignal),
    );
  });

  it('gives a disabled pager button a transparent background', async () => {
    renderNav();
    await loaded();

    const pager = ['Previous page', 'Next page'];

    for (const name of pager) {
      expect(screen.getByRole('button', { name }).classList.contains('data-table__pager-button')).toBe(true);
    }

    // on the first page, previous is disabled
    expect((screen.getByRole('button', { name: 'Previous page' }) as HTMLButtonElement).disabled).toBe(true);

    // jsdom does not compute this: read the rule of the stylesheet
    const rules = sourceRules()
      .filter((rule): rule is CSSStyleRule =>
        rule instanceof CSSStyleRule && rule.selectorText.includes('data-table__pager-button')
      )
      .map((rule) => rule.cssText)
      .join(' ');

    expect(rules).toMatch(/:disabled/);
    expect(rules).toMatch(/background-color:\s*transparent/);
  });

  it('navigates between pages', async () => {
    const { source } = renderNav();

    await loaded();
    click('Next page');
    await loaded();

    expect(source).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }), expect.any(AbortSignal));
    expect(screen.getByText('11-20 of 60')).toBeTruthy();

    click('Page 6');
    await loaded();

    expect(screen.getByText('51-60 of 60')).toBeTruthy();

    click('Page 1');
    await loaded();

    expect(screen.getByText('1-10 of 60')).toBeTruthy();
  });

  it('shows the page numbers, the current one marked, and "1 of 6" for a narrow footer', async () => {
    renderNav();
    await loaded();

    // six pages: all of them, no gap
    for (let page = 1; page <= 6; page++) {
      expect(screen.getByRole('button', { name: `Page ${page}` }).classList.contains('data-table__page-button')).toBe(
        true,
      );
    }

    expect(screen.getByRole('button', { name: 'Page 1' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('button', { name: 'Page 2' }).getAttribute('aria-current')).toBeNull();
    expect(screen.getByText('1 of 6').classList.contains('data-table__pager-compact')).toBe(true);

    click('Page 3');
    await loaded();

    expect(screen.getByRole('button', { name: 'Page 3' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByText('3 of 6')).toBeTruthy();
  });

  it('shows the page size as a ghost button "10 per page", with a menu like the other menus', async () => {
    renderNav({ pageSizeOptions: [10, 25] });
    await loaded();

    const trigger = screen.getByRole('button', { name: '10 per page' });

    expect(trigger.getAttribute('data-placement')).toBe('tool');

    fireEvent.click(trigger);

    // the menu is named by its button, its group of sizes "Page Size"
    const menu = await screen.findByRole('menu', { name: '10 per page' });
    const [ten, twentyFive] = within(within(menu).getByRole('group', { name: 'Page Size' })).getAllByRole(
      'menuitemradio',
    );

    expect(menu.getAttribute('aria-orientation')).not.toBe('horizontal');
    // no heading: the button says it already
    expect(menu.textContent).not.toContain('Page Size');
    expect(ten!.getAttribute('aria-checked')).toBe('true');
    expect(twentyFive!.getAttribute('aria-checked')).toBe('false');
    expect(ten!.classList.contains('data-table__menu-item')).toBe(true);

    fireEvent.click(twentyFive!);
    await loaded();

    expect(screen.getByRole('button', { name: / per page$/ }).textContent).toBe('25 per page');
  });

  it('leaves pages out with gaps when there are more than seven', async () => {
    const { container } = renderNav({ source: async () => ({ rows: people.slice(0, 10), total: 270 }) });

    await loaded();

    // 27 pages: 1 2 3 4 5 … 27
    const slots = [...container.querySelectorAll('.data-table__pager-numbers > *')].map((slot) => slot.textContent);

    expect(slots).toEqual(['1', '2', '3', '4', '5', '…', '27']);
    expect(container.querySelector('.data-table__pager-gap')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('keeps its width while paging: every slot as wide as the largest page number needs', async () => {
    // 270 pages: three digits
    const { container } = renderNav({ source: async () => ({ rows: people.slice(0, 10), total: 2700 }) });

    await loaded();

    const slots = [...container.querySelectorAll<HTMLElement>('.data-table__pager-numbers > *')];
    const gap = container.querySelector<HTMLElement>('.data-table__pager-gap')!;

    // with the values of the default theme: a control 32px high, the smallest spacing 8px
    expect(slots.map((slot) => slot.style.minWidth || slot.style.width)).toEqual(
      slots.map(() => 'max(20.8px, 3ch + 4px)'),
    );
    expect(gap.style.width).toBe(slots[0]!.style.minWidth);

    // small round buttons
    expect(baseStylesheet.slice(baseStylesheet.indexOf('\n.data-table__page-button {'))).toMatch(
      /^[^}]*min-width: calc\(0\.65 \* var\(--param-control-height\)\);/,
    );
  });

  it('puts the page size at the very end of the footer, after the pager and a divider', async () => {
    renderNav();
    await loaded();

    const next = screen.getByRole('button', { name: 'Next page' });
    const pageSize = screen.getByRole('button', { name: / per page$/ });

    expect(next.compareDocumentPosition(pageSize) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(pageSize.previousElementSibling?.classList.contains('data-table__toolbar-divider')).toBe(true);
    expect(pageSize.previousElementSibling?.previousElementSibling?.classList.contains('data-table__pager')).toBe(true);
  });

  it('shows the numbers only in a wide footer: a container query', () => {
    expect(baseStylesheet).toMatch(/container: data-table-footer \/ inline-size;/);
    expect(baseStylesheet).toMatch(
      /@container data-table-footer \(width < 28rem\) \{\s*\.data-table__pager-numbers \{\s*display: none;[^@]*\.data-table__pager-compact \{\s*display: inline;/,
    );
  });

  it('goes back to the first page when the page size changes', async () => {
    const { source } = renderNav({ pageSizeOptions: [10, 25] });

    await loaded();
    click('Next page');
    await loaded();

    await choosePageSize(25);
    await loaded();

    expect(source).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 1, pageSize: 25 }),
      expect.any(AbortSignal),
    );
    expect(screen.getByText('1-25 of 60')).toBeTruthy();
  });

  it('keeps the footer at the rows shown while the next page loads, with a ring around the clicked page', async () => {
    const { source, finish } = slowSource((query) => query.page === 2);

    renderNav({ source });
    await loaded();
    click('Next page');

    // still the first page, until its rows are there
    expect(screen.getByText('1-10 of 60')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Page 1' }).getAttribute('aria-current')).toBe('page');

    // the ring, after the delay of the loading bar
    await waitFor(() => expect(screen.getByRole('button', { name: 'Page 2' }).hasAttribute('data-pending')).toBe(true));

    await act(async () => finish());
    await loaded();

    expect(screen.getByText('11-20 of 60')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Page 2' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('button', { name: 'Page 2' }).hasAttribute('data-pending')).toBe(false);
  });

  it('keeps the page size shown while a new one loads, with a spinner in place of its chevron at once', async () => {
    const { source, finish } = slowSource((query) => query.pageSize === 25);

    renderNav({ source, pageSizeOptions: [10, 25] });
    await loaded();
    await choosePageSize(25);

    // at once, without the delay of the loading bar
    const trigger = screen.getByRole('button', { name: '10 per page' });

    expect(trigger.querySelector('.data-table__pending-spinner')).not.toBeNull();
    expect(trigger.querySelector('svg')).toBeNull();

    await act(async () => finish());
    await loaded();

    expect(screen.getByRole('button', { name: '25 per page' }).querySelector('.data-table__pending-spinner'))
      .toBeNull();
    expect(screen.getByText('1-25 of 60')).toBeTruthy();
  });

  it('changes nothing when the current page size is chosen: the page, the selection and the menu stay', async () => {
    const { source } = renderNav({ selection: 'multi', pageSizeOptions: [10, 25] });

    await loaded();
    click('Next page');
    await loaded();
    fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!);

    const calls = source.mock.calls.length;

    await choosePageSize(10);

    expect(source.mock.calls.length).toBe(calls);
    expect(screen.getByText('11-20 of 60')).toBeTruthy();
    expect(screen.getByText('1 selected')).toBeTruthy();
    expect(screen.getByRole('menuitemradio', { name: '10' })).toBeTruthy();
  });

  it('does not show the footer when there is no result, and shows it again with rows', async () => {
    renderNav({ searchable: true });
    await loaded();

    expect(screen.getByRole('button', { name: / per page$/ })).toBeTruthy();

    fireEvent.change(screen.getByRole('textbox', { name: 'Search' }), { target: { value: 'zzz' } });
    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Search' }), { key: 'Enter' });

    expect(await screen.findByText('No results found')).toBeTruthy();
    expect(pageSizeButton()).toBeNull();
    expect(screen.queryByRole('button', { name: 'Next page' })).toBeNull();
    expect(screen.queryByText('1-10 of 60')).toBeNull();

    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Search' }), { key: 'Escape' });

    expect(await screen.findByRole('button', { name: / per page$/ })).toBeTruthy();
  });

  describe('footer', () => {
    // A source with `count` rows.
    const sourceOf = (count: number) => async (query: RowQuery): Promise<RowPage<Person>> => ({
      rows: people.slice(0, count).slice((query.page - 1) * query.pageSize, query.page * query.pageSize),
      total: count,
    });

    it('shows a range of one item without the dash: "1 of 1", also on a last page with one row', async () => {
      // the item range: the first side of the footer (the narrow pager's "1 of 1" is a page, not an item)
      const range = (container: HTMLElement) => container.querySelector('.data-table__footer-side')?.textContent;
      const { container, unmount } = renderNav({ source: sourceOf(1) });

      await loaded();
      expect(range(container)).toBe('1 of 1');
      unmount();

      // 21 rows, 10 per page: the third page has one
      const second = renderNav({ source: sourceOf(21) });

      await loaded();
      click('Page 3');
      await loaded();
      expect(range(second.container)).toBe('21 of 21');
    });

    it('is always there by default (with rows), and never with footer="never"', async () => {
      const { unmount } = renderNav({ source: sourceOf(4) });

      await loaded();
      expect(screen.getByText('1-4 of 4')).toBeTruthy();
      unmount();

      renderNav({ footer: 'never' });
      await loaded();
      expect(pageSizeButton()).toBeNull();
      expect(screen.queryByRole('button', { name: 'Next page' })).toBeNull();
    });

    it('is there with footer="auto" only when there is something to page or to choose', async () => {
      // 4 rows, page sizes from 10: nothing to page, nothing to choose.
      const { unmount } = renderNav({ footer: 'auto', source: sourceOf(4) });

      await loaded();
      expect(screen.getByText('Person 04')).toBeTruthy();
      expect(pageSizeButton()).toBeNull();
      unmount();

      // 12 rows on a page of 25, but a page size of 10 to choose: the footer is there.
      renderNav({ footer: 'auto', source: sourceOf(12), defaultPageSize: 25 });
      await loaded();
      expect(screen.getByText('1-12 of 12')).toBeTruthy();
    });

    it('is there with footer="auto" when there is more than one page', async () => {
      renderNav({ footer: 'auto', pageSizeOptions: [10] });
      await loaded();

      expect(screen.getByText('1-10 of 60')).toBeTruthy();
    });
  });

  describe('the pager in the toolbar (pagerPosition="toolbar")', () => {
    it('shows the range and previous and next in the toolbar, and no footer', async () => {
      const { container } = renderNav({ pagerPosition: 'toolbar', searchable: true });

      await loaded();
      const bar = container.querySelector('.data-table__toolbar-bar')!;

      expect(within(bar as HTMLElement).getByRole('button', { name: '1-10 of 60' })).toBeTruthy();
      expect(container.querySelector('.data-table__footer')).toBeNull();
      expect(screen.queryByRole('button', { name: 'Page 6' })).toBeNull();

      click('Next page');
      await loaded();
      expect(screen.getByText('Person 11')).toBeTruthy();
      expect(within(bar as HTMLElement).getByRole('button', { name: '11-20 of 60' })).toBeTruthy();
    });

    it('chooses the page size in the menu of the range', async () => {
      renderNav({ pagerPosition: 'toolbar' });

      await loaded();
      fireEvent.click(screen.getByRole('button', { name: '1-10 of 60' }));
      // The group's name is a heading in this menu: the button shows only the range.
      expect((await screen.findByRole('group', { name: 'Page Size' })).textContent).toContain('Page Size');
      fireEvent.click(await screen.findByRole('menuitemradio', { name: '25' }));
      await loaded();
      expect(screen.getByRole('button', { name: '1-25 of 60' })).toBeTruthy();
    });

    it('shows the range as plain text with one page size', async () => {
      renderNav({ pagerPosition: 'toolbar', pageSizeOptions: [10] });

      await loaded();
      expect(screen.getByText('1-10 of 60').closest('button')).toBeNull();
      expect(screen.getByRole('button', { name: 'Next page' })).toBeTruthy();
    });
  });

  it('shows the footer only when at least one data row is shown, also not during the first load', async () => {
    renderNav();

    // first load: no row yet, so no footer
    expect(pageSizeButton()).toBeNull();
    expect(screen.queryByRole('button', { name: 'Next page' })).toBeNull();

    await loaded();

    expect(screen.getByRole('button', { name: / per page$/ })).toBeTruthy();
  });

  it('keeps the footer while the rows of a page are replaced by a new load', async () => {
    let calls = 0;
    const source = (query: RowQuery) => ++calls === 1 ? createSource()(query) : new Promise<RowPage<Person>>(() => {});

    renderNav({ source });
    await loaded();

    click('Next page');

    expect(screen.getByRole('button', { name: / per page$/ })).toBeTruthy();
    expect(screen.getByText('Person 01')).toBeTruthy();
  });

  it('shows no action column and no details toggle column when no data row is shown', async () => {
    const { container } = renderNav({
      selection: 'multi',
      source: async () => ({ rows: [], total: 0 }),
      renderDetail: () => <span>detail</span>,
      actions: [{ type: 'singleRow', key: 'edit', label: 'Edit', onClick: vi.fn() }],
    });

    await screen.findByText('No entries');

    const template = container.querySelector<HTMLElement>('[role="table"]')?.style.gridTemplateColumns;

    // only the selection column is left besides the two data columns: one max-content, no action column
    expect(template).toBe('max-content minmax(0, 1fr) minmax(0, 1fr)');
    expect(screen.queryByRole('button', { name: 'Show all details' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Edit' })).toBeNull();
  });

  it('shows the action column and the details toggle column as soon as data rows are shown', async () => {
    renderNav({
      selection: 'multi',
      renderDetail: () => <span>detail</span>,
      actions: [{ type: 'singleRow', key: 'edit', label: 'Edit', onClick: vi.fn() }],
    });

    // first load: no row yet
    expect(screen.queryByRole('button', { name: 'Edit' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Show all details' })).toBeNull();

    await loaded();

    expect(screen.getByRole('button', { name: 'Show all details' })).toBeTruthy();
    expect(screen.getAllByRole('button', { name: 'Edit' })).toHaveLength(10);
  });

  it('does not show the footer for a source without rows', async () => {
    renderNav({ source: async () => ({ rows: [], total: 0 }) });

    expect(await screen.findByText('No entries')).toBeTruthy();
    expect(pageSizeButton()).toBeNull();
  });

  it('shows an empty text when there are no rows', async () => {
    renderNav({ source: async () => ({ rows: [], total: 0 }) });

    expect(await screen.findByText('No entries')).toBeTruthy();
  });

  it('shows no icon in the default empty state, only the text', async () => {
    const { container } = renderNav({ source: async () => ({ rows: [], total: 0 }) });

    expect(await screen.findByText('No entries')).toBeTruthy();

    expect(container.querySelector('[role="cell"] svg')).toBeNull();
  });

  it('ends the empty state without a line below it (unlike the rows)', () => {
    // from the stylesheet itself: jsdom's CSSOM serializes `border-bottom: none` as `medium`
    expect(baseStylesheet.slice(baseStylesheet.indexOf('\n.data-table__empty-cell {'))).toMatch(
      /^[^}]*border-bottom: none;/,
    );
    expect(declarationsOf('.data-table__cell')).toMatch(/border-bottom: 1px solid var\(--param-color-divider\)/);
  });

  it('draws the lines between the rows and the line under the header in the same light color', () => {
    expect(declarationsOf('.data-table__cell')).toMatch(/border-bottom: 1px solid var\(--param-color-divider\)/);
    // the header takes the cell's line (it composes `.data-table__cell`), no color of its own
    expect(baseStylesheet.slice(baseStylesheet.indexOf('\n.data-table__header {'))).not.toMatch(
      /^[^}]*border-bottom-color/,
    );
  });

  it('replaces the default text with custom empty content', async () => {
    renderNav({ source: async () => ({ rows: [], total: 0 }), empty: <p>Nobody here yet</p> });

    expect(await screen.findByText('Nobody here yet')).toBeTruthy();

    expect(screen.queryByText('No entries')).toBeNull();
  });

  it('shows the empty content only when there are no rows', async () => {
    renderNav({ empty: <p>Nobody here yet</p> });

    await loaded();

    expect(screen.queryByText('Nobody here yet')).toBeNull();

    expect(screen.queryByText('No entries')).toBeNull();
  });
});
