// jsdom has no `adoptedStyleSheets` on a document (the browsers do): a plain array stands in.
if (!('adoptedStyleSheets' in Document.prototype)) {
  const sheets = new WeakMap<Document, CSSStyleSheet[]>();

  Object.defineProperty(Document.prototype, 'adoptedStyleSheets', {
    get(this: Document) {
      return sheets.get(this) ?? [];
    },
    set(this: Document, value: CSSStyleSheet[]) {
      sheets.set(this, value);
    },
  });
}

// jsdom has no layout, so no `scrollIntoView` either: a no-op the tests can spy on.
Element.prototype.scrollIntoView ??= () => {};
