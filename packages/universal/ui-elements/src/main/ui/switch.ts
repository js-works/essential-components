import { SwitchElement } from '../components/switch/switch-element.js';
import { defineUiElement } from './define.js';
// The provider too: it configures every field.
import './ui-elements-provider.js';

declare global {
  interface HTMLElementTagNameMap {
    'ui-switch': SwitchElement;
  }
}

defineUiElement('ui-switch', SwitchElement);
