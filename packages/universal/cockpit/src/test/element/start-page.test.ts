import { describe, expect, it } from 'vitest';

import type { NavItem } from '../../main/index.js';
import { mount, press, rootOf } from './fixture.js';

const ITEMS: readonly NavItem[] = [
  { id: 'home', title: 'Home', element: 'div', placement: 'pinned' },
  { id: 'mail', title: 'Mail', element: 'div', group: 'Office', description: 'Letters and notes' },
  { id: 'calendar', title: 'Calendar', element: 'div', group: 'Office', subgroup: 'Time' },
  { id: 'hidden', title: 'Hidden', element: 'div', placement: 'hidden' },
];

// A cockpit on its start page (the logo opens it).
async function startPage() {
  const cockpit = await mount((element) => {
    element.startPage = true;
    element.search = 'always';
    element.items = ITEMS;
  });

  rootOf(cockpit).querySelector<HTMLButtonElement>('.brand-start-page')!.click();
  await cockpit.updateComplete;

  return cockpit;
}

describe('the start page', () => {
  it('the logo opens it: the pinned items first, then the folders ("General" for a group\'s items without one); no hidden ones', async () => {
    const cockpit = await startPage();
    const root = rootOf(cockpit);

    expect(cockpit.active).toBe('');
    expect(root.querySelector('.start-page')).not.toBeNull();
    expect([...root.querySelectorAll('.start-page-heading')].map((heading) => heading.textContent?.trim())).toEqual([
      'General',
      'Time',
    ]);
    expect([...root.querySelectorAll('.start-page-card-title')].map((title) => title.textContent)).toEqual([
      'Home',
      'Mail',
      'Calendar',
    ]);
  });

  it('the filter hides what does not match; Escape clears it, Enter opens the first card', async () => {
    const cockpit = await startPage();
    const root = rootOf(cockpit);
    const input = root.querySelector<HTMLInputElement>('.start-page-search-input')!;
    const titles = () => [...root.querySelectorAll('.start-page-card-title')].map((title) => title.textContent);

    input.value = 'letters';
    input.dispatchEvent(new InputEvent('input', { bubbles: true }));
    await cockpit.updateComplete;
    expect(titles()).toEqual(['Mail']);

    input.value = 'nothing like it';
    input.dispatchEvent(new InputEvent('input', { bubbles: true }));
    await cockpit.updateComplete;
    expect(root.querySelector('.start-page-empty')).not.toBeNull();

    press(input, 'Escape');
    await cockpit.updateComplete;
    expect(titles()).toHaveLength(3);

    press(input, 'Enter');
    await cockpit.updateComplete;
    expect(cockpit.active).toBe('home');
  });

  it('closing the last open item shows it; its filter is empty again after an item was opened', async () => {
    const cockpit = await startPage();
    const root = rootOf(cockpit);
    const input = () => root.querySelector<HTMLInputElement>('.start-page-search-input')!;

    input().value = 'mail';
    input().dispatchEvent(new InputEvent('input', { bubbles: true }));
    await cockpit.updateComplete;
    root.querySelector<HTMLButtonElement>('.start-page-card')!.click();
    await cockpit.updateComplete;
    expect(cockpit.active).toBe('mail');

    cockpit.close('home');
    cockpit.close('mail');
    await cockpit.updateComplete;
    expect(cockpit.active).toBe('');
    expect(input().value).toBe('');
  });
});
