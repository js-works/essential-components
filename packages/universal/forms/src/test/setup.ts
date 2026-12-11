import { afterEach } from 'vitest';

afterEach(() => {
  document.body.replaceChildren();
});

// jsdom has no form association (it is tested in the browser mode, see `*.browser.test.ts`).
ElementInternals.prototype.setFormValue ??= () => {};
ElementInternals.prototype.setValidity ??= () => {};

// jsdom has no layout, so no `scrollIntoView` either (combo-kit scrolls the highlighted option into view).
Element.prototype.scrollIntoView ??= () => {};
