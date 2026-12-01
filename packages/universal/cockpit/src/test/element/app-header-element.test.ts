import { describe, expect, it } from 'vitest';

import type { AppHeaderElement as PublicAppHeaderElement } from '../../main/index.js';
import { createAppHeaderClass } from '../../main/index.js';

// The element as Lit has it: its `updateComplete` (not in the public type).
type AppHeaderElement = PublicAppHeaderElement & { readonly updateComplete: Promise<boolean> };

describe('the app header', () => {
  it('below the start page its bar is marked (on a phone: "‹ <parent>" and the current page in one row)', async () => {
    customElements.define('test-app-header', createAppHeaderClass());

    const header = document.createElement('test-app-header') as AppHeaderElement;

    header.heading = 'Board Manager';
    document.body.append(header);
    await header.updateComplete;

    const bar = header.shadowRoot!.querySelector('.bar')!;

    expect(bar.hasAttribute('data-crumbs')).toBe(false);

    header.crumbs = [{ label: 'Meetings', href: '/meetings' }, { label: 'Board meeting 12' }];
    await header.updateComplete;

    const crumbs = [...bar.querySelectorAll('.crumb')];

    expect(bar.hasAttribute('data-crumbs')).toBe(true);
    // The last two (the parent, a link, and the current page) are the ones the phone's row shows.
    expect(crumbs.slice(-2).map((crumb) => crumb.textContent?.replace(/[›\s]+/g, ' ').trim())).toEqual([
      'Meetings',
      'Board meeting 12',
    ]);
    expect(crumbs.at(-2)!.querySelector('a.crumb-link')?.getAttribute('href')).toBe('/meetings');
    header.remove();
  });
});
