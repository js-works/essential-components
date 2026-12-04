import type { ThemeValues } from './index.js';

export { railStyles };

// The cockpit's CSS: the rail and its flyouts, the sidebar's icons and its resize handle.
function railStyles(v: ThemeValues): string {
  return /* css */ `
/* The flyout of a group in the rail: a panel at its button, touching the sidebar (square corners, a line between them),
   in its colors, only as high as its content; its apps by subgroup; long ones scroll. */
.flyout {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: 240px;
  padding: 12px 8px;
  overflow-y: auto;
  overscroll-behavior: none;
  border-left: 1px solid ${v.divider};
  background: ${v.sidebar};
  color: ${v.text};
  box-shadow: 8px 0 24px rgb(0 0 0 / 18%);
  color-scheme: dark;

  :host([nav-scheme='page']) & {
    color-scheme: inherit;
  }
  font-family: ${v.fontFamily};
  font-size: ${v.sidebarFontSize};
  outline: none;
  scrollbar-width: thin;
  -webkit-user-select: none;
  user-select: none;
  transition: opacity 120ms, translate 150ms ${v.ease};

  @starting-style {
    opacity: 0;
    translate: -6px 0;
  }
}

.flyout-title {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px 10px;
  font-size: calc(${v.fontSize} * 15 / 14);
  font-weight: 650;
}

.flyout-label {
  padding: 12px 8px 4px;
  color: ${v.muted};
  font-size: ${v.sidebarFontSizeTiny};
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.flyout-item {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 32px;
  padding: 0 8px;
  border-radius: 6px;
  cursor: pointer;
  outline: none;

  .tile {
    width: 20px;
    height: 20px;

    svg {
      font-size: calc(${v.fontSize} * 17 / 14);
    }
  }

  &[data-highlighted] {
    background: color-mix(in srgb, ${v.text} 9%, transparent);
  }

  &[data-current] {
    background: ${v.selected};
    color: ${v.accent};
    font-weight: 600;
  }
}

/* The highlighted item of the flyouts and the group select, from the keyboard: like the menus' (\`menuStyles()\`). */
:is(.flyout, .select-popup):focus-visible [data-highlighted] {
  outline: 2px solid ${v.accent};
  outline-offset: -2px;
}

/* The icons of the sidebar (apps, groups, subgroups): white strokes, in place of the accent color. Its popups (the
   rail's flyouts, the group select) keep the accent, like the search palette; they are
   in the sidebar's DOM, so they set it back. */
.sidebar {
  .tile,
  .group-icon {
    color: ${v.sidebarIcon};
  }

  :is(.flyout, .select-popup) :is(.tile, .group-icon) {
    color: ${v.accent};
  }
}

/* The handle on the sidebar's right edge (not in the rail): a thin line in the accent color while hovered, dragged
   or focused. While dragging, the width follows the pointer at once (no transition). */
.resize-handle {
  position: absolute;
  top: 0;
  right: -3px;
  bottom: 0;
  z-index: 2;
  width: 6px;
  cursor: col-resize;
  touch-action: none;

  &::after {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 2px;
    width: 2px;
    background: transparent;
    content: '';
    transition: background-color 120ms;
  }

  &:hover::after,
  &:focus-visible::after,
  .frame[data-resizing] &::after {
    background: ${v.accent};
  }

  &:focus-visible {
    outline: none;
  }
}

.frame[data-resizing] {
  transition: none;
  cursor: col-resize;
  user-select: none;
}

/* The rail: icons only, centered. */

.frame[data-rail] {
  .sidebar {
    padding-inline: 10px;
  }

  .brand {
    justify-content: center;
    margin-inline: -10px;
    padding: 0 0 12px;
  }

  .brand-text,
  .sidebar-end,
  .item-title,
  .section-label {
    display: none;
  }

  .search-button {
    width: 100%;
    height: 36px;
    margin-left: 0;
  }

  .item {
    justify-content: center;
    padding-inline: 0;
  }

  .item[aria-current='page']::before {
    left: -10px;
  }

  .user-row {
    margin-inline: -10px;
    padding-inline: 10px;
  }

  .user-button {
    justify-content: center;
    padding-inline: 0;
  }

  .user-text,
  .icon--chevron-right {
    display: none;
  }

  .footer,
  .footer-actions {
    flex-direction: column;
  }

  .footer {
    margin-inline: -10px;
  }

  .footer-button {
    width: 100%;
  }

  .footer-toggle {
    order: 3;
    box-shadow: 0 -1px 0 ${v.footerDivider};
  }

  .footer-more {
    box-shadow: 0 -1px 0 ${v.footerDivider};
  }

  .footer-toggle .icon--panel {
    scale: -1 1;
  }

  .nav {
    margin-inline: -10px;
    padding-inline: 10px;
  }
}

/* The icon of an app (or its initials): no background, drawn in the accent color. */

.tile {
  display: grid;
  flex: none;
  place-items: center;
  width: 28px;
  height: 28px;
  color: ${v.accent};
  font-size: calc(${v.fontSize} * 11 / 14);
  font-weight: 700;
  letter-spacing: 0.02em;
  line-height: 1;

  svg {
    font-size: calc(${v.fontSize} * 20 / 14);
  }
}
`;
}
