import { overlayScrollbarStyles } from '../scrollbar-styles.js';
import type { ThemeValues } from './index.js';

export { sidebarStyles };

// The cockpit's CSS: the sidebar: the brand, the lists, the items, the group select, the user, the footer.
function sidebarStyles(v: ThemeValues): string {
  return /* css */ `
/* Sidebar */

.sidebar {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  min-height: 0;
  padding: 14px 12px 12px;
  border-right: 1px solid ${v.divider};
  background: ${v.sidebar};
  color: ${v.text};
  /* Every light-dark() color inside resolves to its dark side (also the slotted parts). */
  color-scheme: dark;

  :host([nav-scheme='page']) & {
    color-scheme: inherit;
  }
  -webkit-user-select: none;
  user-select: none;
}

.brand {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 36px;
  /* The logo's left edge lines up with the app icons below. A subtle line below the header, from edge to edge of the
     sidebar (the margins undo the sidebar's padding). */
  margin: 0 -12px;
  padding: 0 14px 12px 20px;
  border-bottom: 1px solid ${v.divider};
  overflow: hidden;

  ::slotted([slot='logo']) {
    flex: none;
    max-width: 36px;
    max-height: 36px;
  }
}

/* The logo as the sidebar's toggle: a plain button around it. */
.brand-toggle {
  display: grid;
  flex: none;
  place-items: center;
  margin: 0 -4px;
  padding: 0 4px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  cursor: pointer;
  transition: background-color 120ms;

  &:hover {
    background: ${v.hover};
  }

  &:focus-visible {
    outline-offset: -2px;
  }
}

/* The default logo: 22px (22px). */
.brand-logo svg {
  font-size: calc(${v.fontSize} * 22 / 14);
}

.brand-logo {
  display: grid;
  flex: none;
  place-items: center;
  width: 24px;
  height: 36px;
  /* Transparent, in the accent color (its dark-scheme side: the sidebar is dark). */
  color: ${v.accent};
}

.brand-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

/* With a start page (start-page): the logo is a button that opens it; only the pointer shows it. */
.brand-start-page {
  display: grid;
  flex: none;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: ${v.radius};
  background: none;
  color: inherit;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${v.accent};
    outline-offset: 2px;
  }
}

/* The optional subtitle under the title (the config's subtitle), small and muted. */
.brand-subtitle {
  overflow: hidden;
  color: ${v.muted};
  font-size: calc(${v.fontSize} * 12 / 14);
  font-weight: 500;
  letter-spacing: 0.01em;
  line-height: 1.15;
  white-space: nowrap;
  text-overflow: ellipsis;
  /* Room for the descenders (the line is tight; overflow is hidden for the ellipsis), without moving anything. */
  padding-bottom: 0.15em;
  margin: -1px 0 -0.15em;
}

.brand-title {
  overflow: hidden;
  font-size: calc(${v.fontSize} * 15 / 14);
  line-height: 1.15;
  font-weight: 650;
  letter-spacing: -0.01em;
  white-space: nowrap;
  text-overflow: ellipsis;
  padding-bottom: 0.15em;
  margin-bottom: -0.15em;
}

.search-button {
  display: grid;
  flex: none;
  place-items: center;
  width: 32px;
  height: 32px;
  margin-left: auto;
  padding: 0;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: ${v.muted};
  cursor: pointer;
  transition: background-color 120ms, color 120ms;

  &:hover {
    background: ${v.hover};
    color: ${v.text};
  }

  &:focus-visible {
    outline-offset: -2px;
  }
}

.key {
  flex: none;
  padding: 1px 5px;
  border: 1px solid ${v.divider};
  border-bottom-width: 2px;
  border-radius: 4px;
  background: ${v.background};
  color: ${v.muted};
  font-family: inherit;
  font-size: calc(${v.fontSize} * 11 / 14);
  font-weight: 500;
  line-height: 1.4;
}

.nav {
  flex: 1;
  min-height: 0;
  margin: 0 -12px;
  padding: 0 12px 8px;
  overflow: auto;
  /* No bounce at its ends (Firefox's elastic overscroll), and the page does not scroll on (not
     "contain", which keeps the bounce). The same for every scroll area of the cockpit. */
  overscroll-behavior: none;
}

/* Its scrollbar like an overlay scrollbar: only over the sidebar, wider on the pointer (\`overlayScrollbarStyles\`). */
${overlayScrollbarStyles('.nav', v.divider)}

.list {
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.section + .section,
.section + .group,
.group + .section,
.group + .group {
  margin-top: 12px;
}

/* The nav trees of the expanded sidebar ("Recent", then all items): the gap of their sections. */
.nav-tree + .nav-tree {
  margin-top: 12px;
}

.section-label {
  margin: 0 0 4px;
  padding: 0 10px;
  color: ${v.muted};
  font-size: ${v.sidebarFontSizeTiny};
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.section-rule {
  height: 1px;
  margin: 0 8px 12px;
  border: 0;
  background: ${v.divider};

  .section:first-child > & {
    display: none;
  }
}

.item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 36px;
  padding: 4px 8px 4px 6px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  font-size: ${v.sidebarFontSize};
  text-align: left;
  cursor: pointer;
  transition: background-color 120ms;

  &:hover {
    background: ${v.hover};
  }

  &:focus-visible {
    outline-offset: -2px;
  }

  /* A group of the rail while its flyout is open. */
  &[data-state='open'] {
    background: ${v.hover};
  }

  &[aria-current='page'],
  &[aria-current='true'] {
    background: ${v.selected};
    color: ${v.accent};
    font-weight: 600;

    &::before {
      position: absolute;
      top: 8px;
      bottom: 8px;
      left: -12px;
      width: 3px;
      border-radius: 0 3px 3px 0;
      background: ${v.accent};
      content: '';
    }
  }
}

.item-title {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

/* An open item (with the taskbar), like the open one in the search panel: a dot right after its title (also
   in the flyouts). Not at the end of the row: that is kept for badges (later). In the rail, which has no titles, on the
   bottom right corner of its icon (a ring in the sidebar's color around it). */
.running-dot {
  flex: none;
  width: 5px;
  height: 5px;
  margin-inline-start: -5px;
  border-radius: 50%;
  background: ${v.accent};
  /* A bit above the middle of the text, like a superscript. */
  translate: 0 -4px;

  .tile > & {
    position: absolute;
    right: 2px;
    bottom: 3px;
    width: 7px;
    height: 7px;
    margin: 0;
    box-shadow: 0 0 0 2px ${v.sidebar};
    translate: none;
  }
}

.tile:has(> .running-dot) {
  position: relative;
}

.group-count {
  min-width: 22px;
  padding: 0 6px;
  border-radius: 999px;
  background: ${v.divider};
  color: ${v.muted};
  font-size: ${v.sidebarFontSizeTiny};
  letter-spacing: 0;
  text-align: center;
}

/* The host's part at the bottom of the sidebar (the slot 'sidebar-end'), e.g. global switches; hidden in the rail. */
.sidebar-end ::slotted(*) {
  display: block;
  margin: 0 2px 12px;
}

/* The group select (groupDisplay: 'select'): the chosen group, its count, and the popup with all groups. */

.group-select {
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 40px;
  padding: 0 8px 0 12px;
  /* No line at rest, only on hover and while open: its
     ground sets it apart. Transparent, not none, so nothing moves. */
  border: 1px solid transparent;
  border-radius: ${v.buttonRadius};
  /* In a light sidebar a light gray, a step darker than the sidebar; in a
     dark one the field color as before. */
  background: light-dark(#e3e6ea, ${v.field});
  font-size: ${v.sidebarFontSize};
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition: border-color 120ms;

  &:hover,
  &[data-state='open'] {
    border-color: ${v.border};
  }

  .group-count {
    flex: none;
  }
}

/* The icon of a group or a subgroup, in the accent color. */
.group-icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 20px;
  height: 20px;
  color: ${v.accent};

  svg {
    font-size: calc(${v.fontSize} * 18 / 14);
  }

  .select-item & {
    grid-column: 2;
  }
}

/* In the sidebar: a bit wider than the apps below it (the negative margins take back part of the sidebar's padding and
   gap), round corners. */
.sidebar > .group-select {
  width: auto;
  margin: -7px -7px 0;
}

.group-select-value {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.group-select-icon {
  display: flex;
  color: ${v.muted};

  .icon {
    font-size: calc(${v.fontSize} * 16 / 14);
  }
}

/* Placed by MENU_PLACEMENT_STYLES; 4px between it and its trigger. */
.select-positioner {
  padding: 4px 0;
}

.select-popup {
  color-scheme: dark;

  :host([nav-scheme='page']) & {
    color-scheme: inherit;
  }
  /* As wide as its positioner (the trigger's width), and its list scrolls in the room left in the window. */
  display: flex;
  flex-direction: column;
  padding: 4px;
  border: 1px solid ${v.divider};
  border-radius: 8px;
  background: ${v.field};
  color: ${v.text};
  box-shadow: ${v.shadow};
  font-family: ${v.fontFamily};
  transition: opacity 120ms, scale 120ms ${v.ease};

  @starting-style {
    opacity: 0;
    scale: 0.98;
  }
}

.select-list {
  min-height: 0;
  max-height: 384px;
  overflow-y: auto;
  overscroll-behavior: none;
  scrollbar-width: thin;
}

.select-item {
  display: grid;
  grid-template-columns: 16px auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
  min-height: 32px;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: ${v.small};
  cursor: pointer;
  outline: none;
  -webkit-user-select: none;
  user-select: none;

  &[data-highlighted] {
    background: ${v.hover};
  }

  &[aria-selected='true'] {
    color: ${v.accent};
    font-weight: 600;
  }
}

.select-indicator {
  grid-column: 1;
  display: flex;

  .icon {
    font-size: calc(${v.fontSize} * 16 / 14);
    stroke-width: 2.25;
  }
}

.select-item-text {
  grid-column: 3;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.select-item-count {
  grid-column: 4;
  color: ${v.muted};
  font-size: calc(${v.fontSize} * 12 / 14);
  font-weight: 400;
}

/* The signed-in user, above the footer: from edge to edge of the sidebar, a line on top. */
.user-row {
  flex: none;
  margin: 0 -12px;
  padding: 6px 8px;
  border-top: 1px solid ${v.divider};
}

.user-button {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 44px;
  padding: 4px 8px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;

  &:is(button) {
    cursor: pointer;
  }

  &:is(button):hover,
  &[data-state='open'] {
    background: ${v.hover};
  }

  &:focus-visible {
    outline-offset: -2px;
  }

  .icon--chevron-right {
    margin-left: auto;
    color: ${v.muted};
    font-size: calc(${v.fontSize} * 16 / 14);
  }
}

/* The user's picture, or their initials on the accent color. */
.avatar {
  display: grid;
  flex: none;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  background: color-mix(in srgb, ${v.accent} 35%, ${v.sidebar});
  /* White on the dark navigation, the accent on a light one (nav-scheme="page"). */
  color: light-dark(${v.accent}, #fff);
  font-size: calc(${v.fontSize} * 12 / 14);
  font-weight: 650;
  letter-spacing: 0.02em;
}

.user-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.user-name,
.user-detail {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.user-name {
  font-size: ${v.sidebarFontSize};
  font-weight: 600;
}

.user-detail {
  color: ${v.muted};
  font-size: calc(${v.fontSize} * 12 / 14);
}

/* The footer: a dark bar of segments (the toggle, the host's actions, the kebab menu), flush with the sidebar's
   edges. */

.footer {
  display: flex;
  flex: none;
  align-items: stretch;
  min-height: 44px;
  margin: 0 -12px -12px;
  background: ${v.footerBackground};
  color: ${v.footerText};
  color-scheme: dark;

  :host([nav-scheme='page']) & {
    color-scheme: inherit;
  }
}

.footer-actions {
  display: flex;
  flex: 1;
  align-items: stretch;
  justify-content: center;
  min-width: 0;
}

.footer-button {
  position: relative;
  display: grid;
  flex: none;
  place-items: center;
  width: 46px;
  min-height: 44px;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
  transition: background-color 120ms, color 120ms;

  &:hover,
  &[data-state='open'] {
    background: ${v.footerHover};
    color: light-dark(#111, #fff);
  }

  &:focus-visible {
    outline-color: light-dark(#9ec5ff, ${v.accent});
    outline-offset: -3px;
  }

  .icon {
    font-size: calc(${v.fontSize} * 18 / 14);
  }
}

/* The host's actions share the room between the toggle and the kebab. */
.footer-actions > .footer-button {
  flex: 1 1 0;
  width: auto;
  min-width: 40px;
}

/* The segments: the toggle and the kebab apart from the actions, by a line. */
.footer-toggle {
  box-shadow: 1px 0 0 ${v.footerDivider};
}

.footer-more {
  box-shadow: -1px 0 0 ${v.footerDivider};
}

.footer-icon {
  display: grid;
  place-items: center;

  svg {
    font-size: calc(${v.fontSize} * 18 / 14);
  }
}

.footer-badge {
  position: absolute;
  top: 10px;
  right: 12px;
  width: 8px;
  height: 8px;
  border: 2px solid ${v.footerBackground};
  border-radius: 50%;
  background: light-dark(#ff6b5b, #ff7b6b);
  box-sizing: content-box;
}
`;
}
