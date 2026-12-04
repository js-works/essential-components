import type { ThemeValues } from './index.js';

export { topLineStyles };

// The cockpit's CSS: the phone's top bar, the topbar's line, the two-pane menus, the top actions.
function topLineStyles(v: ThemeValues): string {
  return /* css */ `
/* The phone's top bar of an app without an app header: ☰, the app's title, the search; the sidebar's colors. */
.phone-bar {
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
  height: 48px;
  padding: env(safe-area-inset-top) 8px 0;
  box-sizing: content-box;
  border-bottom: 1px solid ${v.divider};
  background: ${v.sidebar};
  color: ${v.text};
  color-scheme: dark;
  font-family: ${v.fontFamily};
  -webkit-user-select: none;
  user-select: none;

  :host([nav-scheme='page']) & {
    color-scheme: inherit;
  }

  .search-button {
    width: 40px;
    height: 40px;
    margin: 0;
  }

  .search-button .icon {
    font-size: calc(${v.fontSize} * 20 / 14);
  }
}

.phone-bar-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  font-size: calc(${v.fontSize} * 15 / 14);
  font-weight: 600;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.top-line {
  display: flex;
  align-items: center;
  gap: 4px;
  height: ${v.topbarHeight};
  padding: 0 10px 0 16px;
  background: ${v.sidebar};
  color: ${v.text};
  color-scheme: dark;

  :host([nav-scheme='page']) & {
    color-scheme: inherit;
  }
  font-size: ${v.sidebarFontSize};

  .brand {
    flex: 0 1 auto;
    min-height: 0;
    max-width: 360px;
    /* With the first entry's padding about 40px to its text: clearly more
       than between the entries, so the brand is a block of its own; the divider (below) in the middle of it. */
    margin: 0 8px 0 0;
    padding: 0;
    border: 0;
  }

  /* Title and subtitle side by side on one baseline (not stacked as in the sidebar):
     the title bold, the subtitle smaller and muted, then a thin divider before the entries ("Back Office Acme
     Corporate |"); the subtitle is cut first when there is no
     room. The divider: its right border (as high as its line), half as strong as the muted text. */
  .brand-text {
    flex-direction: row;
    align-items: baseline;
    gap: 10px;
    padding-right: 20px;
    border-right: 1px solid color-mix(in srgb, ${v.muted} 50%, transparent);
  }

  .brand-title {
    flex: 0 1 auto;
    min-width: 0;
    font-weight: 600;
  }

  .brand-subtitle {
    flex: 0 1000 auto;
    min-width: 0;
    margin: 0 0 -0.15em;
    font-size: calc(${v.fontSize} * 13 / 14);
    font-weight: 400;
    letter-spacing: 0;
  }

  .search-button {
    margin-left: 4px;
  }

  /* The icons on the dark line: white strokes (its menus are outside it: the accent, like the sidebar's popups). */
  .tile,
  .group-icon {
    color: ${v.sidebarIcon};
  }

  /* The icons of its items (the pinned ones, or those of a single group) in the accent color: its dark side, on the
     dark line. Weighed: text only, and white icons (dark on a light line). */
  .tab .tile {
    color: ${v.accent};
  }
}

.line {
  display: flex;
  flex: 1;
  align-self: stretch;
  min-width: 0;
}

.line-list {
  position: relative;
  display: flex;
  flex: 0 1 auto;
  flex-wrap: wrap;
  min-width: 0;
  height: 100%;
  margin: 0;
  padding: 0;
  overflow: hidden;
  list-style: none;

  > li {
    display: flex;
    flex: none;
    height: 100%;
  }
}

.tab {
  position: relative;
  display: flex;
  flex: none;
  align-items: center;
  gap: 6px;
  height: 100%;
  padding: 0 12px;
  border: 0;
  background: transparent;
  color: ${v.muted};
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 120ms, color 120ms;

  &:hover,
  &[data-state='open'] {
    background: ${v.hover};
    color: ${v.text};
  }

  &:focus-visible {
    outline-offset: -2px;
  }

  /* The line under the chosen entry. */
  &::after {
    position: absolute;
    right: 8px;
    bottom: 0;
    left: 8px;
    height: 2px;
    border-radius: 2px 2px 0 0;
    background: transparent;
    content: '';
  }

  /* Its icon a bit smaller than elsewhere, closer to the text's height. */
  .tile {
    width: 20px;
    height: 20px;

    svg {
      font-size: calc(${v.fontSize} * 15 / 14);
    }
  }

  .icon--chevron {
    font-size: calc(${v.fontSize} * 14 / 14);
    rotate: 90deg;
    stroke-width: 2.25;
  }
}

/* The line: the open app (a pinned one, or one of a single group) and the group that has it are bright and bold; the
   open app is underlined in the accent color. */
.top-line .tab {
  &[aria-current] {
    color: ${v.text};
    font-weight: 600;
  }

  &[aria-current='page']::after {
    background: ${v.accent};
  }
}

/* The two-pane menus (nav="top"): the groups are the entries; the topbar is
   the menus' containing block. */
.topbar[data-panes] {
  position: relative;

  /* The entry whose menu is open, like a hovered one; its chevron turned up. */
  .top-line .tab[aria-expanded='true'] {
    background: ${v.hover};
    color: ${v.text};

    .icon--chevron {
      rotate: -90deg;
    }
  }

  .top-line .tab .icon--chevron {
    transition: rotate 150ms ${v.ease};
  }

  /* The entry of the open item: underlined in the accent. */
  .top-line .tab[aria-current]::after {
    background: ${v.accent};
  }
}

/* A subgroup's heading (a menu of one pane), like the sidebar's section labels, with its icon. */
.panel-heading {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 6px;
  padding: 0 8px;
  color: ${v.muted};
  font-size: ${v.sidebarFontSizeTiny};
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;

  .group-icon svg {
    font-size: calc(${v.fontSize} * 15 / 14);
  }
}

.panel-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

/* An item: its icon, its title and its description below it (at most two lines). The open one in the accent, like in
   the sidebar. */
.panel-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
  padding: 8px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
  transition: background-color 120ms;

  &:hover {
    background: color-mix(in srgb, ${v.text} 9%, transparent);
  }

  &:focus-visible {
    outline-offset: -2px;
  }

  &[aria-current='page'] {
    background: ${v.selected};

    .panel-title {
      color: ${v.accent};
      font-weight: 600;
    }
  }

  .tile {
    width: 20px;
    height: 20px;

    svg {
      font-size: calc(${v.fontSize} * 18 / 14);
    }
  }
}

.panel-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.panel-title {
  font-weight: 500;
  line-height: 20px;

  .running-dot {
    display: inline-block;
    margin-inline-start: 4px;
    vertical-align: middle;
  }
}

.panel-description {
  display: -webkit-box;
  overflow: hidden;
  color: ${v.muted};
  font-size: calc(${v.fontSize} * 12 / 14);
  line-height: 1.35;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

/* The two-pane menus (nav="top"): below the group's entry (its left set by the element), in the
   look of the topbar's menus (the sidebar's colors, a line on top, square corners, the shadow downwards): the
   subgroups on the left, the items of the shown one on the right (all panes in one grid cell, so the menu keeps the
   height of the tallest). */
.pane-menu {
  position: absolute;
  top: 100%;
  z-index: 1000;
  display: flex;
  max-width: calc(100% - 16px);
  max-height: calc(100dvh - ${v.topbarHeight} - 48px);
  border-top: 1px solid ${v.divider};
  background: ${v.sidebar};
  color: ${v.text};
  color-scheme: dark;

  :host([nav-scheme='page']) & {
    color-scheme: inherit;
  }
  box-shadow: 0 12px 32px rgb(0 0 0 / 24%);
  font-family: ${v.fontFamily};
  font-size: ${v.sidebarFontSize};
  transition: opacity 150ms, translate 150ms ${v.ease};

  @starting-style {
    opacity: 0;
    translate: 0 -4px;
  }

  .tile,
  .group-icon {
    color: ${v.accent};
  }
}

.pane-tabs {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 2px;
  width: 208px;
  padding: 6px;
  overflow: auto;
  overscroll-behavior: none;
  border-right: 1px solid ${v.divider};
}

/* A subgroup: its icon, its name, a chevron to the right; the shown one in the hover's tint, the open item's in the
   accent. */
.pane-tab {
  display: flex;
  flex: none;
  align-items: center;
  gap: 10px;
  min-height: 34px;
  padding: 4px 8px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 500;
  text-align: start;
  cursor: pointer;
  transition: background-color 120ms;

  &:hover,
  &[aria-selected='true'] {
    background: color-mix(in srgb, ${v.text} 9%, transparent);
  }

  &:focus-visible {
    outline-offset: -2px;
  }

  &[data-current] {
    color: ${v.accent};
    font-weight: 600;
  }

  .group-icon svg {
    font-size: calc(${v.fontSize} * 16 / 14);
  }

  .icon--chevron {
    margin-left: auto;
    color: ${v.muted};
    font-size: calc(${v.fontSize} * 12 / 14);
  }
}

.pane-tab-title {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.pane-stack {
  display: grid;
  width: 320px;
  overflow: auto;
  overscroll-behavior: none;
}

.pane {
  grid-area: 1 / 1;
  padding: 6px;

  &:not([data-shown]) {
    visibility: hidden;
  }

  .panel-heading {
    margin-top: 6px;
  }
}

/* The footer's actions and menu in the top line: plain icon buttons. */
.top-actions {
  display: flex;
  flex: none;
  align-items: center;

  .footer-button {
    width: 32px;
    min-height: 32px;
    height: 32px;
    border-radius: 7px;
    color: ${v.muted};

    &:hover,
    &[data-state='open'] {
      background: ${v.hover};
      color: ${v.text};
    }

    &:focus-visible {
      outline-color: ${v.accent};
      outline-offset: -2px;
    }
  }

  .footer-badge {
    top: 5px;
    right: 5px;
    border-color: ${v.sidebar};
  }
}

.top-user {
  display: grid;
  flex: none;
  place-items: center;
  margin-left: 6px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;

  &:is(button) {
    cursor: pointer;
  }

  &:focus-visible {
    outline-offset: 1px;
  }

  .avatar {
    width: 30px;
    height: 30px;
  }
}

/* The user's name on top of their menu (topbar). */
.menu-user {
  display: flex;
  flex-direction: column;
  padding: 6px 8px 4px;

  .user-name {
    font-size: ${v.small};
  }
}

.menu-item[data-current] {
  color: ${v.accent};
  font-weight: 600;
}
`;
}
