import type { I18nAdapter } from '../index.js';
import { GROUP, OptionGroupBase } from './option-group-base.js';

export { AbstractCheckboxGroup };

/**
 * A group of checkboxes: a label, a description, one checkbox per option (`options`), the message. Its value is the
 * checked options' values (`values`, in the options' order), each an entry under `name` in the form; `required`: at
 * least one. Form-associated (a form's reset goes back to the values the app set last); the message after the
 * user-invalid rule, like the other fields.
 *
 * Abstract: the host subclasses it with its i18n adapter and registers the subclass under a tag of its choice.
 *
 * Events: `input` and `change` when the user checks or unchecks an option.
 */
abstract class AbstractCheckboxGroup extends OptionGroupBase {
  constructor(i18n?: I18nAdapter) {
    super('checkbox', i18n);
  }

  /** The values of the checked options; `[]` for none. Setting them is no change by the user. */
  get values(): readonly string[] {
    return this[GROUP].values();
  }

  set values(values: readonly string[]) {
    this[GROUP].setValues(values);
  }
}
