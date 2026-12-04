import { describe, expect, it } from 'vitest';

import { manyItems, mount, rootOf } from './fixture.js';

describe('the bottom bar', () => {
  it('the menu, the three items used last in the order of the config, the search', async () => {
    const cockpit = await mount((element) => {
      element.nav = 'bottom';
      element.items = manyItems(12);
    });
    const root = rootOf(cockpit);

    for (const id of ['i5', 'i2', 'i9', 'i7']) {
      cockpit.open(id);
      await cockpit.updateComplete;
    }

    const labels = [...root.querySelectorAll('.bottombar .bottom-label')].map((label) => label.textContent);

    expect(labels).toEqual(['Menu', 'Item 2', 'Item 7', 'Item 9', 'Search']);
    expect(root.querySelector('.bottombar [aria-current="page"]')!.textContent).toContain('Item 7');
  });

  it('the menu opens the sheet with the whole sidebar; its close button and choosing an item close it', async () => {
    const cockpit = await mount((element) => {
      element.nav = 'bottom';
      element.items = manyItems(3);
    });
    const root = rootOf(cockpit);
    const dialog = () => root.querySelector<HTMLDialogElement>('.sheet-dialog')!;
    const openSheet = async () => {
      root.querySelector<HTMLButtonElement>('.bottombar .bottom-item')!.click();
      await cockpit.updateComplete;
      expect(dialog().open).toBe(true);
    };

    expect(dialog().open).toBe(false);
    await openSheet();
    expect(root.querySelector('.sheet .sidebar .nav-tree')).not.toBeNull();
    root.querySelector<HTMLButtonElement>('.sheet-close')!.click();
    await cockpit.updateComplete;
    expect(dialog().open).toBe(false);

    await openSheet();
    cockpit.open('i3');
    await cockpit.updateComplete;
    expect(dialog().open).toBe(false);
  });
});
