import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { TableColumn } from '../../main/api/react/index.js';
import { textFilter } from '../../main/core/view/column-filters.js';
import { STYLE_SOURCE as baseStylesheet } from '../../main/core/view/styles/index.js';
import type { Person } from './fixture.js';
import {
  clearSelectionWith,
  click,
  columns,
  createSource,
  loaded,
  mockHeaderWidths,
  Nav,
  renderNav,
} from './fixture.js';

describe('toolbar', () => {
  const add = { type: 'general', key: 'add', label: 'Add', onClick: vi.fn() } as const;
  const remove = { type: 'multiRow', key: 'remove', label: 'Remove', onClick: vi.fn() } as const;

  // The rules of the stylesheet for a class, as written in the source (nested rules included).
  const rulesOf = (name: string) => {
    const from = baseStylesheet.indexOf(`\n.${name} {`);
    const to = baseStylesheet.indexOf('\n}\n', from);

    return from < 0 ? '' : baseStylesheet.slice(from, to);
  };

  it('shows the title and the subtitle above the bar', async () => {
    const { container } = render(
      <Nav
        source={createSource()}
        rowKey="id"
        columns={columns}
        title="Users"
        subtitle="All of them"
        searchable
        actions={[add]}
      />,
    );
    await loaded();

    const heading = container.querySelector('.data-table__toolbar-heading')!;
    const bar = container.querySelector('.data-table__toolbar-bar')!;

    expect(heading.textContent).toBe('UsersAll of them');
    expect(heading.nextElementSibling).toBe(bar);
    expect(bar.contains(screen.getByRole('button', { name: 'Add' }))).toBe(true);
    expect(container.querySelector('.data-table__title-total')).toBeNull();
  });

  it('shows the total of the rows after the title with showTotal, from the last load', async () => {
    const { container } = render(
      <Nav source={createSource()} rowKey="id" columns={columns} title="Users" showTotal searchable />,
    );
    await loaded();

    expect(container.querySelector('.data-table__title')!.textContent).toBe('Users60');
    expect(container.querySelector('.data-table__title-total')!.textContent).toBe('60');

    const search = screen.getByPlaceholderText('Search');
    fireEvent.change(search, { target: { value: 'Person 0' } });
    fireEvent.keyDown(search, { key: 'Enter' });
    await waitFor(() => expect(container.querySelector('.data-table__title-total')!.textContent).toBe('9'));
  });

  it('puts Reload and the search box on the left, then the free space, the filter button, a divider and the actions', async () => {
    const filtered: readonly TableColumn<Person>[] = [
      { key: 'name', header: 'Name' },
    ];
    const filters = { name: textFilter() };
    const { container } = render(
      <Nav
        source={createSource()}
        rowKey="id"
        columns={filtered}
        filters={filters}
        searchable
        reloadable
        actions={[add]}
      />,
    );
    await loaded();

    // The groups of the bar (fieldsets without a box) count by their content.
    const parts = [...container.querySelector('.data-table__toolbar-bar')!.children].flatMap((part) =>
      part.classList.contains('data-table__toolbar-group') ? [...part.children] : [part]
    );

    expect(parts.map((part) => part.className)).toEqual([
      'data-table__toolbar-reload',
      'data-table__search-field',
      'data-table__toolbar-spacer',
      'data-table__filter-button-group',
      'data-table__toolbar-divider',
      'data-table__toolbar-actions',
      'data-table__toolbar-divider',
      'data-table__toolbar-actions', // the column menu
    ]);
    expect(rulesOf('data-table__toolbar-spacer')).toMatch(/flex: 1 1 auto/);
    // the search box grows up to a maximum width
    expect(rulesOf('data-table__toolbar-bar')).toMatch(/& \.data-table__search-field \{[^}]*flex: 0 1 22\.5rem/);
  });

  it('renders no heading without title and subtitle; the bar is always there (it has the column menu)', async () => {
    const { container } = render(<Nav source={createSource()} rowKey="id" columns={columns} title="Users" />);
    await loaded();

    expect(container.querySelector('.data-table__toolbar-heading')).not.toBeNull();
    expect(container.querySelector('.data-table__toolbar-bar')).not.toBeNull();

    cleanup();

    const searchOnly = render(<Nav source={createSource()} rowKey="id" columns={columns} searchable />);
    await loaded();

    expect(searchOnly.container.querySelector('.data-table__toolbar-heading')).toBeNull();
    expect(searchOnly.container.querySelector('.data-table__toolbar-bar')).not.toBeNull();
  });

  it('replaces the bar with the selection bar while rows are selected, in the same place', async () => {
    const { container } = render(<Nav source={createSource()} rowKey="id" columns={columns} actions={[add, remove]} />);
    await loaded();

    const buttons = () =>
      [...container.querySelector('.data-table__toolbar-bar')!.querySelectorAll('button')].map((button) =>
        button.getAttribute('aria-label') ?? button.textContent
      ).filter((name) => name !== 'Columns');
    const selectTwo = () => {
      fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!);
      fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!);
    };

    expect(buttons()).toEqual(['Add']);

    selectTwo();

    // the count in a pill with a × (the whole pill is the button that clears the selection; the pill is not in the
    // footer anymore), the actions on the selection, and an icon-only "deselect" button (a ghost button after a divider: the same as the
    // pill, at the right, where the pointer is after the actions)
    const bar = container.querySelector('.data-table__toolbar-bar')!;

    expect(bar.getAttribute('data-mode')).toBe('selection');
    expect(bar.querySelector('.data-table__pill')?.textContent).toBe('2 selected');
    expect(container.querySelector('.data-table__footer .data-table__pill')).toBeNull();
    expect(buttons()).toEqual(['Clear selection', 'Remove', 'Clear selection']);
    expect(screen.getAllByRole('button', { name: 'Clear selection' })[1]!.getAttribute('data-placement')).toBe('tool');
    expect(screen.getByRole('status').textContent).toBe('2 selected');

    clearSelectionWith('pill');

    expect(container.querySelector('.data-table__toolbar-bar')!.hasAttribute('data-mode')).toBe(false);
    expect(buttons()).toEqual(['Add']);

    selectTwo();
    clearSelectionWith('close');

    expect(buttons()).toEqual(['Add']);
  });

  it('puts pinned actions at the very start of the bar, and keeps them in the selection bar', async () => {
    const up = { type: 'general', key: 'up', label: 'Up', pinned: true, onClick: vi.fn() } as const;
    const { container } = render(
      <Nav source={createSource()} rowKey="id" columns={columns} searchable reloadable actions={[add, up, remove]} />,
    );
    await loaded();

    // The groups of the bar (fieldsets without a box) count by their content.
    const parts = () =>
      [...container.querySelector('.data-table__toolbar-bar')!.children].flatMap((part) =>
        part.classList.contains('data-table__toolbar-group') ? [...part.children] : [part]
      );

    expect(parts()[0]!.className).toBe('data-table__toolbar-pinned data-table__toolbar-actions');
    expect(parts()[0]!.textContent).toBe('Up');
    // a divider between them and Reload; ghost buttons like the view controls
    expect(parts()[1]!.className).toBe('data-table__toolbar-divider');
    expect(parts()[2]!.className).toBe('data-table__toolbar-reload');
    expect(screen.getByRole('button', { name: 'Up' }).getAttribute('data-placement')).toBe('tool');
    // not among the other general actions on the right
    expect(screen.getAllByRole('button', { name: 'Up' })).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Add' }).closest('.data-table__toolbar-pinned')).toBeNull();

    fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!);

    // the selection bar: still first, before the pill; the other general actions are gone
    const bar = container.querySelector('.data-table__toolbar-bar')!;

    expect(bar.getAttribute('data-mode')).toBe('selection');
    expect(bar.firstElementChild!.className).toBe('data-table__toolbar-pinned data-table__toolbar-actions');
    expect(bar.children[1]!.className).toBe('data-table__toolbar-divider');
    expect(screen.queryByRole('button', { name: 'Add' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Up' }));

    expect(up.onClick).toHaveBeenCalledTimes(1);
  });

  it('shows a pinned action with a primary or danger variant filled, and has no divider when nothing follows it', async () => {
    const up = { type: 'general', key: 'up', label: 'Up', pinned: true, onClick: () => {} } as const;
    const wipe = {
      type: 'general',
      key: 'wipe',
      label: 'Wipe',
      pinned: true,
      variant: 'danger',
      onClick: () => {},
    } as const;
    const { container } = render(<Nav source={createSource()} rowKey="id" columns={columns} actions={[up, wipe]} />);
    await loaded();

    expect(screen.getByRole('button', { name: 'Up' }).getAttribute('data-placement')).toBe('tool');
    expect(screen.getByRole('button', { name: 'Wipe' }).getAttribute('data-placement')).toBe('toolbar');
    expect(screen.getByRole('button', { name: 'Wipe' }).getAttribute('data-variant')).toBe('danger');
    expect(container.querySelector('.data-table__toolbar-pinned')!.nextElementSibling).toBeNull();
  });

  it('ignores pinned inside a menu (the action stays in its menu)', async () => {
    const menu = {
      type: 'menu',
      key: 'more',
      label: 'More',
      actions: [{ type: 'general', key: 'up', label: 'Up', pinned: true, onClick: () => {} }],
    } as const;
    const { container } = render(<Nav source={createSource()} rowKey="id" columns={columns} actions={[menu]} />);
    await loaded();

    expect(container.querySelector('.data-table__toolbar-pinned')).toBeNull();
    expect(screen.getByRole('button', { name: 'More' })).toBeTruthy();
  });

  it('has the standard buttons for the actions of the toolbar, ghost buttons for its view controls, link-like ones in the rows', async () => {
    const button = rulesOf('data-table__button');

    // actions: primary and danger filled (secondary outlined, the base look)
    expect(button).toMatch(
      /&\[data-placement='toolbar'\]\[data-variant='primary'\] \{[^}]*background-color: var\(--param-color-primary\)/,
    );
    expect(button).toMatch(
      /&\[data-placement='toolbar'\]\[data-variant='danger'\] \{[^}]*background-color: var\(--param-color-danger\);[^}]*color: var\(--param-color-on-primary\)/,
    );
    // tertiary: a ghost button, like the view controls
    expect(button).toMatch(
      /&\[data-placement='toolbar'\]\[data-variant='tertiary'\] \{[^}]*border-color: transparent;[^}]*background-color: transparent/,
    );
    // view controls: ghost
    expect(button).toMatch(
      /&\[data-placement='tool'\] \{[^}]*border-color: transparent;[^}]*background-color: transparent/,
    );
    expect(button).toMatch(/&\[data-placement='row'\] \{[^}]*background-color: transparent/);

    render(<Nav source={createSource()} rowKey="id" columns={columns} reloadable actions={[add]} />);
    await loaded();

    expect(screen.getByRole('button', { name: 'Add' }).getAttribute('data-placement')).toBe('toolbar');
    expect(screen.getByRole('button', { name: 'Reload' }).getAttribute('data-placement')).toBe('tool');
  });
});

describe('column toggle menu', () => {
  const headers = () => screen.getAllByRole('columnheader').map((header) => header.textContent).filter(Boolean);
  const item = (name: string) => screen.getByRole('menuitemcheckbox', { name });

  it('is always there, with only its actions when no column is hideable', async () => {
    render(<Nav source={createSource()} rowKey="id" columns={columns} />);
    await loaded();

    fireEvent.click(screen.getByRole('button', { name: 'Columns' }));

    expect(await screen.findByRole('menuitem', { name: 'Reset column widths' })).toBeTruthy();
    expect(screen.queryAllByRole('menuitemcheckbox')).toEqual([]);
  });

  it('fixes the control columns at the start and the action column at the end, with offsets', async () => {
    const widthOf = (element: HTMLElement) =>
      element.hasAttribute('data-select') ? 40 : element.getAttribute('data-sticky') === 'start' ? 30 : 0;
    const original = HTMLElement.prototype.getBoundingClientRect;
    const measured = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      function(this: HTMLElement) {
        return { ...original.call(this), width: widthOf(this) } as DOMRect;
      },
    );

    try {
      renderNav({
        selection: 'multi',
        actions: [{ type: 'singleRow', key: 'edit', label: 'Edit', onClick: vi.fn() }],
      });
      await loaded();

      const header = screen.getAllByRole('row')[0]!;
      const start = [...header.querySelectorAll<HTMLElement>('[data-sticky="start"]')];

      // one control column here: the selection
      expect(start).toHaveLength(1);
      expect(start[0]!.hasAttribute('data-sticky-edge')).toBe(true);
      expect(start[0]!.style.insetInlineStart).toBe('0px');
      expect(header.querySelectorAll('[data-sticky="end"]')).toHaveLength(1);

      // every row has them too
      const row = screen.getAllByRole('row')[1]!;

      expect(row.querySelectorAll('[data-sticky="start"]')).toHaveLength(1);
      expect(row.querySelectorAll('[data-sticky="end"]')).toHaveLength(1);
      expect(row.querySelector('[data-sticky="start"]')!.hasAttribute('data-select')).toBe(true);
      // the data cells are not fixed
      expect(row.querySelectorAll('[data-sticky]')).toHaveLength(2);
    } finally {
      measured.mockRestore();
    }
  });

  it('optimizes the column widths: the width each column needs, within the limits', async () => {
    const widthOf: Record<string, number> = { Name: 150, City: 900 };
    const original = HTMLElement.prototype.getBoundingClientRect;
    const measured = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      function(this: HTMLElement) {
        const text = this.getAttribute('role') === 'columnheader' ? this.textContent ?? '' : '';

        return { ...original.call(this), width: widthOf[text.trim()] ?? 0 } as DOMRect;
      },
    );

    try {
      render(<Nav source={createSource()} rowKey="id" columns={columns} />);
      await loaded();

      const table = screen.getByRole('table');

      fireEvent.click(screen.getByRole('button', { name: 'Columns' }));
      fireEvent.click(await screen.findByRole('menuitem', { name: 'Optimize column widths' }));

      // the table is back to its template, with the measured widths (City: capped) as minimums that grow to fill the view
      expect(table.style.gridTemplateColumns).toBe('minmax(150px, 150fr) minmax(480px, 480fr)');
    } finally {
      measured.mockRestore();
    }
  });

  it('resets the column widths, only enabled after a resize', async () => {
    const measured = mockHeaderWidths({ Name: 100, City: 300 });

    render(<Nav source={createSource()} rowKey="id" columns={columns} />);
    await loaded();

    const table = screen.getByRole('table');
    const handle = screen.getByRole('columnheader', { name: /Name/ }).querySelector<HTMLElement>(
      '.data-table__resizer',
    )!;

    handle.setPointerCapture = vi.fn();
    fireEvent.click(screen.getByRole('button', { name: 'Columns' }));
    expect((await screen.findByRole('menuitem', { name: 'Reset column widths' })).getAttribute('aria-disabled')).toBe(
      'true',
    );

    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
    fireEvent.pointerDown(handle, { pointerId: 1, clientX: 0 });
    fireEvent.pointerMove(handle, { pointerId: 1, clientX: 200 });
    fireEvent.pointerUp(handle, { pointerId: 1 });
    expect(table.style.gridTemplateColumns).toBe('300px 300px');

    fireEvent.click(screen.getByRole('button', { name: 'Columns' }));
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Reset column widths' }));

    expect(table.style.gridTemplateColumns).toBe('minmax(0, 1fr) minmax(0, 1fr)');
    measured.mockRestore();
  });

  it('shows and hides the hideable columns, starts with `hidden`, and never hides the last shown column', async () => {
    const toggled: readonly TableColumn<Person>[] = [
      { key: 'name', header: 'Name' },
      { key: 'city', header: 'City', hideable: true },
      { key: 'id', header: 'Id', hideable: true, hidden: true },
    ];

    render(<Nav source={createSource()} rowKey="id" columns={toggled} />);
    await loaded();

    expect(headers()).toEqual(['Name', 'City']);

    click('Columns');

    // only the hideable columns, with their state; the menu stays open while toggling
    expect(await screen.findAllByRole('menuitemcheckbox')).toHaveLength(2);
    expect(item('City').getAttribute('aria-checked')).toBe('true');
    expect(item('Id').getAttribute('aria-checked')).toBe('false');

    fireEvent.click(item('Id'));
    await waitFor(() => expect(headers()).toEqual(['Name', 'City', 'Id']));

    fireEvent.click(item('City'));
    await waitFor(() => expect(headers()).toEqual(['Name', 'Id']));
    expect(screen.getByRole('menu')).toBeTruthy();
  });

  it('keeps the last shown column: its item is disabled', async () => {
    const toggled: readonly TableColumn<Person>[] = [
      { key: 'name', header: 'Name', hideable: true },
      { key: 'city', header: 'City', hideable: true, hidden: true },
    ];

    render(<Nav source={createSource()} rowKey="id" columns={toggled} />);
    await loaded();

    click('Columns');

    expect((await screen.findByRole('menuitemcheckbox', { name: 'Name' })).hasAttribute('data-disabled')).toBe(true);
  });
});

describe('selection controls', () => {
  it('draws checkboxes and radios itself: a checked one shows its border and tick in the check color, no fill', () => {
    const check = baseStylesheet.slice(baseStylesheet.indexOf('\n.data-table__check {'));

    expect(check).toMatch(/^[^}]*appearance: none;/);
    // the box keeps the surface color when checked: only the border and the tick take the check color
    expect(check).toMatch(/&:checked,\s*&:indeterminate \{\s*border-color: currentColor;\s*\}/);
    expect(check).toMatch(/&::before \{[^}]*background-color: currentColor;[^}]*mask:/);
    expect(check).not.toMatch(/&:checked \{[^}]*background-color/);
  });

  it('makes the selection checkboxes and radios gray with the neutral appearance, and only those', () => {
    expect(baseStylesheet).toMatch(
      /:where\(\[data-selection-appearance='neutral'\]\) :is\(\.data-table__data-row > \.data-table__cell > \.data-table__check, \.data-table__group-row > \.data-table__cell > \.data-table__check, \.data-table__header-tall > \.data-table__check, \.data-table__card-select > \.data-table__check, \.data-table__card-group > \.data-table__check\) \{\s*color: var\(--param-color-text-dimmed\);/,
    );
    expect(baseStylesheet).toMatch(/\n\.data-table__check \{[^}]*color: var\(--param-color-primary\);/);
  });
});
