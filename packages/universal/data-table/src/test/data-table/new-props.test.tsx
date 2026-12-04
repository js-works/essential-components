import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { RowLoader } from '../../main/api/react/index.js';
import type { Person } from './fixture.js';
import { click, createSource, loaded, Nav } from './fixture.js';

describe('new props on every render', () => {
  // An app without `useMemo`: new columns, actions and source functions on every render of its component (`renders`
  // only makes the test render it again).
  function App({ source }: { source: RowLoader<Person>; renders: number }) {
    return (
      <Nav
        source={(query, signal) => source(query, signal)}
        rowKey="id"
        columns={[
          { key: 'name', header: 'Name', sortable: true },
          { key: 'city', header: 'City', hideable: true },
        ]}
        actions={[{ type: 'multiRow', key: 'rows', label: 'Rows action', onClick: () => {} }]}
        defaultPageSize={10}
      />
    );
  }

  it('keeps its state and loads nothing again', async () => {
    const source = createSource();
    const { rerender } = render(<App source={source} renders={0} />);

    await loaded();
    click('Name');
    await loaded();
    fireEvent.click(screen.getByRole('button', { name: 'Columns' }));
    fireEvent.click(await screen.findByRole('menuitemcheckbox', { name: 'City' }));
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
    fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!);

    const calls = source.mock.calls.length;

    for (let renders = 1; renders <= 3; renders++) {
      rerender(<App source={source} renders={renders} />);
    }

    await loaded();

    expect(source.mock.calls.length).toBe(calls);
    expect(source).toHaveBeenLastCalledWith(
      expect.objectContaining({ sort: { key: 'name', direction: 'asc' } }),
      expect.any(AbortSignal),
    );
    expect(screen.getByText('1 selected')).toBeTruthy();
    expect(screen.queryByRole('columnheader', { name: 'City' })).toBeNull();
  });
});
