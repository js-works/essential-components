import type { ThemeValues } from './index.js';

export { appSwitcherStyles };

// The cockpit's CSS: the app switcher (nav="top-switcher").
function appSwitcherStyles(v: ThemeValues): string {
  return /* css */ `
/* The app switcher (nav="top-switcher"): the open app as a dropdown button in the top line; its panel is the search
   panel, below the line at the button, a plain panel like the topbar's menus. */
.top-line .switcher {
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
  max-width: 320px;
  height: 32px;
  margin-left: 4px;
  padding: 0 6px 0 8px;
  border: 1px solid ${v.divider};
  border-radius: 7px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: ${v.sidebarFontSize};
  font-weight: 600;
  cursor: pointer;
  transition: background-color 120ms, border-color 120ms;

  &:hover,
  &[aria-expanded='true'] {
    border-color: ${v.border};
    background: ${v.hover};
  }

  &:focus-visible {
    outline-offset: -2px;
  }

  .tile {
    width: 20px;
    height: 20px;

    svg {
      font-size: calc(${v.fontSize} * 17 / 14);
    }
  }

  .icon--selector {
    flex: none;
    font-size: calc(${v.fontSize} * 16 / 14);
    color: ${v.muted};
  }
}

.switcher-title {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.mount[data-layout='topbar'][data-nav-style='switcher'] .palette {
  right: auto;
  left: 0px;
  width: min(416px, 100% - 0px);
  margin-inline: 0;
  border-radius: 0;
}

.menu-popup--choices {
  min-width: 176px;
}
`;
}
