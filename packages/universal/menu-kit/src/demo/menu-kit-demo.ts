import type { Menu, MenuHandle, MenuPlacement, MenuState } from '../main/index.js';
import { createMenu } from '../main/index.js';
import './demo.css';

export { MenuKitDemo };

// An item of the demo's menus: the client's own type (the menu does not look into it).
type Entry = {
  id: string;
  label: string;
  // A line before the item's group, when it changes.
  group?: string;
  kind?: 'check' | 'radio';
  shortcut?: string;
  disabled?: boolean;
  danger?: boolean;
  submenu?: boolean;
};

const CHECK_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5l10 -10"/></svg>';

const CHEVRON_RIGHT_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6l-6 6"/></svg>';

const DOTS_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v.01M12 12v.01M12 19v.01"/></svg>';

// The whole demo of menu-kit, as a light DOM custom element without attributes, so a page can show it alone
// (index.html) or together with the demos of other components. Exported and not registered: the page registers it
// under a tag name of its choice. The buttons, the popups and their items are the demo's (`renderMenu`, `demo.css`);
// the menus do the rest. What is chosen is logged below.
class MenuKitDemo extends HTMLElement {
  #menus: Menu<Entry>[] = [];
  #density = 'normal';
  #checks = new Set(['grid']);

  connectedCallback(): void {
    if (this.#menus.length === 0) {
      this.#render();
    }
  }

  disconnectedCallback(): void {
    for (const menu of this.#menus) {
      menu.destroy();
    }

    this.#menus = [];
  }

  #render(): void {
    this.innerHTML = `
  <div class="menu-kit-demo ui-stack">
    <div class="menu-kit-demo__examples">
      <section class="menu-kit-demo__example">
        <h3 class="ui-label">A menu button</h3>
        <button class="ui-button" type="button" data-trigger="actions">Actions</button>
        <p class="ui-note">Groups, a disabled item, shortcuts. ↓ or ↑ on the button, typing, Escape, Tab.</p>
      </section>
      <section class="menu-kit-demo__example">
        <h3 class="ui-label">Check and radio items</h3>
        <button class="ui-button" type="button" data-trigger="view">View</button>
        <p class="ui-note">They keep the menu open (<code>keepOpen</code>); the demo keeps their state.</p>
      </section>
      <section class="menu-kit-demo__example">
        <h3 class="ui-label">A submenu</h3>
        <button class="ui-button" type="button" data-trigger="share">Share</button>
        <p class="ui-note">→, Enter or a click opens it, ← or Escape closes it; a choice closes both.</p>
      </section>
      <section class="menu-kit-demo__example">
        <h3 class="ui-label">At the end</h3>
        <button class="ui-button menu-kit-demo__icon-button" type="button" aria-label="More" data-trigger="more">${DOTS_ICON}</button>
        <p class="ui-note"><code>placement: 'bottom-end'</code>.</p>
      </section>
    </div>
    <section class="menu-kit-demo__example">
      <h3 class="ui-label">A context menu</h3>
      <div class="menu-kit-demo__area" tabindex="0" data-area>Right click here, or focus it and press the context menu key or Shift+F10.</div>
      <p class="ui-note"><code>openAt(x, y)</code>: at the pointer, from the keyboard at the area's corner.</p>
    </section>
    <output class="ui-result" data-log>–</output>
  </div>`;

    const log = this.querySelector<HTMLOutputElement>('[data-log]')!;
    const chosen = (entry: Entry) => {
      log.textContent = `Chosen: ${entry.label}`;
    };

    this.#menu(this.#trigger('actions'), {
      items: [
        { id: 'edit', label: 'Edit', shortcut: 'E' },
        { id: 'duplicate', label: 'Duplicate', shortcut: 'D' },
        { id: 'rename', label: 'Rename' },
        { id: 'archive', label: 'Archive', group: 'more', disabled: true },
        { id: 'move', label: 'Move to…', group: 'more' },
        { id: 'delete', label: 'Delete', group: 'danger', danger: true },
      ],
      onSelect: chosen,
    });

    const view = this.#menu(this.#trigger('view'), {
      items: this.#viewItems(),
      keepOpen: (entry) => entry.kind !== undefined,
      isChecked: (entry) => (entry.kind === 'radio' ? entry.id === this.#density : this.#checks.has(entry.id)),
      onSelect: (entry) => {
        if (entry.kind === 'radio') {
          this.#density = entry.id;
        } else if (this.#checks.has(entry.id)) {
          this.#checks.delete(entry.id);
        } else {
          this.#checks.add(entry.id);
        }

        view.update({ items: this.#viewItems() });
        log.textContent = `Density: ${this.#density}; shown: ${[...this.#checks].join(', ') || 'nothing'}`;
      },
    });

    // The submenu first: the parent's `submenu` returns it.
    const share = this.#menu(this.#trigger('share'), {
      items: [
        { id: 'link', label: 'Copy link' },
        { id: 'email', label: 'Send by email' },
        { id: 'export', label: 'Export as', group: 'export', submenu: true },
      ],
      submenu: (entry) => (entry.submenu === true ? exportMenu : undefined),
      onSelect: chosen,
    });

    const exportMenu = this.#menu(undefined, {
      parent: share,
      items: [
        { id: 'pdf', label: 'PDF' },
        { id: 'csv', label: 'CSV' },
        { id: 'xlsx', label: 'Excel' },
      ],
      onSelect: chosen,
    });

    this.#menu(this.#trigger('more'), {
      placement: 'bottom-end',
      items: [
        { id: 'settings', label: 'Settings' },
        { id: 'help', label: 'Help' },
        { id: 'about', label: 'About' },
      ],
      onSelect: chosen,
    });

    const area = this.querySelector<HTMLElement>('[data-area]')!;

    const context = this.#menu(undefined, {
      items: [
        { id: 'cut', label: 'Cut', shortcut: 'Ctrl X' },
        { id: 'copy', label: 'Copy', shortcut: 'Ctrl C' },
        { id: 'paste', label: 'Paste', shortcut: 'Ctrl V', disabled: true },
        { id: 'select', label: 'Select all', group: 'select', shortcut: 'Ctrl A' },
      ],
      returnFocus: () => area,
      onSelect: chosen,
    });

    area.addEventListener('contextmenu', (event) => {
      event.preventDefault();

      // The ContextMenu key fires it too, without a pointer position: at the area's corner, at the first item.
      if (event.button === 2) {
        context.openAt(event.clientX, event.clientY);
      } else {
        const box = area.getBoundingClientRect();

        context.openAt(box.left + 8, box.top + 8, 'first');
      }
    });

    area.addEventListener('keydown', (event) => {
      if (event.key === 'F10' && event.shiftKey) {
        event.preventDefault();

        const box = area.getBoundingClientRect();

        context.openAt(box.left + 8, box.top + 8, 'first');
      }
    });
  }

  #trigger(name: string): HTMLElement {
    return this.querySelector<HTMLElement>(`[data-trigger="${name}"]`)!;
  }

  // A menu of the demo: its popup after the menus' (a submenu's is not inside its parent's: its keys and clicks would
  // reach the parent), rendered by a subscription, so `menu` is there when the handlers are made.
  #menu(
    trigger: HTMLElement | undefined,
    settings: {
      items: readonly Entry[];
      onSelect: (entry: Entry) => void;
      keepOpen?: (entry: Entry) => boolean;
      submenu?: (entry: Entry) => MenuHandle | undefined;
      placement?: MenuPlacement;
      returnFocus?: () => HTMLElement | null;
      parent?: MenuHandle;
      isChecked?: (entry: Entry) => boolean;
    },
  ): Menu<Entry> {
    const { isChecked = () => false, ...menuSettings } = settings;
    const popup = document.createElement('div');

    popup.className = 'menu-kit-demo__popup';
    this.querySelector('.menu-kit-demo')!.append(popup);

    const menu = createMenu<Entry>({
      ...menuSettings,
      ...(trigger === undefined ? {} : { triggerElement: trigger }),
      popupContainer: popup,
      getLabel: (entry) => entry.label,
      isDisabled: (entry) => entry.disabled === true,
    });

    popup.addEventListener('pointerleave', () => menu.highlight(-1));
    menu.subscribe((state) => renderMenu(popup, state, menu, isChecked));
    renderMenu(popup, menu.state, menu, isChecked);
    this.#menus.push(menu);

    return menu;
  }

  #viewItems(): Entry[] {
    return [
      ...['compact', 'normal', 'comfortable'].map((id): Entry => ({
        id,
        label: id[0]!.toUpperCase() + id.slice(1),
        group: 'density',
        kind: 'radio',
      })),
      { id: 'grid', label: 'Show grid', group: 'show', kind: 'check' },
      { id: 'totals', label: 'Show totals', group: 'show', kind: 'check' },
    ];
  }
}

// The client's rendering: an element per item with the menu's id, its role, the highlight, a line between groups.
function renderMenu(
  popup: HTMLElement,
  state: MenuState<Entry>,
  menu: Menu<Entry>,
  isChecked: (entry: Entry) => boolean,
): void {
  const children: HTMLElement[] = [];

  state.items.forEach((entry, index) => {
    if (index > 0 && entry.group !== state.items[index - 1]!.group) {
      children.push(element('div', 'menu-kit-demo__separator', { role: 'separator' }));
    }

    const role = entry.kind === 'check' ? 'menuitemcheckbox' : entry.kind === 'radio' ? 'menuitemradio' : 'menuitem';
    const item = element('div', 'menu-kit-demo__item', { id: state.itemId(index), role });
    const check = element('span', 'menu-kit-demo__check', { 'aria-hidden': 'true' });
    const label = element('span', 'menu-kit-demo__label', {});
    const end = element('span', 'menu-kit-demo__end', { 'aria-hidden': 'true' });

    label.textContent = entry.label;
    item.toggleAttribute('data-active', index === state.activeIndex);
    item.toggleAttribute('data-danger', entry.danger === true);

    if (entry.kind !== undefined) {
      const checked = isChecked(entry);

      item.setAttribute('aria-checked', String(checked));
      check.innerHTML = checked ? CHECK_ICON : '';
    }

    if (entry.submenu === true) {
      item.setAttribute('aria-haspopup', 'menu');
      item.setAttribute('aria-expanded', String(state.submenuIndex === index));
      end.innerHTML = CHEVRON_RIGHT_ICON;
    } else {
      end.textContent = entry.shortcut ?? '';
    }

    if (state.isDisabled(entry)) {
      item.setAttribute('aria-disabled', 'true');
    }

    item.append(check, label, end);
    item.addEventListener('pointermove', () => menu.highlight(index));
    item.addEventListener('click', () => menu.select(index));
    children.push(item);
  });

  popup.replaceChildren(...children);
}

function element(tag: string, className: string, attributes: Record<string, string>): HTMLElement {
  const result = document.createElement(tag);

  result.className = className;

  for (const [name, value] of Object.entries(attributes)) {
    result.setAttribute(name, value);
  }

  return result;
}
