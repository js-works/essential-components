import { describe, expect, it } from 'vitest';

import { manyItems, mount, press, rootOf } from './fixture.js';

describe('the search', () => {
  it('Ctrl+K opens it when the search is on; the field filters, Down moves, Enter opens the item and closes it', async () => {
    const cockpit = await mount((element) => {
      element.nav = 'top';
      // Without groups: the query's words also match the group.
      element.items = manyItems(12).map(({ group: _group, ...item }) => item);
    });
    const root = rootOf(cockpit);
    const dialog = () => root.querySelector<HTMLDialogElement>('.palette-dialog')!;

    press(document, 'k', { ctrlKey: true });
    await cockpit.updateComplete;
    expect(dialog().open).toBe(true);

    const input = root.querySelector<HTMLInputElement>('.palette-input')!;

    input.value = 'item 1';
    input.dispatchEvent(new InputEvent('input', { bubbles: true }));
    await cockpit.updateComplete;
    // "Item 1", "Item 10", "Item 11", "Item 12".
    expect(root.querySelectorAll('.palette-option')).toHaveLength(4);
    expect(root.querySelector('.palette-option[data-current]')!.textContent).toContain('Item 1');

    press(input, 'ArrowDown');
    await cockpit.updateComplete;
    expect(root.querySelector('.palette-option[data-current]')!.textContent).toContain('Item 10');

    press(input, 'Enter');
    await cockpit.updateComplete;
    expect(cockpit.active).toBe('i10');
    expect(dialog().open).toBe(false);
  });

  it('closed by Escape (the dialog\'s cancel); none with `search="never"`', async () => {
    const cockpit = await mount((element) => {
      element.nav = 'top';
      element.items = manyItems(12);
    });
    const root = rootOf(cockpit);

    press(document, 'k', { ctrlKey: true });
    await cockpit.updateComplete;
    root.querySelector('.palette-dialog')!.dispatchEvent(new Event('cancel', { cancelable: true }));
    await cockpit.updateComplete;
    expect(root.querySelector<HTMLDialogElement>('.palette-dialog')!.open).toBe(false);

    cockpit.search = 'never';
    await cockpit.updateComplete;
    press(document, 'k', { ctrlKey: true });
    await cockpit.updateComplete;
    expect(root.querySelector('.palette-dialog')).toBeNull();
  });

  it('in the sidebar layout: the sidebar becomes the rail meanwhile; closing slides out until its animation ends', async () => {
    const cockpit = await mount((element) => {
      element.items = manyItems(12);
    });
    const root = rootOf(cockpit);
    const mount_ = root.querySelector('.mount')!;

    root.querySelector<HTMLButtonElement>('.brand .search-button')!.click();
    await cockpit.updateComplete;
    expect(root.querySelector('.frame')!.hasAttribute('data-rail')).toBe(true);
    expect(mount_.hasAttribute('data-palette-from-expanded')).toBe(true);

    root.querySelector<HTMLButtonElement>('.palette-field .search-button')!.click();
    await cockpit.updateComplete;
    expect(root.querySelector('.frame')!.hasAttribute('data-rail')).toBe(false);
    expect(mount_.hasAttribute('data-palette-closing')).toBe(true);
    expect(root.querySelector<HTMLDialogElement>('.palette-dialog')!.open).toBe(true);

    root.querySelector('.palette')!.dispatchEvent(new Event('animationend'));
    await cockpit.updateComplete;
    await cockpit.updateComplete;
    expect(mount_.hasAttribute('data-palette-closing')).toBe(false);
    expect(root.querySelector<HTMLDialogElement>('.palette-dialog')!.open).toBe(false);
  });

  it('without a query: "Recent" first, then the groups; the switcher\'s list also by subgroup', async () => {
    const cockpit = await mount((element) => {
      element.nav = 'top-switcher';
      element.items = [
        { id: 'a', title: 'A', element: 'div', group: 'G' },
        { id: 'b', title: 'B', element: 'div', group: 'G', subgroup: 'S' },
      ];
    });
    const root = rootOf(cockpit);

    root.querySelector<HTMLButtonElement>('.switcher')!.click();
    await cockpit.updateComplete;
    expect([...root.querySelectorAll('.palette-section')].map((section) => section.textContent)).toEqual([
      'Recent',
      'G',
      'G › S',
    ]);
  });
});
