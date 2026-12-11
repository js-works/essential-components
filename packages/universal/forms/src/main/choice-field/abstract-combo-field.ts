import type { FieldOption, I18nAdapter } from '../index.js';
import { CHOICE, ChoiceFieldBase } from './choice-field-base.js';

export { AbstractComboField };

/**
 * A combo field: one value of a fixed list (`options`), or several with `multiple` (as chips), the list narrowed by
 * typing (an option whose label contains the text, in any case). A field that is not `required` has a button that
 * clears it.
 *
 * Like the select field otherwise (see `AbstractSelectField`). Abstract: the host subclasses it with its i18n adapter.
 *
 * Events: `input` and `change` on every pick and removal by the user.
 */
abstract class AbstractComboField extends ChoiceFieldBase {
  #options: readonly FieldOption[] = [];

  constructor(i18n?: I18nAdapter) {
    super(i18n, 'combo');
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
