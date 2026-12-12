import { SwitchElement } from '../check-field/switch-element.js';
import { defineUiElement } from './define.js';
// The provider too: it configures every field.
import './forms-provider.js';

declare global {
  interface HTMLElementTagNameMap {
    'ui-switch': SwitchElement;
  }
}

defineUiElement('ui-switch', SwitchElement);
