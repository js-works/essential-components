import type { I18nAdapter, UiElementsTheme } from '../../index.js';
import type { UiElementsContextValue } from '../shared/ui-elements-context.js';
import {
  announceUiElementsProvider,
  ContextRequestEvent,
  providerConnected,
  providerDisconnected,
  requestUiElementsConfig,
  uiElementsContext,
} from '../shared/ui-elements-context.js';

export { UiElementsProviderElement };

const STYLE = ':host { display: contents; }';

/**
 * The i18n adapter and the theme of the fields and buttons inside it (also inside their shadow roots): they ask the
 * nearest provider when connected, and follow its changes in place. What it leaves out (`null`) is the outer
 * provider's; without any provider, English texts and the default theme.
 *
 * The app registers it under a tag of its choice:
 * ```ts
 * customElements.define('ui-elements-provider', UiElementsProviderElement);
 * ```
 * ```html
 * <ui-elements-provider .i18n=${i18nAdapter} .theme=${theme}>…</ui-elements-provider>
 * ```
 *
 * It takes no space (`display: contents`).
 */
class UiElementsProviderElement extends HTMLElement {
  #i18n: I18nAdapter | null = null;

  #theme: UiElementsTheme | null = null;

  #outer: UiElementsContextValue = {};

  readonly #consumers = new Set<(value: UiElementsContextValue) => void>();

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
      if (
        !(event instanceof ContextRequestEvent) || event.context !== uiElementsContext || event.contextTarget === this
      ) {
        return;
      }

      const callback = (value: UiElementsContextValue) => event.callback(value, unsubscribe);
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
   * The look of the fields inside (`createUiElementsTheme()` of `@local/ui-elements/themes`); `null` (the default): the outer
   * provider's, else the default. Compared by its values: a new object with the same values changes nothing.
   */
  get theme(): UiElementsTheme | null {
    return this.#theme;
  }

  set theme(value: UiElementsTheme | null) {
    if (!sameTheme(value, this.#theme)) {
      this.#theme = value;
      this.#notify();
    }
  }

  connectedCallback(): void {
    this.#endOuter = requestUiElementsConfig(this, (outer) => {
      this.#outer = outer;
      this.#notify();
    });

    announceUiElementsProvider(this);
    providerConnected(this);
  }

  disconnectedCallback(): void {
    providerDisconnected(this);
    this.#endOuter?.();
    this.#endOuter = undefined;
    this.#outer = {};
  }

  #value(): UiElementsContextValue {
    return { i18n: this.#i18n ?? this.#outer.i18n, theme: this.#theme ?? this.#outer.theme };
  }

  #notify(): void {
    const value = this.#value();

    for (const consumer of this.#consumers) {
      consumer(value);
    }
  }
}

function sameTheme(a: UiElementsTheme | null, b: UiElementsTheme | null): boolean {
  return a === b || (a !== null && b !== null && JSON.stringify(a) === JSON.stringify(b));
}
