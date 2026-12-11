import type { I18nAdapter } from '../index.js';

export { createRegistry };

// The tag of an element class with an adapter baked in: one subclass per adapter (`classOf`), registered on first use
// under the first free tag of `internal-<name>-1`, `-2`, … So the wrapper's tags never collide with the host's.
function createRegistry(
  name: string,
  classOf: (adapter: I18nAdapter | undefined) => CustomElementConstructor,
): (adapter: I18nAdapter | undefined) => string {
  const tags = new WeakMap<I18nAdapter, string>();
  let tagWithoutAdapter: string | undefined;

  return (adapter) => {
    const known = adapter === undefined ? tagWithoutAdapter : tags.get(adapter);

    if (known !== undefined) {
      return known;
    }

    const tag = freeTag(`internal-${name}-`);

    customElements.define(tag, classOf(adapter));

    if (adapter === undefined) {
      tagWithoutAdapter = tag;
    } else {
      tags.set(adapter, tag);
    }

    return tag;
  };
}

function freeTag(prefix: string): string {
  let index = 1;

  while (customElements.get(`${prefix}${index}`) !== undefined) {
    index++;
  }

  return `${prefix}${index}`;
}
