import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { RowPage, RowSource, TableAction } from '../../main/api/react/index.js';
import type { Person } from './fixture.js';
import { click, createSource, loaded, people, renderNav } from './fixture.js';

describe('row grouping', () => {
  // People 1–15 are in group A, the others in group B: page 1 (10 rows) is all A, page 2 has 5 of A and 5 of B.
  const groupOf = (person: Person) => (person.id <= 15 ? 'A' : 'B');
  const groupRows = () =>
    [...document.querySelectorAll('[role="row"]')].filter((row) =>
      row.querySelector('[aria-expanded]') !== null && !row.hasAttribute('data-row-key')
    );
  const dataRows = () => document.querySelectorAll('[role="row"][data-row-key]');

  // The source with the totals of the groups on the page.
  function withTotals(source: ReturnType<typeof createSource>): RowSource<Person> {
    return async (query) => {
      const result = await source(query);
      const keys = [...new Set(result.rows.map(groupOf))];

      return {
        ...result,
        groups: keys.map((key) => ({ key, total: people.filter((p) => groupOf(p) === key).length })),
      };
    };
  }

  it('never makes the text of a group header selectable, where a data cell becomes selectable', async () => {
    renderNav({ groupBy: groupOf });
    await loaded();

    const header = groupRows()[0]!.querySelector<HTMLElement>('[role="cell"]')!;
    const cell = screen.getByText('Person 01').closest<HTMLElement>('[role="cell"]')!;

    fireEvent.pointerDown(cell);
    expect(cell.hasAttribute('data-selecting')).toBe(true);

    fireEvent.pointerDown(header);
    expect(header.hasAttribute('data-selecting')).toBe(false);
    // the mark left the data cell too: nothing is selectable now
    expect(cell.hasAttribute('data-selecting')).toBe(false);
  });

  it('puts a header before every group of the page, with the number of its rows', async () => {
    renderNav({ groupBy: groupOf });
    await loaded();

    expect(groupRows().map((row) => row.textContent)).toEqual(['A10']);

    click('Next page');
    await loaded();

    expect(groupRows().map((row) => row.textContent)).toEqual(['A5', 'B5']);
  });

  it('shows the part of a group that is on the page, with the totals of the source', async () => {
    renderNav({ groupBy: groupOf, source: withTotals(createSource()) });
    await loaded();

    expect(groupRows().map((row) => row.textContent)).toEqual(['A10 of 15']);

    click('Next page');
    await loaded();

    expect(groupRows().map((row) => row.textContent)).toEqual(['A5 of 15', 'B5 of 45']);
  });

  it('groups by a column key too, and renders a custom group header', async () => {
    renderNav({ groupBy: 'city', renderGroup: (group) => `City ${group.key}: ${group.rows.length}` });
    await loaded();

    // The cities alternate, so every row is a group of its own.
    expect(groupRows()[0]?.textContent).toBe('City Vienna: 1');
    expect(groupRows()).toHaveLength(10);
  });

  it('collapses and expands a group without a new load, and keeps it collapsed on the next page', async () => {
    const { source } = renderNav({ groupBy: groupOf });

    await loaded();
    const calls = source.mock.calls.length;
    const toggle = within(groupRows()[0] as HTMLElement).getByRole('button');

    fireEvent.click(toggle);

    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(dataRows()).toHaveLength(0);
    expect(source.mock.calls.length).toBe(calls);

    click('Next page');
    await loaded();

    // A is still collapsed, B is not.
    expect(dataRows()).toHaveLength(5);
    expect(screen.getByText('Person 16')).toBeTruthy();
    expect(screen.queryByText('Person 11')).toBeNull();
  });

  it('has no checkbox in the group headers by default (opt-in: selectableGroups)', async () => {
    renderNav({ groupBy: groupOf, selection: 'multi' });
    await loaded();

    expect(screen.queryAllByRole('checkbox', { name: 'Select group' })).toHaveLength(0);
    // The rows keep theirs.
    expect(screen.getAllByRole('checkbox', { name: 'Select row' }).length).toBeGreaterThan(0);
    // The header's content starts in the first column (no empty cell of the selection column before it).
    const cells = document.querySelector('[data-group-key]')!.querySelectorAll<HTMLElement>('[role="cell"]');

    expect(cells).toHaveLength(1);
    expect(cells[0]!.style.gridColumn).toMatch(/^1 \//);
  });

  it('selects and deselects the rows of a group with its checkbox', async () => {
    renderNav({ groupBy: groupOf, selection: 'multi', selectableGroups: true });
    await loaded();
    click('Next page');
    await loaded();

    fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select group' })[1]!);

    expect(screen.getByText('5 selected')).toBeTruthy();
    expect(screen.getByRole('checkbox', { name: 'Deselect group' })).toBeTruthy();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Deselect group' }));

    expect(screen.queryByText('5 selected')).toBeNull();
  });

  describe('group actions', () => {
    const groupActions = (calls: string[]): readonly TableAction<Person>[] => [
      {
        type: 'group',
        key: 'rename',
        icon: <svg />,
        tip: 'Rename group',
        onClick: (group) => calls.push(`rename ${group.key} ${group.rows.length}`),
      },
      {
        type: 'group',
        key: 'hidden',
        label: 'Only here',
        contextMenu: false,
        onClick: (group) => calls.push(`only ${group.key}`),
      },
      { type: 'singleRow', key: 'edit', label: 'Edit', onClick: (row) => calls.push(`edit ${row.id}`) },
    ];

    it('shows the group actions at the end of every group header, and runs them with the group', async () => {
      const calls: string[] = [];

      renderNav({ groupBy: groupOf, actions: groupActions(calls) });
      await loaded();
      click('Next page');
      await loaded();

      const [a, b] = groupRows() as HTMLElement[];

      fireEvent.click(within(b!).getByRole('button', { name: 'Rename group' }));
      fireEvent.click(within(a!).getByRole('button', { name: 'Only here' }));

      expect(calls).toEqual(['rename B 5', 'only A']);
      // Not in the rows: a row has only its row actions.
      expect(within(dataRows()[0] as HTMLElement).queryByRole('button', { name: 'Rename group' })).toBeNull();
    });

    it('opens the context menu of a group header with its group actions', async () => {
      const calls: string[] = [];

      renderNav({ groupBy: groupOf, actions: groupActions(calls) });
      await loaded();

      fireEvent.contextMenu(within(groupRows()[0] as HTMLElement).getAllByRole('button')[0]!);
      await screen.findByRole('menu');

      // `contextMenu: false` leaves one out.
      expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Rename group']);
      fireEvent.click(screen.getByRole('menuitem', { name: 'Rename group' }));
      expect(calls).toEqual(['rename A 10']);
    });

    it('has no group actions in the context menu of a row', async () => {
      renderNav({ groupBy: groupOf, actions: groupActions([]) });
      await loaded();

      fireEvent.contextMenu(screen.getByText('Person 03'));
      await screen.findByRole('menu');

      expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Edit']);
    });
  });

  describe('with reorder', () => {
    // Persons 1 and 2 are in A, 3 in B, 4 has an empty group (the blank group).
    const sectionOf = (person: Person) => ({ 1: 'A', 2: 'A', 3: 'B' })[person.id] ?? '';
    const source = async (): Promise<RowPage<Person>> => ({
      rows: people.slice(0, 4),
      total: 4,
      groups: [{ key: 'A', total: 2 }, { key: 'B', total: 1 }, { key: '', total: 1 }],
    });
    // The rows area line by line: a group header as its text, a row as its key.
    const lines = () =>
      [...document.querySelectorAll('[role="row"][data-line]:not([class*="detail"])')].map((row) =>
        row.getAttribute('data-row-key') ?? row.textContent
      );
    const handleOf = (id: number) =>
      within(document.querySelector(`[data-row-key="${id}"]`) as HTMLElement).getByRole('button', {
        name: 'Move row',
        hidden: true,
      });
    const press = (id: number, key: string) => fireEvent.keyDown(handleOf(id), { key, altKey: true });

    it('fills the handle column of a group header with a checkbox, so its band spans the whole width', async () => {
      renderNav({ groupBy: sectionOf, reorder: vi.fn(), source, selection: 'multi', selectableGroups: true });
      await loaded();

      const cells = [...(groupRows()[0]?.children ?? [])] as HTMLElement[];

      expect(cells.map((cell) => cell.style.gridColumn.split(' ')[0])).toEqual(['1', '2', '3']);
    });

    it('starts the content of a group header in the first column without a checkbox', async () => {
      renderNav({ groupBy: sectionOf, reorder: vi.fn(), source, selection: 'multi' });
      await loaded();

      const cells = [...(groupRows()[0]?.children ?? [])] as HTMLElement[];

      expect(cells.map((cell) => cell.style.gridColumn.split(' ')[0])).toEqual(['1']);
    });

    it('shows the blank group like any other group', async () => {
      renderNav({ groupBy: sectionOf, reorder: vi.fn(), source });
      await loaded();

      expect(lines()).toEqual(['A2', '1', '2', 'B1', '3', '(Blank)1', '4']);
    });

    it('moves rows into other groups with the keyboard, and saves the group', async () => {
      const reorder = vi.fn();

      renderNav({ groupBy: sectionOf, reorder, source });
      await loaded();

      // Down from the last row of A: past the header of B, to its start.
      press(2, 'ArrowDown');
      expect(lines()).toEqual(['A1', '1', 'B2', '2', '3', '(Blank)1', '4']);
      await waitFor(() => expect(reorder).toHaveBeenCalledTimes(1));
      expect(reorder).toHaveBeenLastCalledWith({ row: people[1], group: 'B', after: people[0], before: people[2] });

      // Up from the only row of the blank group: to the end of B; the blank group stays, empty.
      press(4, 'ArrowUp');
      expect(lines()).toEqual(['A1', '1', 'B3', '2', '3', '4', '(Blank)0']);
      await waitFor(() => expect(reorder).toHaveBeenCalledTimes(2));
      expect(reorder).toHaveBeenLastCalledWith({ row: people[3], group: 'B', after: people[2], before: undefined });
    });

    it('shows the empty groups of the source, and moves a row into one', async () => {
      const reorder = vi.fn();
      // E has no rows: its header comes where `groups` puts it, between A and B.
      const withEmpty = async (): Promise<RowPage<Person>> => ({
        ...(await source()),
        groups: [{ key: 'A', total: 2 }, { key: 'E', total: 0 }, { key: 'B', total: 1 }, { key: '', total: 1 }],
      });

      renderNav({ groupBy: sectionOf, reorder, source: withEmpty, selection: 'multi', selectableGroups: true });
      await loaded();

      expect(lines()).toEqual(['A2', '1', '2', 'E0', 'B1', '3', '(Blank)1', '4']);
      // Nothing to select in it: no checkbox.
      expect(screen.getAllByRole('checkbox', { name: 'Select group' })).toHaveLength(3);

      // Down from the last row of A: into E.
      press(2, 'ArrowDown');
      expect(lines()).toEqual(['A1', '1', 'E1', '2', 'B1', '3', '(Blank)1', '4']);
      await waitFor(() => expect(reorder).toHaveBeenCalledTimes(1));
      expect(reorder).toHaveBeenLastCalledWith({ row: people[1], group: 'E', after: people[0], before: people[2] });
    });

    // The toggle (chevron) of a group header, by the start of its text.
    const toggleOf = (name: RegExp) => screen.getByRole('button', { name });

    it('collapses a group whose last row is moved out', async () => {
      renderNav({ groupBy: sectionOf, reorder: vi.fn(), source });
      await loaded();

      expect(toggleOf(/^\(Blank\)/).getAttribute('aria-expanded')).toBe('true');

      // Up from the only row of the blank group: it is empty now, and collapsed (nothing to show).
      press(4, 'ArrowUp');
      expect(lines()).toEqual(['A2', '1', '2', 'B2', '3', '4', '(Blank)0']);
      expect(toggleOf(/^\(Blank\)/).getAttribute('aria-expanded')).toBe('false');
      // A group that keeps rows stays as it is.
      expect(toggleOf(/^A/).getAttribute('aria-expanded')).toBe('true');
    });

    it('expands a collapsed empty group a row is moved into, and keeps a collapsed group with rows collapsed', async () => {
      const withEmpty = async (): Promise<RowPage<Person>> => ({
        ...(await source()),
        groups: [{ key: 'A', total: 2 }, { key: 'E', total: 0 }, { key: 'B', total: 1 }, { key: '', total: 1 }],
      });

      renderNav({ groupBy: sectionOf, reorder: vi.fn(), source: withEmpty });
      await loaded();

      fireEvent.click(toggleOf(/^E/));
      fireEvent.click(toggleOf(/^B/));
      expect(lines()).toEqual(['A2', '1', '2', 'E0', 'B1', '(Blank)1', '4']);

      // Down from the last row of A: into the collapsed, empty E, which opens (the row is all it has).
      press(2, 'ArrowDown');
      expect(lines()).toEqual(['A1', '1', 'E1', '2', 'B1', '(Blank)1', '4']);
      expect(toggleOf(/^E/).getAttribute('aria-expanded')).toBe('true');

      // Down again, into the collapsed B, which has a row: it stays closed (its count changes).
      press(2, 'ArrowDown');
      expect(lines()).toEqual(['A1', '1', 'E0', 'B2', '(Blank)1', '4']);
      expect(toggleOf(/^B/).getAttribute('aria-expanded')).toBe('false');
      // E is empty again, so it collapses.
      expect(toggleOf(/^E/).getAttribute('aria-expanded')).toBe('false');
    });
  });
});
