import { describe, expect, it } from 'vitest';

import type { I18nAdapter } from '../../main/index.js';
import { FormsProviderElement, NumberFieldElement } from '../../main/index.js';

customElements.define('test-browser-forms-provider', class extends FormsProviderElement {});
customElements.define('test-browser-provided-number-field', class extends NumberFieldElement {});

const GERMAN: I18nAdapter = { currentLocale: () => 'de-DE', translate: () => null };

const FRENCH: I18nAdapter = { currentLocale: () => 'fr-FR', translate: () => null };

const provider = (): FormsProviderElement =>
  document.createElement('test-browser-forms-provider') as FormsProviderElement;

// The value in the field's locale: the adapter it has.
const fieldWith = (value: number): NumberFieldElement => {
  const field = document.createElement('test-browser-provided-number-field') as NumberFieldElement;

  field.value = value;

  return field;
};

const shown = (field: NumberFieldElement) => field.shadowRoot!.querySelector('input')!.value;

// In the browser: jsdom keeps a moved element's slot assignment, so its events still pass the old provider.
describe('FormsProviderElement', () => {
  it('configures a field moved into another provider by that one, and one moved out by none', () => {
    const german = provider();
    const french = provider();
    const field = fieldWith(1234.5);

    german.i18n = GERMAN;
    french.i18n = FRENCH;
    german.append(field);
    document.body.append(german, french);
    french.append(field);

    expect(shown(field)).toBe('1 234,5');

    // No longer the German provider's.
    german.i18n = null;
    document.body.append(field);

    expect(shown(field)).toBe('1,234.5');
  });
});
