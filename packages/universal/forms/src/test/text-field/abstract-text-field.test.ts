import { describe, expect, it, vi } from 'vitest';

import type { I18nAdapter } from '../../main/index.js';
import { AbstractTextField } from '../../main/index.js';

// One subclass without an adapter, one with a German one that follows a language switch.
class PlainTextField extends AbstractTextField {}

customElements.define('plain-text-field', PlainTextField);

let language = 'en-US';
const languageListeners = new Set<() => void>();

const GERMAN: Record<string, string> = {
  valueMissing: 'Bitte füllen Sie dieses Feld aus.',
};

const adapter: I18nAdapter = {
  currentLocale: () => language,
  translate: (namespace, key, _params, locale) =>
    namespace === 'forms' && locale === 'de-DE' ? GERMAN[key] ?? null : null,
  onChange: (listener) => {
    languageListeners.add(listener);

    return () => languageListeners.delete(listener);
  },
};

class TranslatedTextField extends AbstractTextField {
  constructor() {
    super(adapter);
  }
}

customElements.define('translated-text-field', TranslatedTextField);

function mount(html: string): AbstractTextField {
  document.body.innerHTML = html;

  return document.body.firstElementChild as AbstractTextField;
}

const part = (field: AbstractTextField, name: string) =>
  field.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`)!;

const input = (field: AbstractTextField) => part(field, 'input') as HTMLInputElement;

function type(field: AbstractTextField, value: string): void {
  input(field).value = value;
  input(field).dispatchEvent(new Event('input', { bubbles: true, composed: true }));
}

const blur = (field: AbstractTextField) => input(field).dispatchEvent(new FocusEvent('blur'));

describe('AbstractTextField', () => {
  it('cannot be constructed without a subclass in TypeScript', () => {
    // @ts-expect-error: the class is abstract (the host subclasses it).
    expect(() => new AbstractTextField()).toThrow();
  });

  it('renders the label, the required mark, the description and the placeholder from its attributes', () => {
    const field = mount(
      '<plain-text-field label="Name" description="As in the passport" placeholder="Jane Doe" required></plain-text-field>',
    );

    expect(part(field, 'label').textContent).toBe('Name*');
    expect(part(field, 'label').hidden).toBe(false);
    expect(part(field, 'description').textContent).toBe('As in the passport');
    expect(input(field).placeholder).toBe('Jane Doe');
    expect(input(field).getAttribute('aria-required')).toBe('true');
    expect(input(field).getAttribute('aria-describedby')).toBe('description');
  });

  it('hides an empty label and description', () => {
    const field = mount('<plain-text-field></plain-text-field>');

    expect(part(field, 'label').hidden).toBe(true);
    expect(part(field, 'description').hidden).toBe(true);
    expect(input(field).hasAttribute('aria-describedby')).toBe(false);
  });

  it('takes its value from the attribute until it is set or typed', () => {
    const field = mount('<plain-text-field value="a"></plain-text-field>');

    expect(field.value).toBe('a');
    expect(input(field).value).toBe('a');

    field.setAttribute('value', 'b');
    expect(field.value).toBe('b');

    type(field, 'typed');
    field.setAttribute('value', 'c');
    expect(field.value).toBe('typed');
    expect(field.defaultValue).toBe('c');
  });

  it('resets to its default value, and forgets its message', () => {
    const field = mount('<plain-text-field value="start" required></plain-text-field>');

    type(field, '');
    blur(field);
    expect(part(field, 'error').hidden).toBe(false);

    field.formResetCallback();
    expect(field.value).toBe('start');
    expect(part(field, 'error').hidden).toBe(true);

    field.setAttribute('value', 'new default');
    expect(field.value).toBe('new default');
  });

  it('fires `change` out of its shadow root', () => {
    const field = mount('<plain-text-field></plain-text-field>');
    const listener = vi.fn();

    field.addEventListener('change', listener);
    input(field).dispatchEvent(new Event('change'));

    expect(listener).toHaveBeenCalledOnce();
  });

  it('shows nothing while untouched, marks an invalid change at once, and shows its message on blur', () => {
    const field = mount('<plain-text-field required></plain-text-field>');

    expect(field.validationMessage).toBe('Please fill in this field.');
    expect(input(field).hasAttribute('aria-invalid')).toBe(false);

    blur(field);
    expect(part(field, 'error').hidden).toBe(true);

    type(field, 'x');
    type(field, '');
    expect(input(field).getAttribute('aria-invalid')).toBe('true');
    expect(part(field, 'error').hidden).toBe(true);

    blur(field);
    expect(part(field, 'error').hidden).toBe(false);
    expect(part(field, 'error').textContent).toBe('Please fill in this field.');
    expect(input(field).getAttribute('aria-describedby')).toBe('error');

    type(field, 'ok');
    expect(part(field, 'error').hidden).toBe(true);
    expect(input(field).hasAttribute('aria-invalid')).toBe(false);
  });

  it('shows its message on `invalid` (a submit), not on `checkValidity()`', () => {
    const field = mount('<plain-text-field required></plain-text-field>');
    const event = new Event('invalid', { cancelable: true });

    field.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(part(field, 'error').hidden).toBe(false);
  });

  it('checks the length of a value that is not empty', () => {
    const field = mount('<plain-text-field minlength="3" maxlength="5"></plain-text-field>');

    expect(field.validationMessage).toBe('');

    type(field, 'ab');
    expect(field.validationMessage).toBe('Please enter at least 3 characters.');

    field.value = 'abcdefg';
    expect(field.validationMessage).toBe('Please enter at most 5 characters.');
    expect(input(field).maxLength).toBe(5);
  });

  it('puts an error of the app first, and validates neither disabled nor read-only', () => {
    const field = mount('<plain-text-field required></plain-text-field>');

    field.setCustomValidity('Taken already.');
    expect(field.validationMessage).toBe('Taken already.');

    field.setCustomValidity('');
    field.readOnly = true;
    expect(field.validationMessage).toBe('');

    field.readOnly = false;
    field.disabled = true;
    expect(field.validationMessage).toBe('');
    expect(input(field).disabled).toBe(true);

    field.disabled = false;
    field.formDisabledCallback(true);
    expect(input(field).disabled).toBe(true);
  });

  it('has the DOM defaults for its limits, and throws on a negative one', () => {
    const field = mount('<plain-text-field minlength="x"></plain-text-field>');

    expect(field.minLength).toBe(0);
    expect(field.maxLength).toBe(Infinity);

    field.maxLength = 10;
    expect(field.getAttribute('maxlength')).toBe('10');

    field.maxLength = Infinity;
    expect(field.hasAttribute('maxlength')).toBe(false);
    expect(() => {
      field.minLength = -1;
    }).toThrow(RangeError);
  });

  it('takes its texts from the adapter, and renders them again when the language changes', () => {
    const field = mount('<translated-text-field required></translated-text-field>');

    field.dispatchEvent(new Event('invalid', { cancelable: true }));
    expect(part(field, 'error').textContent).toBe('Please fill in this field.');

    language = 'de-DE';
    for (const listener of languageListeners) {
      listener();
    }

    expect(part(field, 'error').textContent).toBe('Bitte füllen Sie dieses Feld aus.');

    field.remove();
    expect(languageListeners.size).toBe(0);
    language = 'en-US';
  });
});
