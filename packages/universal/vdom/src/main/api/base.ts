export type { VElement, VNode, VProps };

// The props of an element: an attribute or a property each, `on…` an event handler, `key` its identity among its
// siblings. `null`, `undefined` and `false` leave it out.
type VProps = Record<string, string | number | boolean | ((event: Event) => void) | null | undefined>;

// An element: what `h` returns.
type VElement = {
  tagName: string;
  props: VProps | null;
  children: VNode[];
};

// A child: an element, a text (a number as its text), or nothing (`null`, `undefined`).
type VNode = string | number | VElement | null | undefined;
