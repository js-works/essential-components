import { MENU_TRIGGER } from '../anchors.js';
import { badgeStyles } from '../badge.js';
import { menuStyles } from '../menu-styles.js';
import { MENU_PLACEMENT_STYLES } from '../placement-styles.js';
import type { ThemeValues } from './index.js';

export { menusStyles };

// The cockpit's CSS: the menus: their placing, their look, the badges, the cockpit's variants.
function menusStyles(v: ThemeValues): string {
  return /* css */ `
/* The menu of the kebab button. */

/* The menus' placing (CSS anchor positioning; the anchor names by menu.ts). */
${MENU_PLACEMENT_STYLES}

${
    menuStyles({
      background: v.field,
      text: v.text,
      muted: v.muted,
      divider: v.divider,
      hover: v.hover,
      shadow: v.shadow,
      accent: v.accent,
      fontSize: v.small,
      iconSize: `calc(${v.fontSize} * 16 / 14)`,
      labelSize: `calc(${v.fontSize} * 11 / 14)`,
      fontFamily: v.fontFamily,
      ease: v.ease,
    })
  }

/* The items' badges (\`NavItem.badge\`): at the end of a flyout's or a menu's entry, after a tab's or a card's title, at
   the end of a two-pane menu's title line; a dot on the icon in the rail and the bottom bar. */
${badgeStyles({ accent: v.accent, muted: v.muted, fontSize: `calc(${v.fontSize} * 11 / 14)` })}

.badge ~ .menu-item-menu {
  margin-inline-start: 0;
}

:is(.tab, .start-page-card-title) > .badge {
  margin-inline-start: 0;
}

.panel-item > .badge {
  align-self: flex-start;
  margin-block-start: 1px;
}

.top-line .tab[data-menu] > .badge {
  margin-inline-end: 4px;
}

/* The cockpit's menus: in the navigation's colors (dark by default). */
.menu-popup {
  color-scheme: dark;
  min-width: 208px;

  :host([nav-scheme='page']) & {
    color-scheme: inherit;
  }
}

/* An item's icon in a dropdown of the topbar's line (a folder, "More"): the accent, like the other popups. */
.menu-icon--item {
  color: ${v.accent};
}

/* A menu of the footer in the rail: a plain panel that touches the sidebar, like the groups' flyouts (square corners,
   a line between them, the sidebar's colors), but only as high as its entries. */
.menu-popup.menu-popup--flush {
  padding: 6px;
  border: 0;
  border-left: 1px solid ${v.divider};
  border-radius: 0;
  background: ${v.sidebar};
  box-shadow: 8px 0 24px rgb(0 0 0 / 18%);

  .menu-item {
    font-size: ${v.sidebarFontSize};
  }

  /* The highlight from the text color: the hover token is about the panel's color. */
  .menu-item:is([data-highlighted], [data-open]) {
    background: color-mix(in srgb, ${v.text} 9%, transparent);
  }

  @starting-style {
    opacity: 0;
    scale: 1;
    translate: -6px 0;
  }
}

/* With the sidebar expanded: a sheet on top of the footer, as wide as the sidebar (the line on top, the shadow upwards). */
.menu-popup.menu-popup--sheet {
  border-top: 1px solid ${v.divider};
  border-left: 0;
  box-shadow: 0 -8px 24px rgb(0 0 0 / 18%);

  .menu-item:is([data-highlighted], [data-open]) {
    background: color-mix(in srgb, ${v.text} 9%, transparent);
  }

  @starting-style {
    translate: 0 6px;
  }
}

/* A menu of the topbar: a plain panel like the sidebar's (square corners, the sidebar's colors and text size), its top
   touching its line (a line between them), the shadow downwards. */
.menu-popup.menu-popup--drop {
  padding: 6px;
  border: 0;
  border-top: 1px solid ${v.divider};
  border-radius: 0;
  background: ${v.sidebar};
  box-shadow: 0 8px 24px rgb(0 0 0 / 18%);

  .menu-item {
    font-size: ${v.sidebarFontSize};
  }

  /* The highlight (hover, arrow keys) from the text color: the hover token is about the panel's color in the light
     scheme (with nav-scheme="page"). */
  .menu-item:is([data-highlighted], [data-open]) {
    background: color-mix(in srgb, ${v.text} 9%, transparent);
  }

  @starting-style {
    opacity: 0;
    scale: 1;
    translate: 0 -6px;
  }
}

/* A menu opened inside the topbar's or the rail's menus (an item's: in a dropdown, "More", a flyout, a two-pane menu):
   their look (square corners, the sidebar's colors and text size), a full line around it (it floats, it does not hang
   from the line). */
.menu-popup.menu-popup--nested {
  padding: 6px;
  border-radius: 0;
  background: ${v.sidebar};
  box-shadow: 0 8px 24px rgb(0 0 0 / 18%);

  .menu-item {
    font-size: ${v.sidebarFontSize};
  }

  .menu-item:is([data-highlighted], [data-open]) {
    background: color-mix(in srgb, ${v.text} 9%, transparent);
  }
}

/* A nested menu at the side of its item, never on the other side (logical: on the left in a right-to-left page): on
   its right, its first entry level with the item (moved up by its padding and line); opened upwards, its last entry
   level with it; else below its ⋯ (its trigger), else above it, flush with the ⋯'s edge, 4px apart. */
.menu-positioner[data-placement='right-start']:has(> .menu-popup--nested) {
  position-area: span-block-end inline-end;
  margin: 0;
  margin-block-start: -7px;
  position-try-fallbacks: --menu-nested-up, --menu-nested-below, --menu-nested-above;
}

@position-try --menu-nested-up {
  position-area: span-block-start inline-end;
  margin: 0;
  margin-block-end: -7px;
}

@position-try --menu-nested-below {
  position-anchor: ${MENU_TRIGGER};
  position-area: block-end span-inline-start;
  margin: 0;
  margin-block-start: 4px;
}

@position-try --menu-nested-above {
  position-anchor: ${MENU_TRIGGER};
  position-area: block-start span-inline-start;
  margin: 0;
  margin-block-end: 4px;
}
`;
}
