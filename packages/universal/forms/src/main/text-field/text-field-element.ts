import { TextFieldBase } from './text-field-base.js';

export { TextFieldElement };

/**
 * A text field: a label, a description, the input and its message, in the theme's look (the design language's by
 * default). Form-associated: its value is submitted under its `name`, a form's reset and `disabled` fieldsets reach it,
 * and its validity (`required`, `minLength`, `maxLength`, `setCustomValidity()`) stops an invalid form's submit.
 *
 * The app registers it under a tag of its choice; its adapter and theme come from the nearest
 * `FormsProviderElement` (none: English, the default theme):
 * ```ts
 * customElements.define('app-text-field', TextFieldElement);
 * ```
 *
 * Its message shows like the browser's `:user-invalid`: not while untouched; the field is marked invalid as soon as
 * a change makes it so, and its message shows when it loses the focus (or on a submit), then follows the value.
 *
 * Events: `input` on every change of the value by the user, `change` when the user commits it (like an `<input>`).
 */
class TextFieldElement extends TextFieldBase {
  constructor() {
    super('text');
  }
}
