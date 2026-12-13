import type { FieldOption } from '../../index.js';
import { CHOICE, ChoiceFieldBase } from '../shared/choice-field-base.js';

export { ComboFieldElement };

/**
 * A combo field: one value of a fixed list (`options`), or several with `multiple` (as chips), the list narrowed by
 * typing (an option whose label contains the text, in any case). A field that is not `required` has a button that
 * clears it.
 *
 * Like the select field otherwise (see `SelectFieldElement`).
 *
 * The app registers it under a tag of its choice; its adapter and theme come from the nearest
 * `UiElementsProviderElement` (none: English, the default theme):
 * ```ts
 * customElements.define('app-combo-field', ComboFieldElement);
 * ```
 *
 * Events: `input` and `change` on every pick and removal by the user.
 */
class ComboFieldElement extends ChoiceFieldBase {
  #options: readonly FieldOption[] = [];

  constructor() {
    super('combo');
  }

  /** The options to pick from, in their order. */
  get options(): readonly FieldOption[] {
    return this.#options;
  }

  set options(options: readonly FieldOption[]) {
    this.#options = options;
    this[CHOICE].setItems(options);
  }
}
