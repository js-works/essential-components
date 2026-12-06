export { adoptStyles };

// Only the popup's placement: the look is the client's. `:where()`: no specificity, so the client's CSS overrides any
// of it (its own `margin`, `max-height`, other position tries). The popover's own `inset` and `margin` (which center
// it) are reset; at its anchor by `data-placement`, on the other side when there is no room, never larger than its
// room; hidden when the anchor scrolls out of view. At a point (`data-at-point`, a context menu): the script places it.
const CSS = /* css */ `
  :where([data-menu-popup]) {
    position-try-order: most-height;
    position-visibility: anchors-visible;
    inset: auto;
    margin: 0;
    max-height: 100%;
    box-sizing: border-box;
  }

  :where([data-menu-popup][data-placement='bottom-start']) {
    position-area: block-end span-inline-end;
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
  }

  :where([data-menu-popup][data-placement='bottom-end']) {
    position-area: block-end span-inline-start;
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
  }

  :where([data-menu-popup][data-placement='top-start']) {
    position-area: block-start span-inline-end;
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
  }

  :where([data-menu-popup][data-placement='top-end']) {
    position-area: block-start span-inline-start;
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
  }

  :where([data-menu-popup][data-placement='right-start']) {
    position-area: inline-end span-block-end;
    position-try-fallbacks: flip-inline, flip-block, flip-inline flip-block;
  }

  :where([data-menu-popup][data-placement='right-end']) {
    position-area: inline-end span-block-start;
    position-try-fallbacks: flip-inline, flip-block, flip-inline flip-block;
  }

  :where([data-menu-popup][data-at-point]) {
    position-area: none;
    position-try-fallbacks: none;
    position-visibility: always;
    max-height: calc(100dvh - 16px);
  }
`;

let sheet: CSSStyleSheet | undefined;

// Adopted into the document or shadow root of the popup, once.
function adoptStyles(node: Node): void {
  const root = node.getRootNode();

  if (!(root instanceof Document || root instanceof ShadowRoot)) {
    return;
  }

  if (sheet === undefined) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(CSS);
  }

  if (!root.adoptedStyleSheets.includes(sheet)) {
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
  }
}
