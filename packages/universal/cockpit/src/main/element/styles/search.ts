import type { ThemeValues } from './index.js';

export { searchStyles };

// The cockpit's CSS: the dialogs and the search (command palette).
function searchStyles(v: ThemeValues): string {
  return /* css */ `
/* The search and the bottom bar's sheet are modal <dialog>s, in the top layer: the element
   sets each to the cockpit's rectangle (left, top, width, height), so their parts lie in the cockpit as before. */
.dialog {
  position: fixed;
  inset: auto;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 0;
  overflow: visible;
  border: 0;
  background: transparent;
  color: inherit;

  &::backdrop {
    background: transparent;
  }
}

/* The search (command palette) */

.backdrop {
  position: absolute;
  inset: 0;
  z-index: 1000;
  /* Only darker, no blur; only the open app (it starts where the rail ends: the sidebar is a rail while the search is
     open). */
  left: ${v.railWidth};
  background: light-dark(rgb(0 0 0 / 45%), rgb(0 0 0 / 60%));
  transition: opacity 150ms;

  @starting-style {
    opacity: 0;
  }
}

.palette {
  position: absolute;
  top: 0;
  bottom: 0;
  /* Right next to the rail (the sidebar is a rail while the search is open). */
  left: ${v.railWidth};
  z-index: 1001;
  display: flex;
  flex-direction: column;
  width: min(416px, 100%);
  overflow: hidden;
  border-left: 1px solid ${v.divider};
  /* Dark like the sidebar, in both schemes of the page (it belongs to the cockpit's frame). */
  background: ${v.sidebar};
  color: ${v.text};
  box-shadow: 8px 0 24px rgb(0 0 0 / 22%);
  color-scheme: dark;

  :host([nav-scheme='page']) & {
    color-scheme: inherit;
  }
  font-family: ${v.fontFamily};
  transition: opacity 150ms, translate 180ms ${v.ease};

  @starting-style {
    opacity: 0;
    translate: -8px 0;
  }

  &:focus-visible {
    outline: none;
  }
}

/* Opened with the sidebar expanded: the sidebar collapses first, then the search slides in. The search's
   layer and the backdrop start at the sidebar's edge and move along with it (the frame's transition). */
.mount[data-layout='sidebar'][data-palette-from-expanded] {
  .palette-layer,
  .backdrop {
    transition: left 320ms ${v.ease}, opacity 150ms;

    @starting-style {
      left: ${v.sidebarWidth};
    }
  }

  .backdrop {
    @starting-style {
      opacity: 0;
    }
  }

  /* First the sidebar collapses, then the search slides in (hidden until then). */
  .palette {
    animation-delay: 320ms;
    animation-fill-mode: backwards;
  }
}

/* Closing (sidebar layout): the search slides back out to the left and the backdrop fades, while the sidebar expands
   again (if it was expanded): the layer and the backdrop move back to its edge with it. */
.mount[data-layout='sidebar'][data-palette-closing] {
  .palette {
    pointer-events: none;
    animation: palette-out 240ms cubic-bezier(0.4, 0, 1, 1) forwards;
  }

  .backdrop {
    animation: backdrop-out 240ms forwards;
  }

  /* The sidebar expands as fast as the search slides out. */
  .frame {
    transition-duration: 240ms;
  }

  &:has(.frame:not([data-rail])) {
    .palette-layer,
    .backdrop {
      left: ${v.sidebarWidth};
      transition: left 240ms ${v.ease};
    }
  }
}

@keyframes palette-out {
  to {
    translate: -100% 0;
  }
}

@keyframes backdrop-out {
  to {
    opacity: 0;
  }
}

/* The sidebar layout: the search slides in from behind the rail, left to right. Its layer starts where the rail ends
   and clips it, so it does not pass over the rail. */
.mount[data-layout='sidebar'] {
  .palette-layer {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: ${v.railWidth};
    z-index: 1001;
    overflow: hidden;
    pointer-events: none;
  }

  /* A keyframe animation, not a transition from @starting-style: that did not run again after the slide out. */
  .palette {
    left: 0;
    pointer-events: auto;
    transition: none;
    animation: palette-in 320ms ${v.ease};
  }
}

@keyframes palette-in {
  from {
    translate: -100% 0;
  }
}

.palette-field {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 16px;
  border-bottom: 1px solid ${v.divider};
  color: ${v.muted};

  .icon {
    font-size: calc(${v.fontSize} * 20 / 14);
  }

  /* The close button: the highlight from the text color (the hover token is about the panel's color). */
  .search-button:hover {
    background: color-mix(in srgb, ${v.text} 9%, transparent);
  }
}

.palette-input {
  flex: 1;
  min-width: 0;
  height: 52px;
  border: 0;
  background: transparent;
  color: ${v.text};
  font: inherit;
  font-size: calc(${v.fontSize} * 16 / 14);

  &:focus-visible {
    outline: none;
  }

  &::placeholder {
    color: ${v.muted};
  }
}

.palette-list {
  flex: 1;
  min-height: 0;
  padding: 6px;
  overflow: auto;
  overscroll-behavior: none;
  scroll-padding: 6px;
  scrollbar-width: thin;
}

.palette-section {
  padding: 10px 10px 4px;
  color: ${v.muted};
  font-size: calc(${v.fontSize} * 11 / 14);
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.palette-option {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 44px;
  padding: 6px 10px;
  border-radius: 4px;
  cursor: pointer;

  &[data-current] {
    background: ${v.selected};
  }
}

.palette-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.palette-title {
  overflow: hidden;
  font-size: ${v.small};
  font-weight: 550;
  white-space: nowrap;
  text-overflow: ellipsis;

  mark {
    border-radius: 2px;
    background: color-mix(in srgb, ${v.accent} 22%, transparent);
    color: inherit;
  }
}

.palette-description {
  overflow: hidden;
  color: ${v.muted};
  font-size: calc(${v.fontSize} * 12 / 14);
  white-space: nowrap;
  text-overflow: ellipsis;
}

.palette-group {
  flex: none;
  max-width: 224px;
  padding: 1px 8px;
  overflow: hidden;
  border-radius: 999px;
  background: ${v.subtle};
  box-shadow: inset 0 0 0 1px ${v.divider};
  color: ${v.muted};
  font-size: calc(${v.fontSize} * 11 / 14);
  white-space: nowrap;
  text-overflow: ellipsis;
}

.palette-dot {
  flex: none;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: ${v.accent};
}

.palette-empty {
  margin: 0;
  padding: 40px 16px;
  color: ${v.muted};
  font-size: ${v.small};
  text-align: center;
}

.palette-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  padding: 8px 16px;
  border-top: 1px solid ${v.divider};
  /* As light as the panel in a light one (nav-scheme="page" on a light page; white was tried), a darker strip in a dark
     one. */
  background: light-dark(transparent, rgb(0 0 0 / 14%));
  color: ${v.muted};
  font-size: calc(${v.fontSize} * 12 / 14);

  span {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
}

.palette-count {
  margin-left: auto;
}
`;
}
