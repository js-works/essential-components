import { createLocalizer } from '../core/texts.js';
import { setAttribute, takeFocus, UserInvalid } from '../field/field-parts.js';
import type { I18nAdapter } from '../index.js';
import { checkFieldStyleSheet } from './styles.js';

export { AbstractCheckbox };

const OBSERVED_ATTRIBUTES = ['checked', 'label', 'description', 'required', 'disabled'];

/**
 * A checkbox: the box with its label beside it, a description below the label, and the message.
 *
 * Like an `<input type="checkbox">`: `checked` (the property; the attribute `checked` is `defaultChecked`), `value`
 * (`on` by default: what a checked box submits under `name`; nothing when not checked), `required` (it must be
 * checked), `disabled`. Form-associated; the message after the user-invalid rule, like the other fields.
 *
 * Abstract: the host subclasses it with its i18n adapter (the message's text) and registers the subclass under a tag
 * of its choice.
 *
 * Events: `input` and `change` when the user checks or unchecks it.
 */
abstract class AbstractCheckbox extends HTMLElement {
  static readonly formAssociated = true;

  static readonly observedAttributes = OBSERVED_ATTRIBUTES;

  readonly #internals: ElementInternals;

  readonly #i18n: I18nAdapter | undefined;

  readonly #userInvalid = new UserInvalid();

  readonly #input: HTMLInputElement;

  readonly #labelText: HTMLSpanElement;

  readonly #requiredMark: HTMLSpanElement;

  readonly #description: HTMLSpanElement;

  readonly #error: HTMLDivElement;

  #checked = false;

  // Set by the user or the property: then the attribute `checked` no longer changes it (until a reset).
  #dirty = false;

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

    root.adoptedStyleSheets = [checkFieldStyleSheet()];

    const label = element('label', 'option');
    const text = element('span', 'option-text');
    const labelLine = element('span', 'option-label');

    label.setAttribute('part', 'label');
    this.#input = element('input', 'checkbox');
    this.#input.type = 'checkbox';
    this.#input.id = 'control';
    this.#input.setAttribute('part', 'input');
    this.#labelText = element('span', '');
    this.#requiredMark = element('span', 'required-mark');
    this.#requiredMark.textContent = '*';
    this.#requiredMark.setAttribute('aria-hidden', 'true');
    this.#description = element('span', 'option-description');
    this.#description.id = 'description';
    this.#description.setAttribute('part', 'description');
    this.#error = element('div', 'error indented');
    this.#error.id = 'error';
    this.#error.setAttribute('part', 'error');

    labelLine.append(this.#labelText, this.#requiredMark);
    text.append(labelLine, this.#description);
    label.append(this.#input, text);
    root.append(label, this.#error);

    this.#input.addEventListener('change', () => {
      this.#checked = this.#input.checked;
      this.#dirty = true;
      this.#userInvalid.edit();
      this.#render();
      this.dispatchEvent(new Event('change', { bubbles: true }));
    });

    this.#input.addEventListener('blur', () => {
      if (this.#userInvalid.blur()) {
        this.#render();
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

  /** Whether it is checked. Setting it is no change by the user. */
  get checked(): boolean {
    return this.#checked;
  }

  set checked(checked: boolean) {
    this.#checked = Boolean(checked);
    this.#dirty = true;
    this.#render();
  }

  /** Checked at the start and after a form's reset (the attribute `checked`). */
  get defaultChecked(): boolean {
    return this.hasAttribute('checked');
  }

  set defaultChecked(checked: boolean) {
    this.toggleAttribute('checked', Boolean(checked));
  }

  /** What a checked box submits under `name`: `on` by default. */
  get value(): string {
    return this.getAttribute('value') ?? 'on';
  }

  set value(value: string) {
    this.setAttribute('value', value);
    this.#render();
  }

  get name(): string {
    return this.getAttribute('name') ?? '';
  }

  set name(value: string) {
    this.setAttribute('name', value);
  }

  /** The text beside the box. */
  get label(): string {
    return this.getAttribute('label') ?? '';
  }

  set label(value: string) {
    this.setAttribute('label', value);
  }

  /** A note below the label; none when empty. */
  get description(): string {
    return this.getAttribute('description') ?? '';
  }

  set description(value: string) {
    this.setAttribute('description', value);
  }

  /** It must be checked. */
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

  get form(): HTMLFormElement | null {
    return this.#internals.form;
  }

  get labels(): NodeList {
    return this.#internals.labels;
  }

  get validity(): ValidityState {
    return this.#internals.validity;
  }

  /** The message of the field's error, in the adapter's language; `''` when valid. */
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
    if (name === 'checked' && !this.#dirty) {
      this.#checked = this.defaultChecked;
    }

    this.#render();
  }

  formResetCallback(): void {
    this.#checked = this.defaultChecked;
    this.#dirty = false;
    this.#userInvalid.reset();
    this.#render();
  }

  formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    this.#render();
  }

  #isDisabled(): boolean {
    return this.disabled || this.#formDisabled;
  }

  #validity(): { flags: ValidityStateFlags; message: string } | undefined {
    if (this.#isDisabled()) {
      return undefined;
    }

    if (this.#customMessage !== '') {
      return { flags: { customError: true }, message: this.#customMessage };
    }

    if (this.required && !this.#checked) {
      return { flags: { valueMissing: true }, message: createLocalizer(this.#i18n)('valueMissingCheckbox', null) };
    }

    return undefined;
  }

  #render(): void {
    const validity = this.#validity();
    const invalid = validity !== undefined;
    const message = this.#userInvalid.shown(invalid) ? validity?.message ?? '' : '';

    this.#labelText.textContent = this.label;
    this.#requiredMark.hidden = !this.required;
    this.#description.textContent = this.description;
    this.#description.hidden = this.description === '';
    this.#error.textContent = message;
    this.#error.hidden = message === '';
    this.#input.checked = this.#checked;
    this.#input.disabled = this.#isDisabled();
    setAttribute(this.#input, 'aria-invalid', this.#userInvalid.marked(invalid) ? 'true' : null);
    setAttribute(this.#input, 'aria-describedby', describedBy(this.#description, this.#error));
    this.#internals.setFormValue(this.#checked ? this.value : null);
    this.#internals.setValidity(validity?.flags ?? {}, validity?.message, this.#input);
  }
}

// The description and the message, where shown; `null` for none.
function describedBy(...parts: readonly HTMLElement[]): string | null {
  const ids = parts.filter((part) => !part.hidden).map((part) => part.id);

  return ids.length === 0 ? null : ids.join(' ');
}

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className: string): HTMLElementTagNameMap[K] {
  const result = document.createElement(tag);

  if (className !== '') {
    result.className = className;
  }

  return result;
}
