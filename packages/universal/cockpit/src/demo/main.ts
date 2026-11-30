// The design language first, so the demo's own CSS comes after it.
import './ui/ui.css';
import './demo.css';

import type { CockpitAction, CockpitElement } from '../main/index.js';
import {
  createAppHeaderClass,
  createCockpitClass,
  createSettingsMenu,
  createSystemBannerClass,
  routeByHash,
} from '../main/index.js';
import { FEW, GROUPS, MANY, SOME } from './apps.js';
import { DEMO_APP_HEADER_TAG, DemoApp } from './demo-app.js';
import {
  applyAccent,
  applyLanguage,
  MENU,
  navigationSetting,
  restoreLanguage,
  SETTINGS_ACCENTS,
  SETTINGS_LANGUAGES,
  storedSettings,
  storeSettings,
  USER,
  userMenu,
  withItemMenu,
} from './footer.js';
import { DEMO_I18N } from './i18n.js';
import { loginDemo } from './login.js';

// The page: a cockpit with 3, 30 or 100 apps (kept in the query string: the apps of a cockpit are fixed, so a change
// reloads the page). Its footer has the page's settings: the number of apps, the language and the color scheme.
const SETS = { few: FEW, some: SOME, many: MANY } as const;
const param = new URLSearchParams(location.search).get('apps');
const set: keyof typeof SETS = param === 'some' || param === 'many' ? param : 'few';

// "Sign out" shows the login screen (`createLoginClass`); any username and password sign in again.
const { signOut, restore } = loginDemo({
  title: set === 'few' ? 'My Office' : 'Acme Office',
  subtitle: set === 'few' ? 'Team workspace' : 'Acme Corporation · Headquarters',
  accent: 'violet',
  storageKey: 'cockpit-demo:signed-in',
});

const appsAction: CockpitAction = {
  id: 'apps',
  label: 'Apps',
  icon:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></svg>',
  choices: {
    options: [{ value: 'few', label: '3 apps' }, { value: 'some', label: '30 apps' }, {
      value: 'many',
      label: '100 apps',
    }],
    value: () => set,
    onChange: (value) => {
      location.href = `${location.pathname}${value === 'few' ? '' : `?apps=${value}`}`;
    },
  },
};

restoreLanguage();

customElements.define(DEMO_APP_HEADER_TAG, createAppHeaderClass({ i18n: DEMO_I18N }));
customElements.define('demo-app', DemoApp);
customElements.define('app-system-banner', createSystemBannerClass({ i18n: DEMO_I18N }));
customElements.define('app-cockpit', createCockpitClass({ i18n: DEMO_I18N }));

const cockpitElement = document.querySelector<CockpitElement>('app-cockpit')!;

// The settings in one menu (`createSettingsMenu`): the page's color scheme, the accent (the page's and the cockpit's),
// the cockpit's density, the page's language; kept per browser by the page (`storedSettings()`).
const settingsMenu = createSettingsMenu({
  accents: SETTINGS_ACCENTS,
  densities: true,
  languages: SETTINGS_LANGUAGES,
  initial: { accent: 'violet', ...storedSettings() },
  i18n: DEMO_I18N,
  onChange: (value) => {
    const { scheme, accent, density, language } = value;

    storeSettings(value);
    document.documentElement.dataset['scheme'] = scheme;
    applyAccent(accent);
    applyLanguage(language);
    cockpitElement.density = density;
  },
});

// The cockpit's data and parts: properties of the element.
Object.assign(
  cockpitElement,
  {
    headline: set === 'few' ? 'My Office' : 'Acme Office',
    subheadline: set === 'few' ? 'Team workspace' : 'Acme Corporation · Headquarters',
    // Each app with a made-up menu in the sidebar's tree.
    items: SETS[set].map(withItemMenu(cockpitElement)),
    // The 100 apps: icons for their groups, one group at a time (a select on top of the list).
    groups: set === 'many' ? GROUPS : [],
    groupDisplay: set === 'many' ? 'select' : 'sections',
    // The open apps below the open one.
    taskbar: true,
    actions: [appsAction, navigationSetting('app-cockpit', { density: false }), settingsMenu.action],
    menu: MENU,
    user: USER,
    userMenu: userMenu(() => void signOut()),
  } satisfies Partial<CockpitElement>,
);

// The open app in the URL's hash (the cockpit itself never touches the URL).
routeByHash(cockpitElement);

restore();
