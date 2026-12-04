import { describe, expect, it } from 'vitest';

import type { NavItem } from '../../main/index.js';
import { mount, press, rootOf } from './fixture.js';

const GROUPED: readonly NavItem[] = [
  { id: 'home', title: 'Home', element: 'div', placement: 'pinned' },
  { id: 'a', title: 'A', element: 'div', group: 'G1' },
  { id: 'b', title: 'B', element: 'div', group: 'G1', subgroup: 'S' },
  { id: 'c', title: 'C', element: 'div', group: 'G2' },
];

describe('the topbar', () => {
  it('the line: the pinned items as tabs, then the groups as entries of two-pane menus', async () => {
    const cockpit = await mount((element) => {
      element.nav = 'top';
      element.items = GROUPED;
    });
    const root = rootOf(cockpit);

    expect([...root.querySelectorAll('.line-list > li')].map((entry) => entry.textContent?.trim())).toEqual([
      'Home',
      'G1',
      'G2',
    ]);
    expect(root.querySelectorAll('[data-panel-entry]')).toHaveLength(2);
  });

  it('a two-pane menu: a click opens it, a subgroup shows its items, an item opens and closes it', async () => {
    const cockpit = await mount((element) => {
      element.nav = 'top';
      element.items = GROUPED;
    });
    const root = rootOf(cockpit);
    const entry = root.querySelector<HTMLButtonElement>('[data-panel-entry="group:G1"]')!;

    entry.click();
    await cockpit.updateComplete;
    expect(entry.getAttribute('aria-expanded')).toBe('true');
    expect(root.querySelector('.pane-menu')!.hasAttribute('hidden')).toBe(false);
    expect([...root.querySelectorAll('.pane-tab')].map((tab) => tab.textContent?.trim())).toEqual(['General', 'S']);

    root.querySelectorAll<HTMLButtonElement>('.pane-tab')[1]!.click();
    await cockpit.updateComplete;
    expect(root.querySelector('.pane[data-shown]')!.textContent).toContain('B');

    root.querySelector<HTMLButtonElement>('.pane[data-shown] .panel-item')!.click();
    await cockpit.updateComplete;
    expect(cockpit.active).toBe('b');
    expect(root.querySelector('.pane-menu')!.hasAttribute('hidden')).toBe(true);
  });

  it('a two-pane menu closes by Escape and by a pointer down outside it', async () => {
    const cockpit = await mount((element) => {
      element.nav = 'top';
      element.items = GROUPED;
    });
    const root = rootOf(cockpit);
    const open = async () => {
      root.querySelector<HTMLButtonElement>('[data-panel-entry="group:G2"]')!.click();
      await cockpit.updateComplete;
      expect(root.querySelector('.pane-menu')!.hasAttribute('hidden')).toBe(false);
    };
    const closed = () => root.querySelector('.pane-menu')!.hasAttribute('hidden');

    await open();
    press(document, 'Escape');
    await cockpit.updateComplete;
    expect(closed()).toBe(true);

    await open();
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
    await cockpit.updateComplete;
    expect(closed()).toBe(true);
  });

  it('one group and no pinned items: its items are the entries, a subgroup a dropdown of its items', async () => {
    const cockpit = await mount((element) => {
      element.nav = 'top';
      element.items = GROUPED.filter((item) => item.group === 'G1');
    });
    const root = rootOf(cockpit);

    expect(root.querySelectorAll('[data-panel-entry]')).toHaveLength(0);

    const dropdown = root.querySelector<HTMLButtonElement>('.line-list .tab--menu')!;

    expect(dropdown.textContent?.trim()).toBe('S');
    dropdown.click();
    await cockpit.updateComplete;
    root.querySelector<HTMLElement>('.menu-popup--drop .menu-item[data-value="b"]')!.click();
    await cockpit.updateComplete;
    expect(cockpit.active).toBe('b');
  });
});
