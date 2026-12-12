import { afterEach } from 'vitest';

// What jsdom lacks and the data table uses (the page is emptied after each test).
afterEach(() => {
  document.body.replaceChildren();
});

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

// What jsdom lacks and the file upload (the dropzone) uses: form association, the object URLs of its files.
ElementInternals.prototype.setFormValue ??= () => {};
ElementInternals.prototype.setValidity ??= () => {};
URL.createObjectURL = () => 'blob:test';
URL.revokeObjectURL = () => {};

// What jsdom lacks and the dialogs (the upload's drawer) use.
HTMLDialogElement.prototype.showModal ??= function(this: HTMLDialogElement) {
  this.open = true;
};
HTMLDialogElement.prototype.close ??= function(this: HTMLDialogElement) {
  this.open = false;
};
Element.prototype.animate ??= function() {
  return { finished: Promise.resolve(), cancel: () => {}, onfinish: null } as unknown as Animation;
};
