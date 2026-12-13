import { CockpitElement } from '../components/cockpit/cockpit-element.js';
import { defineUiElement } from './define.js';
// The provider too: it configures every element.
import './ui-elements-provider.js';

declare global {
  interface HTMLElementTagNameMap {
    'ui-cockpit': CockpitElement;
  }
}

defineUiElement('ui-cockpit', CockpitElement);
