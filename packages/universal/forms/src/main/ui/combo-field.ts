import { ComboFieldElement } from '../choice-field/combo-field-element.js';
import { defineUiElement } from './define.js';
// The provider too: it configures every field.
import './forms-provider.js';

declare global {
  interface HTMLElementTagNameMap {
    'ui-combo-field': ComboFieldElement;
  }
}

defineUiElement('ui-combo-field', ComboFieldElement);
