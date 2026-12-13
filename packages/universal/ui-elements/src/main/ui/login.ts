import { LoginElement } from '../components/login/login-element.js';
import { defineUiElement } from './define.js';
// The provider too: it configures every element.
import './ui-elements-provider.js';

declare global {
  interface HTMLElementTagNameMap {
    'ui-login': LoginElement;
  }
}

defineUiElement('ui-login', LoginElement);
