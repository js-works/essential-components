// A small virtual DOM, based on the article of Jason Yu (many thanks):
// https://dev.to/ycmjason/building-a-simple-virtual-dom-from-scratch-3d05
// Children are matched by their `key` prop where they have one (a moved child keeps its DOM node, an input its focus),
// else by their position. `renderToString` gives the same tree as HTML, without a DOM (server-side rendering).

import { constant } from '../core/utils.js';

export type { VElement, VNode, VProps };
export { h, render, renderToString };

type VProps = Record<string, string | number | boolean | ((event: Event) => void) | null | undefined>;

type Patch = (node: ChildNode) => void;

type VElement = {
  tagName: string;
  props: VProps | null;
  children: VNode[];
};

type VNode = string | number | VElement | null | undefined;

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

// The elements without an end tag (only those the picker renders).
const VOID_ELEMENTS = constant<readonly string[]>(['input']);

const ESCAPED_CHARACTERS = constant<Readonly<Record<string, string>>>({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
});

// The tree last rendered into a container.
const renderedTrees = new WeakMap<Element, VElement>();

function h(tagName: string, props: VProps | null = null, ...children: (VNode | VNode[])[]): VElement {
  return { tagName, props, children: children.flat() };
}

function render(velement: VElement, container: Element): void {
  const old = renderedTrees.get(container);

  if (old === undefined || container.firstElementChild === null) {
    container.replaceChildren(renderElement(velement, ''));
  } else {
    diff(old, velement, '')(container.firstElementChild);
  }

  renderedTrees.set(container, velement);
}

// The tree as HTML. Only the props that are attributes in the DOM too (no event handlers, no `key`); `true` an
// attribute without a value.
function renderToString(vnode: VNode): string {
  if (vnode == null) {
    return '';
  }

  if (typeof vnode !== 'object') {
    return escape(String(vnode));
  }

  const props: VProps = { ...vnode.props, ...(vnode.tagName === 'svg' ? { xmlns: SVG_NAMESPACE } : null) };
  let attributes = '';

  for (const [name, value] of Object.entries(props)) {
    if (name === 'key' || name.startsWith('on') || value == null || value === false || typeof value === 'function') {
      continue;
    }

    attributes += value === true ? ` ${name}` : ` ${name}="${escape(String(value))}"`;
  }

  return VOID_ELEMENTS.includes(vnode.tagName)
    ? `<${vnode.tagName}${attributes}>`
    : `<${vnode.tagName}${attributes}>${vnode.children.map(renderToString).join('')}</${vnode.tagName}>`;
}

function escape(text: string): string {
  return text.replace(/[&<>"]/g, (character) => ESCAPED_CHARACTERS[character] ?? character);
}

function renderElement(velement: VElement, namespace: string): Element {
  const ns = namespace || namespaceOf(velement);
  const element = ns === '' ? document.createElement(velement.tagName) : document.createElementNS(ns, velement.tagName);

  for (const [name, value] of Object.entries(velement.props ?? {})) {
    if (name !== 'key' && value != null && value !== false) {
      updateProp(element, name, value === true ? '' : value, ns);
    }
  }

  for (const child of velement.children) {
    element.append(renderNode(child, ns));
  }

  return element;
}

function renderNode(vnode: VNode, namespace: string): Element | Text {
  return vnode == null
    ? document.createTextNode('')
    : typeof vnode === 'object'
    ? renderElement(vnode, namespace)
    : document.createTextNode(String(vnode));
}

function diffProps(oldProps: VProps, newProps: VProps, namespace: string): Patch {
  const patches: Patch[] = [];

  for (const [name, value] of Object.entries(newProps)) {
    if (name !== 'key' && value !== oldProps[name]) {
      patches.push((node) => {
        if (node instanceof Element) {
          updateProp(node, name, value, namespace);
        }
      });
    }
  }

  for (const name of Object.keys(oldProps)) {
    if (name !== 'key' && !(name in newProps)) {
      patches.push((node) => {
        if (node instanceof Element) {
          updateProp(node, name, null, namespace);
        }
      });
    }
  }

  return (node) => {
    for (const patch of patches) {
      patch(node);
    }
  };
}

// Each new child takes the old one of its key (else of its position) and its DOM node, moved into place and patched;
// the old ones nobody takes are removed.
function diffChildren(oldChildren: VNode[], newChildren: VNode[], namespace: string): Patch {
  return (parent) => {
    const oldNodes = [...parent.childNodes];
    const oldByKey = new Map<string, { vnode: VNode; node: ChildNode }>();

    oldChildren.forEach((vnode, index) => {
      const node = oldNodes[index];

      if (node !== undefined) {
        oldByKey.set(keyOf(vnode, index), { vnode, node });
      }
    });

    const matches = newChildren.map((vnode, index) => {
      const key = keyOf(vnode, index);
      const match = oldByKey.get(key);

      oldByKey.delete(key);

      return match;
    });

    for (const { node } of oldByKey.values()) {
      node.remove();
    }

    newChildren.forEach((vnode, index) => {
      const match = matches[index];
      const reference = parent.childNodes[index] ?? null;

      if (match === undefined) {
        parent.insertBefore(renderNode(vnode, namespace), reference);
      } else {
        if (match.node !== reference) {
          parent.insertBefore(match.node, reference);
        }

        diff(match.vnode, vnode, namespace)(match.node);
      }
    });
  };
}

// A child's `key` prop, else its position: the two never clash.
function keyOf(vnode: VNode, index: number): string {
  const key = vnode !== null && typeof vnode === 'object' ? vnode.props?.['key'] : undefined;

  return key == null ? `#${index}` : `key:${String(key)}`;
}

function diff(oldNode: VNode, newNode: VNode, namespace: string): Patch {
  const ns = namespace || namespaceOf(newNode);

  if (oldNode == null) {
    return (node) => node.replaceWith(renderNode(newNode, ns));
  }

  if (newNode == null) {
    return (node) => node.replaceWith(document.createTextNode(''));
  }

  if (typeof oldNode !== 'object' || typeof newNode !== 'object') {
    return oldNode === newNode ? () => {} : (node) => node.replaceWith(renderNode(newNode, ns));
  }

  if (oldNode.tagName !== newNode.tagName) {
    return (node) => node.replaceWith(renderElement(newNode, ns));
  }

  const patchProps = diffProps(oldNode.props ?? {}, newNode.props ?? {}, ns);
  const patchChildren = diffChildren(oldNode.children, newNode.children, ns);

  return (node) => {
    patchProps(node);
    patchChildren(node);
  };
}

// A prop is a property of the element where it has one (`onclick`, `className`), else an attribute (`role`, `aria-*`,
// everything of an SVG).
function updateProp(element: Element, name: string, value: VProps[string], namespace: string): void {
  if (name === 'style') {
    element.setAttribute('style', typeof value === 'string' ? value : '');

    return;
  }

  if (!(name in element) || namespace === SVG_NAMESPACE) {
    if (value == null || value === false) {
      element.removeAttribute(name);
    } else {
      element.setAttribute(name, String(value));
    }

    return;
  }

  const target = element as unknown as Record<string, unknown>;

  if (name.startsWith('on')) {
    target[name] = typeof value === 'function' ? value : null;
  } else if (value == null || value === false) {
    element.removeAttribute(name);
  } else {
    target[name === 'class' ? 'className' : name] = value === true ? '' : String(value);
  }
}

function namespaceOf(vnode: VNode): string {
  return vnode !== null && typeof vnode === 'object' && vnode.tagName === 'svg' ? SVG_NAMESPACE : '';
}
