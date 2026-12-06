import i18next from 'i18next';
import MF2 from 'i18next-mf2';
import { useTranslation } from 'react-i18next';

import type { MicroAppI18n, MicroAppI18nOptions, MicroAppTranslate } from './api/i18n.js';
import { mantineKitResources } from './texts.js';

export { createMicroAppI18n };

/**
 * The i18next of a micro-app: its own instance (not the global one), MessageFormat 2 (`i18next-mf2`, no isolation
 * marks), the kit's resources (its own texts and the packages' it wraps) and the app's texts under `app` (the default
 * namespace, flat keys: `keySeparator: false`), in the bundle (`initAsync: false`: the first render is translated).
 * The language: a fixed one, or the page's (`<html lang>`, observed), `en` the fallback. No declaration of i18next's
 * own types (`CustomTypeOptions`, global): the keys are typed by the app's English texts.
 */
function createMicroAppI18n<T extends Readonly<Record<string, string>> = Readonly<Record<string, never>>>(
  { texts, language }: MicroAppI18nOptions<T> = {},
): MicroAppI18n<keyof T & string> {
  type Key = keyof T & string;

  const own: Readonly<Record<string, Readonly<Record<string, string>>>> = texts ?? { en: {} };
  const languages = Object.keys(own);
  const kit = mantineKitResources as Readonly<Record<string, object>>;
  const i18n = i18next.createInstance();
  const pageLanguage = () => document.documentElement.lang || 'en';

  void i18n.use(new MF2({ bidiIsolation: 'none' })).init({
    initAsync: false,
    lng: language ?? pageLanguage(),
    fallbackLng: 'en',
    supportedLngs: languages,
    nonExplicitSupportedLngs: true,
    defaultNS: 'app',
    keySeparator: false,
    resources: Object.fromEntries(languages.map((lng) => [lng, { ...kit[lng] ?? kit['en'], app: own[lng] }])),
    interpolation: { escapeValue: false }, // React escapes
  });

  if (language === undefined) {
    new MutationObserver(() => void i18n.changeLanguage(pageLanguage())).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['lang'],
    });
  }

  // Untyped by i18next (no declaration of its types): the keys are checked by `Key`.
  const resolve = i18n.t.bind(i18n) as unknown as (key: string, options?: object) => string;
  const translators = new Map<string, MicroAppTranslate<Key>>();

  const translatorFor = (lng: string): MicroAppTranslate<Key> => {
    let translator = translators.get(lng);

    if (translator === undefined) {
      translator = (key, params) => resolve(key, { ...params, lng });
      translators.set(lng, translator);
    }

    return translator;
  };

  return {
    i18n,
    translate: (key, params) => resolve(key, { ...params }),
    translateKey: (key, params) => resolve(key, { ...params }),
    // The instance is given to the hook, no provider needed: it also works where the overlays package renders (the
    // dialogs, the toasts), whatever React context is there.
    useTranslate: () => translatorFor(useTranslation('app', { i18n, useSuspense: false }).i18n.language),
    useLanguage: () => useTranslation('app', { i18n, useSuspense: false }).i18n.language,
  };
}
