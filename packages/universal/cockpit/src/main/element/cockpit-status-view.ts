import type { CockpitTheme } from '../index.js';
import { StatusViewElementBase } from '../status-view/status-view-element-base.js';
import { statusViewStyles } from '../status-view/status-view-styles.js';

export { statusViewTagFor };

// The cockpit's own status view (an item that could not be loaded): the package's status view, its look from the
// cockpit's theme, which may change live (`cockpitTheme`, its stylesheet built again), not fixed per class.
class CockpitStatusViewElement extends StatusViewElementBase {
  readonly #sheet: CSSStyleSheet;
  #theme: CockpitTheme | undefined;

  constructor() {
    const sheet = new CSSStyleSheet();

    super({}, sheet);
    this.#sheet = sheet;
  }

  set cockpitTheme(theme: CockpitTheme) {
    if (theme !== this.#theme) {
      this.#theme = theme;
      this.#sheet.replaceSync(statusViewStyles(theme));
    }
  }
}

// The tags of the status views, by the cockpit class (one `createCockpitClass()` call) that uses it.
const statusViewTags = new WeakMap<object, string>();

// The tag of the status view of a cockpit class: registered on first use as `internal-cockpit-status-view-<n>`, `n`
// the first number not registered yet, with a class of its own (a registry takes each class once).
function statusViewTagFor(owner: object): string {
  let tag = statusViewTags.get(owner);

  if (tag === undefined) {
    let n = 1;

    while (customElements.get(`internal-cockpit-status-view-${n}`) !== undefined) {
      n += 1;
    }

    tag = `internal-cockpit-status-view-${n}`;
    customElements.define(tag, class extends CockpitStatusViewElement {});
    statusViewTags.set(owner, tag);
  }

  return tag;
}
