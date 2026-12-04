import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import {
  cellOf,
  choosePageSize,
  clearSelectionWith,
  click,
  clickCell,
  doubleClickCell,
  isSelected,
  loaded,
  renderNav,
} from './fixture.js';

describe('selection', () => {
  describe('selection mode from the actions', () => {
    const noop = () => {};

    const controls = () => ({
      checkboxes: screen.queryAllByRole('checkbox').length,

      radios: screen.queryAllByRole('radio').length,
    });

    it('has checkboxes (multi) for a rows action, although its button is not visible yet', async () => {
      renderNav({ actions: [{ type: 'multiRow', key: 'del', label: 'Delete', onClick: noop }] });

      await loaded();

      // the mode depends on the definitions, not on what is visible at the moment

      expect(screen.queryByRole('button', { name: 'Delete' })).toBeNull();

      expect(controls()).toEqual({ checkboxes: 11, radios: 0 });
    });

    it('has checkboxes (multi) for a rows action inside a menu', async () => {
      renderNav({
        actions: [{
          type: 'menu',

          key: 'more',

          label: 'More',

          actions: [{ type: 'multiRow', key: 'archive', label: 'Archive', onClick: noop }],
        }],
      });

      await loaded();

      expect(controls()).toEqual({ checkboxes: 11, radios: 0 });
    });

    it('has no controls (single, the selected row is highlighted) for a row action in the toolbar, also when it is shown in both places', async () => {
      renderNav({ actions: [{ type: 'singleRow', key: 'open', label: 'Open', show: 'toolbar', onClick: noop }] });

      await loaded();

      expect(controls()).toEqual({ checkboxes: 0, radios: 0 });

      cleanup();

      renderNav({ actions: [{ type: 'singleRow', key: 'open', label: 'Open', show: 'both', onClick: noop }] });

      await loaded();

      expect(controls()).toEqual({ checkboxes: 0, radios: 0 });
    });

    it('has no controls (single) for a toolbar row action inside a menu', async () => {
      renderNav({
        actions: [{
          type: 'menu',

          key: 'more',

          label: 'More',

          actions: [{ type: 'singleRow', key: 'open', label: 'Open', show: 'toolbar', onClick: noop }],
        }],
      });

      await loaded();

      expect(controls()).toEqual({ checkboxes: 0, radios: 0 });
    });

    it('gives an icon-only menu a chevron in the toolbar, not in the action column; `chevron` decides instead', async () => {
      renderNav({
        actions: [
          {
            type: 'menu',
            key: 'export',
            tip: 'Export',
            icon: <span>E</span>,
            actions: [{ type: 'general', key: 'csv', label: 'CSV', onClick: noop }],
          },
          {
            type: 'menu',
            key: 'more',
            tip: 'More',
            icon: <span>⋯</span>,
            chevron: false,
            actions: [{ type: 'general', key: 'print', label: 'Print', onClick: noop }],
          },
          {
            type: 'menu',
            key: 'row',
            tip: 'Row menu',
            icon: <span>R</span>,
            actions: [{ type: 'singleRow', key: 'edit', label: 'Edit', onClick: noop }],
          },
        ],
      });

      await loaded();

      const chevron = (button: HTMLElement) => button.hasAttribute('data-chevron');

      expect(chevron(screen.getByRole('button', { name: 'Export' }))).toBe(true);
      expect(chevron(screen.getByRole('button', { name: 'More' }))).toBe(false);
      expect(screen.getAllByRole('button', { name: 'Row menu' }).some(chevron)).toBe(false);
    });

    it('has no selection for general actions and for row actions that only live in the action column', async () => {
      renderNav({
        actions: [
          { type: 'general', key: 'add', label: 'Add', onClick: noop },

          { type: 'singleRow', key: 'edit', label: 'Edit', onClick: noop },

          { type: 'singleRow', key: 'view', label: 'View', show: 'column', onClick: noop },
        ],
      });

      await loaded();

      expect(controls()).toEqual({ checkboxes: 0, radios: 0 });
    });

    it('has no selection without actions', async () => {
      renderNav();

      await loaded();

      expect(controls()).toEqual({ checkboxes: 0, radios: 0 });
    });

    it('prefers multi when rows actions and toolbar row actions are mixed', async () => {
      renderNav({
        actions: [
          { type: 'singleRow', key: 'open', label: 'Open', show: 'toolbar', onClick: noop },

          { type: 'multiRow', key: 'del', label: 'Delete', onClick: noop },
        ],
      });

      await loaded();

      expect(controls()).toEqual({ checkboxes: 11, radios: 0 });
    });
  });

  describe('selection', () => {
    it('selects rows with checkboxes and clears the selection when the page or the page size changes', async () => {
      renderNav({ selection: 'multi' });
      await loaded();

      fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!);
      expect(screen.getByText('1 selected')).toBeTruthy();

      click('Next page');
      await loaded();

      expect(screen.queryByText('1 selected')).toBeNull();

      fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!);
      expect(screen.getByText('1 selected')).toBeTruthy();

      await choosePageSize(25);
      await loaded();

      expect(screen.queryByText('1 selected')).toBeNull();
    });

    it('selects all rows of the page with the header checkbox, and deselects them again', async () => {
      renderNav({ selection: 'multi' });
      await loaded();

      fireEvent.click(screen.getByRole('checkbox', { name: 'Select all rows' }));
      expect(screen.getByText('10 selected')).toBeTruthy();

      fireEvent.click(screen.getByRole('checkbox', { name: 'Deselect all rows' }));
      expect(screen.queryByText('10 selected')).toBeNull();
    });

    it('clears the selection when the sorting changes', async () => {
      renderNav({ selection: 'multi' });
      await loaded();

      fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!);
      click('Name');
      await loaded();

      expect(screen.queryByText('1 selected')).toBeNull();
    });

    it('clears the selection with Escape and with the selection pill of the selection bar', async () => {
      renderNav({ selection: 'multi' });
      await loaded();

      fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!);
      fireEvent.keyDown(screen.getAllByRole('checkbox', { name: 'Deselect row' })[0]!, { key: 'Escape' });
      expect(screen.queryByText('1 selected')).toBeNull();

      fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!);
      clearSelectionWith('pill');
      expect(screen.queryByText('1 selected')).toBeNull();
    });

    it('allows only one selected row, without a selection column', async () => {
      renderNav({ selection: 'single' });
      await loaded();

      expect(screen.queryAllByRole('radio')).toHaveLength(0);
      expect(screen.queryAllByRole('checkbox')).toHaveLength(0);

      clickCell('Person 01');
      clickCell('Person 02');

      expect(screen.getByText('1 selected')).toBeTruthy();
      expect(isSelected('Person 01')).toBe(false);
      expect(isSelected('Person 02')).toBe(true);
    });

    it('selects with Space and moves the selection with the arrow keys, in single mode', async () => {
      renderNav({ selection: 'single' });
      await loaded();

      const rowOf = (name: string) => screen.getByText(name).closest<HTMLElement>('[role="row"]')!;

      fireEvent.keyDown(rowOf('Person 01'), { key: ' ' });
      expect(isSelected('Person 01')).toBe(true);

      fireEvent.keyDown(rowOf('Person 01'), { key: 'ArrowDown' });
      expect(isSelected('Person 02')).toBe(true);
      expect(isSelected('Person 01')).toBe(false);
      expect(document.activeElement).toBe(rowOf('Person 02'));
    });

    it('has no selection controls by default', async () => {
      renderNav();
      await loaded();

      expect(screen.queryByRole('checkbox')).toBeNull();
      expect(screen.queryByRole('radio')).toBeNull();
    });
  });

  describe('row click', () => {
    it('selects on all of a data cell, its text and custom content too, but never on a control in it', async () => {
      const { container } = renderNav({
        selection: 'multi',
        columns: [
          { key: 'name', header: 'Name' },
          {
            key: 'city',
            header: 'City',
            render: (person) => (
              <span>
                <em>{person.city}</em>
                <button type="button">{`Map ${person.id}`}</button>
              </span>
            ),
          },
        ],
      });
      await loaded();

      // a click on a control in the cell is the control's
      fireEvent.click(screen.getByRole('button', { name: 'Map 1' }));
      expect(screen.queryByText('1 selected')).toBeNull();

      // a click on what a custom `render` drew counts like one on the cell
      fireEvent.click(screen.getAllByText('Vienna')[0]!);
      expect(screen.getByText('1 selected')).toBeTruthy();

      // the plain text of a cell has an element of its own, but a click on it counts like one on the cell
      const text = screen.getByText('Person 01');

      expect(text.getAttribute('role')).toBeNull();
      expect(text.closest('[role="cell"]')).not.toBe(text);

      fireEvent.click(text);
      expect(screen.getByText('1 selected')).toBeTruthy();

      // and so does the free space of the cell
      clickCell('Person 02');
      expect(screen.getByText('1 selected')).toBeTruthy();

      expect(container.querySelector('.data-table__data-row > [data-control]')).toBeNull();
    });

    it('selects from the free space of the meta cells, but never from the action cell', async () => {
      const { container } = renderNav({
        selection: 'multi',
        renderDetail: (person) => <span>{`detail ${person.id}`}</span>,
        actions: [{ type: 'singleRow', key: 'edit', label: 'Edit', onClick: vi.fn() }],
      });
      await loaded();

      const cellsOfFirstRow = [...container.querySelector('.data-table__data-row')!.children] as HTMLElement[];
      const [selectionCell, detailsCell] = cellsOfFirstRow;
      const actionCell = cellsOfFirstRow[cellsOfFirstRow.length - 1]!;

      // only the action cell is a control cell, so the pointer rule covers the other two
      expect(selectionCell!.matches('.data-table__cell:not([data-control])')).toBe(true);
      expect(detailsCell!.matches('.data-table__cell:not([data-control])')).toBe(true);
      expect(actionCell.matches('.data-table__cell:not([data-control])')).toBe(false);

      // the free space of the selection cell is a click on the checkbox: it toggles and keeps the others
      fireEvent.click(selectionCell!);
      expect(screen.getByText('1 selected')).toBeTruthy();

      const selectionCellOfSecondRow = container.querySelectorAll('.data-table__data-row')[1]!.children[0]!;
      fireEvent.click(selectionCellOfSecondRow);
      expect(screen.getByText('2 selected')).toBeTruthy();

      fireEvent.click(selectionCellOfSecondRow);
      fireEvent.click(selectionCell!);
      expect(screen.queryByText('1 selected')).toBeNull();

      // the free space of the select-all cell is a click on the select-all checkbox
      const selectAllCell = screen.getByRole('checkbox', { name: 'Select all rows' }).parentElement!;
      fireEvent.click(selectAllCell);
      expect(screen.getByRole('checkbox', { name: 'Deselect all rows' })).toBeTruthy();

      fireEvent.click(selectAllCell);
      expect(screen.queryByText(/selected/)).toBeNull();

      // so does the details toggle cell, without expanding anything
      fireEvent.click(detailsCell!);
      expect(screen.getByText('1 selected')).toBeTruthy();
      expect(screen.queryByText('detail 1')).toBeNull();

      // the chevron inside it still only expands, and does not change the selection
      fireEvent.click(screen.getAllByRole('button', { name: 'Show details' })[0]!);
      expect(screen.getByText('detail 1')).toBeTruthy();
      expect(screen.getByText('1 selected')).toBeTruthy();

      // the checkbox toggles exactly once, not twice through the cell as well
      fireEvent.click(screen.getAllByRole('checkbox', { name: 'Deselect row' })[0]!);
      expect(screen.queryByText('1 selected')).toBeNull();

      // the action cell never selects
      fireEvent.click(actionCell);
      expect(screen.queryByText('1 selected')).toBeNull();
    });

    it('selects from the free space of a detail row too, but not from its content', async () => {
      const { container } = renderNav({
        selection: 'multi',
        renderDetail: (person) => <span>{`detail ${person.id}`}</span>,
      });
      await loaded();

      fireEvent.click(screen.getAllByRole('button', { name: 'Show details' })[0]!);

      const detailRow = screen.getByText('detail 1').closest<HTMLElement>('.data-table__detail-row')!;
      const detailCell = screen.getByText('detail 1').closest<HTMLElement>('[role="cell"]')!;

      // what `renderDetail` drew is its own target, so it does not select
      fireEvent.click(screen.getByText('detail 1'));
      expect(screen.queryByText('1 selected')).toBeNull();

      // the free space of the detail cell does
      fireEvent.click(detailCell);
      expect(screen.getByText('1 selected')).toBeTruthy();

      // and so do the empty cells beside it, which are part of the same row
      const beside = [...detailRow.children].filter((cell) => cell !== detailCell) as HTMLElement[];

      expect(beside.length).toBeGreaterThan(0);

      fireEvent.click(screen.getAllByRole('checkbox', { name: 'Deselect row' })[0]!);
      expect(screen.queryByText('1 selected')).toBeNull();

      fireEvent.click(beside[0]!);
      expect(screen.getByText('1 selected')).toBeTruthy();

      // the detail row selects the row it belongs to, not another one
      fireEvent.click(detailCell);
      expect(container.querySelectorAll('.data-table__data-row[aria-selected="true"]')).toHaveLength(1);
    });

    it('selects only the clicked row in multi mode, toggles with Ctrl/Cmd, extends with Shift', async () => {
      renderNav({ selection: 'multi' });
      await loaded();

      // no timers are involved: the row reacts in the same tick as the click
      clickCell('Person 01');
      expect(screen.getByText('1 selected')).toBeTruthy();

      clickCell('Person 02');
      expect(screen.getByText('1 selected')).toBeTruthy();
      expect(isSelected('Person 01')).toBe(false);
      expect(isSelected('Person 02')).toBe(true);

      clickCell('Person 01', { ctrlKey: true });
      expect(screen.getByText('2 selected')).toBeTruthy();

      clickCell('Person 01', { metaKey: true });
      expect(screen.getByText('1 selected')).toBeTruthy();
      expect(isSelected('Person 01')).toBe(false);

      // a plain click is the anchor of Shift + click
      clickCell('Person 01');
      clickCell('Person 03', { shiftKey: true });
      expect(screen.getByText('3 selected')).toBeTruthy();
    });

    it('still toggles with the checkbox in multi mode', async () => {
      renderNav({ selection: 'multi' });
      await loaded();

      clickCell('Person 01');

      const checkbox = within(cellOf('Person 02').closest<HTMLElement>('[role="row"]')!)
        .getByRole('checkbox', { name: 'Select row' });

      fireEvent.click(checkbox);
      expect(screen.getByText('2 selected')).toBeTruthy();

      fireEvent.click(checkbox);
      expect(screen.getByText('1 selected')).toBeTruthy();
      expect(isSelected('Person 01')).toBe(true);
    });

    it('selects the row in single mode and keeps it selected when clicked again', async () => {
      renderNav({ selection: 'single' });
      await loaded();

      clickCell('Person 01');
      clickCell('Person 01');

      expect(isSelected('Person 01')).toBe(true);
      expect(screen.getByText('1 selected')).toBeTruthy();

      clickCell('Person 02');

      expect(isSelected('Person 01')).toBe(false);
      expect(isSelected('Person 02')).toBe(true);
    });

    it('does nothing without a selection mode', async () => {
      const { container } = renderNav();
      await loaded();

      clickCell('Person 01');

      expect(screen.queryByText('1 selected')).toBeNull();
      expect(container.querySelector('[role="row"][aria-selected]')).toBeNull();
    });

    it('ignores clicks on buttons and links inside a cell', async () => {
      renderNav({
        selection: 'multi',
        columns: [
          { key: 'name', header: 'Name' },
          {
            key: 'city',
            header: 'City',
            render: (person) => (
              <>
                <button type="button">{`open ${person.id}`}</button>
                <a href="#top">{`link ${person.id}`}</a>
              </>
            ),
          },
        ],
      });
      await loaded();

      fireEvent.click(screen.getByRole('button', { name: 'open 1' }));
      fireEvent.click(screen.getByRole('link', { name: 'link 1' }));

      expect(screen.queryByText('1 selected')).toBeNull();
    });

    it('ignores clicks in the action column and in the details column', async () => {
      renderNav({
        selection: 'multi',
        renderDetail: (person) => <span>{`detail ${person.id}`}</span>,
        actions: [{ type: 'singleRow', key: 'edit', label: 'Edit', onClick: vi.fn() }],
      });
      await loaded();

      fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[0]!);
      fireEvent.click(screen.getAllByRole('button', { name: 'Show details' })[0]!);
      fireEvent.click(screen.getByText('detail 1'));

      expect(screen.queryByText('1 selected')).toBeNull();
    });

    it('does not select a row when a menu item of an open menu is clicked', async () => {
      const onArchive = vi.fn();

      renderNav({
        selection: 'multi',
        actions: [{
          type: 'menu',
          key: 'more',
          label: 'More',
          actions: [{ type: 'singleRow', key: 'archive', label: 'Archive', onClick: onArchive }],
        }],
      });
      await loaded();

      fireEvent.click(screen.getAllByRole('button', { name: 'More' })[0]!);
      fireEvent.click(await screen.findByRole('menuitem', { name: 'Archive' }));

      expect(onArchive).toHaveBeenCalledTimes(1);
      expect(screen.queryByText('1 selected')).toBeNull();
    });

    it('ignores a click that ends a text selection', async () => {
      const selection = vi.spyOn(window, 'getSelection').mockReturnValue({ toString: () => 'Pers' } as Selection);

      renderNav({ selection: 'multi' });
      await loaded();

      clickCell('Person 01');
      expect(screen.queryByText('1 selected')).toBeNull();

      selection.mockRestore();
      clickCell('Person 01');
      expect(screen.getByText('1 selected')).toBeTruthy();
    });

    it('does not select a row when its expanded detail is clicked', async () => {
      renderNav({ selection: 'multi', renderDetail: (person) => <span>{`detail ${person.id}`}</span> });
      await loaded();

      fireEvent.click(screen.getAllByRole('button', { name: 'Show details' })[0]!);
      fireEvent.click(screen.getByText('detail 1'));

      expect(screen.queryByText('1 selected')).toBeNull();
    });
  });

  describe('double click (the default action)', () => {
    const editAction = (onClick: () => void) => ({
      type: 'singleRow' as const,
      key: 'edit',
      label: 'Edit',
      default: true,
      onClick,
    });

    it('runs the default action on the free space of a row, with that row', async () => {
      const edit = vi.fn();

      renderNav({ selection: 'multi', actions: [editAction(edit)] });
      await loaded();

      doubleClickCell('Person 02');
      expect(edit).toHaveBeenCalledTimes(1);
      expect(edit.mock.calls[0]![0]).toMatchObject({ name: 'Person 02' });

      // on the plain text of a cell too, and its second mouse down selects no word
      const text = screen.getByText('Person 01');

      expect(fireEvent.mouseDown(text, { detail: 2 })).toBe(false);
      fireEvent.doubleClick(text, { detail: 2 });
      expect(edit).toHaveBeenCalledTimes(2);
      expect(edit.mock.calls[1]![0]).toMatchObject({ name: 'Person 01' });
    });

    it('selects only the double clicked row, and nothing changes back in between', async () => {
      const edit = vi.fn();

      renderNav({ selection: 'multi', actions: [editAction(edit)] });
      await loaded();

      clickCell('Person 02');
      clickCell('Person 03', { ctrlKey: true });
      expect(screen.getByText('2 selected')).toBeTruthy();

      const cell = cellOf('Person 01');

      // the first click selects only this row, at once: there is no waiting and no guessed threshold anywhere
      fireEvent.click(cell, { detail: 1 });
      expect(screen.getByText('1 selected')).toBeTruthy();
      expect(isSelected('Person 01')).toBe(true);

      // the rest of the double click keeps that selection, so the row does not flash
      fireEvent.mouseDown(cell, { detail: 2 });
      expect(isSelected('Person 01')).toBe(true);
      fireEvent.click(cell, { detail: 2 });
      fireEvent.doubleClick(cell, { detail: 2 });

      expect(edit).toHaveBeenCalledTimes(1);
      expect(screen.getByText('1 selected')).toBeTruthy();
      expect(isSelected('Person 01')).toBe(true);
    });

    it('selects the double clicked row, in single mode', async () => {
      const edit = vi.fn();

      renderNav({ actions: [{ ...editAction(edit), show: 'toolbar' as const }] });
      await loaded();

      clickCell('Person 01');
      expect(screen.getByText('1 selected')).toBeTruthy();

      doubleClickCell('Person 02');

      expect(edit).toHaveBeenCalledTimes(1);
      expect(edit.mock.calls[0]![0]).toMatchObject({ name: 'Person 02' });
      expect(isSelected('Person 01')).toBe(false);
      expect(isSelected('Person 02')).toBe(true);
    });

    it('works without a selection mode and from a detail row', async () => {
      const edit = vi.fn();

      renderNav({
        actions: [editAction(edit)],
        renderDetail: (person) => <span>{`detail ${person.id}`}</span>,
      });
      await loaded();

      expect(screen.queryByRole('checkbox', { name: 'Select row' })).toBeNull();

      doubleClickCell('Person 01');
      expect(edit).toHaveBeenCalledTimes(1);

      fireEvent.click(screen.getAllByRole('button', { name: 'Show details' })[0]!);
      fireEvent.doubleClick(screen.getByText('detail 1').closest<HTMLElement>('[role="cell"]')!);
      expect(edit).toHaveBeenCalledTimes(2);
    });

    it('works on the empty space of a detail that fills its cell, not on its text or its controls', async () => {
      const edit = vi.fn();

      renderNav({
        selection: 'multi',
        actions: [editAction(edit)],
        renderDetail: (person) => (
          <div data-testid={`block-${person.id}`}>
            <p>{`detail ${person.id}`}</p>
            <button type="button">More</button>
          </div>
        ),
      });
      await loaded();

      fireEvent.click(screen.getAllByRole('button', { name: 'Show details' })[0]!);

      // On the text and on the control: theirs.
      fireEvent.doubleClick(screen.getByText('detail 1'), { detail: 2 });
      fireEvent.doubleClick(screen.getByRole('button', { name: 'More' }), { detail: 2 });
      expect(edit).not.toHaveBeenCalled();

      // On the block around them: the empty space, the same as the cell.
      fireEvent.click(screen.getByTestId('block-1'), { detail: 1 });
      expect(isSelected('Person 01')).toBe(true);

      fireEvent.doubleClick(screen.getByTestId('block-1'), { detail: 2 });
      expect(edit).toHaveBeenCalledTimes(1);
      expect(edit.mock.calls[0]![0]).toMatchObject({ name: 'Person 01' });
    });

    it('does nothing without an action marked default, and takes the first one that is', async () => {
      const plain = vi.fn();

      const { unmount } = renderNav({
        selection: 'multi',
        actions: [{ type: 'singleRow', key: 'edit', label: 'Edit', onClick: plain }],
      });
      await loaded();

      doubleClickCell('Person 01');
      expect(plain).not.toHaveBeenCalled();

      unmount();

      const first = vi.fn();
      const second = vi.fn();

      renderNav({
        selection: 'multi',
        actions: [
          { type: 'singleRow', key: 'a', label: 'A', default: true, onClick: first },
          { type: 'singleRow', key: 'b', label: 'B', default: true, onClick: second },
        ],
      });
      await loaded();

      doubleClickCell('Person 01');
      expect(first).toHaveBeenCalledTimes(1);
      expect(second).not.toHaveBeenCalled();
    });

    it('still runs while the browser has a text selection, which a double click itself makes', async () => {
      const edit = vi.fn();

      renderNav({ selection: 'multi', actions: [editAction(edit)] });
      await loaded();

      // jsdom has no text selection: a real browser selects a word on a double click, so by the time it fires,
      // `getSelection()` is not empty. The single click guards on that, the double click must not.
      const selected = vi.spyOn(window, 'getSelection')
        .mockReturnValue({ toString: () => 'Person 01' } as Selection);

      try {
        clickCell('Person 01');
        expect(screen.queryByText('1 selected')).toBeNull();

        fireEvent.doubleClick(cellOf('Person 01'));
        expect(edit).toHaveBeenCalledTimes(1);
      } finally {
        selected.mockRestore();
      }
    });

    it('stops the browser selecting a word, but only where the double click does something', async () => {
      renderNav({
        selection: 'multi',
        actions: [editAction(vi.fn())],
        columns: [
          { key: 'name', header: 'Name' },
          {
            key: 'city',
            header: 'City',
            render: (person) => (
              <span>
                <em>{person.city}</em>
                <button type="button">{`Map ${person.id}`}</button>
              </span>
            ),
          },
        ],
      });
      await loaded();

      const down = (element: HTMLElement, detail: number) => fireEvent.mouseDown(element, { detail });

      // the second mouse down on the free space of a cell or on its plain text: no word selection behind what the
      // action opens
      expect(down(cellOf('Person 01'), 2)).toBe(false);
      expect(down(screen.getByText('Person 01'), 2)).toBe(false);

      // and on what a custom `render` drew, but not on a control in it
      expect(down(screen.getAllByText('Vienna')[0]!, 2)).toBe(false);
      expect(down(screen.getByRole('button', { name: 'Map 1' }), 2)).toBe(true);

      // a single mouse down is never suppressed
      expect(down(cellOf('Person 01'), 1)).toBe(true);
    });

    it('leaves the word selection alone when no action is marked default', async () => {
      renderNav({ actions: [{ type: 'singleRow', key: 'edit', label: 'Edit', onClick: vi.fn() }] });
      await loaded();

      expect(fireEvent.mouseDown(cellOf('Person 01'), { detail: 2 })).toBe(true);
    });

    it('finds the default action inside a menu as well', async () => {
      const edit = vi.fn();

      renderNav({
        selection: 'multi',
        actions: [{ type: 'menu', key: 'more', label: 'More', actions: [editAction(edit)] }],
      });
      await loaded();

      doubleClickCell('Person 01');
      expect(edit).toHaveBeenCalledTimes(1);
    });
  });

  describe('block selection (shift + click)', () => {
    const shiftClick = (text: string) => clickCell(text, { shiftKey: true });

    it('selects the range from the anchor row to the shift-clicked row', async () => {
      renderNav({ selection: 'multi' });
      await loaded();

      clickCell('Person 02');
      shiftClick('Person 05');

      expect(screen.getByText('4 selected')).toBeTruthy();
    });

    it('works upwards as well', async () => {
      renderNav({ selection: 'multi' });
      await loaded();

      clickCell('Person 05');
      shiftClick('Person 02');

      expect(screen.getByText('4 selected')).toBeTruthy();
    });

    it('gives the range the state of the anchor row, like Gmail', async () => {
      renderNav({ selection: 'multi' });
      await loaded();

      clickCell('Person 02');
      shiftClick('Person 05');
      expect(screen.getByText('4 selected')).toBeTruthy();

      clickCell('Person 03', { ctrlKey: true });
      expect(screen.getByText('3 selected')).toBeTruthy();

      shiftClick('Person 05');
      expect(screen.getByText('1 selected')).toBeTruthy();
    });

    it('keeps the rows outside the range and makes the shift-clicked row the new anchor', async () => {
      renderNav({ selection: 'multi' });
      await loaded();

      clickCell('Person 01');
      clickCell('Person 04', { ctrlKey: true });
      shiftClick('Person 06');
      expect(screen.getByText('4 selected')).toBeTruthy();

      shiftClick('Person 08');
      expect(screen.getByText('6 selected')).toBeTruthy();
    });

    it('works with the checkboxes of the rows', async () => {
      renderNav({ selection: 'multi' });
      await loaded();

      const boxes = () => screen.getAllByRole('checkbox').slice(1);

      fireEvent.click(boxes()[1]!);
      fireEvent.click(boxes()[4]!, { shiftKey: true });

      expect(screen.getByText('4 selected')).toBeTruthy();
    });

    it('toggles the row without an anchor and on the anchor row itself', async () => {
      renderNav({ selection: 'multi' });
      await loaded();

      shiftClick('Person 04');
      expect(screen.getByText('1 selected')).toBeTruthy();

      shiftClick('Person 04');
      expect(screen.queryByText('1 selected')).toBeNull();
    });

    it('forgets the anchor when the page changes', async () => {
      renderNav({ selection: 'multi' });
      await loaded();

      clickCell('Person 02');
      click('Next page');
      await loaded();
      shiftClick('Person 15');

      // only Person 15: the page change cleared the selection and the anchor, so it is a normal click, not a range
      expect(screen.getByText('1 selected')).toBeTruthy();
    });

    it('is ignored in single mode', async () => {
      renderNav({ selection: 'single' });
      await loaded();

      clickCell('Person 01');
      shiftClick('Person 05');

      expect(screen.getByText('1 selected')).toBeTruthy();
    });

    it('prevents the browser from selecting text on shift + mouse down', async () => {
      renderNav({ selection: 'multi' });
      await loaded();

      expect(fireEvent.mouseDown(screen.getByText('Person 01'), { shiftKey: true })).toBe(false);
      expect(fireEvent.mouseDown(screen.getByText('Person 01'))).toBe(true);
    });
  });
});
