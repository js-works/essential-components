import { afterEach } from 'vitest';

afterEach(() => {
  document.body.replaceChildren();
});

// jsdom has constructable stylesheets, but no `adoptedStyleSheets`: kept as a plain list.
for (const prototype of [Document.prototype, ShadowRoot.prototype]) {
  if (!('adoptedStyleSheets' in prototype)) {
    const sheets = new WeakMap<object, CSSStyleSheet[]>();

    Object.defineProperty(prototype, 'adoptedStyleSheets', {
      get(this: object) {
        return sheets.get(this) ?? [];
      },
      set(this: object, value: CSSStyleSheet[]) {
        sheets.set(this, value);
      },
    });
  }
}

// jsdom has no `ResizeObserver` (the cockpit watches its own size): one that never reports.
globalThis.ResizeObserver ??= class {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
};

// jsdom has no popovers (the nav tree's and the app header's popups): shown and hidden without effect.
HTMLElement.prototype.showPopover ??= function showPopover(): void {};
HTMLElement.prototype.hidePopover ??= function hidePopover(): void {};

// jsdom has no `scrollIntoView` (a menu's highlighted item is scrolled into view).
Element.prototype.scrollIntoView ??= function scrollIntoView(): void {};

// jsdom has no modal dialogs (the cockpit's sheet and search): opened and closed by their `open` attribute.
HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement): void {
  this.open = true;
};
HTMLDialogElement.prototype.close ??= function close(this: HTMLDialogElement): void {
  this.open = false;
};
