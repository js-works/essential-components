import type { ThemeValues } from './index.js';

export { bottomBarStyles };

// The cockpit's CSS: the bottom bar and its sheets, the phone's drawer.
function bottomBarStyles(v: ThemeValues): string {
  return /* css */ `
/* The bottom bar (nav="bottom", or "auto" when narrow): the open app over the whole height, a bar below it
   in the sidebar's colors (Apps, the three apps used last, the search), above the device's home indicator. The phone's
   top bar likewise (a bar above the app, or none: the app's header has the ☰). */
.mount:is([data-layout='bottom'], [data-layout='phone-top']) {
  .frame {
    display: flex;
    flex-direction: column;
  }

  .main {
    flex: 1;
  }

  /* The search over the whole cockpit, sliding up. */
  .backdrop {
    left: 0;
  }

  .palette {
    top: auto;
    left: 0;
    width: 100%;
    height: 100%;
    border-left: 0;
    box-shadow: none;

    @starting-style {
      opacity: 0;
      translate: 0 24px;
    }
  }
}

.bottombar {
  display: flex;
  flex: none;
  align-items: stretch;
  padding: 0 4px env(safe-area-inset-bottom);
  border-top: 1px solid ${v.divider};
  background: ${v.sidebar};
  color: ${v.text};
  color-scheme: dark;

  :host([nav-scheme='page']) & {
    color-scheme: inherit;
  }
  font-family: ${v.fontFamily};
  -webkit-user-select: none;
  user-select: none;
}

/* An entry: its icon above a short label, all equally wide. */
.bottom-item {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-width: 0;
  height: 56px;
  padding: 4px 2px;
  border: 0;
  background: transparent;
  color: ${v.muted};
  cursor: pointer;
  transition: color 120ms;

  .icon,
  .tile svg {
    font-size: calc(${v.fontSize} * 20 / 14);
  }

  .tile {
    width: auto;
    height: auto;
    color: inherit;
  }

  &:hover {
    color: ${v.text};
  }

  &:focus-visible {
    outline-offset: -2px;
  }

  /* The open app, and "Apps" while its sheet is open. */
  &[aria-current='page'],
  &[aria-expanded='true'] {
    color: ${v.accent};
  }
}

.bottom-label {
  max-width: 100%;
  overflow: hidden;
  font-size: calc(${v.fontSize} * 11 / 14);
  font-weight: 500;
  white-space: nowrap;
  text-overflow: ellipsis;
}

/* The sheet of "Apps": the whole sidebar in a panel from the bottom, over most of the height, rounded at the top. */
.sheet-backdrop {
  position: absolute;
  inset: 0;
  z-index: 1000;
  background: light-dark(rgb(0 0 0 / 45%), rgb(0 0 0 / 60%));
  transition: opacity 150ms;

  @starting-style {
    opacity: 0;
  }
}

.sheet-layer {
  position: absolute;
  inset: 0;
  z-index: 1001;
  display: flex;
  align-items: flex-end;
  pointer-events: none;
}

.sheet {
  display: flex;
  width: 100%;
  height: min(85%, 720px);
  overflow: hidden;
  border-radius: 12px 12px 0 0;
  box-shadow: 0 -8px 32px rgb(0 0 0 / 28%);
  pointer-events: auto;
  transition: translate 240ms ${v.ease};

  @starting-style {
    translate: 0 100%;
  }

  &:focus-visible {
    outline: none;
  }

  .sidebar {
    flex: 1;
    padding-bottom: calc(12px + env(safe-area-inset-bottom));
    border-right: 0;
  }
}

/* Its close button, in place of the search (the bottom bar has it); in the phone's top bar's drawer after the search. */
.sheet-close {
  margin-left: auto;

  .search-button + & {
    margin-left: 0;
  }
}

/* The phone's top bar's sheet: a drawer from the start (the left), as high as the window, at most 320px. */
.sheet-dialog[data-side='start'] {
  .sheet-layer {
    align-items: stretch;
  }

  .sheet {
    width: min(85%, 320px);
    height: 100%;
    border-radius: 0;
    box-shadow: 8px 0 32px rgb(0 0 0 / 28%);

    @starting-style {
      translate: -100% 0;
    }

    &:dir(rtl) {
      @starting-style {
        translate: 100% 0;
      }
    }

    .sidebar {
      padding-bottom: env(safe-area-inset-bottom);
    }
  }
}
`;
}
