import { createInstance } from 'i18next';
import MF2 from 'i18next-mf2';
import { initReactI18next } from 'react-i18next';

import { mantineKitResources } from '../main/index.js';

export { i18n };

// The demo's own texts (the app's namespace, `translation`): the form's labels and messages.
const DEMO_TEXTS = {
  en: {
    'signup.name': 'Name',
    'signup.email': 'Email',
    'signup.age': 'Age',
    'signup.password': 'Password (validated while typing)',
    'signup.confirm': 'Confirm password',
    'signup.country': 'Country',
    'signup.languages': 'Languages',
    'signup.city': 'City',
    'signup.mentor': 'Mentor (type to search)',
    'signup.team': 'Team (all when the list opens)',
    'signup.birthday': 'Birthday',
    'signup.about': 'About you',
    'signup.newsletter': 'Send me the newsletter',
    'signup.terms': 'I accept the terms',
    'signup.passwordsDiffer': 'The passwords do not match.',
    'signup.taken': 'This email is already registered.',
  },
  de: {
    'signup.name': 'Name',
    'signup.email': 'E-Mail',
    'signup.age': 'Alter',
    'signup.password': 'Passwort (wird beim Tippen geprüft)',
    'signup.confirm': 'Passwort bestätigen',
    'signup.country': 'Land',
    'signup.languages': 'Sprachen',
    'signup.city': 'Stadt',
    'signup.mentor': 'Mentor (tippen, um zu suchen)',
    'signup.team': 'Team (alle beim Öffnen der Liste)',
    'signup.birthday': 'Geburtstag',
    'signup.about': 'Über dich',
    'signup.newsletter': 'Newsletter senden',
    'signup.terms': 'Ich akzeptiere die Bedingungen',
    'signup.passwordsDiffer': 'Die Passwörter stimmen nicht überein.',
    'signup.taken': 'Diese E-Mail ist schon registriert.',
  },
} as const;

const languageOf = () => (document.documentElement.lang.toLowerCase().startsWith('de') ? 'de' : 'en');

// The demo's i18next instance (MessageFormat 2): the kit's texts and the demo's, in the language of `<html lang>`.
const i18n = createInstance();

void i18n.use(new MF2({ bidiIsolation: 'none' })).use(initReactI18next).init({
  lng: languageOf(),
  fallbackLng: 'en',
  keySeparator: false,
  resources: {
    en: { ...mantineKitResources.en, translation: DEMO_TEXTS.en },
    de: { ...mantineKitResources.de, translation: DEMO_TEXTS.de },
  },
  initAsync: false,
});

new MutationObserver(() => void i18n.changeLanguage(languageOf()))
  .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
