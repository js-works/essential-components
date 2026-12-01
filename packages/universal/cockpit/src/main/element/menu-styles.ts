export type { MenuStyleValues };
export { menuStyles };

// The values of an element's menus, from its theme.
type MenuStyleValues = {
  background: string;
  text: string;
  muted: string;
  divider: string;
  hover: string;
  shadow: string;
  // The checked item, the checks, and the focus ring of the highlighted item (without `focusRing`).
  accent: string;
  focusRing?: string;
  // The items' text, the icons (16 at 14) and the section labels (11 at 14).
  fontSize: string;
  iconSize: string;
  labelSize: string;
  // Without one, inherited.
  fontFamily?: string;
  ease: string;
};

// The look of the menus (`menuPopup()` and `menuSections()` of `menu-templates.ts`), the same in every element of the
// package (the cockpit, the nav tree, the app header); an element adds its own variants after it. Placed by
// `MENU_PLACEMENT_STYLES`.
function menuStyles(v: MenuStyleValues): string {
  return /* css */ `
.menu-positioner,
.select-positioner {
  outline: none;
}

.menu-popup {
  min-width: 200px;
  padding: 4px;
  overflow: auto;
  overscroll-behavior: none;
  border: 1px solid ${v.divider};
  border-radius: 8px;
  background: ${v.background};
  color: ${v.text};
  box-shadow: ${v.shadow};
  ${v.fontFamily === undefined ? '' : `font-family: ${v.fontFamily};`}
  outline: none;
  transition: opacity 120ms, scale 120ms ${v.ease}, translate 200ms ${v.ease};

  @starting-style {
    opacity: 0;
    scale: 0.97;
  }
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 32px;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: ${v.fontSize};
  cursor: pointer;
  outline: none;
  -webkit-user-select: none;
  user-select: none;

  &[data-highlighted] {
    background: ${v.hover};
  }

  &[data-checked] {
    color: ${v.accent};
    font-weight: 600;
  }

  .key {
    margin-inline-start: auto;
  }
}

/* The highlighted item from the keyboard: the popup has the focus (the item only aria-activedescendant); it matches
   :focus-visible only after keyboard input, so the mouse keeps the plain highlight. */
.menu-popup:focus-visible [data-highlighted] {
  outline: 2px solid ${v.focusRing ?? v.accent};
  outline-offset: -2px;
}

.menu-icon,
.menu-check {
  display: grid;
  flex: none;
  place-items: center;
  width: 16px;
  height: 16px;

  svg {
    width: 1em;
    height: 1em;
    font-size: ${v.iconSize};
  }
}

.menu-icon {
  color: ${v.muted};
}

/* The check of a choice: only on the checked one (the space stays, so the labels stay aligned). */
.menu-check {
  color: ${v.accent};

  &:not([data-checked]) svg {
    visibility: hidden;
  }

  svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 2.25;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
}

/* A radio item's icon after its check: a bit closer to it than to the label. */
.menu-check + .menu-icon {
  margin-inline-start: -4px;
}

.menu-label {
  flex: 1;
  white-space: nowrap;
}

/* A submenu's current choice (or another short value), muted, before the end. */
.menu-detail {
  flex: none;
  max-width: 160px;
  overflow: hidden;
  color: ${v.muted};
  font-weight: 400;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* The chevron of an item with a submenu (its trigger), at the end; mirrored in a right-to-left page. */
.menu-submenu {
  display: grid;
  flex: none;
  place-items: center;
  margin-inline-end: -4px;
  color: ${v.muted};

  svg {
    width: 1em;
    height: 1em;
    font-size: ${v.iconSize};
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  &:dir(rtl) svg {
    scale: -1 1;
  }
}

.menu-item[data-open] {
  background: ${v.hover};
}

.menu-group-label {
  padding: 6px 8px 4px;
  color: ${v.muted};
  font-size: ${v.labelSize};
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.menu-separator {
  height: 1px;
  margin: 4px 6px;
  background: ${v.divider};
}

/* A menu as a bottom sheet (a phone): rounded on top, room for the home indicator, rows for a finger; it slides up. */
[data-bottom-sheet] > .menu-popup {
  min-width: 0;
  padding: 8px 8px calc(8px + env(safe-area-inset-bottom));
  border: 0;
  border-radius: 12px 12px 0 0;

  .menu-item {
    min-height: 44px;
  }

  @starting-style {
    opacity: 1;
    scale: 1;
    translate: 0 100%;
  }
}

/* A submenu's "Back" (in a bottom sheet): the chevron pointing back. */
.menu-back .menu-icon svg {
  scale: -1 1;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;

  &:dir(rtl) {
    scale: 1;
  }
}

/* A touch screen (a coarse pointer, whatever the width): rows for a finger. */
@media (pointer: coarse) {
  .menu-item {
    min-height: 44px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .menu-popup {
    transition: none;
  }
}
`;
}
