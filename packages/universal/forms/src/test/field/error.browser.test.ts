import { afterEach, describe, expect, it } from 'vitest';

import { TextFieldElement } from '../../main/index.js';

customElements.define('browser-error-text-field', class extends TextFieldElement {});

afterEach(() => {
  document.body.replaceChildren();
});

describe('the error of a field in a form', () => {
  it('is a custom error that stops the submit, until it is cleared', () => {
    document.body.innerHTML =
      '<form><browser-error-text-field name="name" value="Jane"></browser-error-text-field></form>';

    const form = document.querySelector('form')!;
    const field = form.querySelector<TextFieldElement>('browser-error-text-field')!;
    let submits = 0;

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      submits++;
    });

    field.error = 'Taken already.';
    form.requestSubmit();

    expect(field.validity.customError).toBe(true);
    expect(submits).toBe(0);

    field.error = '';
    form.requestSubmit();

    expect(field.validity.valid).toBe(true);
    expect(submits).toBe(1);
  });
});
