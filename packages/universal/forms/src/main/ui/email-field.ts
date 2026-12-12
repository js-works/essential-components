import { EmailFieldElement } from '../text-field/email-field-element.js';
import { defineUiElement } from './define.js';
// The provider too: it configures every field.
import './forms-provider.js';

declare global {
  interface HTMLElementTagNameMap {
    'ui-email-field': EmailFieldElement;
  }
}

defineUiElement('ui-email-field', EmailFieldElement);
