export type { VElement, VEventHandler, VNode, VProps };

/**
 * An event handler (an `on…` prop). Its parameter is a method's, so a handler of a more specific event fits too
 * (`(event: MouseEvent) => void`).
 */
type VEventHandler = { handle(event: Event): void }['handle'];

/**
 * The props of an element: an attribute or a property each, `on…` an event handler, `key` its identity among its
 * siblings. `null`, `undefined` and `false` leave it out.
 */
type VProps = Record<string, string | number | boolean | VEventHandler | null | undefined>;

/** An element: what `h` returns. */
type VElement = {
  tagName: string;
  props: VProps | null;
  children: VNode[];
};

/**
 * A child: an element, a text (a number as its text), or nothing (`null`, `undefined`, a boolean: so
 * `isOpen && h(…)` works).
 */
type VNode = string | number | boolean | VElement | null | undefined;
