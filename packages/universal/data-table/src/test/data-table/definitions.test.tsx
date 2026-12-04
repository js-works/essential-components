import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { TableAction, TableActions, TableColumns } from '../../main/api/react/index.js';
import { selectFilter } from '../../main/core/view/column-filters.js';
import { generalAction, groupAction, multiRowAction, singleRowAction } from '../../main/react/action-builders.js';
import { defineActions, defineColumns, defineFilters } from '../../main/react/definitions.js';
import type { Person } from './fixture.js';
import { columns, createSource, filterField, loaded, Nav, openFilters, people } from './fixture.js';

describe('action builders', () => {
  it('build the actions with their type filled in', () => {
    const onClick = () => undefined;

    expect(generalAction('add', onClick, { label: 'Add', variant: 'primary' })).toMatchObject({
      type: 'general',
      key: 'add',
      label: 'Add',
      variant: 'primary',
    });
    expect(singleRowAction('edit', onClick, { label: 'Edit', show: 'both' })).toMatchObject({
      type: 'singleRow',
      key: 'edit',
      show: 'both',
    });
    expect(multiRowAction('delete', onClick, { label: 'Delete' })).toMatchObject({ type: 'multiRow', key: 'delete' });
    expect(groupAction('open', onClick, { label: 'Open' })).toMatchObject({ type: 'group', key: 'open' });
  });

  it('run their handlers with the row or the selected rows, also handlers that return a promise', async () => {
    const add = vi.fn(async () => undefined);
    const edit = vi.fn(async (_person: Person) => undefined);
    const remove = vi.fn((_people: readonly Person[]) => 'ignored');
    const actions: readonly TableAction<Person>[] = [
      generalAction('add', add, { label: 'Add' }),
      singleRowAction('edit', edit, { label: 'Edit', show: 'column' }),
      multiRowAction('delete', remove, { label: 'Delete' }),
    ];

    render(<Nav source={createSource()} rowKey="id" columns={columns} actions={actions} />);
    await loaded();

    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[0]!);
    fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[1]!);
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

    expect(add).toHaveBeenCalledTimes(1);
    expect(edit).toHaveBeenCalledWith(people[0]);
    expect(remove).toHaveBeenCalledWith([people[1]]);
  });
});

describe('TableColumns and TableActions', () => {
  it('type a whole list: columns with their groups, actions with their menus', async () => {
    const run = vi.fn();
    const grouped: TableColumns<Person> = [
      { header: 'Person', columns: [{ key: 'name', header: 'Name' }] },
      { key: 'city', header: 'City' },
    ];
    const actions: TableActions<Person> = [
      {
        type: 'menu',
        key: 'more',
        label: 'More',
        actions: [{ type: 'general', key: 'run', label: 'Run', onClick: run }],
      },
    ];

    render(<Nav source={createSource()} rowKey="id" columns={grouped} actions={actions} />);
    await loaded();

    expect(screen.getByText('Person')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'More' }));
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Run' }));
    expect(run).toHaveBeenCalledTimes(1);
  });
});

describe('defineColumns, defineActions and defineFilters', () => {
  it('return the columns and the actions as they are, typed by the rows', async () => {
    const remove = vi.fn();
    const defined = defineColumns<Person>([{ key: 'name', header: 'Name', render: (person) => person.name }]);
    const actions = defineActions<Person>([multiRowAction('delete', remove, { label: 'Delete' })]);

    render(<Nav source={createSource()} rowKey="id" columns={defined} actions={actions} />);
    await loaded();

    fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!);
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

    expect(defineColumns(columns)).toBe(columns);
    expect(remove).toHaveBeenCalledWith([people[0]]);
  });

  it('returns the filters as they are', async () => {
    const filters = defineFilters({ city: selectFilter({ options: ['Vienna', 'Berlin'] }) });

    render(<Nav source={createSource()} rowKey="id" columns={columns} filters={filters} />);
    await loaded();
    await openFilters();

    expect(defineFilters(filters)).toBe(filters);
    expect(filterField('City')).toBeTruthy();
  });
});
