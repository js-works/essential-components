import { describe, expect, it } from 'vitest';

import { ITEMS, manyItems, mount, rootOf } from './fixture.js';

describe('the sidebar', () => {
  it('collapses to the rail by its footer toggle and by the logo, and expands again', async () => {
    const cockpit = await mount((element) => {
      element.items = ITEMS;
    });
    const root = rootOf(cockpit);
    const frame = root.querySelector('.frame')!;

    expect(frame.hasAttribute('data-rail')).toBe(false);
    root.querySelector<HTMLButtonElement>('.footer-toggle')!.click();
    await cockpit.updateComplete;
    expect(frame.hasAttribute('data-rail')).toBe(true);
    expect(root.querySelector('.footer-toggle')!.getAttribute('aria-expanded')).toBe('false');

    root.querySelector<HTMLButtonElement>('.brand-toggle')!.click();
    await cockpit.updateComplete;
    expect(frame.hasAttribute('data-rail')).toBe(false);
  });

  it('the resize handle: the arrow keys set the width (200 to 420px) into the layout stylesheet, a double click resets it', async () => {
    const cockpit = await mount((element) => {
      element.items = ITEMS;
    });
    const root = rootOf(cockpit);
    const handle = () => root.querySelector<HTMLElement>('.resize-handle')!;
    const layout = () => [...root.adoptedStyleSheets[1]!.cssRules].map((rule) => rule.cssText).join('\n');

    handle().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    await cockpit.updateComplete;
    // jsdom has no layout: the sidebar is 0px wide, so the step clamps to the least width.
    expect(handle().getAttribute('aria-valuenow')).toBe('200');
    expect(layout()).toContain('200px');

    handle().dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    await cockpit.updateComplete;
    expect(handle().hasAttribute('aria-valuenow')).toBe(false);
    expect(layout()).not.toContain('200px');
  });

  it('the search button: with more than 8 items, or `search="always"`; not with `never`', async () => {
    const few = await mount((element) => {
      element.items = ITEMS;
    });

    expect(rootOf(few).querySelector('.brand .search-button')).toBeNull();
    few.search = 'always';
    await few.updateComplete;
    expect(rootOf(few).querySelector('.brand .search-button')).not.toBeNull();

    const many = await mount((element) => {
      element.items = manyItems(9);
    });

    expect(rootOf(many).querySelector('.brand .search-button')).not.toBeNull();
    many.search = 'never';
    await many.updateComplete;
    expect(rootOf(many).querySelector('.brand .search-button')).toBeNull();
  });

  it('the rail of many items: every item as an icon, a rule between the groups; above 30 only the recent and the open one', async () => {
    const cockpit = await mount((element) => {
      element.items = manyItems(12);
    });
    const root = rootOf(cockpit);

    root.querySelector<HTMLButtonElement>('.footer-toggle')!.click();
    await cockpit.updateComplete;
    expect(root.querySelectorAll('.nav .item')).toHaveLength(12);
    expect(root.querySelectorAll('.nav .section-rule')).toHaveLength(2);
    // Its tooltip is the title.
    expect(root.querySelector('.nav .item')!.getAttribute('data-tip')).toBe('Item 1');

    cockpit.items = manyItems(40);
    await cockpit.updateComplete;
    expect([...root.querySelectorAll('.nav .item')].map((item) => item.getAttribute('data-tip'))).toEqual(['Item 1']);
  });

  it('the rail: a subgroup is one button with a flyout of its items; choosing one opens it', async () => {
    const cockpit = await mount((element) => {
      element.items = [
        { id: 'a', title: 'A', element: 'div', group: 'G', subgroup: 'S' },
        { id: 'b', title: 'B', element: 'div', group: 'G', subgroup: 'S' },
        { id: 'c', title: 'C', element: 'div', group: 'G' },
      ];
    });
    const root = rootOf(cockpit);

    root.querySelector<HTMLButtonElement>('.footer-toggle')!.click();
    await cockpit.updateComplete;

    const button = root.querySelector<HTMLButtonElement>('.nav .item[aria-haspopup="menu"]')!;

    expect(button.getAttribute('aria-label')).toBe('S');
    button.click();
    await cockpit.updateComplete;
    expect([...root.querySelectorAll('.flyout .flyout-item')].map((item) => item.getAttribute('data-value'))).toEqual([
      'a',
      'b',
    ]);
    root.querySelector<HTMLElement>('.flyout .flyout-item[data-value="b"]')!.click();
    await cockpit.updateComplete;
    expect(cockpit.active).toBe('b');
  });

  it('the group select (`groupDisplay: "select"`): the open item\'s group; another one chosen; it follows the open item', async () => {
    const cockpit = await mount((element) => {
      element.groupDisplay = 'select';
      element.items = manyItems(10);
    });
    const root = rootOf(cockpit);
    const value = () => root.querySelector('.group-select-value')!.textContent?.trim();

    expect(value()).toBe('G1');
    root.querySelector<HTMLButtonElement>('.group-select')!.click();
    await cockpit.updateComplete;
    expect(root.querySelectorAll('.select-item')).toHaveLength(2);
    root.querySelector<HTMLElement>('.select-item[data-value="G2"]')!.click();
    await cockpit.updateComplete;
    expect(value()).toBe('G2');

    cockpit.open('i2');
    await cockpit.updateComplete;
    expect(value()).toBe('G1');
  });
});
