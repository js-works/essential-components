import { mountLitDemo } from "./demo.js";
import { setupUi } from "./ui/ui.js";

import "./demo.css";

// The whole toasts demo as a light DOM custom element without attributes, so a page can
// show it alone (index.html) or together with the demos of other components. It is exported
// and not registered: the page registers it under a tag name of its choice.
//
// One panel: the toasts (Lit) next to the result log. The global switches (color scheme)
// belong to the page, not to the demo.
//
// Rules for the demo (the same for the demos of all components):
// - Light DOM, no shadow root: the design language (ui/ui.css) and the page reach into it.
// - No fixed ids (the demo may be on a page twice).
// - Connect: setupUi(this); disconnect: its cleanup. The markup and the Lit panel are
//   rendered once.
// - Its CSS (demo.css) is global (light DOM), so every rule is specific to the demo's own
//   content, never a change of the design language.
export class ToastsDemo extends HTMLElement {
  #rendered = false;
  #cleanup: (() => void) | null = null;

  connectedCallback(): void {
    if (!this.#rendered) {
      this.#rendered = true;
      this.innerHTML = `<div class="ui-stack toasts-demo"></div>`;
      mountLitDemo(this.querySelector<HTMLElement>(".toasts-demo")!);
    }

    this.#cleanup = setupUi(this);
  }

  disconnectedCallback(): void {
    this.#cleanup?.();
    this.#cleanup = null;
  }
}
