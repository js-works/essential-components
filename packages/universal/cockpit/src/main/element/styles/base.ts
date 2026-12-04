import type { ThemeValues } from './index.js';

export { baseStyles };

// The cockpit's CSS: the host, the frame, the icons and the buttons.
function baseStyles(v: ThemeValues): string {
  return /* css */ `
:host {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  color: ${v.text};
}

/* The host's banners (the slot \`banner\`) on top, as wide as the cockpit; the rest below them (\`.mount\`: the
   dialogs and popups placed in it do not cover them). */
.banners {
  display: flex;
  flex: none;
  flex-direction: column;
}

/* nav-scheme="page": the navigation follows the page (light on a light page, dark on a dark one): every part that is
   dark by default has a nested :host([nav-scheme='page']) & rule with color-scheme: inherit. In the topbar, a line
   below it. */
:host([nav-scheme='page']) {
  /* A line below the topbar: a background, not a border (the line keeps its height). White on a light page (the
     sidebar's light gray looked like a toolbar there; like Jira Cloud's header), the sidebar's color on a dark one. */
  .top-line {
    background-color: light-dark(${v.field}, ${v.sidebar});
    background-image: linear-gradient(${v.divider}, ${v.divider});
    background-position: bottom;
    background-repeat: no-repeat;
    background-size: 100% 1px;
  }

  /* The badge's ring in the line's color. */
  .top-actions .footer-badge {
    border-color: light-dark(${v.field}, ${v.sidebar});
  }
}

/* The cockpit's own parts have a font of their own, so a mini-app's global CSS (e.g. a font on body) does not change
   them. The host itself keeps inheriting, so the mini-apps (its light-DOM children) do not get it. */
.frame,
.palette,
.tooltip {
  font-family: ${v.fontFamily};
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

/* Closed popups are 'hidden'; their own 'display' must not show them. */
[hidden] {
  display: none !important;
}

.mount {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
}

button {
  font: inherit;
  color: inherit;
}

:focus-visible {
  outline: 2px solid ${v.accent};
  outline-offset: 2px;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

/* An item without an icon: its framed initials (initialsIcon(), like the taskbar's), in the rail and the flyouts. The
   letters are filled, not stroked; their size is in the SVG's units (24 = the icon's size). */
.icon--initials text {
  fill: currentColor;
  stroke: none;
  font-family: inherit;
  font-size: 11px;
  letter-spacing: -0.3px;
  font-weight: 700;
}

/* Every icon is 1em wide and high; its size is the font-size (here, or where it is used). */
.icon,
.tile svg,
.group-icon svg,
.menu-icon svg,
.footer-icon svg,
.brand-logo svg {
  width: 1em;
  height: 1em;
}

.icon {
  flex: none;
  font-size: calc(${v.fontSize} * 18 / 14);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* The frame: the sidebar, and the main area with the top bar and the content. */

.frame {
  display: grid;
  grid-template-columns: ${v.sidebarWidth} minmax(0, 1fr);
  height: 100%;
  background: ${v.background};
  transition: grid-template-columns 320ms ${v.ease};

  &[data-rail] {
    grid-template-columns: ${v.railWidth} minmax(0, 1fr);
  }

  /* The taskbar (taskbar: true) below the open item; the sidebar over both rows. (In the topbar's column
     it simply follows the open item.) */
  &:has(> .taskbar) {
    grid-template-rows: minmax(0, 1fr) auto;

    & > .sidebar {
      grid-row: 1 / -1;
    }

    & > .taskbar {
      grid-column: 2;
    }
  }
}
`;
}
