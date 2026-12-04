import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { textFilter } from '../../main/core/view/column-filters.js';
import { STYLE_SOURCE as baseStylesheet } from '../../main/core/view/styles/index.js';
import type { Person } from './fixture.js';
import {
  cellOf,
  click,
  columns,
  createSource,
  declarationsOf,
  loaded,
  mockHeaderWidths,
  Nav,
  renderNav,
  selectionActions,
  sourceRules,
} from './fixture.js';

describe('header', () => {
  describe('header', () => {
    it('shows a faint icon on an unsorted sortable column, and the arrow on the sorted one', async () => {
      renderNav({
        columns: [
          { key: 'name', header: 'Name', sortable: true },
          { key: 'city', header: 'City', sortable: true },
          { key: 'id', header: 'Id' },
        ],
      });
      await loaded();

      const iconIn = (name: string) =>
        screen.getByRole('columnheader', { name }).querySelector('.data-table__unsorted-icon');

      expect(iconIn('Name')).not.toBeNull();
      expect(iconIn('City')).not.toBeNull();
      expect(iconIn('Id')).toBeNull();
      expect(declarationsOf('.data-table__unsorted-icon')).toMatch(/opacity:\s*0\.45/);

      click('Name');
      await loaded();

      expect(iconIn('Name')).toBeNull();
      expect(iconIn('City')).not.toBeNull();
      // the sorted column is the only one in the full text color
      expect(screen.getByRole('columnheader', { name: 'Name' }).hasAttribute('data-sorted')).toBe(true);
      expect(screen.getByRole('columnheader', { name: 'City' }).hasAttribute('data-sorted')).toBe(false);

      // Not sorted: the two heads of the arrows only (two paths, no shaft); sorted: one arrow.
      const pathsIn = (name: string) => screen.getByRole('columnheader', { name }).querySelectorAll('svg path');
      expect(pathsIn('City')).toHaveLength(2);
      expect(pathsIn('Name')).toHaveLength(1);
    });

    it('makes the whole sortable header cell the click target, and only that one', async () => {
      const { source } = renderNav();
      await loaded();

      const header = screen.getByRole('columnheader', { name: /Name/ });

      expect(header.hasAttribute('data-sortable')).toBe(true);
      expect(screen.getByRole('columnheader', { name: 'City' }).hasAttribute('data-sortable')).toBe(false);

      fireEvent.click(header);
      await loaded();
      expect(source).toHaveBeenLastCalledWith(
        expect.objectContaining({ sort: { key: 'name', direction: 'asc' } }),
        expect.any(AbortSignal),
      );

      // the button inside the cell must not sort a second time
      click('Name');
      await loaded();
      expect(source).toHaveBeenLastCalledWith(
        expect.objectContaining({ sort: { key: 'name', direction: 'desc' } }),
        expect.any(AbortSignal),
      );

      fireEvent.click(screen.getByRole('columnheader', { name: 'City' }));
      expect(source).toHaveBeenLastCalledWith(
        expect.objectContaining({ sort: { key: 'name', direction: 'desc' } }),
        expect.any(AbortSignal),
      );
    });

    it('resizes a column by dragging its handle, and resets it by a double click', async () => {
      const measured = mockHeaderWidths({ Name: 100, City: 300 });

      renderNav();
      await loaded();

      const table = screen.getByRole('table');
      const handle = screen.getByRole('columnheader', { name: /Name/ }).querySelector<HTMLElement>(
        '.data-table__resizer',
      )!;

      handle.setPointerCapture = vi.fn();
      expect(table.style.gridTemplateColumns).toBe('minmax(0, 1fr) minmax(0, 1fr)');

      fireEvent.pointerDown(handle, { pointerId: 1, clientX: 100 });
      // only the dragged column changes (100 + 200): the others are fixed at their width when the drag starts
      fireEvent.pointerMove(handle, { pointerId: 1, clientX: 300 });
      expect(table.style.gridTemplateColumns).toBe('300px 300px');

      // not narrower than the minimum
      fireEvent.pointerMove(handle, { pointerId: 1, clientX: -500 });
      expect(table.style.gridTemplateColumns).toBe('64px 300px');

      fireEvent.pointerUp(handle, { pointerId: 1 });
      fireEvent.pointerMove(handle, { pointerId: 1, clientX: 400 });
      expect(table.style.gridTemplateColumns).toBe('64px 300px');

      // the handle does not sort the column
      fireEvent.click(handle);
      expect(screen.getByRole('columnheader', { name: /Name/ }).getAttribute('aria-sort')).toBe('none');

      // a double click gives that column its own width back
      fireEvent.doubleClick(handle);
      expect(table.style.gridTemplateColumns).toBe('minmax(0, 1fr) 300px');
      measured.mockRestore();
    });

    it('has no handle on a column with resizable: false', async () => {
      renderNav({
        columns: [
          { key: 'name', header: 'Name', resizable: false },
          { key: 'city', header: 'City' },
        ],
      });
      await loaded();

      expect(screen.getByRole('columnheader', { name: 'Name' }).querySelector('.data-table__resizer')).toBeNull();
      expect(screen.getByRole('columnheader', { name: 'City' }).querySelector('.data-table__resizer')).not.toBeNull();
    });

    it('never wraps the header of a column or of a column group', async () => {
      renderNav({
        columns: [
          { header: 'A very long group header that does not fit', columns: [{ key: 'name', header: 'Name' }] },
          { key: 'city', header: 'A very long sortable column header', sortable: true },
          { key: 'id', header: 'A very long plain column header' },
        ],
      });
      await loaded();

      for (const name of [/very long group/, /very long sortable/, /very long plain/]) {
        const header = screen.getByRole('columnheader', { name });

        const truncated = header.querySelector('.data-table__group-title, .data-table__header-text');

        expect(truncated).not.toBeNull();

        // jsdom computes no styles of a `@scope` rule: read the rule of the stylesheet
        const rule = declarationsOf(`.${truncated!.className}`);

        expect(rule).toMatch(/white-space: nowrap/);
        expect(rule).toMatch(/text-overflow: ellipsis/);
        expect(rule).toMatch(/overflow: hidden/);
      }
    });

    it('keeps the title and the subtitle close together: one line box each, in tight line heights', async () => {
      renderNav({ title: 'Active customers', subtitle: 'Customers who ordered lately' });

      const title = await screen.findByText('Active customers');
      const subtitle = screen.getByText('Customers who ordered lately');

      // the subtitle directly follows the title: no spacer between them
      expect(title.parentElement).toBe(subtitle.parentElement);
      expect(title.nextElementSibling).toBe(subtitle);
    });

    it('shows title and subtitle', async () => {
      renderNav({ title: 'Users', subtitle: 'All accounts' });

      expect(await screen.findByText('Users')).toBeTruthy();
      expect(screen.getByText('All accounts')).toBeTruthy();
    });

    it('puts all columns into the lower header row when there are groups, with a filler above ungrouped columns', async () => {
      const { container } = renderNav({
        columns: [
          { header: 'Person', columns: [{ key: 'name', header: 'Name' }] },
          { key: 'city', header: 'City' },
        ],
      });
      await loaded();

      const person = screen.getByRole('columnheader', { name: 'Person' });

      expect(screen.getByRole('columnheader', { name: 'City' }).classList.contains('data-table__header-sub')).toBe(
        true,
      );

      expect(container.querySelectorAll('.data-table__header-filler')).toHaveLength(1);

      expect(container.querySelector('.data-table__header-filler')?.getAttribute('role')).toBe('presentation');
      expect(screen.getByRole('columnheader', { name: 'Name' }).classList.contains('data-table__header-sub')).toBe(
        true,
      );
      expect(person.classList.contains('data-table__group-header')).toBe(true);
      expect(person.style.gridColumn).toBe('1 / span 1');
    });

    it('reserves the space of the vertical scrollbar of the rows area', async () => {
      const { container } = renderNav();
      await loaded();

      expect(container.querySelector('.data-table__scroller')).not.toBeNull();
      expect(declarationsOf('.data-table__scroller')).toMatch(/overflow-y:\s*auto/);
      expect(declarationsOf('.data-table__scroller')).toMatch(/scrollbar-gutter:\s*stable/);
    });

    it('draws the line below a column group on the group cell, spanning all its columns', async () => {
      renderNav({
        columns: [
          { header: 'Group', columns: [{ key: 'name', header: 'Name' }, { key: 'city', header: 'City' }] },
          { key: 'id', header: 'Id' },
        ],
      });
      await loaded();

      const group = screen.getByRole('columnheader', { name: 'Group' });

      expect(group.style.gridColumn).toBe('1 / span 2');
      expect(group.classList.contains('data-table__group-header')).toBe(true);
      // the line is a pseudo-element inset by the radius, so neighboring lines are 2 × the radius apart
      expect(baseStylesheet).toMatch(
        /\.data-table__group-header,\s*\.data-table__header-filler \{[^}]*border-bottom: 1px solid transparent;\s*&::after \{[^}]*inset-inline: var\(--param-radius\);[^}]*height: 1px;[^}]*background-color: var\(--param-color-border\);/,
      );
      expect(declarationsOf('.data-table__group-title')).not.toMatch(/border/);
    });

    it('centers the select-all checkbox in the header without groups, and keeps it at the bottom with groups', async () => {
      const { unmount } = renderNav({ selection: 'multi' });
      await loaded();

      const headerRowOf = () => screen.getAllByRole('row')[0]!;

      expect(headerRowOf().hasAttribute('data-groups')).toBe(false);
      unmount();

      renderNav({
        selection: 'multi',
        columns: [{ header: 'Group', columns: [{ key: 'name', header: 'Name' }] }, { key: 'id', header: 'Id' }],
      });
      await loaded();

      expect(headerRowOf().hasAttribute('data-groups')).toBe(true);
      expect(baseStylesheet).toMatch(
        /\.data-table__header-row:not\(\[data-groups\]\) > \.data-table__header-tall:has\(> \.data-table__check\) \{\s*align-items: center;/,
      );
    });

    it('draws the line below the upper header row over all data columns, also under the fillers', async () => {
      renderNav({
        columns: [
          { header: 'Group', columns: [{ key: 'name', header: 'Name' }] },
          { key: 'city', header: 'City' },
        ],
      });
      await loaded();

      expect(declarationsOf('.data-table__header-filler')).not.toMatch(/border-bottom:\s*none/);
      // the fillers get the same inset line as the group headers
      expect(baseStylesheet).toMatch(/\.data-table__group-header,\s*\.data-table__header-filler \{/);
    });

    it('has no vertical line anywhere in the header, with groups or without', async () => {
      const { container } = renderNav({
        selection: 'multi',
        renderDetail: () => <span>detail</span>,
        actions: [{ type: 'singleRow', key: 'edit', label: 'Edit', onClick: vi.fn() }],
        columns: [
          { key: 'id', header: 'Id' },
          { header: 'Group A', columns: [{ key: 'name', header: 'Name' }] },
          { header: 'Group B', columns: [{ key: 'city', header: 'City' }] },
        ],
        filters: { id: textFilter() },
      });
      await loaded();

      const header = container.querySelector('.data-table__header-row')!;

      // the group header row and the column header row are both there (the filters are in the popup) ...
      expect(header.querySelectorAll('.data-table__group-header')).toHaveLength(2);
      expect(header.querySelectorAll('.data-table__header-filler')).toHaveLength(1);

      // ... and none of them has a vertical line: not between groups, not above an ungrouped column
      expect(header.querySelectorAll('[data-separator]')).toHaveLength(0);
    });

    it('draws a divider only before the action column, in the rows, not after the meta columns', async () => {
      const { container } = renderNav({
        selection: 'multi',
        renderDetail: () => <span>detail</span>,
        actions: [{ type: 'singleRow', key: 'edit', label: 'Edit', onClick: vi.fn() }],
      });

      await loaded();

      // one per data row (no header cell), none after the meta columns
      expect(container.querySelectorAll('[data-divider="start"]')).toHaveLength(10);
      expect(container.querySelectorAll('[data-divider="end"]')).toHaveLength(0);
      expect(container.querySelector('[role="columnheader"][data-divider]')).toBeNull();

      // the detail row continues it
      click('Show all details');
      expect(container.querySelectorAll('[data-divider="start"]')).toHaveLength(20);
    });

    it('marks only data rows for the hover highlight, not detail rows', async () => {
      const { container } = renderNav({ renderDetail: () => <span>detail</span> });

      await loaded();
      fireEvent.click(screen.getAllByRole('button', { name: 'Show details' })[0]!);

      // the header row, 10 data rows and the expanded detail row
      expect(container.querySelectorAll('[role="row"]')).toHaveLength(12);
      expect(container.querySelectorAll('.data-table__data-row')).toHaveLength(10);
    });

    it('aligns the header and the cells of a column', async () => {
      renderNav({
        columns: [
          { key: 'name', header: 'Name', align: 'end' },
          { key: 'city', header: 'City', align: 'center' },
          { key: 'id', header: 'Id' },
        ],
      });
      await loaded();

      const alignOf = (element: HTMLElement) => element.getAttribute('data-align');

      expect(alignOf(screen.getByRole('columnheader', { name: 'Name' }))).toBe('end');
      expect(alignOf(cellOf('Person 01'))).toBe('end');
      expect(alignOf(screen.getByRole('columnheader', { name: 'City' }))).toBe('center');
      expect(alignOf(screen.getAllByText('Vienna')[0]!.closest<HTMLElement>('[role="cell"]')!)).toBe('center');
      expect(alignOf(screen.getByRole('columnheader', { name: 'Id' }))).toBeNull();
    });

    it('keeps the toolbar and the footer outside of the scrolling rows area', async () => {
      const { container } = renderNav({ title: 'Users' });
      await loaded();

      const scroller = container.querySelector('.data-table__scroller');

      expect(scroller).not.toBeNull();
      expect(scroller?.contains(screen.getByText('Person 01'))).toBe(true);
      expect(scroller?.contains(screen.getByRole('columnheader', { name: 'City' }))).toBe(true);
      expect(scroller?.contains(screen.getByText('Users'))).toBe(false);
      expect(scroller?.contains(screen.getByText('1-10 of 60'))).toBe(false);
    });

    it('puts all header cells, also of column groups, into one sticky header row', async () => {
      renderNav({
        selection: 'multi',
        columns: [
          { header: 'Person', columns: [{ key: 'name', header: 'Name' }] },
          { key: 'city', header: 'City' },
        ],
      });
      await loaded();

      const headers = screen.getAllByRole('columnheader');
      const headerRows = new Set(headers.map((header) => header.closest('.data-table__header-row')));

      expect(headers).toHaveLength(4);
      expect(headerRows.size).toBe(1);
      expect(headerRows.has(null)).toBe(false);
      expect([...headerRows][0]?.getAttribute('role')).toBe('row');
    });

    it('reports the selection appearance, accent by default', async () => {
      const { container, rerender } = renderNav({ selection: 'multi' });
      await loaded();

      const appearanceOf = () =>
        container.querySelector('[data-selection-appearance]')?.getAttribute('data-selection-appearance');

      expect(appearanceOf()).toBe('accent');

      rerender(
        <Nav
          source={createSource()}
          rowKey="id"
          columns={columns}
          actions={[selectionActions.multi]}
          selectionAppearance="neutral"
        />,
      );
      expect(appearanceOf()).toBe('neutral');
    });

    it('frames selected rows with a line on top and at the bottom: gray, or in the selection border color with accent', async () => {
      renderNav({ selection: 'multi' });
      await loaded();

      // jsdom does not compute this: read the rules of the stylesheet
      const rules = sourceRules()
        .filter((rule): rule is CSSStyleRule => rule instanceof CSSStyleRule);
      const textOf = (selector: string) =>
        rules.filter((rule) => rule.selectorText === selector).map((rule) => rule.cssText).join(' ');
      const base = textOf('.data-table__cell[data-selected]');
      const accent = textOf(':where([data-selection-appearance=\'accent\']) .data-table__cell[data-selected]');

      // every selected row: a gray line on top and at the bottom, the top one overlapping the line of the row above
      expect(base).toMatch(/margin-top:\s*-1px/);
      expect(base).toMatch(/border-top:\s*1px solid var\(--param-color-border\)/);
      expect(base).toMatch(/border-bottom-color:\s*var\(--param-color-border\)/);
      // accent: the same lines in the selection border color, only slightly darker than the background
      expect(accent).toMatch(/border-top-color:\s*var\(--param-color-selected-border\)/);
      expect(accent).toMatch(/border-bottom-color:\s*var\(--param-color-selected-border\)/);
      expect(accent).not.toMatch(/var\(--param-color-primary\)/);
      // the first row has no top line: the line below the header is right above it
      expect(baseStylesheet).toMatch(
        /\.data-table__header-row \+ \.data-table__row > \.data-table__cell\[data-selected\] \{\s*margin-top: 0;\s*border-top: none;/,
      );
    });

    it('reports the density, normal by default', async () => {
      const { container, rerender } = renderNav();
      await loaded();

      const densityOf = () => container.querySelector('[data-density]')?.getAttribute('data-density');

      expect(densityOf()).toBe('normal');

      rerender(<Nav source={createSource()} rowKey="id" columns={columns} density="compact" />);
      expect(densityOf()).toBe('compact');

      rerender(<Nav source={createSource()} rowKey="id" columns={columns} density="comfortable" />);
      expect(densityOf()).toBe('comfortable');
    });

    it('has no zebra by default, and stripes every other row from the first when striped', async () => {
      const { container, rerender } = renderNav({ renderDetail: (person) => <span>{person.city}</span> });
      await loaded();

      const striped = () =>
        [...container.querySelectorAll('.data-table__data-row')].map((row) => row.hasAttribute('data-stripe'));

      expect(container.querySelector('[data-striped]')).toBeNull();
      expect(striped().some(Boolean)).toBe(false);

      rerender(
        <Nav
          source={createSource()}
          rowKey="id"
          columns={columns}
          renderDetail={(person: Person) => <span>{person.city}</span>}
          striped
        />,
      );
      await loaded();

      expect(container.querySelector('[data-striped]')).not.toBeNull();

      // the first data row is tinted, then every other one
      expect(striped()).toEqual([true, false, true, false, true, false, true, false, true, false]);

      // jsdom does not compute backgrounds: read the rules of the stylesheet
      const rules = sourceRules()
        .filter((rule): rule is CSSStyleRule => rule instanceof CSSStyleRule);
      const selectorsFor = (needle: string) =>
        rules.filter((rule) => rule.selectorText.includes(needle)).map((rule) => rule.selectorText);

      // the detail row of a striped row is tinted with it
      expect(selectorsFor('data-stripe').some((selector) => selector.includes('data-table__detail-row'))).toBe(true);
      // the header has no gray band in any mode: it shows the surface color, so striped mode needs no rule for it
      expect(selectorsFor('data-striped').some((selector) => selector.includes('data-table__header'))).toBe(false);
      expect(baseStylesheet).toMatch(/\n\.data-table__header \{[^}]*background-color: var\(--param-color-surface\);/);
      expect(baseStylesheet).not.toMatch(/linear-gradient\(var\(--param-color-surface-strong\)/);

      // the zebra only changes the background: no rule of striped mode touches the lines between the rows
      expect(
        rules.some((rule) =>
          rule.selectorText.includes('data-striped')
          && (rule.style.borderBottomColor !== '' || rule.style.borderBottom !== '')
        ),
      ).toBe(false);
    });

    it('sizes columns by their ratio', async () => {
      const { container } = renderNav({
        columns: [
          { key: 'name', header: 'Name', width: 3 },
          { key: 'city', header: 'City' },
        ],
      });

      await loaded();

      const table = container.querySelector<HTMLElement>('[role="table"]');

      expect(table?.style.gridTemplateColumns).toBe('minmax(0, 3fr) minmax(0, 1fr)');
    });

    it('gives a column with a CSS length as its width that width, and the others share the rest', async () => {
      const { container } = renderNav({
        columns: [
          { key: 'id', header: '#', width: '3rem' },
          { key: 'name', header: 'Name', width: 3 },
        ],
      });

      await loaded();

      const table = container.querySelector<HTMLElement>('[role="table"]');

      expect(table?.style.gridTemplateColumns).toBe('3rem minmax(0, 3fr)');
    });
  });
});
