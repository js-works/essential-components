import { NumberFieldElement } from '../components/number-field/number-field-element.js';
import { defineUiElement } from './define.js';
// The provider too: it configures every field.
import './ui-elements-provider.js';

declare global {
  interface HTMLElementTagNameMap {
    'ui-number-field': NumberFieldElement;
  }
}

defineUiElement('ui-number-field', NumberFieldElement);
