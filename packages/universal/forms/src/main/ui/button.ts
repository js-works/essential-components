import { ButtonElement } from '../button/button-element.js';
import { defineUiElement } from './define.js';
// The provider too: it configures every field.
import './forms-provider.js';

declare global {
  interface HTMLElementTagNameMap {
    'ui-button': ButtonElement;
  }
}

defineUiElement('ui-button', ButtonElement);
