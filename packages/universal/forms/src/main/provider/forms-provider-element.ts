import type { FormsContextValue } from '../core/forms-context.js';
import { announceFormsProvider, ContextRequestEvent, formsContext, requestFormsConfig } from '../core/forms-context.js';
import type { FormsTheme, I18nAdapter } from '../index.js';

export { FormsProviderElement };

const STYLE = ':host { display: contents; }';

/**
 * The i18n adapter and the theme of the fields and buttons inside it (also inside their shadow roots): they ask the
 * nearest provider when connected, and follow its changes in place. What it leaves out (`null`) is the outer
 * provider's; without any provider, English texts and the default theme.
 *
 * The app registers it under a tag of its choice:
 * ```ts
 * customElements.define('forms-provider', FormsProviderElement);
 * ```
 * ```html
 * <forms-provider .i18n=${i18nAdapter} .theme=${theme}>…</forms-provider>
 * ```
 *
 * It takes no space (`display: contents`).
 */
class FormsProviderElement extends HTMLElement {
  #i18n: I18nAdapter | null = null;

  #theme: FormsTheme | null = null;

  #outer: FormsContextValue = {};

  readonly #consumers = new Set<(value: FormsContextValue) => void>();

  #endOuter: (() => void) | undefined;

  constructor() {
    super();

    const root = this.attachShadow({ mode: 'open' });
    const sheet = new CSSStyleSheet();

    sheet.replaceSync(STYLE);
    root.adoptedStyleSheets = [sheet];
    root.append(document.createElement('slot'));

    this.addEventListener('context-request', (event) => {
      // Its own request goes to the outer provider.
      if (!(event instanceof ContextRequestEvent) || event.context !== formsContext || event.contextTarget === this) {
        return;
      }

      const callback = (value: FormsContextValue) => event.callback(value, unsubscribe);
      const unsubscribe = () => this.#consumers.delete(callback);

      event.stopPropagation();
      this.#consumers.add(callback);
      callback(this.#value());
    });
  }

  /**
   * The app's i18n adapter for the fields inside; `null` (the default): the outer provider's, else none.
   * It must stay the same object while nothing changes (a new one renders every field anew); a change of the language
   * is the adapter's `onChange`.
   */
  get i18n(): I18nAdapter | null {
    return this.#i18n;
  }

  set i18n(value: I18nAdapter | null) {
    if (value !== this.#i18n) {
      this.#i18n = value;
      this.#notify();
    }
  }

  /**
   * The look of the fields inside (`createFormsTheme()` of `@local/forms/themes`); `null` (the default): the outer
   * provider's, else the default. Compared by its values: a new object with the same values changes nothing.
   */
  get theme(): FormsTheme | null {
    return this.#theme;
  }

  set theme(value: FormsTheme | null) {
    if (!sameTheme(value, this.#theme)) {
      this.#theme = value;
      this.#notify();
    }
  }

  connectedCallback(): void {
    this.#endOuter = requestFormsConfig(this, (outer) => {
      this.#outer = outer;
      this.#notify();
    });

    announceFormsProvider(this);
  }

  disconnectedCallback(): void {
    this.#endOuter?.();
    this.#endOuter = undefined;
    this.#outer = {};
  }

  #value(): FormsContextValue {
    return { i18n: this.#i18n ?? this.#outer.i18n, theme: this.#theme ?? this.#outer.theme };
  }

  #notify(): void {
    const value = this.#value();

    for (const consumer of this.#consumers) {
      consumer(value);
    }
  }
}

function sameTheme(a: FormsTheme | null, b: FormsTheme | null): boolean {
  return a === b || (a !== null && b !== null && JSON.stringify(a) === JSON.stringify(b));
}
