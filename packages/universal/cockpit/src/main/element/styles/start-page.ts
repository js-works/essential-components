import type { ThemeValues } from './index.js';

export { startPageStyles };

// The cockpit's CSS: the start page, the items' ⋯ menus.
function startPageStyles(v: ThemeValues): string {
  return /* css */ `
/* The start page (startPage): while no app is open. In the page's scheme: the title and the subtitle below it, the
   filter beside them, and the apps as cards, by folder, in a grid. */
.start-page {
  padding: 16px 0 40px;
}

.start-page-inner {
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 1080px;
  margin: 0 auto;
}

/* The titles, then the filter right after them on the same line, at the start, a bit in from the cards' edge; the
   filter below them when there is no room. */
.start-page-header {
  display: flex;
  flex-wrap: wrap;
  padding-inline: 40px;
  align-items: center;
  gap: 10px 36px;
}

/* The title, the subtitle below it. */
.start-page-titles {
  display: flex;
  flex-direction: column;
}

.start-page-title {
  margin: 0;
  font-size: calc(${v.fontSize} * 20 / 14);
  font-weight: 650;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.start-page-subtitle {
  margin: 0;
  color: ${v.muted};
  font-size: calc(${v.fontSize} * 13 / 14);
}

/* The filter: the icon, the input, a clear
   button while there is text. The frame is the field's; the accent while hovered or focused. */
.start-page-search {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 0 1 360px;
  min-width: min(100%, 240px);
  height: 34px;
  padding: 0 4px 0 10px;
  border: 1px solid ${v.border};
  border-radius: ${v.buttonRadius};
  background: ${v.field};
  color: ${v.muted};
  transition: border-color 120ms;

  &:hover {
    border-color: ${v.accent};
  }

  &:focus-within {
    border-color: ${v.accent};
    outline: 2px solid color-mix(in srgb, ${v.accent} 25%, transparent);
  }

  > svg {
    flex: none;
    font-size: calc(${v.fontSize} * 16 / 14);
  }
}

.start-page-search-input {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0;
  border: 0;
  outline: none;
  background: none;
  color: ${v.text};
  font: inherit;
  font-size: ${v.fontSize};

  &::placeholder {
    color: ${v.muted};
  }

  /* The browser's own clear button: ours is there. */
  &::-webkit-search-cancel-button {
    appearance: none;
  }
}

.start-page-search-clear {
  display: grid;
  flex: none;
  place-items: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: 0;
  border-radius: ${v.buttonRadius};
  background: none;
  color: ${v.muted};
  cursor: pointer;

  &:hover {
    background: ${v.hover};
    color: ${v.text};
  }

  &:focus-visible {
    outline: 2px solid ${v.accent};
    outline-offset: -2px;
  }
}

/* No card matches the filter. */
.start-page-empty {
  margin: 0;
  color: ${v.muted};
  text-align: center;
}

.start-page-section {
  min-width: 0;
}

/* A folder's name: small, uppercase, muted, with its icon. */
.start-page-heading {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 12px;
  color: ${v.muted};
  font-size: calc(${v.fontSize} * 12 / 14);
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.start-page-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

/* An app: its icon on a light ground of the accent, its title, its description (two lines at most). */
.start-page-card {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
  height: 100%;
  padding: 14px;
  border: 1px solid ${v.divider};
  border-radius: 6px;
  background: ${v.background};
  color: ${v.text};
  font: inherit;
  text-align: start;
  cursor: pointer;
  transition: border-color 120ms, box-shadow 120ms;

  /* Also while the pointer is on its menu's button, which lies over it. */
  &:hover,
  .start-page-cell:hover > & {
    border-color: color-mix(in srgb, ${v.accent} 45%, ${v.divider});
    /* A light lift, not the menus' shadow. */
    box-shadow: 0 1px 4px rgb(0 0 0 / 8%);
  }

  &:focus-visible {
    outline: 2px solid ${v.accent};
    outline-offset: 2px;
  }

  .tile {
    width: 38px;
    height: 38px;
    border-radius: ${v.buttonRadius};
    background: ${v.selected};
  }
}

.start-page-card-text {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
  padding-top: 1px;
}

.start-page-card-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;

  .running-dot {
    margin: 0;
    translate: none;
  }
}

.start-page-card-description {
  display: -webkit-box;
  overflow: hidden;
  color: ${v.muted};
  font-size: calc(${v.fontSize} * 13 / 14);
  line-height: 1.4;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

/* The ⋯ button of an item's menu (a card of the start page, an item of a two-pane menu), over room its item keeps for
   it; shown on hover, with the focus in the item and while open, always without hover (a touch screen). */
.item-menu-button {
  position: absolute;
  display: grid;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: ${v.buttonRadius};
  background: transparent;
  color: ${v.muted};
  cursor: pointer;
  opacity: 0;
  transition: opacity 120ms;

  &:hover,
  &[data-state='open'] {
    background: color-mix(in srgb, ${v.text} 9%, transparent);
    color: ${v.text};
  }

  :is(.start-page-cell, .panel-row):is(:hover, :focus-within) > &,
  :is(.menu-item, .flyout-item):is(:hover, [data-highlighted]) > &,
  &[data-state='open'] {
    opacity: 1;
  }

  @media (hover: none) {
    opacity: 1;
  }

  .icon {
    font-size: calc(${v.fontSize} * 16 / 14);
    stroke: currentColor;
    stroke-width: 2;
  }
}

.start-page-cell {
  position: relative;

  &[data-menu] .start-page-card {
    padding-inline-end: 40px;
  }
}

.start-page-card-menu {
  top: 10px;
  inset-inline-end: 10px;
  width: 28px;
  height: 28px;
}

/* An item inside a menu (a dropdown, "More", a flyout): the ⋯ at its end, in the row (its child menu opens on the
   right). */
.menu-item-menu {
  position: static;
  flex: none;
  width: 22px;
  height: 22px;
  margin-inline: auto -4px;
}

/* A tab of the line with a menu: the ⋯ at its end, in room the tab keeps for it; shown on hover and with the focus in
   it, always on a touch screen. */
.line-list > li:has(> .tab-menu) {
  position: relative;

  /* The ⋯ lies over the tab: the tab keeps its hover. */
  &:hover > .tab {
    background: ${v.hover};
    color: ${v.text};
  }

  &:is(:focus-within, :has(> .tab-menu[data-state='open'])) > .tab-menu {
    opacity: 1;
  }

  &:hover > .tab-menu {
    opacity: 1;
  }
}

.tab-menu {
  top: 50%;
  inset-inline-end: 4px;
  width: 24px;
  height: 24px;
  translate: 0 -50%;
}

.top-line .tab[data-menu] {
  padding-inline-end: 30px;
}

/* An item of a two-pane menu: the button at its title's line. */
.panel-row {
  position: relative;

  &[data-menu] .panel-item {
    padding-inline-end: 36px;
  }

  /* Its ⋯ button lies over it: the row keeps its hover (the open item keeps its own ground). */
  &[data-menu]:hover .panel-item:not([aria-current='page']) {
    background: color-mix(in srgb, ${v.text} 9%, transparent);
  }
}

.panel-item-menu {
  top: 6px;
  inset-inline-end: 6px;
  width: 24px;
  height: 24px;
}

/* A menu of the start page: in the page's scheme (the others are the navigation's, dark by default). */
.menu-popup.menu-popup--page {
  color-scheme: inherit;
}

@media (prefers-reduced-motion: reduce) {
  .start-page-search,
  .item-menu-button,
  .start-page-card {
    transition: none;
  }
}

.state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 192px;
  color: ${v.muted};
  font-size: ${v.small};

  p {
    margin: 0;
  }
}

.spinner {
  width: 24px;
  height: 24px;
  border: 2px solid ${v.divider};
  border-top-color: ${v.accent};
  border-radius: 50%;
  animation: spin 700ms linear infinite;
}

@keyframes spin {
  to {
    rotate: 1turn;
  }
}
`;
}
