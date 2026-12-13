import { MenuButtonElement } from '../components/menu-button/menu-button-element.js';
import { defineUiElement } from './define.js';
// The provider too: it configures every field.
import './ui-elements-provider.js';

declare global {
  interface HTMLElementTagNameMap {
    'ui-menu-button': MenuButtonElement;
  }
}

defineUiElement('ui-menu-button', MenuButtonElement);
