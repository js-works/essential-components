import type { FieldOption, I18nAdapter } from '../index.js';
import { CHOICE, ChoiceFieldBase } from './choice-field-base.js';

export { AbstractSelectField };

/**
 * A select: one value of a fixed list (`options`), or several with `multiple` (as chips). Typing jumps to an option by
 * its first letters; the input is read-only. A field that is not `required` has a button that clears it.
 *
 * Like the text field: a label, a description, the message after the user-invalid rule, form-associated (the values
 * under its `name`, one entry each; a form's reset goes back to the values the app set last). Its list is combo-kit's.
 *
 * Abstract: the host subclasses it with its i18n adapter and registers the subclass under a tag of its choice:
 * ```ts
 * class SelectFieldElement extends AbstractSelectField {
 *   constructor() {
 *     super(i18nAdapter);
 *   }
 * }
 * ```
 *
 * Events: `input` and `change` on every pick and removal by the user.
 */
abstract class AbstractSelectField extends ChoiceFieldBase {
  #options: readonly FieldOption[] = [];

  constructor(i18n?: I18nAdapter) {
    super(i18n, 'select');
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
