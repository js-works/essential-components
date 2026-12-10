export { defineInternal };

// Registers an internal element as `internal-<name>-<n>`, `n` the first number not registered yet (the rule of the
// repository's custom elements), and returns its tag.
function defineInternal(name: string, element: CustomElementConstructor): string {
  let n = 1;

  while (customElements.get(`internal-${name}-${n}`) !== undefined) {
    n++;
  }

  const tag = `internal-${name}-${n}`;

  customElements.define(tag, element);

  return tag;
}
