import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { loaded, people, renderNav } from './fixture.js';

describe('row reordering', () => {
  // The keys of the data rows, in the order shown.
  const order = () =>
    [...document.querySelectorAll('[role="row"][data-row-key]')].map((row) => row.getAttribute('data-row-key'));
  const handles = () => screen.getAllByRole('button', { name: 'Move row', hidden: true });

  it('has no drag handles without reorder', async () => {
    renderNav();
    await loaded();

    expect(screen.queryAllByRole('button', { name: 'Move row', hidden: true })).toHaveLength(0);
  });

  it('shows a handle in every row, and ignores sortable columns and the default sort', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { source } = renderNav({ reorder: vi.fn(), defaultSort: { key: 'name', direction: 'desc' } });

    await loaded();

    expect(handles()).toHaveLength(10);
    expect(source.mock.calls[0]?.[0].sort).toBeUndefined();
    expect(screen.getByRole('columnheader', { name: 'Name' }).hasAttribute('aria-sort')).toBe(false);
    warn.mockRestore();
  });

  it('moves a row with Alt+ArrowDown and Alt+ArrowUp, and saves each move with its neighbors', async () => {
    const reorder = vi.fn();

    renderNav({ reorder });
    await loaded();

    fireEvent.keyDown(handles()[0]!, { key: 'ArrowDown', altKey: true });

    expect(order().slice(0, 3)).toEqual(['2', '1', '3']);
    expect(screen.getAllByRole('status').map((status) => status.textContent)).toContain('Moved to position 2');
    await waitFor(() => expect(reorder).toHaveBeenCalledTimes(1));
    expect(reorder).toHaveBeenCalledWith({ row: people[0], after: people[1], before: people[2] });

    // Without Alt, the arrows do nothing; the first row cannot go further up.
    fireEvent.keyDown(handles()[1]!, { key: 'ArrowUp' });
    fireEvent.keyDown(handles()[0]!, { key: 'ArrowUp', altKey: true });

    expect(order().slice(0, 3)).toEqual(['2', '1', '3']);

    fireEvent.keyDown(handles()[1]!, { key: 'ArrowUp', altKey: true });

    expect(order().slice(0, 3)).toEqual(['1', '2', '3']);
    await waitFor(() => expect(reorder).toHaveBeenCalledTimes(2));
    expect(reorder).toHaveBeenLastCalledWith({ row: people[0], after: undefined, before: people[1] });
  });

  it('moves a row by dragging its handle, and not when the drag is cancelled with Escape', async () => {
    const reorder = vi.fn();

    renderNav({ reorder });
    await loaded();

    // jsdom has no layout: every row is at 0, so any point below it is after all the others.
    fireEvent.pointerDown(handles()[0]!, { button: 0, pointerId: 1 });
    fireEvent.pointerMove(handles()[0]!, { pointerId: 1, clientY: 100 });
    fireEvent.keyDown(window, { key: 'Escape' });
    fireEvent.pointerUp(handles()[0]!, { pointerId: 1 });

    expect(order()[0]).toBe('1');

    const handle = handles()[0]!;

    fireEvent.pointerDown(handle, { button: 0, pointerId: 1 });
    fireEvent.pointerMove(handle, { pointerId: 1, clientY: 100 });

    // The dragged row follows the pointer, and the rows it passes go up to make room (nothing moves in the DOM yet).
    const lookOf = (key: string) =>
      document.querySelector(`[role="row"][data-row-key="${key}"] > [role="cell"]`)?.getAttribute('data-drag');

    expect(lookOf('1')).toBe('dragged');
    expect(lookOf('2')).toBe('up');
    expect(lookOf('10')).toBe('up');
    expect(order()[0]).toBe('1');

    fireEvent.pointerUp(handle, { pointerId: 1 });

    expect(order()[9]).toBe('1');
    await waitFor(() => expect(reorder).toHaveBeenCalledWith({ row: people[0], after: people[9], before: undefined }));
  });

  it('loads the page again when a save fails', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const reorder = vi.fn(() => Promise.reject(new Error('refused')));
    const { source } = renderNav({ reorder });

    await loaded();
    fireEvent.keyDown(handles()[0]!, { key: 'ArrowDown', altKey: true });

    expect(order()[0]).toBe('2');
    await waitFor(() => expect(source).toHaveBeenCalledTimes(2));
    await loaded();
    expect(order()[0]).toBe('1');
    expect(error).toHaveBeenCalled();
    error.mockRestore();
  });

  it('hides the handles (keeping their room) while a search is active', async () => {
    const reorder = vi.fn();

    renderNav({ reorder, searchable: true });
    await loaded();

    fireEvent.change(screen.getByRole('textbox', { name: 'Search' }), { target: { value: 'Vienna' } });
    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Search' }), { key: 'Enter' });
    await loaded();

    expect(handles().every((handle) => handle.hasAttribute('data-inactive') && handle.hasAttribute('inert'))).toBe(
      true,
    );

    fireEvent.keyDown(handles()[0]!, { key: 'ArrowDown', altKey: true });

    expect(reorder).not.toHaveBeenCalled();
  });
});
