import { describe, expect, it, vi } from 'vitest';

import type { StatusViewElement } from '../../main/index.js';
import { flush, mount, rootOf } from './fixture.js';

describe('an item that could not be loaded', () => {
  it('shows the status view\'s error with "It could not be loaded."; its button ("Try again") loads it again', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    let attempts = 0;
    const cockpit = await mount((element) => {
      element.items = [{
        id: 'broken',
        title: 'Broken',
        element: 'div',
        load: () => {
          attempts += 1;

          return attempts === 1 ? Promise.reject(new Error('offline')) : Promise.resolve();
        },
      }];
    });

    cockpit.open('broken');
    await flush(cockpit);

    const view = rootOf(cockpit).querySelector<StatusViewElement>('.load-failed')!;

    expect(view.kind).toBe('error');
    expect(view.message).toBe('It could not be loaded.');
    expect(view.actionLabel).toBe('Try again');

    view.dispatchEvent(new Event('action', { bubbles: true }));
    await flush(cockpit);
    expect(attempts).toBe(2);
    expect(rootOf(cockpit).querySelector('.load-failed')).toBeNull();
    expect(cockpit.querySelector('div[data-hash-segment="broken"]')).not.toBeNull();
    consoleError.mockRestore();
  });
});
