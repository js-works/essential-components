import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// What jsdom lacks: media queries and size observers, the popover API.
window.matchMedia ??= ((query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: () => {},
  removeListener: () => {},
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => false,
})) as unknown as typeof window.matchMedia;

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

const open = new WeakSet<Element>();
const matches = Element.prototype.matches;

HTMLElement.prototype.showPopover ??= function showPopover(this: HTMLElement) {
  open.add(this);
};
HTMLElement.prototype.hidePopover ??= function hidePopover(this: HTMLElement) {
  open.delete(this);
};
Element.prototype.matches = function patchedMatches(this: Element, selector: string) {
  return selector === ':popover-open' ? open.has(this) : matches.call(this, selector);
} as typeof matches;

afterEach(() => {
  cleanup();
});

// jsdom has no form association (`@local/ui-elements`' elements), no layout (`scrollIntoView`), no `CSS.escape`.
ElementInternals.prototype.setFormValue ??= () => {};
ElementInternals.prototype.setValidity ??= () => {};
Element.prototype.scrollIntoView ??= () => {};
