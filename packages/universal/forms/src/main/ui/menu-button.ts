import { MenuButtonElement } from '../button/menu-button-element.js';
import { defineUiElement } from './define.js';
// The provider too: it configures every field.
import './forms-provider.js';

declare global {
  interface HTMLElementTagNameMap {
    'ui-menu-button': MenuButtonElement;
  }
}

defineUiElement('ui-menu-button', MenuButtonElement);
