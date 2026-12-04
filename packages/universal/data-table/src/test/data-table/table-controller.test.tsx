import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { RowPage, RowQuery, RowSource } from '../../main/api/react/index.js';
import { useDataTableController, useDataTableSelection } from '../../main/core/controller-hooks.js';
import { textFilter } from '../../main/core/view/column-filters.js';
import type { Person } from './fixture.js';
import { click, columns, createSource, loaded, Nav, openFilters, people } from './fixture.js';

describe('controller', () => {
  // A table with a controller, and buttons outside of it that use the controller, like an app would.
  function Controlled(props: { source: RowSource<Person> }) {
    const nav = useDataTableController<Person>();
    const selected = useDataTableSelection(nav);

    return (
      <>
        <Nav
          controller={nav}
          source={props.source}
          rowKey="id"
          columns={columns}
          defaultPageSize={10}
          actions={[{ type: 'multiRow', key: 'remove', label: 'Remove', onClick: () => {} }]}
        />
        <button type="button" onClick={() => nav.reload()}>Reload from outside</button>
        <button type="button" onClick={() => nav.clearRowSelection()}>Clear from outside</button>
        <output>{selected.map((person) => person.name).join(', ')}</output>
      </>
    );
  }

  it('reloads the current page with the same query, and clears the selection', async () => {
    const source = createSource();

    render(<Controlled source={source} />);
    await loaded();
    click('Name');
    await loaded();
    click('Next page');
    await loaded();
    fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!);

    const query = source.mock.lastCall?.[0];
    const calls = source.mock.calls.length;

    click('Reload from outside');
    await loaded();

    expect(source.mock.calls.length).toBe(calls + 1);
    expect(source.mock.lastCall?.[0]).toEqual(query);
    expect(screen.queryByText('1 selected')).toBeNull();
  });

  it('goes to the last page that still exists when a reload returns fewer rows', async () => {
    let total = 60;
    const source = vi.fn(async (query: RowQuery): Promise<RowPage<Person>> => ({
      rows: people.slice((query.page - 1) * query.pageSize, Math.min(query.page * query.pageSize, total)),
      total,
    }));

    render(<Controlled source={source} />);
    await loaded();
    click('Page 6');
    await loaded();

    total = 25;
    click('Reload from outside');

    await waitFor(() => expect(source.mock.lastCall?.[0].page).toBe(3));
    await loaded();

    expect(screen.getByText('21-25 of 25')).toBeTruthy();
  });

  it('clears the selection from outside, and reports the selected rows as they change', async () => {
    render(<Controlled source={createSource()} />);
    await loaded();

    const output = () => document.querySelector('output')?.textContent;

    expect(output()).toBe('');

    fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!);
    fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!);

    expect(output()).toBe('Person 01, Person 02');

    click('Clear from outside');

    expect(output()).toBe('');
    expect(screen.queryByText('2 selected')).toBeNull();
  });
});

describe('a source that reports its changes', () => {
  // A source object: `load` and `onChange`, with `change()` to report a change, like a data store would.
  function observedSource() {
    const load = createSource();
    const listeners = new Set<() => void>();
    const onChange = vi.fn((listener: () => void) => {
      listeners.add(listener);

      return () => listeners.delete(listener);
    });
    // Reports a change; `act` lets the table batch them (a microtask) and render.
    const change = (times = 1) =>
      act(async () => {
        for (let index = 0; index < times; index += 1) {
          listeners.forEach((listener) => listener());
        }
      });

    return { source: { load, onChange }, load, onChange, listeners, change };
  }

  function Table({ source }: { source: RowSource<Person> }) {
    return (
      <Nav
        source={source}
        rowKey="id"
        columns={columns}
        filters={{ name: textFilter() }}
        defaultPageSize={10}
        actions={[{ type: 'multiRow', key: 'remove', label: 'Remove', onClick: () => {} }]}
      />
    );
  }

  it('loads with `load`, and reloads the current page with the same query on a change', async () => {
    const { source, load, onChange, change } = observedSource();

    render(<Table source={source} />);
    await loaded();
    click('Next page');
    await loaded();
    fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!);

    const query = load.mock.lastCall?.[0];
    const calls = load.mock.calls.length;

    await change();
    await loaded();

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(load.mock.calls.length).toBe(calls + 1);
    expect(load.mock.lastCall?.[0]).toEqual(query);
    expect(screen.queryByText('1 selected')).toBeNull();
  });

  it('reloads once for all the changes of one task', async () => {
    const { source, load, change } = observedSource();

    render(<Table source={source} />);
    await loaded();

    const calls = load.mock.calls.length;

    await change(3);
    await loaded();

    expect(load.mock.calls.length).toBe(calls + 1);
  });

  it('subscribes again for a new `onChange` only, and unsubscribes on unmount', async () => {
    const { load, onChange, listeners } = observedSource();
    // A new source object on every render, with the same functions.
    const { rerender, unmount } = render(<Table source={{ load, onChange }} />);

    await loaded();
    rerender(<Table source={{ load, onChange }} />);

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(listeners.size).toBe(1);

    unmount();

    expect(listeners.size).toBe(0);
  });

  it('waits while the filter view is open, then reloads once', async () => {
    const { source, load, change } = observedSource();

    render(<Table source={source} />);
    await loaded();
    await openFilters();

    const calls = load.mock.calls.length;

    await change(2);

    expect(load.mock.calls.length).toBe(calls);

    click('Cancel');
    await waitFor(() => expect(load.mock.calls.length).toBe(calls + 1));
    await loaded();

    expect(load.mock.calls.length).toBe(calls + 1);
  });

  it('still takes a plain function', async () => {
    const load = createSource();

    render(<Table source={load} />);
    await loaded();

    expect(load).toHaveBeenCalledTimes(1);
  });
});
