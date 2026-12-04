import type { NavItem, CockpitElement as PublicCockpitElement } from '../../main/index.js';
import { createCockpitClass } from '../../main/index.js';

export type { CockpitElement };
export { flush, ITEMS, manyItems, mount, press, rootOf };

// The element as Lit has it: its `updateComplete` (not in the public type).
type CockpitElement = PublicCockpitElement & { readonly updateComplete: Promise<boolean> };

const ITEMS: readonly NavItem[] = [
  { id: 'one', title: 'One', element: 'div' },
  { id: 'two', title: 'Two', element: 'div' },
];

let tags = 0;

// A new class and a connected element, its properties set after it is connected (like a host does).
async function mount(setup: (cockpit: CockpitElement) => void = () => {}): Promise<CockpitElement> {
  const tag = `test-cockpit-part-${++tags}`;

  customElements.define(tag, createCockpitClass());

  const cockpit = document.createElement(tag) as CockpitElement;

  document.body.append(cockpit);
  setup(cockpit);
  await cockpit.updateComplete;
  await cockpit.updateComplete;

  return cockpit;
}

function rootOf(cockpit: CockpitElement): ShadowRoot {
  return cockpit.shadowRoot!;
}

// `count` items in groups of `perGroup` (`G1`, `G2`, …), each item `i<n>` titled `Item <n>`.
function manyItems(count: number, perGroup = 5): NavItem[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `i${index + 1}`,
    title: `Item ${index + 1}`,
    element: 'div',
    group: `G${Math.floor(index / perGroup) + 1}`,
  }));
}

// The timers that ran (a tooltip's delay), then the render.
async function flush(cockpit: CockpitElement): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  await cockpit.updateComplete;
}

// A key on `target` (bubbling, cancelable, composed: out of the shadow root to the document).
function press(target: EventTarget, key: string, init: KeyboardEventInit = {}): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, composed: true, ...init });

  target.dispatchEvent(event);

  return event;
}
