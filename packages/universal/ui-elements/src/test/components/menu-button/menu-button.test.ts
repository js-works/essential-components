import { describe, expect, it, vi } from 'vitest';

import { MenuButtonElement } from '../../../main/index.js';

customElements.define('plain-menu-button', class extends MenuButtonElement {});

function mount(html: string): MenuButtonElement {
  document.body.innerHTML = html;

  return document.body.firstElementChild as MenuButtonElement;
}

describe('MenuButtonElement', () => {
  it('opens its menu and calls the chosen item\'s onSelect', () => {
    const field = mount('<plain-menu-button>Actions</plain-menu-button>');
    const edit = vi.fn();
    const button = field.shadowRoot!.querySelector<HTMLButtonElement>('.button')!;

    field.items = [{ label: 'Edit', onSelect: edit }, { label: 'Delete', danger: true }];

    expect(button.getAttribute('aria-haspopup')).toBe('menu');
    expect(button.getAttribute('aria-expanded')).toBe('false');

    button.click();
    expect(button.getAttribute('aria-expanded')).toBe('true');

    const items = [...field.shadowRoot!.querySelectorAll<HTMLElement>('[role="menuitem"]')];

    expect(items.map((item) => item.textContent)).toEqual(['Edit', 'Delete']);

    items[0]!.click();

    expect(edit).toHaveBeenCalledTimes(1);
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });

  it('has the button\'s variant, size and disabled, and a placement', () => {
    const field = mount('<plain-menu-button variant="nonsense"></plain-menu-button>');
    const button = field.shadowRoot!.querySelector<HTMLButtonElement>('.button')!;

    expect(field.variant).toBe('secondary');
    expect(field.size).toBe('medium');
    expect(field.placement).toBe('bottom-start');
    expect(() => {
      field.placement = 'left' as never;
    }).toThrow(RangeError);

    field.placement = 'bottom-end';
    expect(field.getAttribute('placement')).toBe('bottom-end');

    field.disabled = true;
    expect(button.disabled).toBe(true);
  });

  it('opens nothing while disabled, also from a click on its content', () => {
    const field = mount('<plain-menu-button disabled><span>Actions</span></plain-menu-button>');
    const listener = vi.fn();

    field.items = [{ label: 'Edit' }];
    field.addEventListener('click', listener);
    field.querySelector('span')!.click();

    expect(listener).not.toHaveBeenCalled();
    expect(field.shadowRoot!.querySelector('.button')!.getAttribute('aria-expanded')).toBe('false');
  });
});
