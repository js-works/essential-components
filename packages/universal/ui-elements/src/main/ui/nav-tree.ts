import { NavTreeElement } from '../components/nav-tree/nav-tree-element.js';
import { defineUiElement } from './define.js';
// The provider too: it configures every element.
import './ui-elements-provider.js';

declare global {
  interface HTMLElementTagNameMap {
    'ui-nav-tree': NavTreeElement;
  }
}

defineUiElement('ui-nav-tree', NavTreeElement);
