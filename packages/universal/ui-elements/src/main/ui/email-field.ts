import { EmailFieldElement } from '../components/email-field/email-field-element.js';
import { defineUiElement } from './define.js';
// The provider too: it configures every field.
import './ui-elements-provider.js';

declare global {
  interface HTMLElementTagNameMap {
    'ui-email-field': EmailFieldElement;
  }
}

defineUiElement('ui-email-field', EmailFieldElement);
