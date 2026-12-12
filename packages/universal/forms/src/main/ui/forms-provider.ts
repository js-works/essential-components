import { FormsProviderElement } from '../provider/forms-provider-element.js';
import { defineUiElement } from './define.js';

declare global {
  interface HTMLElementTagNameMap {
    'ui-forms-provider': FormsProviderElement;
  }
}

defineUiElement('ui-forms-provider', FormsProviderElement);
