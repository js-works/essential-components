import type { I18nAdapter } from '../index.js';
import { GROUP, OptionGroupBase } from './option-group-base.js';

export { AbstractRadioGroup };

/**
 * A group of radio buttons: a label, a description, one radio button per option (`options`), the message. Its value
 * is the chosen option's (`value`, `''` for none), submitted under `name`; `required`: one must be chosen. The
 * browser's own radio group inside: one tab stop, the arrow keys choose. Form-associated (a form's reset goes back to
 * the value the app set last); the message after the user-invalid rule, like the other fields.
 *
 * Abstract: the host subclasses it with its i18n adapter and registers the subclass under a tag of its choice.
 *
 * Events: `input` and `change` when the user chooses an option.
 */
abstract class AbstractRadioGroup extends OptionGroupBase {
  constructor(i18n?: I18nAdapter) {
    super('radio', i18n);
  }

  /** The chosen option's value; `''` for none. Setting it is no change by the user. */
  get value(): string {
    return this[GROUP].values()[0] ?? '';
  }

  set value(value: string) {
    this[GROUP].setValues(value === '' ? [] : [value]);
  }
}
