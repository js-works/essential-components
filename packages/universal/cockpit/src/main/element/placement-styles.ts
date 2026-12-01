import { MENU_ANCHOR, MENU_CHILD_ANCHOR, MENU_EDGE } from './anchors.js';

export { MENU_PLACEMENT_STYLES };

// Where a menu's positioner (`data-placement`, `data-edge`, `data-same-width`; `menu.ts`) lies: CSS anchor positioning,
// no script. It follows its anchor by itself (a scroll, a resize). Part of the stylesheets of the cockpit, the nav
// tree and the app header.
const MENU_PLACEMENT_STYLES = `
[data-placement] {
  position: fixed;
  inset: auto;
  margin: 0;
  position-anchor: ${MENU_ANCHOR};
  box-sizing: border-box;
  /* Its panel takes the room it is given (a panel that scrolls shrinks to it). */
  display: flex;
  flex-direction: column;
  min-width: max-content;

  & > * {
    min-height: 0;
  }
}

/* A popover (the top layer, \`menuPopup()\`): without the browser's popover look (\`:where\`, so an element's own padding
   wins); closed, not shown (the 'display' above would show it). */
:where([data-placement][popover]) {
  padding: 0;
  border: 0;
  overflow: visible;
  background: none;
  color: inherit;
}

[data-placement][popover]:not(:popover-open) {
  display: none;
}

/* As wide as its anchor. */
[data-placement][data-same-width] {
  width: anchor-size(width);
  min-width: 0;
}

/* Below or above its anchor: its own height on its side; when that does not fit, the side with more room, as high as
   that room (it scrolls). At the window's edge it is aligned to the other edge of its anchor (flip-inline). */
[data-placement='bottom-start'] {
  position-area: bottom span-right;
}

[data-placement='bottom-end'] {
  position-area: bottom span-left;
}

[data-placement='top-start'] {
  position-area: top span-right;
}

:is([data-placement^='bottom'], [data-placement^='top']) {
  position-try: most-height flip-inline, --menu-fit, --menu-fit flip-inline, flip-block, flip-block flip-inline,
    flip-block --menu-fit, flip-block flip-inline --menu-fit;
}

/* Its top at the bottom of the edge (the topbar's line), not of its anchor. */
[data-placement^='bottom'][data-edge] {
  top: anchor(${MENU_EDGE} bottom);
}

@position-try --menu-fit {
  max-height: 100%;
}

/* To the right of its anchor (the flyouts, the footer's menus in the rail): its top at the anchor's top (\`start\`) or
   its bottom at the anchor's bottom (\`end\`), else the other one; when neither fits, moved into the window, at most as
   high as the window (it scrolls). */
[data-placement='right-start'] {
  position-area: right span-bottom;
}

[data-placement='right-end'] {
  position-area: right span-top;
}

[data-placement^='right'] {
  max-height: 100dvh;
  position-try-fallbacks: flip-block;
}

/* A child menu (an item's menu in a dropdown or a flyout, \`data-child\`): at its item, on its right, else on its
   left. */
[data-placement][data-child] {
  position-anchor: ${MENU_CHILD_ANCHOR};
}

[data-placement^='right'][data-child] {
  position-try-fallbacks: flip-inline, flip-block, flip-block flip-inline;
}

/* Its left at the edge (the sidebar's right one), not at its anchor's. */
[data-placement^='right'][data-edge] {
  left: anchor(${MENU_EDGE} right);
}

/* Where it grows from (the open animation): the corner at its anchor, as asked (not the side it flipped to). */
[data-placement='bottom-start'] > * {
  transform-origin: left top;
}

[data-placement='bottom-end'] > * {
  transform-origin: right top;
}

[data-placement='top-start'] > * {
  transform-origin: left bottom;
}

[data-placement='right-start'] > * {
  transform-origin: left top;
}

[data-placement='right-end'] > * {
  transform-origin: left bottom;
}
/* A bottom sheet (\`data-bottom-sheet\`: the menus on a phone): at the bottom of the window, as wide as it, at most
   85% of its height (it scrolls), not at its anchor; the rest of the page dimmed by its shadow (a popover has no
   backdrop; a pointer down there closes it). A submenu lies over its parent, which is hidden meanwhile
   (\`data-covered\`). */
[data-placement][data-bottom-sheet] {
  inset: auto 0 0;
  width: auto;
  min-width: 0;
  max-height: 85dvh;
  position-area: none;
  position-try: none;
  box-shadow: 0 0 0 100vmax rgb(0 0 0 / 32%);

  & > * {
    transform-origin: center bottom;
  }
}

[data-placement][data-bottom-sheet][data-covered] {
  visibility: hidden;
}
`;
