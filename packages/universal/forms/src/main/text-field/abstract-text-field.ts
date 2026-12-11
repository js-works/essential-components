import { createLocalizer } from '../core/texts.js';
import { FieldParts, setAttribute, takeFocus, UserInvalid } from '../field/field-parts.js';
import type { I18nAdapter } from '../index.js';
import { textFieldStyleSheet } from './styles.js';

export { AbstractTextField };

// The attributes the field follows; each has its property (`readonly` is `readOnly`, `minlength` `minLength`, …).
const OBSERVED_ATTRIBUTES = [
  'label',
  'description',
  'placeholder',
  'value',
  'required',
  'disabled',
  'readonly',
  'minlength',
  'maxlength',
  'autocomplete',
];

/**
 * A text field: a label, a description, the input and its message, in the design language's look (its `--ui-*`
 * tokens). Form-associated: its value is submitted under its `name`, a form's reset and `disabled` fieldsets reach it,
 * and its validity (`required`, `minLength`, `maxLength`, `setCustomValidity()`) stops an invalid form's submit.
 *
 * Abstract: the host subclasses it with its i18n adapter and registers the subclass under a tag of its choice:
 * ```ts
 * class TextFieldElement extends AbstractTextField {
 *   constructor() {
 *     super(i18nAdapter);
 *   }
 * }
 *
 * customElements.define('app-text-field', TextFieldElement);
 * ```
 *
 * Its message shows like the browser's `:user-invalid`: not while untouched; the field is marked invalid as soon as
 * a change makes it so, and its message shows when it loses the focus (or on a submit), then follows the value.
 *
 * Events: `input` on every change of the value by the user, `change` when the user commits it (like an `<input>`).
 */
abstract class AbstractTextField extends HTMLElement {
  static readonly formAssociated = true;

  static readonly observedAttributes = OBSERVED_ATTRIBUTES;

  readonly #internals: ElementInternals;

  readonly #i18n: I18nAdapter | undefined;

  readonly #parts = new FieldParts();

  readonly #input: HTMLInputElement;

  readonly #userInvalid = new UserInvalid();

  #value = '';

  // The value was set by the user or by the property: the attribute `value` no longer changes it (like an `<input>`).
  #dirtyValue = false;

  #customMessage = '';

  #formDisabled = false;

  // `checkValidity()` fires `invalid` too, but shows nothing (like the browser's).
  #quiet = false;

  #unsubscribe: (() => void) | undefined;

  constructor(i18n?: I18nAdapter) {
    super();
    this.#i18n = i18n;
    this.#internals = this.attachInternals();

    const root = this.attachShadow({ mode: 'open', delegatesFocus: true });

    root.adoptedStyleSheets = [textFieldStyleSheet()];

    this.#input = document.createElement('input');
    this.#input.className = 'input';
    this.#input.id = 'control';
    this.#input.type = 'text';
    this.#input.setAttribute('part', 'input');
    root.append(this.#parts.label, this.#parts.description, this.#input, this.#parts.error);

    this.#input.addEventListener('input', () => {
      this.#value = this.#input.value;
      this.#dirtyValue = true;
      this.#userInvalid.edit();
      this.#render();
    });

    // The input's `change` does not leave the shadow root (it is not composed): the field fires its own.
    this.#input.addEventListener('change', () => {
      this.dispatchEvent(new Event('change', { bubbles: true }));
    });

    this.#input.addEventListener('blur', () => {
      if (this.#userInvalid.blur()) {
        this.#render();
      }
    });

    // Enter submits the form, like in an `<input>` (the input itself is in no form: it is in the shadow root).
    this.#input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.isComposing) {
        this.#internals.form?.requestSubmit();
      }
    });

    // The field shows its message itself, so not the browser's bubble; the first invalid field takes the focus.
    this.addEventListener('invalid', (event) => {
      if (this.#quiet) {
        return;
      }

      event.preventDefault();
      this.#userInvalid.report();
      this.#render();
      takeFocus(this.#input);
    });
  }

  /** The value. Setting it does not count as a change by the user (no message shows). */
  get value(): string {
    return this.#value;
  }

  set value(value: string) {
    this.#value = String(value);
    this.#dirtyValue = true;
    this.#render();
  }

  /** The value of a new field and after a form's reset: the attribute `value`. */
  get defaultValue(): string {
    return this.getAttribute('value') ?? '';
  }

  set defaultValue(value: string) {
    this.setAttribute('value', value);
  }

  /** The name of the value in the form's data: the attribute `name`. */
  get name(): string {
    return this.getAttribute('name') ?? '';
  }

  set name(value: string) {
    this.setAttribute('name', value);
  }

  /** The label above the input; none when empty. */
  get label(): string {
    return this.getAttribute('label') ?? '';
  }

  set label(value: string) {
    this.setAttribute('label', value);
  }

  /** A note between the label and the input; none when empty. */
  get description(): string {
    return this.getAttribute('description') ?? '';
  }

  set description(value: string) {
    this.setAttribute('description', value);
  }

  get placeholder(): string {
    return this.getAttribute('placeholder') ?? '';
  }

  set placeholder(value: string) {
    this.setAttribute('placeholder', value);
  }

  /** The input's `autocomplete` (e.g. `'off'`, `'email'`); the browser's default when empty. */
  get autocomplete(): string {
    return this.getAttribute('autocomplete') ?? '';
  }

  set autocomplete(value: string) {
    this.setAttribute('autocomplete', value);
  }

  get required(): boolean {
    return this.hasAttribute('required');
  }

  set required(value: boolean) {
    this.toggleAttribute('required', Boolean(value));
  }

  get disabled(): boolean {
    return this.hasAttribute('disabled');
  }

  set disabled(value: boolean) {
    this.toggleAttribute('disabled', Boolean(value));
  }

  /** Read-only: shown and submitted, not changeable, not validated (like an `<input readonly>`). */
  get readOnly(): boolean {
    return this.hasAttribute('readonly');
  }

  set readOnly(value: boolean) {
    this.toggleAttribute('readonly', Boolean(value));
  }

  /** The fewest characters of a value that is not empty; `0`: no minimum. */
  get minLength(): number {
    return lengthAttribute(this.getAttribute('minlength'), 0);
  }

  set minLength(value: number) {
    this.#setLength('minlength', value, 0);
  }

  /** The most characters; `Infinity`: no maximum. The user cannot type more. */
  get maxLength(): number {
    return lengthAttribute(this.getAttribute('maxlength'), Infinity);
  }

  set maxLength(value: number) {
    this.#setLength('maxlength', value, Infinity);
  }

  get form(): HTMLFormElement | null {
    return this.#internals.form;
  }

  get labels(): NodeList {
    return this.#internals.labels;
  }

  get validity(): ValidityState {
    return this.#internals.validity;
  }

  /** The message of the field's first error, in the adapter's language; `''` when valid. */
  get validationMessage(): string {
    return this.#validity()?.message ?? '';
  }

  get willValidate(): boolean {
    return this.#internals.willValidate;
  }

  /** Whether the field is valid; fires `invalid` if not, but shows nothing. */
  checkValidity(): boolean {
    this.#quiet = true;

    try {
      return this.#internals.checkValidity();
    } finally {
      this.#quiet = false;
    }
  }

  /** Whether the field is valid; if not, shows its message and takes the focus. */
  reportValidity(): boolean {
    return this.#internals.reportValidity();
  }

  /** An error of the app (e.g. the server's), shown before the field's own; `''` removes it. */
  setCustomValidity(message: string): void {
    this.#customMessage = String(message);
    this.#render();
  }

  connectedCallback(): void {
    this.#unsubscribe = this.#i18n?.onChange?.(() => this.#render());
    this.#render();
  }

  disconnectedCallback(): void {
    this.#unsubscribe?.();
    this.#unsubscribe = undefined;
  }

  attributeChangedCallback(name: string): void {
    if (name === 'value' && !this.#dirtyValue) {
      this.#value = this.defaultValue;
    }

    this.#render();
  }

  formResetCallback(): void {
    this.#value = this.defaultValue;
    this.#dirtyValue = false;
    this.#userInvalid.reset();
    this.#render();
  }

  formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    this.#render();
  }

  formStateRestoreCallback(state: unknown): void {
    if (typeof state === 'string') {
      this.value = state;
    }
  }

  #setLength(attribute: string, value: number, unset: number): void {
    const length = Number(value);

    if (!(length >= 0)) {
      throw new RangeError(`The ${attribute} must not be negative: ${value}`);
    }

    if (length === unset) {
      this.removeAttribute(attribute);
    } else {
      this.setAttribute(attribute, String(Math.floor(length)));
    }
  }

  // The first error and its message, or `undefined` when valid. A disabled or read-only field is not validated.
  #validity(): { flags: ValidityStateFlags; message: string } | undefined {
    if (this.disabled || this.#formDisabled || this.readOnly) {
      return undefined;
    }

    const text = createLocalizer(this.#i18n);
    const value = this.#value;
    const { minLength, maxLength } = this;

    if (this.#customMessage !== '') {
      return { flags: { customError: true }, message: this.#customMessage };
    }

    if (this.required && value === '') {
      return { flags: { valueMissing: true }, message: text('valueMissing', null) };
    }

    if (value !== '' && value.length < minLength) {
      return { flags: { tooShort: true }, message: text('tooShort', { count: minLength }) };
    }

    if (value.length > maxLength) {
      return { flags: { tooLong: true }, message: text('tooLong', { count: maxLength }) };
    }

    return undefined;
  }

  #render(): void {
    const input = this.#input;
    const validity = this.#validity();
    const invalid = validity !== undefined;

    this.#parts.render({
      label: this.label,
      description: this.description,
      required: this.required,
      message: this.#userInvalid.shown(invalid) ? validity?.message ?? '' : '',
    });

    if (input.value !== this.#value) {
      input.value = this.#value;
    }

    input.disabled = this.disabled || this.#formDisabled;
    input.readOnly = this.readOnly;
    input.placeholder = this.placeholder;
    setAttribute(input, 'autocomplete', this.autocomplete || null);
    setAttribute(input, 'maxlength', Number.isFinite(this.maxLength) ? String(this.maxLength) : null);
    setAttribute(input, 'aria-required', this.required ? 'true' : null);
    setAttribute(input, 'aria-invalid', this.#userInvalid.marked(invalid) ? 'true' : null);
    setAttribute(input, 'aria-describedby', this.#parts.describedBy());

    this.#internals.setFormValue(this.#value);
    this.#internals.setValidity(validity?.flags ?? {}, validity?.message, input);
  }
}

// A missing or invalid attribute is the default.
function lengthAttribute(value: string | null, unset: number): number {
  const length = value === null ? Number.NaN : Number.parseInt(value, 10);

  return Number.isNaN(length) || length < 0 ? unset : length;
}
