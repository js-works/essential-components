import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(cleanup);

window.matchMedia ??= (query: string): MediaQueryList => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener: () => {},
  removeEventListener: () => {},
  addListener: () => {},
  removeListener: () => {},
  dispatchEvent: () => false,
});

globalThis.ResizeObserver ??= class {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
};

Element.prototype.scrollIntoView ??= () => {};

// jsdom has no form association: the filters' fields of `@local/ui-elements` set their form value and validity.
ElementInternals.prototype.setFormValue ??= () => {};
ElementInternals.prototype.setValidity ??= () => {};

// jsdom hides every popover (its default stylesheet has the rule) but has no Popover API to show one: here every
// popover counts as shown. The popups render their content only while they are open. (jsdom weighs its own rule by
// specificity, not by origin: hence the ids.)
const popoverStyle = document.createElement('style');

popoverStyle.textContent = '[popover]:not(#none-1):not(#none-2) { display: block; }';
document.head.append(popoverStyle);
