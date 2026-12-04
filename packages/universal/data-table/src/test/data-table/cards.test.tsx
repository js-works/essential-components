import { fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { columns, createSource, loaded, Nav, people, renderNav } from './fixture.js';

describe('cards in a narrow table', () => {
  // jsdom has no layout: every element gets the width the test wants.
  const withWidth = (width: number) =>
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
      { width, height: 0, x: 0, y: 0, top: 0, left: 0, right: width, bottom: 0, toJSON: () => ({}) } as DOMRect,
    );

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows the rows as cards below 576px: a label and the content per column, no column headers', async () => {
    withWidth(400);
    const { container } = renderNav({ selection: 'multi' });

    await loaded();

    expect(screen.getByRole('list')).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
    expect(screen.queryByRole('columnheader', { name: 'Name' })).toBeNull();
    expect(container.querySelector('[data-cards]')).not.toBeNull();

    const cards = screen.getAllByRole('listitem');
    const first = cards[0]!;

    expect(cards).toHaveLength(10);
    expect([...first.querySelectorAll('.data-table__card-label')].map((label) => label.textContent)).toEqual([
      'Name',
      'City',
    ]);
    expect(first.querySelector('.data-table__card-value')?.textContent).toBe('Person 01');
    expect(first.getAttribute('data-row-key')).toBe('1');
  });

  it('selects a card like a row: its checkbox, and a click on its free space', async () => {
    withWidth(400);
    renderNav({ selection: 'multi' });
    await loaded();

    const [first, second] = screen.getAllByRole('listitem');

    fireEvent.click(within(first!).getByRole('checkbox', { name: 'Select row' }));
    expect(first!.hasAttribute('data-selected')).toBe(true);
    expect(screen.getByText('1 selected')).toBeTruthy();

    // a plain click on the free space of the other card (its value, not the text) selects only that one
    fireEvent.click(second!.querySelector('.data-table__card-value')!);
    expect(first!.hasAttribute('data-selected')).toBe(false);
    expect(second!.hasAttribute('data-selected')).toBe(true);
  });

  it('shows the row actions in the bar of a card', async () => {
    withWidth(400);
    const onClick = vi.fn();

    renderNav({ actions: [{ type: 'singleRow', key: 'edit', label: 'Edit', onClick }] });
    await loaded();

    const first = screen.getAllByRole('listitem')[0]!;

    fireEvent.click(within(first).getByRole('button', { name: 'Edit' }));
    expect(onClick).toHaveBeenCalledWith(people[0]);
  });

  it('stays a table from 576px on', async () => {
    withWidth(576);
    renderNav();
    await loaded();

    expect(screen.getByRole('table')).toBeTruthy();
    expect(screen.queryByRole('list')).toBeNull();
  });

  it('chooses the layout in the column menu: automatic (the default), always the table, always cards', async () => {
    withWidth(900);
    renderNav();
    await loaded();

    fireEvent.click(screen.getByRole('button', { name: 'Columns' }));

    const automatic = await screen.findByRole('menuitemradio', { name: 'Automatic' });

    expect(automatic.getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('group', { name: 'Layout' })).toBeTruthy();

    // cards in a wide table; the column widths do not apply to them
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'Cards' }));

    expect(await screen.findByRole('list')).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
    expect(screen.getByRole('menuitem', { name: 'Optimize column widths' }).getAttribute('aria-disabled')).toBe('true');

    fireEvent.click(screen.getByRole('menuitemradio', { name: 'Table' }));

    expect(await screen.findByRole('table')).toBeTruthy();
  });

  it('is fixed by the layout prop: no choice in the column menu', async () => {
    withWidth(400);

    const { rerender } = renderNav({ layout: 'table' });

    await loaded();

    // a narrow table stays a table
    expect(screen.getByRole('table')).toBeTruthy();
    expect(screen.queryByRole('list')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Columns' }));
    await screen.findByRole('menuitem', { name: 'Optimize column widths' });

    expect(screen.queryByRole('group', { name: 'Layout' })).toBeNull();
    expect(screen.queryByRole('menuitemradio', { name: 'Cards' })).toBeNull();

    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
    rerender(<Nav source={createSource()} rowKey="id" columns={columns} layout="cards" />);

    // the prop changes the layout
    expect(await screen.findByRole('list')).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('keeps the table in a narrow one when "Table" is chosen', async () => {
    withWidth(400);
    renderNav();
    await loaded();

    expect(screen.getByRole('list')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Columns' }));
    fireEvent.click(await screen.findByRole('menuitemradio', { name: 'Table' }));

    expect(await screen.findByRole('table')).toBeTruthy();
  });
});
