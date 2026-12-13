import { createInstance } from 'i18next';
import MF2 from 'i18next-mf2';
import { initReactI18next } from 'react-i18next';

import { appKitResources } from '../main/index.js';

export { i18n };

// The demo's own texts (the app's namespace, `translation`): the form's labels.
const DEMO_TEXTS = {
  en: {
    'signup.name': 'Name',
    'signup.email': 'Email',
    'signup.age': 'Age',
    'signup.languages': 'Languages',
    'signup.start': 'Start',
    'signup.about': 'About you',
    'signup.newsletter': 'Send me the newsletter',
  },
  de: {
    'signup.name': 'Name',
    'signup.email': 'E-Mail',
    'signup.age': 'Alter',
    'signup.languages': 'Sprachen',
    'signup.start': 'Beginn',
    'signup.about': 'Über dich',
    'signup.newsletter': 'Newsletter senden',
  },
} as const;

const languageOf = () => (document.documentElement.lang.toLowerCase().startsWith('de') ? 'de' : 'en');

// The demo's i18next instance (MessageFormat 2): the app-kit package's texts and the demo's, in the language of `<html
// lang>`.
const i18n = createInstance();

void i18n.use(new MF2({ bidiIsolation: 'none' })).use(initReactI18next).init({
  lng: languageOf(),
  fallbackLng: 'en',
  keySeparator: false,
  resources: {
    en: { ...appKitResources.en, translation: DEMO_TEXTS.en },
    de: { ...appKitResources.de, translation: DEMO_TEXTS.de },
  },
  initAsync: false,
});

new MutationObserver(() => void i18n.changeLanguage(languageOf()))
  .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
