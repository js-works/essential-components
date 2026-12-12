import { TextareaFieldElement } from '../text-field/textarea-field-element.js';
import { defineUiElement } from './define.js';
// The provider too: it configures every field.
import './forms-provider.js';

declare global {
  interface HTMLElementTagNameMap {
    'ui-textarea-field': TextareaFieldElement;
  }
}

defineUiElement('ui-textarea-field', TextareaFieldElement);
