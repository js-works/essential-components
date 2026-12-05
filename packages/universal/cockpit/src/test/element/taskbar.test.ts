import { describe, expect, it } from 'vitest';

import type { NavItem } from '../../main/index.js';
import type { CockpitElement } from './fixture.js';
import { flush, mount, press, rootOf } from './fixture.js';

const ITEMS: readonly NavItem[] = [
  { id: 'one', title: 'One', element: 'div' },
  { id: 'two', title: 'Two', element: 'div' },
  { id: 'three', title: 'Three', element: 'div' },
];

// A cockpit with the taskbar and the three items opened in order (`three` the active one).
async function mountOpened(startPage = false): Promise<CockpitElement> {
  const cockpit = await mount((element) => {
    element.items = ITEMS;
    element.taskbar = true;
    element.startPage = startPage;
  });

  for (const item of ITEMS) {
    cockpit.open(item.id);
    await flush(cockpit);
  }

  return cockpit;
}

const taskbarOf = (cockpit: CockpitElement) =>
  rootOf(cockpit).querySelector('.taskbar') as HTMLElement & { updateComplete: Promise<boolean> };

const buttonOf = (cockpit: CockpitElement, id: string) =>
  taskbarOf(cockpit).shadowRoot!.querySelector<HTMLElement>(`.task-button[data-id="${id}"]`)!;

const titles = (cockpit: CockpitElement) =>
  [...taskbarOf(cockpit).shadowRoot!.querySelectorAll('.task-title')].map((title) => title.textContent);

// The task's context menu, opened by a right click: its entries' labels.
async function openMenu(cockpit: CockpitElement, id: string): Promise<HTMLElement[]> {
  const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, composed: true, button: 2 });

  buttonOf(cockpit, id).dispatchEvent(event);
  expect(event.defaultPrevented).toBe(true);
  await taskbarOf(cockpit).updateComplete;
  await taskbarOf(cockpit).updateComplete;

  return [...taskbarOf(cockpit).shadowRoot!.querySelectorAll<HTMLElement>('.menu-popup .menu-item')];
}

async function choose(cockpit: CockpitElement, items: HTMLElement[], label: string): Promise<void> {
  items.find((item) => item.textContent?.trim() === label)!.click();
  await flush(cockpit);
  await flush(cockpit);
}

describe('the taskbar\'s context menu', () => {
  it('has only the entries that close something: no "Close all" without a start page', async () => {
    const cockpit = await mountOpened();

    expect(titles(cockpit)).toEqual(['One', 'Two', 'Three']);
    expect((await openMenu(cockpit, 'three')).map((item) => item.textContent?.trim())).toEqual([
      'Close',
      'Close others',
    ]);
  });

  it('closes the others; the task stays and becomes the open one', async () => {
    const cockpit = await mountOpened();

    await choose(cockpit, await openMenu(cockpit, 'one'), 'Close others');

    expect(titles(cockpit)).toEqual(['One']);
    expect(cockpit.active).toBe('one');
  });

  it('closes the tasks to the right', async () => {
    const cockpit = await mountOpened();

    await choose(cockpit, await openMenu(cockpit, 'one'), 'Close to the right');

    expect(titles(cockpit)).toEqual(['One']);
  });

  it('closes all with a start page', async () => {
    const cockpit = await mountOpened(true);
    const items = await openMenu(cockpit, 'two');

    expect(items.map((item) => item.textContent?.trim())).toEqual([
      'Close',
      'Close others',
      'Close to the right',
      'Close all',
    ]);

    await choose(cockpit, items, 'Close all');

    expect(taskbarOf(cockpit)).toBeNull();
    expect(cockpit.active).toBe('');
  });

  it('opens from the keyboard (Shift+F10) at its first entry', async () => {
    const cockpit = await mountOpened();
    const button = buttonOf(cockpit, 'three');

    button.focus();
    press(button, 'F10', { shiftKey: true });
    await taskbarOf(cockpit).updateComplete;
    await taskbarOf(cockpit).updateComplete;

    const popup = taskbarOf(cockpit).shadowRoot!.querySelector('.menu-popup');

    expect(popup?.querySelector('[data-highlighted]')?.textContent?.trim()).toBe('Close');
  });
});
