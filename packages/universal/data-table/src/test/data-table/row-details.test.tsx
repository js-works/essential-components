import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { Person } from './fixture.js';
import { click, loaded, renderNav, selectorsInMedia, sourceRules } from './fixture.js';

describe('row details', () => {
  describe('row details', () => {
    it('never draws a line between a data row and its detail row', async () => {
      renderNav({ selection: 'multi', renderDetail: (person) => <span>{`detail ${person.id}`}</span> });
      await loaded();

      // jsdom does not compute borders: read the rules of the stylesheet
      const rules = sourceRules()
        .filter((rule): rule is CSSStyleRule => rule instanceof CSSStyleRule);
      const ruleFor = (selector: string) => rules.find((rule) => rule.selectorText === selector);

      // the detail row has no top border, whatever the state, and keeps the height it had with one
      const detail = ruleFor('.data-table__detail-row > .data-table__cell');

      expect(detail?.style.borderTopStyle).toBe('none');
      expect(detail?.style.marginTop).toBe('0px');

      // and the data row above it gives up its bottom line, by color only, so nothing shifts
      const above = ruleFor('.data-table__data-row:has(+ .data-table__detail-row) > .data-table__cell');

      expect(above?.style.borderBottomColor).toBe('transparent');
      expect(above?.style.borderBottom).toBe('');

      // both come after the selection border rules, so they win at equal weight
      const index = (rule: CSSStyleRule | undefined) => (rule === undefined ? -1 : rules.indexOf(rule));
      const selectionBorder = rules.filter((rule) =>
        rule.selectorText.includes('[data-selected]') && rule.style.borderTop !== ''
      );

      expect(selectionBorder.length).toBeGreaterThan(0);
      expect(index(detail)).toBeGreaterThan(Math.max(...selectionBorder.map((rule) => rules.indexOf(rule))));
    });

    it('highlights the detail row of a selected row, including the empty cells beside the detail', async () => {
      renderNav({
        selection: 'multi',
        renderDetail: (person) => <span>{`detail ${person.id}`}</span>,
        actions: [{ type: 'singleRow', key: 'edit', label: 'Edit', onClick: vi.fn() }],
      });
      await loaded();

      fireEvent.click(screen.getAllByRole('button', { name: 'Show details' })[0]!);
      fireEvent.click(screen.getAllByRole('button', { name: 'Show details' })[0]!);

      const cellsOfDetail = (id: number) => {
        const detail = screen.getByText(`detail ${id}`).closest<HTMLElement>('[role="cell"]')!;

        return [...detail.parentElement!.children];
      };

      // 3 empty cells and the detail cell: none is highlighted while the rows are not selected
      expect(cellsOfDetail(1)).toHaveLength(4);
      expect(cellsOfDetail(1).some((cell) => cell.hasAttribute('data-selected'))).toBe(false);

      fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!);

      expect(cellsOfDetail(1).every((cell) => cell.hasAttribute('data-selected'))).toBe(true);
      expect(cellsOfDetail(2).some((cell) => cell.hasAttribute('data-selected'))).toBe(false);

      fireEvent.click(screen.getAllByRole('checkbox', { name: 'Deselect row' })[0]!);

      expect(cellsOfDetail(1).some((cell) => cell.hasAttribute('data-selected'))).toBe(false);
    });

    it('hovers a data row and its detail row together, whichever of the two is hovered', async () => {
      renderNav({ renderDetail: (person) => <span>{`detail ${person.id}`}</span> });
      await loaded();

      fireEvent.click(screen.getAllByRole('button', { name: 'Show details' })[0]!);
      fireEvent.click(screen.getAllByRole('button', { name: 'Show details' })[0]!);

      const detailRow = screen.getByText('detail 1').closest<HTMLElement>('[role="row"]')!;
      const dataRow = detailRow.previousElementSibling as HTMLElement;
      const otherDataRow = screen.getByText('Person 02').closest<HTMLElement>('[role="row"]')!;

      // the pairing works through the neighbors: the detail row directly follows its data row
      expect(dataRow.classList.contains('data-table__data-row')).toBe(true);
      expect(detailRow.classList.contains('data-table__detail-row')).toBe(true);
      expect(detailRow.classList.contains('data-table__data-row')).toBe(false);

      // jsdom has no :hover, so the pointer is simulated with a class.
      const selectors = selectorsInMedia(/hover:\s*hover/)
        .filter((selector) => selector.includes('data-table__data-row') || selector.includes('data-table__detail-row'))
        .flatMap((selector) => selector.split(/,\s*/))
        // (the rules for the checkbox of a hovered row are about the checkbox, not the row's cells)
        .filter((selector) => !selector.includes('.data-table__check'))
        .map((selector) => selector.replaceAll(':hover', '.pointer'));

      expect(selectors.length).toBeGreaterThan(0);

      const highlighted = (hovered: HTMLElement) => {
        hovered.classList.add('pointer');

        const cells = new Set(selectors.flatMap((selector) => [...document.querySelectorAll(selector)]));

        hovered.classList.remove('pointer');

        return cells;
      };

      const cellsOf = (row: HTMLElement) => [...row.querySelectorAll('.data-table__cell')];
      const pair = [...cellsOf(dataRow), ...cellsOf(detailRow)];

      for (const hovered of [dataRow, detailRow]) {
        const cells = highlighted(hovered);

        // every cell of both rows is highlighted, whichever of the two rows is hovered ...
        expect(pair.length).toBeGreaterThan(0);
        expect(pair.every((cell) => cells.has(cell))).toBe(true);
        // ... and nothing of any other row
        expect(cellsOf(otherDataRow).some((cell) => cells.has(cell))).toBe(false);
      }

      // hovering another row highlights neither of the two
      const cellsOfOther = highlighted(otherDataRow);

      expect(pair.some((cell) => cellsOfOther.has(cell))).toBe(false);

      // the hover color wins over the selection color: selected cells are highlighted too
      for (const cell of pair) {
        cell.setAttribute('data-selected', '');
      }

      expect(pair.every((cell) => highlighted(dataRow).has(cell))).toBe(true);
    });

    it('lets the detail cell span only the data columns, with empty cells beside it', async () => {
      renderNav({
        selection: 'multi',
        renderDetail: () => <span>the detail</span>,
        actions: [{ type: 'singleRow', key: 'edit', label: 'Edit', onClick: vi.fn() }],
      });
      await loaded();

      fireEvent.click(screen.getAllByRole('button', { name: 'Show details' })[0]!);

      const detail = screen.getByText('the detail').closest<HTMLElement>('[role="cell"]')!;
      const beside = detail.parentElement!.querySelectorAll('[role="presentation"]');

      // selection column and details column come first: the data columns start at column 3, and there are 2 of them
      expect(detail.style.gridColumn).toBe('3 / span 2');
      expect(beside).toHaveLength(3);
    });

    const renderDetail = (person: Person) => (person.id % 2 === 0 ? <span>{`detail ${person.id}`}</span> : null);

    it('shows a chevron only for rows that have details', async () => {
      renderNav({ renderDetail });
      await loaded();

      expect(screen.getAllByRole('button', { name: 'Show details' })).toHaveLength(5);
    });

    it('expands one row, then all rows', async () => {
      renderNav({ renderDetail });
      await loaded();

      fireEvent.click(screen.getAllByRole('button', { name: 'Show details' })[0]!);
      expect(screen.getByText('detail 2')).toBeTruthy();
      expect(screen.queryByText('detail 4')).toBeNull();

      click('Show all details');
      expect(screen.getByText('detail 10')).toBeTruthy();

      click('Hide all details');
      expect(screen.queryByText('detail 2')).toBeNull();
    });

    it('hides the whole chevron column when no row has details', async () => {
      renderNav({ renderDetail: () => null });
      await loaded();

      expect(screen.queryByRole('button', { name: 'Show all details' })).toBeNull();
      expect(screen.queryByRole('button', { name: 'Show details' })).toBeNull();
    });
  });
});
