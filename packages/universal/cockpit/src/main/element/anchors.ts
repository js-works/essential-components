export { addAnchorName, MENU_ANCHOR, MENU_CHILD_ANCHOR, MENU_EDGE, MENU_TRIGGER, removeAnchorName, TIP_ANCHOR };

// The anchor names of CSS anchor positioning (in the shadow root: tree-scoped, so they do not meet the page's). One
// menu is open at a time (with its child, an item's menu, at an anchor of its own), and one tooltip shows at a time.
// The anchor of the open menu: its trigger, or the element it opens at (e.g. the footer).
const MENU_ANCHOR = '--menu-anchor';
// The anchor of the open menu's child (`MenuOptions.parent`): the item it belongs to.
const MENU_CHILD_ANCHOR = '--menu-child-anchor';
// The trigger of the open menu, when it opens at another element (`anchor`): a fallback position can use it (an item's
// menu below its ⋯).
const MENU_TRIGGER = '--menu-trigger';
// The edge the open menu touches in place of its anchor's (the sidebar's right one, the bottom of the topbar's line).
const MENU_EDGE = '--menu-edge';
// The target of the tooltip.
const TIP_ANCHOR = '--tip-anchor';

// An element can be the anchor of a menu and of the tooltip at once: its `anchor-name` is a list. Set inline: which
// element is the anchor is only known at run time.
function addAnchorName(element: ElementCSSInlineStyle, name: string): void {
  element.style.anchorName = [...namesOf(element).filter((other) => other !== name), name].join(', ');
}

function removeAnchorName(element: ElementCSSInlineStyle, name: string): void {
  element.style.anchorName = namesOf(element).filter((other) => other !== name).join(', ');
}

function namesOf(element: ElementCSSInlineStyle): string[] {
  return element.style.anchorName.split(',').map((name) => name.trim()).filter((name) => name !== '');
}
