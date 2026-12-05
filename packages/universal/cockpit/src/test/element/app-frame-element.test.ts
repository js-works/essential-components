import { describe, expect, it } from 'vitest';

import type { AppFrameElement as PublicAppFrameElement } from '../../main/index.js';
import { createAppFrameClass } from '../../main/index.js';

// The element as Lit has it: its `updateComplete` (not in the public type).
type AppFrameElement = PublicAppFrameElement & { readonly updateComplete: Promise<boolean> };

describe('the app frame', () => {
  it('below the start page its bar is marked (on a phone: "‹ <parent>" and the current page in one row)', async () => {
    customElements.define('test-app-frame', createAppFrameClass());

    const header = document.createElement('test-app-frame') as AppFrameElement;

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

const ICON = '<svg viewBox="0 0 24 24"></svg>';

const MODULES = [
  { id: 'home', label: 'Overview', href: '/', icon: ICON },
  { id: 'users', label: 'Users', href: '/users' },
  {
    id: 'access',
    label: 'Access control',
    icon: ICON,
    children: [
      { id: 'grants', label: 'Access', href: '/access' },
      { id: 'check', label: 'Check access', href: '/check' },
    ],
  },
] as const;

let tags = 0;

async function mountFrame(setup: (frame: AppFrameElement) => void): Promise<AppFrameElement> {
  const tag = `test-app-frame-tree-${++tags}`;

  customElements.define(tag, createAppFrameClass());

  const frame = document.createElement(tag) as AppFrameElement;

  frame.heading = 'User Manager';
  frame.icon = ICON;
  frame.modules = MODULES as unknown as AppFrameElement['modules'];
  setup(frame);
  frame.append(Object.assign(document.createElement('main'), { textContent: 'The app' }));
  document.body.append(frame);
  await frame.updateComplete;

  return frame;
}

const rootOf = (frame: AppFrameElement) => frame.shadowRoot!;

describe('the app frame\'s variants', () => {
  it('wraps the app\'s content: the default slot, below the header', async () => {
    const frame = await mountFrame(() => {});
    const slot = rootOf(frame).querySelector<HTMLSlotElement>('.content slot:not([name])')!;

    expect(slot.assignedElements().map((element) => element.textContent)).toEqual(['The app']);
    frame.remove();
  });

  it('`nav`: `tabs` by default, an invalid attribute is the default, an invalid value throws', async () => {
    const frame = await mountFrame(() => {});

    expect(frame.nav).toBe('tabs');
    frame.setAttribute('nav', 'tree');
    expect(frame.nav).toBe('tree');
    frame.setAttribute('nav', 'sideways');
    expect(frame.nav).toBe('tabs');
    expect(() => {
      frame.nav = 'sideways' as never;
    }).toThrow(RangeError);
    frame.remove();
  });

  it('with tabs, a folder is a tab with a dropdown of its modules; a choice fires `navigate`', async () => {
    const frame = await mountFrame((element) => {
      element.activeModule = 'check';
    });
    const root = rootOf(frame);
    const hrefs: string[] = [];

    frame.addEventListener('navigate', (event) => {
      hrefs.push((event as CustomEvent<{ href: string }>).detail.href);
      event.preventDefault();
    });

    const folder = root.querySelector<HTMLButtonElement>('.tab--folder')!;

    expect(folder.textContent?.trim()).toBe('Access control');
    expect(folder.hasAttribute('data-active')).toBe(true);
    folder.click();
    await frame.updateComplete;
    const popup = root.getElementById(folder.getAttribute('aria-controls')!)!;

    expect([...popup.querySelectorAll('.menu-item')].map((item) => item.getAttribute('data-value'))).toEqual([
      'grants',
      'check',
    ]);
    popup.querySelector<HTMLElement>('.menu-item[data-value="grants"]')!.click();
    expect(hrefs).toEqual(['/access']);
    frame.remove();
  });

  it('`nav="tree"`: the icon and the title on top of the tree, the modules in it, the folder of the current one open', async () => {
    const frame = await mountFrame((element) => {
      element.nav = 'tree';
      element.activeModule = 'check';
    });
    const root = rootOf(frame);

    expect(root.querySelector('.tree .tree-brand .title')!.textContent).toBe('User Manager');
    expect(root.querySelector('.header .title')).toBeNull();
    expect([...root.querySelectorAll('.tree-label')].map((label) => label.textContent)).toEqual([
      'Overview',
      'Users',
      'Access control',
      'Access',
      'Check access',
    ]);
    expect(root.querySelector('.tree-children')!.hasAttribute('hidden')).toBe(false);
    expect(root.querySelector('.tree-item[aria-current="page"]')!.textContent).toBe('Check access');

    root.querySelector<HTMLButtonElement>('.tree-folder')!.click();
    await frame.updateComplete;
    expect(root.querySelector('.tree-children')!.hasAttribute('hidden')).toBe(true);
    expect(root.querySelector('.tree-folder')!.hasAttribute('data-holds-active')).toBe(true);
    frame.remove();
  });

  it('the toggle collapses the tree to a rail and fires `collapse-change`; in the rail, a folder has a flyout', async () => {
    const frame = await mountFrame((element) => {
      element.nav = 'tree';
    });
    const root = rootOf(frame);
    let changes = 0;

    frame.addEventListener('collapse-change', () => changes++);
    root.querySelector<HTMLButtonElement>('.tree-toggle')!.click();
    await frame.updateComplete;
    expect(frame.collapsed).toBe(true);
    expect(frame.hasAttribute('collapsed')).toBe(true);
    expect(changes).toBe(1);
    expect(root.querySelector('.frame')!.hasAttribute('data-rail')).toBe(true);
    expect(root.querySelector('.tree-label')).toBeNull();
    // Without an icon, a module's initials.
    expect(root.querySelector('.tree-item[aria-label="Users"] .icon--initials')).not.toBeNull();

    const folder = root.querySelector<HTMLButtonElement>('.tree-item[aria-haspopup="menu"]')!;

    expect(folder.getAttribute('aria-label')).toBe('Access control');
    folder.click();
    await frame.updateComplete;
    expect(root.querySelectorAll('.menu-item[data-value]')).toHaveLength(2);

    // The app's icon expands it again.
    root.querySelector<HTMLButtonElement>('.tree-brand-toggle')!.click();
    await frame.updateComplete;
    expect(frame.collapsed).toBe(false);
    expect(changes).toBe(2);
    frame.remove();
  });
});
