// The design language first, so the CSS of the demos comes after it.
import './ui/ui.css';
import './demo.css';

import type { CockpitElement, MenuSection, NavItem } from '@local/cockpit';
import { createCockpitClass, createSettingsMenu, routeByHash } from '@local/cockpit';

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
} from '../packages/universal/cockpit/src/demo/footer.js';
import { DEMO_I18N } from '../packages/universal/cockpit/src/demo/i18n.js';
import { loginDemo } from '../packages/universal/cockpit/src/demo/login.js';
import { mantineContent } from './login/mantine-login.js';

// The page: an app cockpit, with every demo as one of its mini-apps. The page's settings (in the cockpit's footer) set
// `<html lang>` and the color scheme for every demo. Each demo is a light DOM custom element of its project, loaded
// when it is opened the first time, and registered then under a tag name of our choice.
function define(tag: string, element: CustomElementConstructor): void {
  if (customElements.get(tag) === undefined) {
    customElements.define(tag, element);
  }
}

restoreLanguage();

// The settings (`createSettingsMenu` of the cockpit): the page's color scheme (light by default), the accent of the
// page, the cockpit and the apps (indigo by default), and the page's language, kept per browser by the page
// (`storedSettings()`). No density: the apps (Mantine) have none; the cockpit's own stays in the "Navigation" menu.
const settingsMenu = createSettingsMenu({
  accents: SETTINGS_ACCENTS,
  languages: SETTINGS_LANGUAGES,
  initial: { scheme: 'light', accent: 'indigo', ...storedSettings() },
  i18n: DEMO_I18N,
  onChange: (value) => {
    storeSettings(value);
    document.documentElement.dataset['scheme'] = value.scheme;
    applyAccent(value.accent, 'indigo');
    applyLanguage(value.language);
  },
});

// Prototypes to try out, in a section of the kebab menu (2026-10-09, the user's wish), before "Reset demo": a check
// item each, remembered per browser. "Filter drawer": the data table's filters in a drawer at the right edge
// instead of the filter view, for every table (the attribute `data-data-table-filter-drawer` on `<html>`, which every
// table follows live; a page flag of the prototype, not an API, see the todo in `packages/universal/data-table/AGENTS.md`). On
// by default (2026-10-11, the user's wish; off before): only an "off" remembered turns it off.
const FILTER_DRAWER = 'data-data-table-filter-drawer';
const FILTER_DRAWER_KEY = 'demo-page:filter-drawer';

try {
  document.documentElement.toggleAttribute(FILTER_DRAWER, localStorage.getItem(FILTER_DRAWER_KEY) !== 'off');
} catch {
  // Not remembered: on.
  document.documentElement.setAttribute(FILTER_DRAWER, '');
}

// "Tree navigation": every app's modules as a tree beside its content, collapsible to a rail, instead of tabs (the
// attribute `data-micro-app-frame-tree` on `<html>`, which every `MicroAppFrame` of `@local/mantine-kit` follows live;
// a page flag of the prototype, not an API). Off by default.
const TREE = 'data-micro-app-frame-tree';
const TREE_KEY = 'demo-page:tree-navigation';

try {
  document.documentElement.toggleAttribute(TREE, localStorage.getItem(TREE_KEY) === 'on');
} catch {
  // Not remembered: off.
}

const prototypesSection: MenuSection = {
  label: 'Prototypes',
  items: [{
    id: 'tree-navigation',
    label: 'Tree navigation',
    checked: () => document.documentElement.hasAttribute(TREE),
    onSelect: () => {
      const on = document.documentElement.toggleAttribute(TREE);

      try {
        localStorage.setItem(TREE_KEY, on ? 'on' : 'off');
      } catch {
        // Not remembered.
      }
    },
  }, {
    id: 'filter-drawer',
    label: 'Filter drawer',
    checked: () => document.documentElement.hasAttribute(FILTER_DRAWER),
    onSelect: () => {
      const on = document.documentElement.toggleAttribute(FILTER_DRAWER);

      try {
        localStorage.setItem(FILTER_DRAWER_KEY, on ? 'on' : 'off');
      } catch {
        // Not remembered.
      }
    },
  }],
};

// The made-up kebab menu of the cockpit's demo, with the prototypes before its last section ("Reset demo").
const menu: readonly MenuSection[] = [...MENU.slice(0, -1), prototypesSection, ...MENU.slice(-1)];

// Tabler icons (MIT), drawn in `currentColor`. The folders and the five real apps have icons, the demos of the components (Internals) none (2026-10-07).
const icon = (paths: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;

customElements.define(
  'app-cockpit',
  createCockpitClass({
    i18n: DEMO_I18N,
    // The base text size of the cockpit, the same as the apps' (`demo/demo.css`).
    theme: { fontSize: '14px' },
  }),
);

// The cockpit's data and parts: properties of the element.
const cockpitElement = document.querySelector<CockpitElement>('app-cockpit')!;

Object.assign(
  cockpitElement,
  {
    headline: 'Back Office',
    subheadline: 'Acme Corporate',
    // The search (Ctrl K), although there are only a few apps.
    search: 'always',
    // The apps of "Apps" pinned (`placement`, 2026-10-08, the user's wishes; "Administration" too for a few hours):
    // entries of their own, first (the topbar's line, the rail, the start page); in the expanded sidebar and the search
    // still in their folder.
    // No "Recent" section. Two groups (sections): "Main" with the folders "Apps" (Human Resources, Time Tracker, Board
    // Manager) and "Administration" (File Center, User Manager; 2026-10-08, the user's wish: one folder "Applications"
    // before), "Internals" with the folders
    // (subgroups, their apps indented along a guide line). The folders of "Internals" (Data, Overlays, Kits, Shell) and the five real apps have icons, the folders "Apps" and "Administration" none (2026-10-09, the user's wish).
    recentCount: 0,
    collapsibleGroups: 'never',
    // The open apps below the open one (2026-10-07): switch between them, close them.
    taskbar: true,
    groups: [{
      name: 'Main',
      subgroups: [{
        name: 'Apps',
      }, {
        name: 'Administration',
        // Pinned (2026-10-08, the user's wish): an entry of its own in the topbar (a dropdown) and the rail.
        placement: 'pinned',
      }],
    }, {
      name: 'Internals',
      // Folders by kind, so the topbar's two-pane menu shows them beside their demos.
      subgroups: [
        {
          name: 'Data',
          icon: icon(
            '<path d="M3 5a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z"/><path d="M3 10h18"/><path d="M10 3v18"/>',
          ),
        },
        {
          name: 'Overlays',
          icon: icon(
            '<path d="M8 9h8"/><path d="M8 13h6"/><path d="M18 4a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-5l-5 3v-3h-2a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3h12z"/>',
          ),
        },
        {
          name: 'Kits',
          icon: icon(
            '<path d="M3 12l3 3l3 -3l-3 -3z"/><path d="M15 12l3 3l3 -3l-3 -3z"/><path d="M9 6l3 3l3 -3l-3 -3z"/><path d="M9 18l3 3l3 -3l-3 -3z"/>',
          ),
        },
        {
          name: 'Shell',
          icon: icon(
            '<path d="M4 6a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z"/><path d="M9 4v16"/>',
          ),
        },
        {
          name: 'XWiki',
          icon: icon(
            '<path d="M3 19a9 9 0 0 1 9 0a9 9 0 0 1 9 0"/><path d="M3 6a9 9 0 0 1 9 0a9 9 0 0 1 9 0"/><path d="M3 6l0 13"/><path d="M12 6l0 13"/><path d="M21 6l0 13"/>',
          ),
        },
      ],
    }],
    // Opened without a hash (2026-10-08, the user's wish; the start page for a few hours that day, Human Resources
    // before, the Board Manager before that).
    defaultItem: 'human-resources',
    // The start page (2026-10-08, the user's wish): shown when every app is closed, and by the logo. Not
    // `startPage: true` here: the footer's "Navigation" menu sets the attribute `start-page` (on by default), and a
    // stored "Off" must win.
    // The cockpit's navigation (position, colors, density), the settings (the page's color scheme, accent and
    // language: `createSettingsMenu`), and a made-up menu, from the cockpit's own demo.
    actions: [
      // The navigation dark by default (2026-10-08, the user's wish; like the page before), the topbar of two lines
      // by default (2026-10-08, the user's wish; automatic before).
      // The start page on by default, switchable (2026-10-08, the user's wish).
      navigationSetting('app-cockpit', { scheme: 'dark', nav: 'top', startPage: true }),
      settingsMenu.action,
    ],
    menu,
    // A made-up signed-in user, with their menu (from the cockpit's own demo).
    user: USER,
    userMenu: userMenu(() => signOut()),
    // Each app with a made-up menu in the sidebar's tree (`withItemMenu` of the cockpit's demo).
    items: ([
      {
        id: 'human-resources',
        title: 'Human Resources',
        description: 'Employees, departments, recruiting, onboarding and offboarding',
        group: 'Main',
        subgroup: 'Apps',
        placement: 'pinned',
        icon: icon(
          '<path d="M10 13a2 2 0 1 0 4 0a2 2 0 0 0 -4 0"/><path d="M8 21v-1a2 2 0 0 1 2 -2h4a2 2 0 0 1 2 2v1"/><path d="M15 5a2 2 0 1 0 4 0a2 2 0 0 0 -4 0"/><path d="M17 10h2a2 2 0 0 1 2 2v1"/><path d="M5 5a2 2 0 1 0 4 0a2 2 0 0 0 -4 0"/><path d="M3 13v-1a2 2 0 0 1 2 -2h2"/>',
        ),
        element: 'human-resources-demo',
        load: async () => {
          define(
            'human-resources-demo',
            (await import('./human-resources/app/human-resources-demo.js')).HumanResourcesDemo,
          );
        },
      },
      {
        id: 'time-tracker',
        title: 'Time Tracker',
        description: 'The clock, timesheets, leave, sick calls and the team calendar',
        group: 'Main',
        subgroup: 'Apps',
        placement: 'pinned',
        icon: icon('<path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0"/><path d="M12 7v5l3 3"/>'),
        element: 'time-tracker-demo',
        load: async () => {
          define('time-tracker-demo', (await import('./time-tracker/app/time-tracker-demo.js')).TimeTrackerDemo);
        },
      },
      {
        id: 'board-manager',
        title: 'Board Manager',
        description: 'Boards, meetings, agendas, minutes and documents',
        group: 'Main',
        subgroup: 'Apps',
        placement: 'pinned',
        icon: icon(
          '<path d="M3 4l18 0"/><path d="M4 4v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-10"/><path d="M12 16l0 4"/><path d="M9 20l6 0"/><path d="M8 12l3 -3l2 2l3 -3"/>',
        ),
        element: 'board-manager-demo',
        load: async () => {
          const { createBoardManagerClass } = await import('./board-manager/app/board-manager-element.js');

          define('board-manager-demo', createBoardManagerClass({ shadowRoot: false, hash: 'board-manager' }));
        },
      },
      {
        id: 'file-center',
        title: 'File Center',
        description: 'Storages, folders and files, like a file manager',
        group: 'Main',
        subgroup: 'Administration',
        icon: icon(
          '<path d="M9 3h3l2 2h5a2 2 0 0 1 2 2v7a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2"/><path d="M17 16v2a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2h2"/>',
        ),
        element: 'file-center-demo',
        load: async () => {
          define('file-center-demo', (await import('./file-center/app/file-center-demo.js')).FileCenterDemo);
        },
      },
      {
        id: 'user-manager',
        title: 'User Manager',
        description: 'Users, groups, roles, and who may do what where',
        group: 'Main',
        subgroup: 'Administration',
        icon: icon(
          '<path d="M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1 -8.5 15a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3"/><path d="M11 11a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M12 12l0 2.5"/>',
        ),
        element: 'user-manager-demo',
        load: async () => {
          define('user-manager-demo', (await import('./user-manager/app/user-manager-demo.js')).UserManagerDemo);
        },
      },
      {
        id: 'data-table',
        title: 'Data table',
        description: 'A data table: search, filters, sorting, paging',
        group: 'Internals',
        subgroup: 'Data',
        element: 'data-table-demo',
        load: async () => {
          define(
            'data-table-demo',
            (await import('../packages/universal/data-table/src/demo/data-table-demo.js')).DataTableDemo,
          );
        },
      },
      {
        id: 'file-upload',
        title: 'File upload',
        description: 'Drop or choose files, with progress and validation',
        group: 'Internals',
        subgroup: 'Data',
        element: 'file-upload-demo',
        load: async () => {
          define(
            'file-upload-demo',
            (await import('../packages/universal/file-upload/src/demo/file-upload-demo.js')).FileUploadDemo,
          );
        },
      },
      {
        id: 'upload-manager',
        title: 'Upload manager',
        description: 'The files of a place: a table with search, filters and paging, and a dropzone',
        group: 'Internals',
        subgroup: 'Data',
        element: 'upload-manager-demo',
        load: async () => {
          define(
            'upload-manager-demo',
            (await import('../packages/universal/upload-manager/src/demo/upload-manager-demo.js')).UploadManagerDemo,
          );
        },
      },
      {
        id: 'archive',
        title: 'Archive',
        description: 'A ZIP, a TAR (also gzipped) or a gzipped file, made in the browser without dependencies',
        group: 'Internals',
        subgroup: 'Data',
        element: 'archive-demo',
        load: async () => {
          define('archive-demo', (await import('../packages/universal/archive/src/demo/archive-demo.js')).ArchiveDemo);
        },
      },
      {
        id: 'date-picker',
        title: 'Date picker',
        description: 'Dates, weeks, months, quarters, years and times, one, several or a range',
        group: 'Internals',
        subgroup: 'Data',
        element: 'date-picker-demo',
        load: async () => {
          define(
            'date-picker-demo',
            (await import('../packages/universal/date-picker/src/demo/date-picker-demo.js')).DatePickerDemo,
          );
        },
      },
      {
        id: 'forms',
        title: 'Forms',
        description: 'Form-associated fields in the design language\'s look, with React wrappers',
        group: 'Internals',
        subgroup: 'Data',
        element: 'forms-demo',
        load: async () => {
          define('forms-demo', (await import('../packages/universal/forms/src/demo/forms-demo.js')).FormsDemo);
        },
      },
      {
        id: 'dialogs',
        title: 'Dialogs',
        description: 'Confirmations, prompts and forms in dialogs',
        group: 'Internals',
        subgroup: 'Overlays',
        element: 'dialogs-demo',
        load: async () => {
          define('dialogs-demo', (await import('../packages/universal/dialogs/src/demo/dialogs-demo.js')).DialogsDemo);
        },
      },
      {
        id: 'toasts',
        title: 'Toasts',
        description: 'Short messages that go away by themselves',
        group: 'Internals',
        subgroup: 'Overlays',
        element: 'toasts-demo',
        load: async () => {
          define('toasts-demo', (await import('../packages/universal/toasts/src/demo/toasts-demo.js')).ToastsDemo);
        },
      },
      {
        id: 'mantine-kit',
        title: 'Mantine kit',
        description: 'The building blocks of Mantine apps: the micro-app\'s header, forms, rich text, the theme',
        group: 'Internals',
        subgroup: 'Kits',
        element: 'mantine-kit-demo',
        load: async () => {
          define(
            'mantine-kit-demo',
            (await import('../packages/mantine/mantine-kit/src/demo/mantine-kit-demo.js')).MantineKitDemo,
          );
        },
      },
      {
        id: 'ui',
        title: 'UI',
        description: 'The building blocks of React apps without a UI library: the root, the frame, forms, tables',
        group: 'Internals',
        subgroup: 'Kits',
        element: 'ui-demo',
        load: async () => {
          define('ui-demo', (await import('../packages/react/ui/src/demo/ui-demo.js')).UiDemo);
        },
      },
      {
        id: 'cockpit',
        title: 'Cockpit',
        description: 'The shell of this page, and the header of an app',
        group: 'Internals',
        subgroup: 'Shell',
        element: 'cockpit-demo',
        load: async () => {
          define('cockpit-demo', (await import('../packages/universal/cockpit/src/demo/cockpit-demo.js')).CockpitDemo);
        },
      },
      {
        id: 'combo-kit',
        title: 'Combo kit',
        description: 'Selects, comboboxes and autocompletes: the input, the popup and the chips',
        group: 'Internals',
        subgroup: 'Kits',
        element: 'combo-kit-demo',
        load: async () => {
          define(
            'combo-kit-demo',
            (await import('../packages/universal/combo-kit/src/demo/combo-kit-demo.js')).ComboKitDemo,
          );
        },
      },
      {
        id: 'menu-kit',
        title: 'Menu kit',
        description: 'Menu buttons, submenus and context menus: the keys, the focus and the popup',
        group: 'Internals',
        subgroup: 'Kits',
        element: 'menu-kit-demo',
        load: async () => {
          define(
            'menu-kit-demo',
            (await import('../packages/universal/menu-kit/src/demo/menu-kit-demo.js')).MenuKitDemo,
          );
        },
      },
      {
        id: 'xwiki-ui',
        title: 'XWiki UI',
        description: 'The attachment manager of an XWiki page',
        group: 'Internals',
        subgroup: 'XWiki',
        element: 'xwiki-ui-demo',
        load: async () => {
          define('xwiki-ui-demo', (await import('../packages/xwiki/xwiki-ui/src/demo/xwiki-ui-demo.js')).XWikiUiDemo);
        },
      },
    ] satisfies NavItem[]).map(withItemMenu(cockpitElement)),
  } satisfies Partial<CockpitElement>,
);

// The open app in the URL's hash: its first segment (`#board-manager/boards/b1`), a history entry per app, Back and
// Forward (the cockpit itself never touches the URL).
routeByHash(cockpitElement);

// Signing out (the user menu's "Sign out") shows the login screen in place of the cockpit (the cockpit's demo login),
// with Mantine's forms in it (`login/mantine-login.tsx`).
const { signOut, restore } = loginDemo({
  title: 'Back Office',
  subtitle: 'Welcome to Acme Corporate',
  accent: 'indigo',
  storageKey: 'demo-page:signed-in',
  content: mantineContent,
});

restore();
