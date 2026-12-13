import { ButtonElement } from '../components/button/button-element.js';
import { defineUiElement } from './define.js';
// The provider too: it configures every field.
import './ui-elements-provider.js';

declare global {
  interface HTMLElementTagNameMap {
    'ui-button': ButtonElement;
  }
}

defineUiElement('ui-button', ButtonElement);
