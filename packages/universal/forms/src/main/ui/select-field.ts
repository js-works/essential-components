import { SelectFieldElement } from '../choice-field/select-field-element.js';
import { defineUiElement } from './define.js';
// The provider too: it configures every field.
import './forms-provider.js';

declare global {
  interface HTMLElementTagNameMap {
    'ui-select-field': SelectFieldElement;
  }
}

defineUiElement('ui-select-field', SelectFieldElement);
