import { AutocompleteFieldElement } from '../choice-field/autocomplete-field-element.js';
import { defineUiElement } from './define.js';
// The provider too: it configures every field.
import './forms-provider.js';

declare global {
  interface HTMLElementTagNameMap {
    'ui-autocomplete-field': AutocompleteFieldElement;
  }
}

defineUiElement('ui-autocomplete-field', AutocompleteFieldElement);
