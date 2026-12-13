import { ContextMenuElement } from '../components/context-menu/context-menu-element.js';
import { defineUiElement } from './define.js';
// The provider too: it configures every field.
import './ui-elements-provider.js';

declare global {
  interface HTMLElementTagNameMap {
    'ui-context-menu': ContextMenuElement;
  }
}

defineUiElement('ui-context-menu', ContextMenuElement);
