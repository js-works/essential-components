import type { TemplateResult } from 'lit';
import { html, svg } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

import type { NavItem } from '../index.js';

export {
  arrowLeftIcon,
  arrowRightIcon,
  checkIcon,
  chevronDownIcon,
  chevronIcon,
  closeIcon,
  dotsIcon,
  dotsVerticalIcon,
  gridIcon,
  groupIcon,
  hamburgerIcon,
  homeIcon,
  initialsIcon,
  initialsOf,
  itemIcon,
  menuIcon,
  panelIcon,
  searchIcon,
  selectorIcon,
};

// Line icons, 24 × 24, drawn in `currentColor`.
const line = (className: string, paths: TemplateResult<2>) =>
  html`<svg class="icon ${className}" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true">${paths}</svg>`;

// The search (and item switcher) button: a bolt, "go to an item, fast" (Tabler's `bolt`, MIT; a magnifier before, 2026-10-04).
const searchIcon = () => line('icon--bolt', svg`<path d="M13 3l0 7l6 0l-8 11l0 -7l-6 0l8 -11" />`);
const chevronIcon = () => line('icon--chevron', svg`<path d="m9 6 6 6-6 6" />`);
const panelIcon = () =>
  line(
    'icon--panel',
    svg`<rect x="3.5" y="4.5" width="17" height="15" rx="2.5" /><path d="M9.5 4.5v15" /><path d="m15.5 10-2 2 2 2" />`,
  );
const selectorIcon = () => line('icon--selector', svg`<path d="m8 9 4-4 4 4" /><path d="m16 15-4 4-4-4" />`);
// The app header's (Tabler's `chevron-down`, `arrow-left`, `arrow-right`, `home`, MIT).
const chevronDownIcon = () => line('icon--chevron-down', svg`<path d="M6 9l6 6l6 -6" />`);
const arrowLeftIcon = () =>
  line('icon--arrow-left', svg`<path d="M5 12l14 0" /><path d="M5 12l6 6" /><path d="M5 12l6 -6" />`);
const arrowRightIcon = () =>
  line('icon--arrow-right', svg`<path d="M5 12l14 0" /><path d="M13 18l6 -6" /><path d="M13 6l6 6" />`);
const homeIcon = () =>
  line(
    'icon--home',
    svg`<path d="M5 12l-2 0l9 -9l9 9l-2 0" /><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7" /><path d="M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6" />`,
  );
const checkIcon = () => line('icon--check', svg`<path d="m5 12 5 5L20 7" />`);
const closeIcon = () => line('icon--close', svg`<path d="M18 6 6 18" /><path d="m6 6 12 12" />`);
// The bottom bar's "Apps" (the whole navigation): four rounded squares (Tabler's `layout-grid`, MIT).
// The navigation's button in the phone's top bar (Tabler's `menu-2`, MIT).
const hamburgerIcon = () =>
  line('icon--hamburger', svg`<path d="M4 6h16" /><path d="M4 12h16" /><path d="M4 18h16" />`);

const menuIcon = () =>
  line(
    'icon--menu',
    svg`<rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" />`,
  );
// Tabler's `dots-vertical` (the kebab menu's, e.g. the footer's) and `dots` (a row's menu in the nav tree).
const dotsVerticalIcon = () =>
  line(
    'icon--dots-vertical',
    svg`<circle cx="12" cy="5" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="12" cy="19" r="1" />`,
  );
const dotsIcon = () =>
  line(
    'icon--dots',
    svg`<circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" />`,
  );

// The default logo: four filled squares, two of them lighter.
const gridIcon = () =>
  html`<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true">
    <rect x="3" y="3" width="7.5" height="7.5" rx="2" />
    <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" opacity="0.6" />
    <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" opacity="0.6" />
    <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" />
  </svg>`;

// "Board Manager" is "BM", "Payroll" is "Pa".
function initialsOf(title: string): string {
  const words = title.split(/[\s\-_/+&]+/).filter((word) => /\p{L}|\p{N}/u.test(word));
  const [first = '', second] = words;

  return second === undefined ? first.slice(0, 2) : `${first.charAt(0)}${second.charAt(0)}`.toUpperCase();
}

// An icon made of the first letters of a title (2026-10-07, the taskbar's tasks without an icon): a rounded square in
// the stroke of the line icons, the letters inside it.
const initialsIcon = (title: string) =>
  line(
    'icon--initials',
    svg`<rect x="1.5" y="1.5" width="21" height="21" rx="5" /><text x="12" y="12.6" text-anchor="middle" dominant-baseline="central">${
      initialsOf(title)
    }</text>`,
  );

// The icon of an item: its SVG markup from the config. Without one, none (made-up icons for hundreds of items help
// nobody), except where the icon is all there is (the rail): the first letters of its title; `'framed'`: in the
// rounded square of initialsIcon() (the rail's flyouts, 2026-10-07).
// `extra`: drawn on the tile (the dot of an open item, on its corner).
function itemIcon(item: NavItem, initials: boolean | 'framed' = false, extra: unknown = ''): TemplateResult | '' {
  if (item.icon !== undefined) {
    return html`<span class="tile" aria-hidden="true">${unsafeHTML(item.icon)}${extra}</span>`;
  }

  if (initials === 'framed') {
    return html`<span class="tile" aria-hidden="true">${initialsIcon(item.title)}${extra}</span>`;
  }

  return initials ? html`<span class="tile" aria-hidden="true">${initialsOf(item.title)}${extra}</span>` : '';
}

// The icon of a group or a subgroup (from the config's `groups`); an empty space of the same size without one, so the
// names stay aligned.
function groupIcon(icon: string | undefined): TemplateResult {
  return html`<span class="group-icon" aria-hidden="true">${icon === undefined ? '' : unsafeHTML(icon)}</span>`;
}
