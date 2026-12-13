import { UiElementsProviderElement } from '../components/ui-elements-provider/ui-elements-provider-element.js';
import { defineUiElement } from './define.js';

declare global {
  interface HTMLElementTagNameMap {
    'ui-elements-provider': UiElementsProviderElement;
  }
}

defineUiElement('ui-elements-provider', UiElementsProviderElement);
