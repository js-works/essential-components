import { describe, expect, it, vi } from 'vitest';

import type { FieldOption } from '../../main/index.js';
import { AbstractAutocompleteField, AbstractComboField, AbstractSelectField } from '../../main/index.js';

class PlainSelectField extends AbstractSelectField {}

class PlainComboField extends AbstractComboField {}

class PlainAutocompleteField extends AbstractAutocompleteField {}

customElements.define('plain-select-field', PlainSelectField);
customElements.define('plain-combo-field', PlainComboField);
customElements.define('plain-autocomplete-field', PlainAutocompleteField);

const LANGUAGES: readonly FieldOption[] = [
  { value: 'de', label: 'German' },
  { value: 'en', label: 'English', description: 'The default' },
  { value: 'fr', label: 'French', disabled: true },
  { value: 'it', label: 'Italian' },
];

function mount<E extends HTMLElement>(html: string): E {
  document.body.innerHTML = html;

  return document.body.firstElementChild as E;
}

const shadow = (field: HTMLElement) => field.shadowRoot!;

const inputOf = (field: HTMLElement) => shadow(field).querySelector<HTMLInputElement>('[part="input"]')!;

const errorOf = (field: HTMLElement) => shadow(field).querySelector<HTMLElement>('[part="error"]')!;

const clearOf = (field: HTMLElement) => shadow(field).querySelector<HTMLButtonElement>('.frame > .icon-button')!;

const chipsOf = (field: HTMLElement) =>
  [...shadow(field).querySelectorAll('[part="chip"]')].map((chip) => chip.querySelector('.chip-label')!.textContent);

function press(input: HTMLInputElement, key: string): void {
  input.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
}

function type(input: HTMLInputElement, text: string): void {
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
}

describe('AbstractSelectField', () => {
  it('shows the label of its value, also when the options come after it', () => {
    const field = mount<PlainSelectField>('<plain-select-field label="Language"></plain-select-field>');

    field.value = 'en';
    expect(field.selectedOptions).toEqual([{ value: 'en', label: 'en' }]);

    field.options = LANGUAGES;
    expect(field.selectedOptions[0]!.label).toBe('English');
    expect(inputOf(field).value).toBe('English');
    expect(inputOf(field).readOnly).toBe(true);
    expect(field.values).toEqual(['en']);
  });

  it('picks with the keyboard, and fires `input` and `change`', () => {
    const field = mount<PlainSelectField>('<plain-select-field></plain-select-field>');
    const changes = vi.fn();
    const inputs = vi.fn();

    field.options = LANGUAGES;
    field.addEventListener('change', changes);
    field.addEventListener('input', inputs);
    inputOf(field).focus();
    press(inputOf(field), 'ArrowDown');
    press(inputOf(field), 'ArrowDown');
    press(inputOf(field), 'Enter');

    expect(field.value).toBe('en');
    expect(changes).toHaveBeenCalledOnce();
    expect(inputs).toHaveBeenCalledOnce();
  });

  it('shows the values of `multiple` as chips, which remove them', () => {
    const field = mount<PlainSelectField>('<plain-select-field multiple></plain-select-field>');
    const changes = vi.fn();

    field.options = LANGUAGES;
    field.values = ['de', 'it'];
    field.addEventListener('change', changes);

    expect(chipsOf(field)).toEqual(['German', 'Italian']);

    shadow(field).querySelector<HTMLButtonElement>('[part="chip"] button')!.click();

    expect(field.values).toEqual(['it']);
    expect(chipsOf(field)).toEqual(['Italian']);
    expect(changes).toHaveBeenCalledOnce();
  });

  it('has a clear button only with a value, and never when required', () => {
    const field = mount<PlainSelectField>('<plain-select-field></plain-select-field>');
    const changes = vi.fn();

    field.options = LANGUAGES;
    field.addEventListener('change', changes);
    expect(clearOf(field).hidden).toBe(true);

    field.value = 'de';
    expect(clearOf(field).hidden).toBe(false);
    expect(clearOf(field).getAttribute('aria-label')).toBe('Clear');

    clearOf(field).click();
    expect(field.values).toEqual([]);
    expect(inputOf(field).value).toBe('');
    expect(changes).toHaveBeenCalledOnce();

    field.value = 'de';
    field.required = true;
    expect(clearOf(field).hidden).toBe(true);
  });

  it('is invalid while required and empty, and shows its message on a submit', () => {
    const field = mount<PlainSelectField>('<plain-select-field required></plain-select-field>');

    field.options = LANGUAGES;
    expect(field.validationMessage).toBe('Please fill in this field.');
    expect(errorOf(field).hidden).toBe(true);

    field.dispatchEvent(new Event('invalid', { cancelable: true }));
    expect(errorOf(field).hidden).toBe(false);

    field.value = 'de';
    expect(field.validationMessage).toBe('');
    expect(errorOf(field).hidden).toBe(true);
  });

  it('goes back to the values the app set last on a form\'s reset', () => {
    const field = mount<PlainSelectField>('<plain-select-field></plain-select-field>');

    field.options = LANGUAGES;
    field.value = 'de';
    inputOf(field).focus();
    press(inputOf(field), 'ArrowDown');
    press(inputOf(field), 'ArrowDown');
    press(inputOf(field), 'Enter');
    expect(field.value).toBe('en');

    field.formResetCallback();
    expect(field.value).toBe('de');
    expect(inputOf(field).value).toBe('German');
  });

  it('keeps the typed text\'s events inside', () => {
    const field = mount<PlainComboField>('<plain-combo-field></plain-combo-field>');
    const inputs = vi.fn();

    field.options = LANGUAGES;
    field.addEventListener('input', inputs);
    type(inputOf(field), 'ger');

    expect(inputs).not.toHaveBeenCalled();
  });
});

describe('AbstractComboField', () => {
  it('narrows its list by the typed text, and picks', () => {
    const field = mount<PlainComboField>('<plain-combo-field></plain-combo-field>');

    field.options = LANGUAGES;
    inputOf(field).focus();
    type(inputOf(field), 'ital');
    press(inputOf(field), 'Enter');

    expect(inputOf(field).readOnly).toBe(false);
    expect(field.value).toBe('it');
    expect(inputOf(field).value).toBe('Italian');
  });
});

describe('AbstractAutocompleteField', () => {
  it('loads its options while typing, and keeps the label of a pick', async () => {
    vi.useFakeTimers();

    const field = mount<PlainAutocompleteField>('<plain-autocomplete-field></plain-autocomplete-field>');
    const load = vi.fn((query: string) =>
      Promise.resolve(LANGUAGES.filter((each) => each.label.toLowerCase().includes(query.toLowerCase())))
    );

    field.load = load;
    inputOf(field).focus();
    type(inputOf(field), 'eng');
    await vi.advanceTimersByTimeAsync(300);

    expect(load).toHaveBeenCalledWith('eng', expect.any(AbortSignal));

    press(inputOf(field), 'Enter');
    expect(field.selectedOptions).toEqual([LANGUAGES[1]]);
    vi.useRealTimers();
  });

  it('takes its values with their labels', () => {
    const field = mount<PlainAutocompleteField>('<plain-autocomplete-field multiple></plain-autocomplete-field>');

    field.selectedOptions = [{ value: 'u1', label: 'Jane Doe' }, { value: 'u2', label: 'John Roe' }];

    expect(field.values).toEqual(['u1', 'u2']);
    expect(chipsOf(field)).toEqual(['Jane Doe', 'John Roe']);
  });

  it('has a minimum query length of 1, and throws on a negative one', () => {
    const field = mount<PlainAutocompleteField>('<plain-autocomplete-field></plain-autocomplete-field>');

    expect(field.minQueryLength).toBe(1);
    expect(() => {
      field.minQueryLength = -1;
    }).toThrow(RangeError);
  });
});
