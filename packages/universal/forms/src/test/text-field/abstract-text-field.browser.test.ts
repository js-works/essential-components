import { afterEach, describe, expect, it } from 'vitest';

import { AbstractTextField } from '../../main/index.js';

class BrowserTextField extends AbstractTextField {}

customElements.define('browser-text-field', BrowserTextField);

afterEach(() => {
  document.body.replaceChildren();
});

function mountForm(html: string): { form: HTMLFormElement; field: AbstractTextField } {
  document.body.innerHTML = `<form>${html}</form>`;

  const form = document.querySelector('form')!;

  return { form, field: form.querySelector<AbstractTextField>('browser-text-field')! };
}

const errorOf = (field: AbstractTextField) => field.shadowRoot!.querySelector<HTMLElement>('[part="error"]')!;

describe('AbstractTextField in a form', () => {
  it('submits its value under its name', () => {
    const { form, field } = mountForm('<browser-text-field name="city" value="Berlin"></browser-text-field>');

    expect(new FormData(form).get('city')).toBe('Berlin');

    field.value = 'Paris';
    expect(new FormData(form).get('city')).toBe('Paris');
    expect(field.form).toBe(form);
  });

  it('stops an invalid form\'s submit, shows its message and takes the focus', () => {
    const { form, field } = mountForm('<browser-text-field name="city" required></browser-text-field>');
    let submitted = false;

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      submitted = true;
    });

    expect(field.checkValidity()).toBe(false);
    expect(errorOf(field).hidden).toBe(true);
    expect(field.validity.valueMissing).toBe(true);

    form.requestSubmit();

    expect(submitted).toBe(false);
    expect(errorOf(field).hidden).toBe(false);
    expect(document.activeElement).toBe(field);

    field.value = 'Rome';
    form.requestSubmit();
    expect(submitted).toBe(true);
  });

  it('follows the form\'s reset and a disabled fieldset', () => {
    document.body.innerHTML =
      '<form><fieldset><browser-text-field name="city" value="Berlin"></browser-text-field></fieldset></form>';

    const form = document.querySelector('form')!;
    const field = form.querySelector<AbstractTextField>('browser-text-field')!;

    field.value = 'Paris';
    form.reset();
    expect(field.value).toBe('Berlin');

    form.querySelector('fieldset')!.disabled = true;
    expect(field.shadowRoot!.querySelector('input')!.disabled).toBe(true);
    expect(new FormData(form).has('city')).toBe(false);
  });
});
