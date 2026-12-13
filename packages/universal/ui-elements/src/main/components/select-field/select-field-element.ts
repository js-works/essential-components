import type { FieldOption } from '../../index.js';
import { CHOICE, ChoiceFieldBase } from '../shared/choice-field-base.js';

export { SelectFieldElement };

/**
 * A select: one value of a fixed list (`options`), or several with `multiple` (as chips). Typing jumps to an option by
 * its first letters; the input is read-only. A field that is not `required` has a button that clears it.
 *
 * Like the text field: a label, a description, the message after the user-invalid rule, form-associated (the values
 * under its `name`, one entry each; a form's reset goes back to the values the app set last). Its list is the combo's (`../combo/`).
 *
 * The app registers it under a tag of its choice; its adapter and theme come from the nearest
 * `UiElementsProviderElement` (none: English, the default theme):
 * ```ts
 * customElements.define('app-select-field', SelectFieldElement);
 * ```
 *
 * Events: `input` and `change` on every pick and removal by the user.
 */
class SelectFieldElement extends ChoiceFieldBase {
  #options: readonly FieldOption[] = [];

  constructor() {
    super('select');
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
