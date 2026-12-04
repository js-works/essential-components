import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { ActionMenu, ActionSeparator, GeneralAction, RowAction, TableAction } from '../../main/api/react/index.js';
import type { Person } from './fixture.js';
import { click, clickCell, doubleClickCell, hover, loaded, people, renderNav } from './fixture.js';

describe('actions', () => {
  describe('action looks', () => {
    const noop = () => {};

    const icon = (name: string) => <span aria-hidden="true" data-testid={`icon-${name}`} />;

    it('shows only a label, or an icon in front of the label', async () => {
      renderNav({
        actions: [
          { type: 'general', key: 'plain', label: 'Plain', onClick: noop },

          { type: 'general', key: 'add', label: 'Add', icon: icon('add'), onClick: noop },
        ],
      });

      await loaded();

      expect(screen.getByRole('button', { name: 'Plain' }).querySelector('[data-testid]')).toBeNull();

      expect(screen.getByRole('button', { name: 'Add' }).querySelector('[data-testid="icon-add"]')).not.toBeNull();
    });

    it('shows an icon-only action: the tip is its accessible name and appears as a tooltip on hover', async () => {
      const onClick = vi.fn();

      renderNav({ actions: [{ type: 'general', key: 'edit', icon: icon('edit'), tip: 'Edit this user', onClick }] });

      await loaded();

      const button = screen.getByRole('button', { name: 'Edit this user' });

      expect(button.querySelector('[data-testid="icon-edit"]')).not.toBeNull();

      // no visible label, and the tooltip is not open yet

      expect(screen.queryByText('Edit this user')).toBeNull();

      hover(button);

      expect(await screen.findByText('Edit this user', {}, { timeout: 2000 })).toBeTruthy();

      fireEvent.click(button);

      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('shows the tip of a labeled action as a tooltip as well, and keeps the label as its name', async () => {
      renderNav({
        actions: [{ type: 'general', key: 'save', label: 'Save', tip: 'Save all changes', onClick: noop }],
      });

      await loaded();

      const button = screen.getByRole('button', { name: 'Save' });

      expect(screen.queryByText('Save all changes')).toBeNull();

      hover(button);

      expect(await screen.findByText('Save all changes', {}, { timeout: 2000 })).toBeTruthy();
    });

    it('works for icon-only row actions in the action column', async () => {
      const onClick = vi.fn();

      renderNav({ actions: [{ type: 'singleRow', key: 'edit', icon: icon('edit'), tip: 'Edit user', onClick }] });

      await loaded();

      const buttons = screen.getAllByRole('button', { name: 'Edit user' });

      expect(buttons).toHaveLength(10);

      fireEvent.click(buttons[2]!);

      expect(onClick).toHaveBeenLastCalledWith(people[2]);
    });

    it('gives a menu an icon-only button, and its items an icon and a label (or the tip without a label)', async () => {
      renderNav({
        actions: [{
          type: 'menu',

          key: 'more',

          icon: icon('more'),

          tip: 'More actions',

          actions: [
            { type: 'general', key: 'export', label: 'Export', icon: icon('export'), onClick: noop },

            { type: 'general', key: 'print', icon: icon('print'), tip: 'Print it', onClick: noop },
          ],
        }],
      });

      await loaded();

      fireEvent.click(screen.getByRole('button', { name: 'More actions' }));

      const exportItem = await screen.findByRole('menuitem', { name: 'Export' });

      const printItem = await screen.findByRole('menuitem', { name: 'Print it' });

      expect(exportItem.querySelector('[data-testid="icon-export"]')).not.toBeNull();

      expect(printItem.querySelector('[data-testid="icon-print"]')).not.toBeNull();
    });

    it('shows a row action in the action column as the table says (rowActionLook: icon by default, label, both)', async () => {
      const onClick = vi.fn();
      const info: RowAction<Person> = {
        type: 'singleRow',
        key: 'info',
        label: 'Information',
        icon: icon('info'),
        show: 'both',
        onClick,
      };
      const inRows = () =>
        screen.getAllByRole('button', { name: 'Information' }).filter((button) =>
          button.getAttribute('data-placement') === 'row'
        );

      const { unmount } = renderNav({ selection: 'multi', actions: [info] });
      await loaded();

      // the default: only the icon in the rows, named (and tipped) by the label
      expect(inRows()).toHaveLength(10);
      expect(inRows().every((button) => button.hasAttribute('data-icon-only') && button.textContent === '')).toBe(true);

      // the same action in the selection bar (one row selected) keeps its look: icon and label
      fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!);

      const inToolbar = screen.getAllByRole('button', { name: 'Information' }).find((button) =>
        button.getAttribute('data-placement') === 'toolbar'
      )!;

      expect(inToolbar.hasAttribute('data-icon-only')).toBe(false);
      expect(inToolbar.textContent).toBe('Information');
      fireEvent.click(inToolbar);
      expect(onClick).toHaveBeenLastCalledWith(people[0]);
      unmount();

      // only the label
      const labels = renderNav({ selection: 'multi', actions: [info], rowActionLook: 'label' });
      await loaded();
      expect(inRows()[0]!.textContent).toBe('Information');
      expect(inRows()[0]!.querySelector('[data-testid="icon-info"]')).toBeNull();
      labels.unmount();

      // icon and label
      renderNav({ selection: 'multi', actions: [info], rowActionLook: 'iconAndLabel' });
      await loaded();
      expect(inRows()[0]!.textContent).toBe('Information');
      expect(inRows()[0]!.querySelector('[data-testid="icon-info"]')).not.toBeNull();
    });

    it('requires a tip for an icon-only action (checked by the compiler)', () => {
      // @ts-expect-error an icon-only action needs a tip: without a label, nothing would name the button

      const withoutTip: GeneralAction = { type: 'general', key: 'x', icon: icon('x'), onClick: noop };

      const withTip: GeneralAction = { type: 'general', key: 'y', icon: icon('y'), tip: 'Y', onClick: noop };

      expect([withoutTip, withTip]).toHaveLength(2);
    });
  });

  describe('menu separators', () => {
    const noop = () => {};

    const general = (key: string, label: string): TableAction<Person> => ({
      type: 'general',
      key,
      label,
      onClick: noop,
    });

    const separator = (): ActionSeparator => ({ type: 'separator' });

    const menu = (...actions: (TableAction<Person> | ActionSeparator)[]): ActionMenu<Person> => ({
      type: 'menu',

      key: 'menu',

      label: 'Menu',

      actions,
    });

    const open = () => fireEvent.click(screen.getByRole('button', { name: 'Menu' }));

    it('shows a separator between visible actions', async () => {
      renderNav({ actions: [menu(general('a', 'Action A'), separator(), general('b', 'Action B'))] });

      await loaded();

      open();

      expect(await screen.findByRole('menuitem', { name: 'Action A' })).toBeTruthy();

      expect(screen.getByRole('menuitem', { name: 'Action B' })).toBeTruthy();

      expect(screen.getAllByRole('separator')).toHaveLength(1);
    });

    it('shows a separator only if a visible action follows it (a rows action is not visible without a selection)', async () => {
      const rowsAction: TableAction<Person> = { type: 'multiRow', key: 'r', label: 'Action R', onClick: noop };

      const first = renderNav({ actions: [menu(general('a', 'Action A'), separator(), rowsAction)] });

      await loaded();

      open();

      expect(await screen.findByRole('menuitem', { name: 'Action A' })).toBeTruthy();

      expect(screen.queryByRole('menuitem', { name: 'Action R' })).toBeNull();

      expect(screen.queryAllByRole('separator')).toHaveLength(0);

      first.unmount();

      // (the selection bar has no general actions, so the menu starts with another rows action here)
      const otherRowsAction: TableAction<Person> = {
        type: 'multiRow',
        key: 'q',
        label: 'Action Q',
        onClick: noop,
      };

      renderNav({ actions: [menu(otherRowsAction, separator(), rowsAction)] });

      await loaded();

      fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!);

      open();

      expect(await screen.findByRole('menuitem', { name: 'Action Q' })).toBeTruthy();
      expect(screen.getByRole('menuitem', { name: 'Action R' })).toBeTruthy();

      expect(screen.getAllByRole('separator')).toHaveLength(1);
    });

    it('shows no separator at the start or at the end, and only one where several follow each other', async () => {
      renderNav({
        actions: [
          menu(
            separator(),
            general('a', 'Action A'),
            separator(),
            separator(),
            general('b', 'Action B'),
            separator(),
          ),
        ],
      });

      await loaded();

      open();

      expect(await screen.findByRole('menuitem', { name: 'Action A' })).toBeTruthy();

      expect(screen.getAllByRole('separator')).toHaveLength(1);
    });

    it('hides a menu that has no visible action, separators do not count', async () => {
      const rowsAction: TableAction<Person> = { type: 'multiRow', key: 'r', label: 'Action R', onClick: noop };

      renderNav({ actions: [menu(separator(), rowsAction)] });

      await loaded();

      expect(screen.queryByRole('button', { name: 'Menu' })).toBeNull();
    });
  });

  describe('action variants', () => {
    const variantOf = (name: string, index = 0) =>
      screen.getAllByRole('button', { name })[index]?.getAttribute('data-variant');

    it('gives actions and menus a variant, secondary by default', async () => {
      renderNav({
        actions: [
          { type: 'general', key: 'add', label: 'Add', variant: 'primary', onClick: vi.fn() },

          { type: 'general', key: 'plain', label: 'Plain', onClick: vi.fn() },

          { type: 'general', key: 'clear', label: 'Clear all', variant: 'danger', onClick: vi.fn() },

          {
            type: 'menu',

            key: 'more',

            label: 'More',

            variant: 'primary',

            actions: [{ type: 'general', key: 'export', label: 'Export', onClick: vi.fn() }],
          },

          {
            type: 'menu',
            key: 'plain-menu',
            label: 'Other',
            actions: [{ type: 'general', key: 'x', label: 'X', onClick: vi.fn() }],
          },
        ],
      });

      await loaded();

      expect(variantOf('Add')).toBe('primary');

      expect(variantOf('Plain')).toBe('secondary');

      expect(variantOf('Clear all')).toBe('danger');

      expect(variantOf('More')).toBe('primary');

      expect(variantOf('Other')).toBe('secondary');
    });

    it('applies the variant to the actions in the action column as well', async () => {
      renderNav({
        actions: [
          { type: 'singleRow', key: 'edit', label: 'Edit', onClick: vi.fn() },

          { type: 'singleRow', key: 'remove', label: 'Remove', variant: 'danger', onClick: vi.fn() },

          { type: 'singleRow', key: 'open', label: 'Open', variant: 'primary', onClick: vi.fn() },
        ],
      });

      await loaded();

      expect(variantOf('Edit', 0)).toBe('secondary');

      expect(variantOf('Remove', 3)).toBe('danger');

      expect(variantOf('Open', 9)).toBe('primary');
    });

    it('still calls the action when a variant is set', async () => {
      const onClick = vi.fn();

      renderNav({ actions: [{ type: 'general', key: 'del', label: 'Delete all', variant: 'danger', onClick }] });

      await loaded();

      click('Delete all');

      expect(onClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('context menu', () => {
    const contextActions = (calls: string[]): readonly (TableAction<Person> | ActionMenu<Person>)[] => [
      { type: 'general', key: 'add', label: 'Add', onClick: () => calls.push('add') },
      {
        type: 'multiRow',
        key: 'remove',
        label: 'Remove',
        onClick: (rows) => calls.push(`remove ${rows.map((row) => row.id)}`),
      },
      { type: 'singleRow', key: 'edit', label: 'Edit', show: 'column', onClick: (row) => calls.push(`edit ${row.id}`) },
      { type: 'singleRow', key: 'info', tip: 'Info', icon: <svg />, show: 'column', onClick: () => {} },
      {
        type: 'menu',
        key: 'export',
        label: 'Export',
        actions: [
          { type: 'general', key: 'all', label: 'All', onClick: () => calls.push('all') },
          { type: 'multiRow', key: 'selected', label: 'Selected', onClick: () => calls.push('selected') },
        ],
      },
    ];
    // The entries of the open menu, separators as '---'.
    const entries = () =>
      [...screen.getByRole('menu').querySelectorAll('[role="menuitem"], [role="separator"]')].map((element) =>
        element.getAttribute('role') === 'separator' ? '---' : element.textContent
      );
    const openOn = async (text: string) => {
      fireEvent.contextMenu(screen.getByText(text));
      await screen.findByRole('menu');
    };

    it('shows the actions of the clicked row, then those of the selection, then the general ones', async () => {
      renderNav({ actions: contextActions([]) });

      await loaded();
      await openOn('Person 03');

      // An icon-only action shows its tip; a menu is a submenu at the end.
      expect(entries()).toEqual(['Edit', 'Info', '---', 'Remove', '---', 'Add', 'Export']);

      // One entry has an icon: every entry gets the icon's place (empty where it has none), so the texts line up.
      const menu = screen.getByRole('menu');

      expect(menu.classList.contains('data-table__menu-with-icons')).toBe(true);
      expect(menu.querySelectorAll('[role="menuitem"] > .data-table__menu-icon')).toHaveLength(5);
      expect(menu.querySelectorAll('.data-table__menu-icon svg')).toHaveLength(1);
    });

    it('leaves an action with contextMenu: false out of the menu (e.g. one that does the same as another)', async () => {
      renderNav({
        actions: [
          { type: 'multiRow', key: 'remove', label: 'Remove', onClick: () => {} },
          { type: 'singleRow', key: 'remove-row', label: 'Remove this', contextMenu: false, onClick: () => {} },
          { type: 'singleRow', key: 'edit', label: 'Edit', onClick: () => {} },
        ],
      });

      await loaded();
      // it is still in the action column (checked before the menu opens: the menu hides the rest from the a11y tree)
      expect(screen.getAllByRole('button', { name: 'Remove this' })).toHaveLength(10);

      await openOn('Person 03');

      expect(entries()).toEqual(['Edit', '---', 'Remove']);
    });

    it('selects only the clicked row when it is not selected, keeps the selection on a selected row', async () => {
      const calls: string[] = [];

      renderNav({ actions: contextActions(calls) });

      await loaded();
      // The first two rows (a selected row's checkbox is "Deselect row", so the next one is the first "Select row").
      fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!);
      fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!);

      // On a selected row: the selection stays, and the menu is about all selected rows (no single-row actions).
      await openOn('Person 02');

      expect(entries()).toEqual(['Remove', '---', 'Add', 'Export']);

      fireEvent.click(screen.getByRole('menuitem', { name: 'Remove' }));

      expect(calls).toEqual(['remove 1,2']);
      expect(screen.getByText('2 selected')).toBeTruthy();

      // On a row that is not selected: it becomes the only selected one, and its single-row actions are there.
      await openOn('Person 05');

      expect(entries()).toEqual(['Edit', 'Info', '---', 'Remove', '---', 'Add', 'Export']);

      fireEvent.click(screen.getByRole('menuitem', { name: 'Edit' }));
      await openOn('Person 05');
      fireEvent.click(screen.getByRole('menuitem', { name: 'Remove' }));

      expect(calls).toEqual(['remove 1,2', 'edit 5', 'remove 5']);
      expect(screen.getByText('1 selected')).toBeTruthy();
    });

    it('leaves the browser its own menu outside the rows, on selected text, and without actions', async () => {
      const { unmount } = renderNav({ actions: contextActions([]) });

      await loaded();

      // The header.
      expect(fireEvent.contextMenu(screen.getByText('Name'))).toBe(true);
      expect(screen.queryByRole('menu')).toBeNull();

      // Text selected in the row (to copy it).
      const cell = screen.getByText('Person 03');
      const range = document.createRange();

      range.selectNodeContents(cell);
      // addRange is ignored while the selection has a range already (also a collapsed one, e.g. from a focus).
      document.getSelection()!.removeAllRanges();
      document.getSelection()!.addRange(range);
      expect(fireEvent.contextMenu(cell)).toBe(true);
      expect(screen.queryByRole('menu')).toBeNull();
      document.getSelection()!.removeAllRanges();

      unmount();

      // No actions at all.
      renderNav();

      await loaded();

      expect(fireEvent.contextMenu(screen.getByText('Person 03'))).toBe(true);
      expect(screen.queryByRole('menu')).toBeNull();
    });
  });

  describe('actions', () => {
    const onAdd = vi.fn();
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    const actions: readonly TableAction<Person>[] = [
      { type: 'general', key: 'add', label: 'Add', onClick: onAdd },
      { type: 'singleRow', key: 'edit', label: 'Edit', show: 'both', onClick: onEdit },
      { type: 'multiRow', key: 'delete', label: 'Delete', onClick: onDelete },
    ];

    it('shows toolbar actions only when the matching number of rows is selected', async () => {
      renderNav({ selection: 'multi', actions });
      await loaded();

      expect(screen.getByRole('button', { name: 'Add' })).toBeTruthy();
      expect(screen.queryByRole('button', { name: 'Delete' })).toBeNull();
      expect(screen.getAllByRole('button', { name: 'Edit' })).toHaveLength(10);

      const boxes = screen.getAllByRole('checkbox', { name: 'Select row' });

      // the selection bar: the actions on the selection instead of the general ones
      fireEvent.click(boxes[0]!);
      expect(screen.getByRole('button', { name: 'Delete' })).toBeTruthy();
      expect(screen.getAllByRole('button', { name: 'Edit' })).toHaveLength(11);
      expect(screen.queryByRole('button', { name: 'Add' })).toBeNull();

      fireEvent.click(boxes[1]!);
      expect(screen.getAllByRole('button', { name: 'Edit' })).toHaveLength(10);
    });

    it('passes the right rows to the actions', async () => {
      renderNav({ selection: 'multi', actions });
      await loaded();

      fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[2]!);
      expect(onEdit).toHaveBeenLastCalledWith(people[2]);

      fireEvent.click(screen.getByRole('button', { name: 'Add' }));
      expect(onAdd).toHaveBeenCalledTimes(1);

      const boxes = screen.getAllByRole('checkbox', { name: 'Select row' });

      fireEvent.click(boxes[0]!);
      fireEvent.click(boxes[1]!);
      click('Delete');
      expect(onDelete).toHaveBeenLastCalledWith([people[0], people[1]]);
    });

    it('shows a row action only for the rows it is visible for (visible), everywhere', async () => {
      const visit = vi.fn();
      const details = vi.fn();
      const actions: readonly TableAction<Person>[] = [
        {
          type: 'singleRow',
          key: 'visit',
          label: 'Visit',
          show: 'both',
          default: true,
          visible: (row) => row.city === 'Vienna',
          onClick: visit,
        },
        { type: 'singleRow', key: 'details', label: 'Details', default: true, onClick: details },
      ];

      renderNav({ actions });
      await loaded();

      // the action column: only the five rows of Vienna (of ten) have it
      expect(screen.getAllByRole('button', { name: 'Visit' })).toHaveLength(5);
      expect(screen.getByText('Person 02').closest('[role="row"]')!.textContent).not.toContain('Visit');

      // the default action: the first one marked that is visible for the row
      doubleClickCell('Person 01');
      expect(visit).toHaveBeenLastCalledWith(people[0]);
      doubleClickCell('Person 02');
      expect(details).toHaveBeenLastCalledWith(people[1]);
      expect(visit).toHaveBeenCalledTimes(1);

      // the selection bar (one row selected, by a click; the double click on Person 02 selected it): only for a row it
      // is visible for
      expect(screen.getByText('1 selected')).toBeTruthy();
      expect(screen.getAllByRole('button', { name: 'Visit' })).toHaveLength(5);
      clickCell('Person 01');
      expect(screen.getAllByRole('button', { name: 'Visit' })).toHaveLength(6);

      // the context menu of a row
      fireEvent.contextMenu(screen.getByText('Person 02'));
      expect(await screen.findByRole('menuitem', { name: 'Details' })).toBeTruthy();
      expect(screen.queryByRole('menuitem', { name: 'Visit' })).toBeNull();
    });

    it('lists the actions of a menu and hides a menu without visible actions', async () => {
      const menu: ActionMenu<Person> = {
        type: 'menu',
        key: 'more',
        label: 'More',
        actions: [{ type: 'multiRow', key: 'archive', label: 'Archive', onClick: vi.fn() }],
      };

      renderNav({ selection: 'multi', actions: [menu] });
      await loaded();

      expect(screen.queryByRole('button', { name: 'More' })).toBeNull();

      fireEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!);
      click('More');

      expect(await screen.findByRole('menuitem', { name: 'Archive' })).toBeTruthy();
    });
  });
});
