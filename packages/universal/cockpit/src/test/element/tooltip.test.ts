import { describe, expect, it } from 'vitest';

import { flush, ITEMS, mount, rootOf } from './fixture.js';

describe('the tooltip', () => {
  it('shown at once on focus of an element with `data-tip`, gone with a pointer down', async () => {
    const cockpit = await mount((element) => {
      element.items = ITEMS;
    });
    const root = rootOf(cockpit);
    const toggle = root.querySelector<HTMLButtonElement>('.footer-toggle')!;

    toggle.dispatchEvent(new FocusEvent('focusin', { bubbles: true, composed: true }));
    await flush(cockpit);
    expect(root.querySelector('.tooltip')!.textContent).toBe(toggle.getAttribute('data-tip'));
    expect(root.querySelector('.tooltip')!.getAttribute('data-side')).toBe('top');

    root.querySelector('.mount')!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    await cockpit.updateComplete;
    expect(root.querySelector('.tooltip')).toBeNull();
  });
});
