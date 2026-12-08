// -------------------------------------------------------------------
// The built-in, framework-free dialog adapter.
// -------------------------------------------------------------------
//
// Chosen like any other adapter — `adapter` is required on a controller, there is no
// implicit default. What makes this one the plain path is that its content type asks for
// nothing: a DOM Node or a string, no framework anywhere.
//
// It is also the reference implementation of the contract. Lit and React get incremental
// reconciliation from their own runtimes; here it is explicit — slot wrappers are built
// once and their children replaced only when the value actually changed. That identity
// check is what keeps an <input> the user has typed into from being rebuilt underneath
// them, which is the whole reason the adapter (not the core) owns this DOM.

import type {
  DialogAdapterFactory,
  DialogProps,
  DialogSlots,
} from "../../api/dialogs/adapter.js";
import type { DialogContent } from "../../api/dialogs/content.js";
import type { DomDialogContent } from "../../api/dom/content.js";
import { constant } from "../../internal/constant.js";
import { noteContent, slottedOverrides } from "../overrides.js";

export { domDialogAdapter };

/** Wrapper element per slot, matching what the dialog element's shadow chrome expects. */
const SLOT_TAGS: Record<keyof DialogSlots<object>, string> = constant({
  icon: "span",
  title: "span",
  subtitle: "span",
  intro: "div",
  content: "div", // replaced by a <form> when props.hasForm — see below
  outro: "div",
  details: "div",
  note: "span",
});

/** DOM attribute name per slot key. */
const SLOT_NAMES: Record<keyof DialogSlots<object>, string> = constant({
  icon: "icon",
  title: "title",
  subtitle: "subtitle",
  intro: "intro",
  content: "content",
  outro: "outro",
  details: "details",
  note: "note",
});

const SLOT_KEYS = Object.keys(SLOT_TAGS) as (keyof DialogSlots<object>)[];

const domDialogAdapter: DialogAdapterFactory<DomDialogContent> = ({
  container,
  tag,
}) => {
  let host: HTMLElement | null = null;
  let hasForm: boolean | null = null;
  const wrappers = new Map<string, HTMLElement>();
  const rendered = new Map<string, DialogContent<DomDialogContent>>();

  // The content slot is the one that changes element type: a <form> when the dialog takes
  // input, a <div> otherwise. It must stay in light DOM — form association does not cross
  // a shadow boundary, so a <form> in the shadow root would leave FormData and
  // reportValidity() unable to see the caller's fields.
  const contentWrapper = (form: boolean): HTMLElement => {
    const el = document.createElement(form ? "form" : "div");
    el.setAttribute("slot", "content");
    el.className = "content";
    if (form) {
      el.addEventListener("submit", (event) => event.preventDefault());
    }
    return el;
  };

  return {
    render({ props, slots }) {
      if (!host) {
        host = document.createElement(tag);
        container.append(host);
      }

      // One property, applied synchronously by the element — no coalescing needed.
      (host as unknown as { props: unknown }).props = props;

      if (hasForm !== props.hasForm) {
        hasForm = props.hasForm;
        wrappers.get("content")?.remove();
        wrappers.set("content", contentWrapper(props.hasForm));
        rendered.delete("content");
      }

      // Synced on every render rather than only on creation: the wrapper outlives an
      // update(), and the property is the one thing on it that a new spec can change.
      if (props.hasForm) {
        (wrappers.get("content") as HTMLFormElement).noValidate =
          !props.nativeValidation;
      }

      for (const key of SLOT_KEYS) {
        let wrapper = wrappers.get(key);
        if (!wrapper) {
          wrapper = document.createElement(SLOT_TAGS[key]);
          wrapper.setAttribute("slot", SLOT_NAMES[key]);
          wrappers.set(key, wrapper);
        }
        if (wrapper.parentNode !== host) {
          host.append(wrapper);
        }

        const value = key === "note" ? noteContent(props, slots) : slots[key];

        // Identity check, not deep equality: unchanged content is left strictly alone, so
        // its DOM — and any state inside it — survives the render.
        if (rendered.has(key) && rendered.get(key) === value) {
          continue;
        }
        rendered.set(key, value);
        wrapper.replaceChildren(...toNodes(value));
      }

      renderOverrides(host, props);
    },

    destroy() {
      host?.remove();
      host = null;
      wrappers.clear();
      rendered.clear();
      hasForm = null;
    },
  };
};

// The one place an DialogContent becomes DOM in this adapter. An object that isn't a Node can
// only get here through an untyped (`as any`) bypass of the public API, and rendering it
// would produce "[object Object]" on screen — the class of bug the typed `C` exists to
// prevent — so fail loudly instead.
function toNodes(value: DialogContent<DomDialogContent>): Node[] {
  if (value == null) return [];
  if (value instanceof Node) return [value];
  if (typeof value === "object") {
    throw new TypeError(
      "Dialog content is an object that is no Node: the DOM dialog adapter renders only Nodes and strings. " +
        "Content of a framework needs its adapter (e.g. litDialogAdapter).",
    );
  }
  return [document.createTextNode(String(value))];
}

// The overridden buttons, each in a wrapper of its slot. Rebuilt on every render rather
// than diffed: an override's markup depends on its own state (loading, maximized), so
// there is nothing stable to preserve.
function renderOverrides(host: HTMLElement, props: DialogProps<DomDialogContent>): void {
  for (const stale of host.querySelectorAll(':scope > [slot="maximize"], :scope > [slot="close"], :scope > [slot="action"], :scope > [slot="opt-out"]')) {
    stale.remove();
  }

  for (const { slot, content, index } of slottedOverrides(props)) {
    const wrapper = document.createElement("span");
    wrapper.setAttribute("slot", slot);
    if (index !== undefined) {
      wrapper.dataset.actionIndex = String(index);
    }
    wrapper.append(...toNodes(content));
    host.append(wrapper);
  }
}
