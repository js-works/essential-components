import type { I18nAdapter, MenuParams, MenuTextKey } from '../index.js';
import { EN } from '../texts/en.js';

export { createLocalizer, FALLBACK_LOCALE, NAMESPACE };

// The namespace of our texts in an `I18nAdapter`.
const NAMESPACE = 'menuKit';

const FALLBACK_LOCALE = 'en-US';

// A text in the adapter's language, else the English one (also without an adapter).
function createLocalizer(i18n: I18nAdapter | undefined) {
  const locale = validLocale(i18n?.currentLocale() ?? FALLBACK_LOCALE);

  return <K extends MenuTextKey>(key: K, params: MenuParams[K]): string => {
    const english = EN[key] as (values: MenuParams[K], locale: string) => string;

    return i18n?.translate(NAMESPACE, key, params, locale) ?? english(params, locale);
  };
}

// An invalid tag falls back to en-US instead of throwing.
function validLocale(locale: string): string {
  try {
    return new Intl.Locale(locale).toString();
  } catch {
    return FALLBACK_LOCALE;
  }
}
