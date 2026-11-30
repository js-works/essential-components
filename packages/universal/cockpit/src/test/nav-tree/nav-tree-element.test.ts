import { describe, expect, it, vi } from 'vitest';

import type { NavTreeClassConfig, NavTreeItem, NavTreeElement as PublicNavTreeElement } from '../../main/index.js';
import { createNavTreeClass } from '../../main/nav-tree/create-nav-tree-class.js';

// The element as Lit has it: its `updateComplete` (not in the public type).
type NavTreeElement = PublicNavTreeElement & { readonly updateComplete: Promise<boolean> };

let tags = 0;

const ITEMS: readonly NavTreeItem[] = [
  { id: 'home', title: 'Home', href: '/home' },
  { id: 'ledger', title: 'General Ledger', href: '/ledger', group: 'Finance', subgroup: 'Accounting' },
  { id: 'budget', title: 'Budget', href: '/budget', group: 'Finance', description: 'Plan the budget' },
  { id: 'people', title: 'People', href: '/people', group: 'HR' },
];

async function mount(
  setup: (tree: NavTreeElement) => void = () => {},
  config: NavTreeClassConfig = {},
): Promise<NavTreeElement> {
  const tag = `test-nav-tree-${++tags}`;

  customElements.define(tag, createNavTreeClass(config));

  const tree = document.createElement(tag) as NavTreeElement;

  tree.items = ITEMS;
  setup(tree);
  document.body.append(tree);
  await tree.updateComplete;

  return tree;
}

const shadow = (tree: NavTreeElement) => tree.shadowRoot!;
const text = (element: Element | null | undefined) => element?.textContent?.replace(/\s+/g, ' ').trim();
const link = (tree: NavTreeElement, id: string) =>
  [...shadow(tree).querySelectorAll<HTMLAnchorElement>('a.item')].find((each) =>
    each.getAttribute('href') === `/${id}`
  )!;

describe('the nav tree', () => {
  it('the groups as headings, the items without a group first, the folders with their count', async () => {
    const tree = await mount();

    expect([...shadow(tree).querySelectorAll('.section-label')].map(text)).toEqual(['Finance', 'HR']);
    expect(text(shadow(tree).querySelector('.subgroup-trigger'))).toBe('Accounting 1');
    expect([...shadow(tree).querySelectorAll('a.item')].map(text)).toEqual([
      'Home',
      'Budget',
      'General Ledger',
      'People',
    ]);
    expect(link(tree, 'budget').title).toBe('Plan the budget');
  });

  it('the active item and the marked ones', async () => {
    const tree = await mount((element) => {
      element.active = 'ledger';
      element.marked = ['people'];
    });

    expect(link(tree, 'ledger').getAttribute('aria-current')).toBe('page');
    expect(link(tree, 'home').hasAttribute('aria-current')).toBe(false);
    expect(link(tree, 'people').querySelector('.dot')).not.toBeNull();
    expect(link(tree, 'home').querySelector('.dot')).toBeNull();
  });

  it('a badge at the end of a row: plain text, a pill in its tone, a dot; a label in place of the text', async () => {
    const tree = await mount((element) => {
      element.items = ITEMS.map((item) =>
        item.id === 'home'
          ? { ...item, badge: { text: '12' } }
          : item.id === 'budget'
          ? { ...item, badge: { text: '3', tone: 'danger', label: '3 overdue' } }
          : item.id === 'people'
          ? { ...item, badge: { tone: 'info' } }
          : item
      );
    });
    const badgeOf = (id: string) => link(tree, id).querySelector<HTMLElement>('.badge');

    expect(badgeOf('home')?.dataset['tone']).toBe('neutral');
    expect(badgeOf('home')?.textContent).toBe('12');
    expect(badgeOf('home')?.hasAttribute('aria-hidden')).toBe(false);
    expect(badgeOf('budget')?.dataset['tone']).toBe('danger');
    expect(badgeOf('budget')?.getAttribute('aria-hidden')).toBe('true');
    expect(text(link(tree, 'budget').querySelector('.badge-label'))).toBe('3 overdue');
    expect(badgeOf('people')?.hasAttribute('data-dot')).toBe(true);
    expect(badgeOf('ledger')).toBeNull();
  });

  it('inline menu items: buttons before the ⋯ (at most two, with an icon); the ⋯ gone when every item is one', async () => {
    const chosen: string[] = [];
    const ICON = '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>';
    const action = (id: string, inline = true) => ({
      id,
      label: id,
      icon: ICON,
      inline,
      onSelect: () => chosen.push(id),
    });
    const tree = await mount((element) => {
      element.items = ITEMS.map((item) =>
        item.id === 'home'
          ? { ...item, menu: [[action('a'), action('b'), action('c'), action('plain', false)]] }
          : item.id === 'budget'
          ? { ...item, menu: [[action('only')]] }
          : item
      );
    });
    const row = (id: string) => link(tree, id).closest('.row')!;
    const buttons = (id: string) => [...row(id).querySelectorAll<HTMLButtonElement>('.row-action')];

    expect(buttons('home').map((button) => button.getAttribute('aria-label'))).toEqual(['a', 'b']);
    expect(row('home').getAttribute('data-buttons')).toBe('3');
    expect(row('home').querySelector<HTMLButtonElement>('.row-menu')!.hidden).toBe(false);
    expect(buttons('home')[0]!.tabIndex).toBe(-1);

    buttons('home')[1]!.click();
    expect(chosen).toEqual(['b']);

    expect(buttons('budget')).toHaveLength(1);
    expect(row('budget').querySelector<HTMLButtonElement>('.row-menu')!.hidden).toBe(true);
    expect(row('budget').getAttribute('data-buttons')).toBe('1');
  });

  it('a plain click fires `navigate`; canceled, the link is not followed', async () => {
    const tree = await mount();
    const navigate = vi.fn((event: Event) => event.preventDefault());

    tree.addEventListener('navigate', navigate);

    const click = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 });

    link(tree, 'budget').dispatchEvent(click);
    expect((navigate.mock.calls[0]?.[0] as CustomEvent).detail).toEqual({ id: 'budget', href: '/budget' });
    expect(click.defaultPrevented).toBe(true);

    // With a modifier (a new tab): the browser's.
    link(tree, 'budget').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }));
    expect(navigate).toHaveBeenCalledTimes(1);
  });

  it('a folder opens and closes; nothing is remembered (a new tree has it open again)', async () => {
    localStorage.clear();

    const tree = await mount();
    const trigger = shadow(tree).querySelector<HTMLButtonElement>('.subgroup-trigger')!;

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    trigger.click();
    await tree.updateComplete;
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(localStorage.length).toBe(0);

    const again = await mount();

    expect(shadow(again).querySelector('.subgroup-trigger')?.getAttribute('aria-expanded')).toBe('true');
  });

  it('collapsible groups: toggles with a count, "Other" for the items without a group', async () => {
    const tree = await mount((element) => {
      element.collapsibleGroups = true;
    });

    expect([...shadow(tree).querySelectorAll('.group-trigger')].map(text)).toEqual(['Other 1', 'Finance 2', 'HR 1']);

    const hr = shadow(tree).querySelectorAll<HTMLButtonElement>('.group-trigger')[2]!;

    hr.click();
    await tree.updateComplete;
    expect(hr.getAttribute('aria-expanded')).toBe('false');
    // Closed: the items slide shut, not reachable (`inert`).
    expect(hr.nextElementSibling?.hasAttribute('data-open')).toBe(false);
    expect(hr.nextElementSibling?.hasAttribute('inert')).toBe(true);
  });

  it('one group at a time: the select on top, the chosen group following the active item', async () => {
    const tree = await mount((element) => {
      element.groupDisplay = 'select';
      element.active = 'people';
    });
    const select = shadow(tree).querySelector<HTMLButtonElement>('.group-select')!;

    expect(text(select)).toBe('HR 1');
    expect([...shadow(tree).querySelectorAll('a.item')].map(text)).toEqual(['People']);
    expect(shadow(tree).querySelector('.section-label')).toBeNull();
    expect([...shadow(tree).querySelectorAll('.select-item')].map(text)).toEqual(['Other 1', 'Finance 2', 'HR 1']);

    tree.active = 'budget';
    await tree.updateComplete;
    expect(text(shadow(tree).querySelector('.group-select'))).toBe('Finance 2');
  });

  it('the slots top and bottom: their room only with content; the list scrolls between them, the select above it', async () => {
    const tree = await mount((element) => {
      element.innerHTML = '<input slot="top" type="search"><a slot="bottom" href="/help">Help</a>';
      element.groupDisplay = 'select';
    });

    await new Promise((resolve) => setTimeout(resolve));
    await tree.updateComplete;

    const layout = shadow(tree).querySelector('.layout')!;
    // The select's list is a popover (the top layer): not a part of the column.
    const parts = [...layout.children].map((child) => child.className).filter((name) => name !== 'select-positioner');

    expect(parts).toEqual(['top', 'group-select', 'scroll', 'bottom']);
    expect(shadow(tree).querySelector<HTMLElement>('.top')!.hidden).toBe(false);
    expect(shadow(tree).querySelector<HTMLElement>('.bottom')!.hidden).toBe(false);

    tree.innerHTML = '';
    await new Promise((resolve) => setTimeout(resolve));
    await tree.updateComplete;

    expect(shadow(tree).querySelector<HTMLElement>('.top')!.hidden).toBe(true);
    expect(shadow(tree).querySelector<HTMLElement>('.bottom')!.hidden).toBe(true);
  });

  it('Right and Left as in a tree: open, into the items, close, back to the toggle', async () => {
    const tree = await mount();
    const key = (element: HTMLElement, name: string) => {
      element.focus();
      element.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, composed: true }));
    };
    const toggle = shadow(tree).querySelector<HTMLButtonElement>('.subgroup-trigger')!;
    const focused = () => shadow(tree).activeElement;

    expect(toggle.getAttribute('aria-expanded')).toBe('true');

    key(toggle, 'ArrowLeft');
    await tree.updateComplete;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');

    key(toggle, 'ArrowRight');
    await tree.updateComplete;
    expect(toggle.getAttribute('aria-expanded')).toBe('true');

    key(toggle, 'ArrowRight');
    const first = focused() as HTMLElement;

    expect(first.matches('.item')).toBe(true);

    key(first, 'ArrowLeft');
    expect(focused()).toBe(toggle);
  });

  it('in a right-to-left page the other way round', async () => {
    const tree = await mount((element) => {
      element.style.direction = 'rtl';
    });
    const toggle = shadow(tree).querySelector<HTMLButtonElement>('.subgroup-trigger')!;

    toggle.focus();
    toggle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, composed: true }));
    await tree.updateComplete;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  describe('the menus of the rows', () => {
    const withMenus = (onSelect: (id: string) => void) => (tree: NavTreeElement) => {
      tree.items = ITEMS.map((item) =>
        item.id === 'ledger'
          ? { ...item, menu: [[{ id: 'copy', label: 'Copy link', onSelect: () => onSelect('copy') }]] }
          : item
      );
      tree.groups = [{
        name: 'Finance',
        subgroups: [{ name: 'Accounting', menu: [{ label: 'Folder', items: [{ id: 'rename', label: 'Rename' }] }] }],
      }];
    };
    const button = (tree: NavTreeElement, index = 0) =>
      shadow(tree).querySelectorAll<HTMLButtonElement>('.row-menu')[index]!;
    const items = (tree: NavTreeElement) => [...shadow(tree).querySelectorAll('.menu-popup .menu-item')].map(text);

    it('a ⋯ button only on the rows with a menu, no tab stop, labeled by the row', async () => {
      const tree = await mount(withMenus(() => {}));

      expect(shadow(tree).querySelectorAll('.row-menu')).toHaveLength(2);
      expect(button(tree, 1).closest('.row')!.querySelector('a.item')).toBe(link(tree, 'ledger'));
      expect(button(tree, 1).tabIndex).toBe(-1);
      expect(button(tree, 1).getAttribute('aria-label')).toBe('Actions for General Ledger');
      expect(button(tree, 0).getAttribute('aria-label')).toBe('Actions for Accounting');
    });

    it('the button opens the menu; choosing an item calls its onSelect and closes it', async () => {
      const onSelect = vi.fn();
      const tree = await mount(withMenus(onSelect));

      button(tree, 1).click();
      await tree.updateComplete;
      expect(button(tree, 1).getAttribute('aria-expanded')).toBe('true');
      expect(items(tree)).toEqual(['Copy link']);

      shadow(tree).querySelector<HTMLElement>('.menu-popup .menu-item')!.click();
      await tree.updateComplete;
      expect(onSelect).toHaveBeenCalledWith('copy');
      expect(shadow(tree).querySelector('.menu-popup')).toBeNull();
    });

    it('the right click and the ContextMenu key open it, from the keyboard at its first item', async () => {
      const tree = await mount(withMenus(() => {}));
      const toggle = shadow(tree).querySelector<HTMLButtonElement>('.subgroup-trigger')!;

      toggle.dispatchEvent(new MouseEvent('contextmenu', { button: 2, bubbles: true, cancelable: true }));
      await tree.updateComplete;
      expect(items(tree)).toEqual(['Rename']);
      expect(text(shadow(tree).querySelector('.menu-group-label'))).toBe('Folder');

      shadow(tree).querySelector<HTMLElement>('.menu-popup')!.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      );
      await tree.updateComplete;
      expect(shadow(tree).activeElement).toBe(toggle);

      link(tree, 'ledger').dispatchEvent(new KeyboardEvent('keydown', { key: 'ContextMenu', bubbles: true }));
      await tree.updateComplete;
      await tree.updateComplete;
      expect(items(tree)).toEqual(['Copy link']);
      expect(shadow(tree).querySelector('.menu-popup [data-highlighted]')).not.toBeNull();
    });

    it('Right and Left still move between a folder with a menu and its items', async () => {
      const tree = await mount(withMenus(() => {}));
      const toggle = shadow(tree).querySelector<HTMLButtonElement>('.subgroup-trigger')!;

      toggle.focus();
      toggle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, composed: true }));
      expect(shadow(tree).activeElement).toBe(link(tree, 'ledger'));

      link(tree, 'ledger').dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, composed: true }),
      );
      expect(shadow(tree).activeElement).toBe(toggle);
    });
  });
});
