// -------------------------------------------------------------------
// The framework-free entry point: content is a DOM Node.
// -------------------------------------------------------------------
//
// Named for what you get rather than for what you go without — `dom` sits beside `lit`
// and `react` as a third rendering technology, the platform itself:
//
//   @local/toasts/lit    -> TemplateResult
//   @local/toasts/react  -> ReactNode
//   @local/toasts/dom    -> string | Node
//
// The adapter preserves the DOM you hand it: an unchanged slot is left strictly
// alone, so an <input> the user has typed into survives a re-render. What they cannot do
// is diff *inside* a slot — pass a new node and the whole slot is replaced. Hold your
// nodes and mutate them, which is how you would write DOM without a framework anyway.

// The types, with all of the main entry's.
export type * from "../../api/dom/index.js";
// Building content without a framework means document.createElement chains. This takes
// the boilerplate off without introducing a template language: no parsing, no innerHTML,
// so nothing here is an injection surface, and event handlers go in directly.
//
//   const email = h("input", { name: "email", type: "email", required: true });
//   const form = h("div", null, h("label", null, "Email"), email);
export { h } from "../../internal/dom.js";
export { domToastAdapter } from "./toast-adapter.js";
