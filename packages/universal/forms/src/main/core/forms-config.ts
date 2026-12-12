import type { FormsTheme, I18nAdapter } from '../index.js';
import { DEFAULT_THEME } from '../themes/default.js';
import { requestFormsConfig } from './forms-context.js';

export { FormsConfigLink };

type FormsConfigListeners = {
  // The adapter or the theme changed (a provider's, or the element moved to another one).
  config: () => void;
  // The adapter's language changed.
  texts: () => void;
};

// An element's adapter and theme: the nearest provider's, else none and the default theme. Connected, it follows the
// provider and the adapter's `onChange`.
class FormsConfigLink {
  readonly #listeners: FormsConfigListeners;

  #i18n: I18nAdapter | undefined;

  #theme: FormsTheme = DEFAULT_THEME;

  #host: Element | undefined;

  #endRequest: (() => void) | undefined;

  #endTexts: (() => void) | undefined;

  constructor(listeners: FormsConfigListeners) {
    this.#listeners = listeners;
  }

  get i18n(): I18nAdapter | undefined {
    return this.#i18n;
  }

  get theme(): FormsTheme {
    return this.#theme;
  }

  // On connect: asks the provider (which may change the config at once), then follows the adapter.
  connect(host: Element): void {
    this.#request(host);
    this.#endTexts = this.#i18n?.onChange?.(() => this.#listeners.texts());
    this.#host = host;
  }

  disconnect(): void {
    this.#host = undefined;
    this.#endRequest?.();
    this.#endRequest = undefined;
    this.#endTexts?.();
    this.#endTexts = undefined;
  }

  // Asks again while connected (a provider the request did not reach: React's, across a portal).
  ask(): void {
    if (this.#host !== undefined) {
      this.#endRequest?.();
      this.#request(this.#host);
    }
  }

  #request(host: Element): void {
    this.#endRequest = requestFormsConfig(host, (value) => {
      const i18n = value.i18n;
      const theme = value.theme ?? DEFAULT_THEME;

      if (i18n === this.#i18n && theme === this.#theme) {
        return;
      }

      if (i18n !== this.#i18n && this.#host !== undefined) {
        this.#endTexts?.();
        this.#endTexts = i18n?.onChange?.(() => this.#listeners.texts());
      }

      this.#i18n = i18n;
      this.#theme = theme;
      this.#listeners.config();
    });
  }
}
