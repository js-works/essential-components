import { afterEach, describe, expect, it } from 'vitest';

import type { NavItem, CockpitElement as PublicCockpitElement } from '../../main/index.js';
import { createAppHeaderClass, createCockpitClass, routeByHash } from '../../main/index.js';

// The element as Lit has it: its `updateComplete` (not in the public type).
type CockpitElement = PublicCockpitElement & { readonly updateComplete: Promise<boolean> };

const ITEMS: readonly NavItem[] = [
  { id: 'one', title: 'One', element: 'div' },
  { id: 'two', title: 'Two', element: 'div' },
];

let tags = 0;

// A new class and a connected element, its properties set after it is connected (like a host does).
async function mount(setup: (cockpit: CockpitElement) => void = () => {}): Promise<CockpitElement> {
  const tag = `test-cockpit-${++tags}`;

  customElements.define(tag, createCockpitClass());

  const cockpit = document.createElement(tag) as CockpitElement;

  document.body.append(cockpit);
  setup(cockpit);
  await cockpit.updateComplete;
  await cockpit.updateComplete;

  return cockpit;
}

afterEach(() => {
  history.replaceState(null, '', location.pathname);
});

describe('the cockpit element', () => {
  it('nothing before the items; then `active`, else the default (which `active` becomes); the URL untouched', async () => {
    const empty = await mount();

    expect(empty.activeItem).toBeUndefined();

    empty.items = ITEMS;
    await empty.updateComplete;
    expect(empty.activeItem?.id).toBe('one');
    expect(empty.active).toBe('one');

    const withActive = await mount((cockpit) => {
      cockpit.items = ITEMS;
      cockpit.active = 'two';
    });

    expect(withActive.activeItem?.id).toBe('two');

    const withDefault = await mount((cockpit) => {
      cockpit.items = ITEMS;
      cockpit.defaultItem = 'two';
    });

    expect(withDefault.activeItem?.id).toBe('two');
    expect(location.hash).toBe('');
  });

  it('open(): navigate, then active; canceled, a router sets active itself', async () => {
    const cockpit = await mount((element) => {
      element.items = ITEMS;
    });
    const asked: string[] = [];

    cockpit.addEventListener('navigate', (event) => asked.push((event as CustomEvent<{ id: string }>).detail.id));
    cockpit.open('two');
    await cockpit.updateComplete;
    expect([asked, cockpit.active, cockpit.activeItem?.id]).toEqual([['two'], 'two', 'two']);

    const router = (event: Event) => event.preventDefault();

    cockpit.addEventListener('navigate', router);
    cockpit.open('one');
    await cockpit.updateComplete;
    expect([cockpit.active, cockpit.activeItem?.id]).toEqual(['two', 'two']);

    cockpit.active = 'one';
    await cockpit.updateComplete;
    expect(cockpit.activeItem?.id).toBe('one');
    expect(location.hash).toBe('');
  });

  it('routeByHash(): the hash\'s item at the start, navigate as a history entry, a change of the hash', async () => {
    history.replaceState(null, '', `${location.pathname}#two/page`);

    const cockpit = await mount((element) => {
      element.items = ITEMS;
    });
    const stop = routeByHash(cockpit);

    await cockpit.updateComplete;
    expect(cockpit.activeItem?.id).toBe('two');

    cockpit.open('one');
    await cockpit.updateComplete;
    expect(location.hash).toBe('#one');
    expect(cockpit.activeItem?.id).toBe('one');

    history.replaceState(null, '', `${location.pathname}#two`);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await cockpit.updateComplete;
    expect(cockpit.activeItem?.id).toBe('two');

    // A segment that is no item (a host's anchor): left alone.
    history.replaceState(null, '', `${location.pathname}#top`);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await cockpit.updateComplete;
    expect(cockpit.activeItem?.id).toBe('two');
    stop();
  });

  it('an open item no longer in the items is closed; the one used before it is shown', async () => {
    const cockpit = await mount((element) => {
      element.items = ITEMS;
    });

    cockpit.open('two');
    // The item's element is created after its `load()` (none here: a microtask).
    await new Promise((resolve) => setTimeout(resolve));
    expect(cockpit.activeItem?.id).toBe('two');
    expect(cockpit.querySelectorAll(':scope > div')).toHaveLength(2);

    cockpit.items = [ITEMS[0]!];
    await cockpit.updateComplete;

    expect(cockpit.activeItem?.id).toBe('one');
    expect(cockpit.querySelectorAll(':scope > div')).toHaveLength(1);
  });

  it('the headline and the subheadline, switchable live; the defaults of the properties', async () => {
    const cockpit = await mount((element) => {
      element.items = ITEMS;
      element.headline = 'Back Office';
      element.subheadline = 'Acme Corporate';
    });
    const brand = () => cockpit.shadowRoot!.querySelector('.brand-title')?.textContent;

    expect(brand()).toBe('Back Office');
    expect(cockpit.shadowRoot!.querySelector('.brand-subtitle')?.textContent).toBe('Acme Corporate');

    cockpit.headline = 'Front Office';
    await cockpit.updateComplete;
    expect(brand()).toBe('Front Office');
    expect(cockpit.getAttribute('title')).toBeNull();

    expect({
      search: cockpit.search,
      collapsibleGroups: cockpit.collapsibleGroups,
      recentCount: cockpit.recentCount,
      taskbar: cockpit.taskbar,
      user: cockpit.user,
      groupDisplay: cockpit.groupDisplay,
    }).toEqual({
      search: 'auto',
      collapsibleGroups: 'auto',
      recentCount: 5,
      taskbar: false,
      user: null,
      groupDisplay: 'sections',
    });
  });

  it('the attributes: headline, search, recent-count, taskbar', async () => {
    const cockpit = await mount((element) => {
      element.items = ITEMS;
      element.setAttribute('headline', 'Office');
      element.setAttribute('search', 'never');
      element.setAttribute('recent-count', '3');
      element.setAttribute('taskbar', '');
    });

    expect([cockpit.headline, cockpit.search, cockpit.recentCount, cockpit.taskbar]).toEqual([
      'Office',
      'never',
      3,
      true,
    ]);
  });

  it('badges: after a card\'s title, after a tab\'s; in the rail a dot on the icon, the label in its name', async () => {
    const badged = ITEMS.map((item) =>
      item.id === 'two' ? { ...item, badge: { text: '3', tone: 'danger' as const, label: '3 unread' } } : item
    );
    const cockpit = await mount((element) => {
      element.startPage = true;
      element.items = badged;
    });
    const root = cockpit.shadowRoot!;

    cockpit.close(cockpit.active);
    await cockpit.updateComplete;
    expect(root.querySelector('.start-page-card-title .badge')?.textContent).toBe('3');

    cockpit.nav = 'top';
    cockpit.items = badged.map((item) => ({ ...item, placement: 'pinned' as const }));
    await cockpit.updateComplete;
    expect(root.querySelector('.tab .badge[data-tone="danger"]')?.textContent).toBe('3');

    cockpit.nav = 'side';
    cockpit.items = badged;
    root.querySelector<HTMLButtonElement>('.footer-toggle')?.click();
    await cockpit.updateComplete;

    const railItem = root.querySelector('.item[aria-label="Two, 3 unread"]');

    expect(railItem?.querySelector('.tile .badge-dot[data-tone="danger"]')).not.toBeNull();
  });

  it('on a phone (narrower than 600px) the topbars are the phone\'s top bar, the others the bottom bar; 600 to 768px the rail', async () => {
    const observers: Array<() => void> = [];
    const original = globalThis.ResizeObserver;
    const width = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth')!;
    let frameWidth = 1024;

    globalThis.ResizeObserver = class {
      constructor(callback: () => void) {
        observers.push(callback);
      }

      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
    } as unknown as typeof ResizeObserver;
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
      configurable: true,
      get(this: HTMLElement) {
        return this.classList.contains('frame') ? frameWidth : 0;
      },
    });

    try {
      const cockpit = await mount((element) => {
        element.items = ITEMS;
      });
      const root = cockpit.shadowRoot!;
      const resize = async (to: number) => {
        frameWidth = to;
        observers.forEach((observer) => observer());
        await cockpit.updateComplete;
      };

      for (const nav of ['side', 'auto', 'bottom'] as const) {
        cockpit.nav = nav;
        await resize(375);
        expect(root.querySelector('.bottombar'), nav).not.toBeNull();
      }

      // The topbars: the phone's top bar (no app header in the app: the cockpit's own, with ☰).
      for (const nav of ['top', 'top-switcher'] as const) {
        cockpit.nav = nav;
        await cockpit.updateComplete;
        expect(root.querySelector('.bottombar'), nav).toBeNull();
        expect(root.querySelector('.phone-bar .phone-bar-menu'), nav).not.toBeNull();
        expect(root.querySelector('.mount')!.getAttribute('data-layout')).toBe('phone-top');
      }

      // An app header in the open app is the bar: it has the ☰ (opening the drawer), the cockpit's own bar is gone.
      customElements.define('test-phone-app-header', createAppHeaderClass());

      const app = cockpit.querySelector(':scope > :not([hidden])')!;
      const header = document.createElement('test-phone-app-header') as HTMLElement & {
        updateComplete: Promise<unknown>;
      };

      app.append(header);
      await cockpit.updateComplete;
      await header.updateComplete;
      expect(root.querySelector('.phone-bar')).toBeNull();

      const menuButton = header.shadowRoot!.querySelector<HTMLButtonElement>('.navigation-button')!;

      expect(menuButton).not.toBeNull();

      // In the navigation's colors: dark by default, the page's with nav-scheme="page".
      const bar = () => header.shadowRoot!.querySelector('.bar')!;

      expect(bar().getAttribute('data-navigation-scheme')).toBe('dark');
      // Over the cockpit's padding: none on top of the app, the header reaching over the sides.
      expect(root.querySelector('.main')!.hasAttribute('data-app-header')).toBe(true);
      expect(header.shadowRoot!.querySelector<HTMLElement>('.header')!.style.marginInline).toBe('-12px');
      cockpit.navScheme = 'page';
      await cockpit.updateComplete;
      await header.updateComplete;
      expect(bar().getAttribute('data-navigation-scheme')).toBe('page');
      menuButton.click();
      await cockpit.updateComplete;
      expect(root.querySelector('.sheet-dialog')?.getAttribute('data-side')).toBe('start');

      // Wider again: the header without ☰; removed: the cockpit's bar is back on a phone.
      await resize(1024);
      await header.updateComplete;
      expect(header.shadowRoot!.querySelector('.navigation-button')).toBeNull();
      expect(bar().hasAttribute('data-navigation-scheme')).toBe(false);
      header.remove();
      await resize(375);
      expect(root.querySelector('.phone-bar')).not.toBeNull();

      cockpit.nav = 'side';
      await resize(700);
      expect(root.querySelector('.bottombar')).toBeNull();
      expect(root.querySelector('.footer-toggle')).toBeNull();

      cockpit.nav = 'auto';
      await cockpit.updateComplete;
      expect(root.querySelector('.bottombar')).not.toBeNull();

      cockpit.nav = 'top';
      await resize(1024);
      expect(root.querySelector('.bottombar')).toBeNull();
      expect(root.querySelector('.top-line')).not.toBeNull();
    } finally {
      globalThis.ResizeObserver = original;
      Object.defineProperty(HTMLElement.prototype, 'offsetWidth', width);
    }
  });

  it('with the bottom bar, menus are bottom sheets; a submenu covers its parent, "Back" first', async () => {
    const chosen: string[] = [];
    const cockpit = await mount((element) => {
      element.startPage = true;
      element.nav = 'bottom';
      element.items = ITEMS.map((item) =>
        item.id === 'two'
          ? {
            ...item,
            menu: [[{
              id: 'scheme',
              label: 'Color scheme',
              detail: 'Light',
              menu: [[{ id: 'dark', label: 'Dark', checked: () => false, onSelect: () => chosen.push('dark') }]],
            }]],
          }
          : item
      );
    });

    cockpit.close(cockpit.active);
    await cockpit.updateComplete;

    const root = cockpit.shadowRoot!;
    const positionerOf = (selector: string) => root.querySelector(selector)!.closest('[data-placement]')!;

    root.querySelector<HTMLButtonElement>('.start-page-card-menu')!.click();
    await cockpit.updateComplete;

    const parent = positionerOf('[data-value="scheme"]');

    expect(parent.hasAttribute('data-bottom-sheet')).toBe(true);
    expect(parent.hasAttribute('data-covered')).toBe(false);

    root.querySelector<HTMLElement>('[data-value="scheme"]')!.click();
    await cockpit.updateComplete;
    await cockpit.updateComplete;

    const child = positionerOf('[data-value="dark"]');

    expect(child.hasAttribute('data-bottom-sheet')).toBe(true);
    expect(parent.hasAttribute('data-covered')).toBe(true);
    expect(child.querySelector('.menu-item')?.classList.contains('menu-back')).toBe(true);
    expect(child.querySelector('.menu-back')?.getAttribute('aria-label')).toBe('Back to Color scheme');

    child.querySelector<HTMLElement>('.menu-back')!.click();
    await cockpit.updateComplete;
    expect(root.querySelector('[data-value="dark"]')).toBeNull();
    expect(parent.hasAttribute('data-covered')).toBe(false);

    root.querySelector<HTMLElement>('[data-value="scheme"]')!.click();
    await cockpit.updateComplete;
    root.querySelector<HTMLElement>('[data-value="dark"]')!.click();
    await cockpit.updateComplete;
    expect(chosen).toEqual(['dark']);
  });

  it('the start page: a card with a menu has a ⋯ button; it and the right click open the menu', async () => {
    const chosen: string[] = [];
    const cockpit = await mount((element) => {
      element.startPage = true;
      element.items = ITEMS.map((item) =>
        item.id === 'two'
          ? { ...item, menu: [[{ id: 'pin', label: 'Pin', onSelect: () => chosen.push('pin') }]] }
          : item
      );
    });

    cockpit.close(cockpit.active);
    await cockpit.updateComplete;

    const root = cockpit.shadowRoot!;
    const buttons = root.querySelectorAll<HTMLButtonElement>('.start-page-card-menu');
    const items = () =>
      [...root.querySelectorAll('.menu-popup--page .menu-item')].map((each) => each.textContent?.trim());

    expect(root.querySelectorAll('.start-page-card')).toHaveLength(2);
    expect(buttons).toHaveLength(1);
    expect(buttons[0]!.getAttribute('aria-label')).toBe('Actions for Two');

    buttons[0]!.click();
    await cockpit.updateComplete;
    expect(buttons[0]!.getAttribute('aria-expanded')).toBe('true');
    root.querySelector<HTMLElement>('.menu-popup--page .menu-item')!.click();
    await cockpit.updateComplete;
    expect(chosen).toEqual(['pin']);
    expect(buttons[0]!.getAttribute('aria-expanded')).toBe('false');

    const card = buttons[0]!.parentElement!.querySelector<HTMLElement>('.start-page-card')!;

    card.dispatchEvent(new MouseEvent('contextmenu', { button: 2, bubbles: true, cancelable: true }));
    await cockpit.updateComplete;
    expect(buttons[0]!.getAttribute('aria-expanded')).toBe('true');
    expect(items()).toEqual(['Pin']);
  });

  it('the topbar: a tab with a menu has a ⋯, it opens its menu by the right click; an item of a two-pane menu has a ⋯ button', async () => {
    const chosen: string[] = [];
    const menu = (id: string) => [[{ id: 'pin', label: 'Pin', onSelect: () => chosen.push(id) }]];
    const cockpit = await mount((element) => {
      element.nav = 'top';
      element.items = [
        { id: 'one', title: 'One', element: 'div', placement: 'pinned', menu: menu('one') },
        { id: 'two', title: 'Two', element: 'div', group: 'G', menu: menu('two') },
      ];
    });
    const root = cockpit.shadowRoot!;
    const tab = [...root.querySelectorAll<HTMLElement>('.top-line .tab')].find((each) =>
      each.textContent?.trim() === 'One'
    )!;

    // Each tab with a menu has the ⋯ (shown on hover).
    expect(root.querySelectorAll('.top-line .tab-menu')).toHaveLength(1);
    expect(tab.parentElement!.querySelector('.tab-menu')?.getAttribute('aria-label')).toBe('Actions for One');

    tab.dispatchEvent(new MouseEvent('contextmenu', { button: 2, bubbles: true, cancelable: true }));
    await cockpit.updateComplete;
    root.querySelector<HTMLElement>('.menu-popup--drop .menu-item[data-value="pin"]')!.click();
    await cockpit.updateComplete;
    expect(chosen).toEqual(['one']);

    root.querySelector<HTMLElement>('[data-panel-entry]')!.click();
    await cockpit.updateComplete;

    const button = root.querySelector<HTMLButtonElement>('.panel-row .panel-item-menu')!;

    expect(button.getAttribute('aria-label')).toBe('Actions for Two');
    button.click();
    await cockpit.updateComplete;
    root.querySelector<HTMLElement>('.panel-row .menu-item[data-value="pin"]')!.click();
    await cockpit.updateComplete;
    expect(chosen).toEqual(['one', 'two']);
  });

  it('a dropdown of the line: an item with a menu has a ⋯; it and Right open the child menu, Left closes it', async () => {
    const chosen: string[] = [];
    const cockpit = await mount((element) => {
      element.nav = 'top';
      element.items = [
        {
          id: 'one',
          title: 'One',
          element: 'div',
          subgroup: 'S',
          menu: [[{ id: 'pin', label: 'Pin', onSelect: () => chosen.push('pin') }]],
        },
        { id: 'two', title: 'Two', element: 'div', subgroup: 'S' },
      ];
    });
    const root = cockpit.shadowRoot!;
    const key = (target: Element, name: string) =>
      target.dispatchEvent(
        new KeyboardEvent('keydown', { key: name, bubbles: true, composed: true, cancelable: true }),
      );

    root.querySelector<HTMLElement>('.tab--menu')!.click();
    await cockpit.updateComplete;

    const dots = root.querySelectorAll<HTMLElement>('.menu-popup--drop .menu-item-menu');

    expect(dots).toHaveLength(1);

    dots[0]!.click();
    await cockpit.updateComplete;
    await cockpit.updateComplete;

    const child = () => root.querySelector<HTMLElement>('[data-child] .menu-popup');

    expect(child()?.textContent?.trim()).toBe('Pin');
    expect(cockpit.active).toBe('one');

    key(child()!, 'ArrowLeft');
    await cockpit.updateComplete;
    expect(child()).toBeNull();
    expect(root.querySelector('.menu-popup--drop')).not.toBeNull();

    const dropdown = root.querySelector<HTMLElement>('.menu-popup--drop')!;

    key(dropdown, 'Home');
    await cockpit.updateComplete;
    key(dropdown, 'ArrowRight');
    await cockpit.updateComplete;
    await cockpit.updateComplete;
    root.querySelector<HTMLElement>('[data-child] .menu-item')!.click();
    await cockpit.updateComplete;
    expect(chosen).toEqual(['pin']);
    expect(child()).toBeNull();
  });
});
