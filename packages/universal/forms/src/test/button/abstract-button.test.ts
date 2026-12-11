import { describe, expect, it, vi } from 'vitest';

import { AbstractButton } from '../../main/index.js';

class PlainButton extends AbstractButton {}

customElements.define('plain-button', PlainButton);

function mount(html: string): AbstractButton {
  document.body.innerHTML = html;

  return document.body.firstElementChild as AbstractButton;
}

const inner = (button: AbstractButton) => button.shadowRoot!.querySelector('button')!;

describe('AbstractButton', () => {
  it('shows its content in a native button of type `button`', () => {
    const button = mount('<plain-button>Save</plain-button>');

    expect(inner(button).type).toBe('button');
    expect(inner(button).querySelector('slot')).not.toBeNull();
    expect(button.textContent).toBe('Save');
  });

  it('has the defaults for a missing or invalid attribute', () => {
    const button = mount('<plain-button type="x" variant="loud"></plain-button>');

    expect(button.type).toBe('submit');
    expect(button.variant).toBe('secondary');
    expect(button.size).toBe('medium');
  });

  it('reflects its properties, and throws on an invalid value', () => {
    const button = mount('<plain-button></plain-button>');

    button.type = 'reset';
    button.variant = 'danger';
    button.size = 'small';

    expect(button.getAttribute('type')).toBe('reset');
    expect(button.getAttribute('variant')).toBe('danger');
    expect(button.getAttribute('size')).toBe('small');
    expect(() => {
      button.variant = 'loud' as 'primary';
    }).toThrow(RangeError);
  });

  it('disables its native button, also in a disabled fieldset', () => {
    const button = mount('<plain-button disabled></plain-button>');

    expect(inner(button).disabled).toBe(true);

    button.disabled = false;
    expect(inner(button).disabled).toBe(false);

    button.formDisabledCallback(true);
    expect(inner(button).disabled).toBe(true);
  });

  it('fires no click while disabled', () => {
    const button = mount('<plain-button disabled>Save</plain-button>');
    const listener = vi.fn();

    button.addEventListener('click', listener);
    button.click();
    expect(listener).not.toHaveBeenCalled();

    button.disabled = false;
    button.click();
    expect(listener).toHaveBeenCalledOnce();
  });
});
