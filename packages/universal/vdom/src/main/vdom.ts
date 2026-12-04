// A small virtual DOM, based on the article of Jason Yu (many thanks):
// https://dev.to/ycmjason/building-a-simple-virtual-dom-from-scratch-3d05
// Children are matched by their `key` prop where they have one (a moved child keeps its DOM node, an input its focus),
// else by their position. `renderToString` gives the same tree as HTML, without a DOM (server-side rendering).

import type { VElement, VNode, VProps } from './api/base.js';
import { constant } from './core/utils.js';

export { h, render, renderToString };

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

// The elements of HTML without an end tag.
const VOID_ELEMENTS = constant<readonly string[]>([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'source',
  'track',
  'wbr',
]);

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
    patch(container.firstElementChild, old, velement, '');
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
      updateProp(element, name, value, ns);
    }
  }

  const childNamespace = namespaceOfChildren(velement, ns);

  for (const child of velement.children) {
    element.append(renderNode(child, childNamespace));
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

function patchProps(element: Element, oldProps: VProps, newProps: VProps, namespace: string): void {
  for (const name in newProps) {
    const value = newProps[name];

    if (name !== 'key' && value !== oldProps[name]) {
      updateProp(element, name, value, namespace);
    }
  }

  for (const name in oldProps) {
    if (name !== 'key' && !(name in newProps)) {
      updateProp(element, name, null, namespace);
    }
  }
}

// Each new child takes the old one of its key (else of its position) and its DOM node, moved into place and patched;
// the old ones nobody takes are removed.
function patchChildren(parent: Element, oldChildren: VNode[], newChildren: VNode[], namespace: string): void {
  const oldNodes = parent.childNodes;
  const oldByKey = new Map<string, { vnode: VNode; node: ChildNode }>();

  for (let index = 0; index < oldChildren.length; index++) {
    const node = oldNodes[index];

    if (node !== undefined) {
      oldByKey.set(keyOf(oldChildren[index], index), { vnode: oldChildren[index], node });
    }
  }

  const matches = newChildren.map((vnode, index) => {
    const key = keyOf(vnode, index);
    const match = oldByKey.get(key);

    oldByKey.delete(key);

    return match;
  });

  for (const { node } of oldByKey.values()) {
    node.remove();
  }

  for (let index = 0; index < newChildren.length; index++) {
    const vnode = newChildren[index];
    const match = matches[index];
    const reference = parent.childNodes[index] ?? null;

    if (match === undefined) {
      parent.insertBefore(renderNode(vnode, namespace), reference);
    } else {
      if (match.node !== reference) {
        parent.insertBefore(match.node, reference);
      }

      patch(match.node, match.vnode, vnode, namespace);
    }
  }
}

// A child's `key` prop, else its position: the two never clash.
function keyOf(vnode: VNode, index: number): string {
  const key = vnode !== null && typeof vnode === 'object' ? vnode.props?.['key'] : undefined;

  return key == null ? `#${index}` : `key:${String(key)}`;
}

// Diffs and patches in one pass. The same object as last time is skipped with its whole subtree; a text (also an empty
// one, for nothing) keeps its node.
function patch(node: ChildNode, oldNode: VNode, newNode: VNode, namespace: string): void {
  if (oldNode === newNode) {
    return;
  }

  const ns = namespace || namespaceOf(newNode);
  const oldIsElement = oldNode != null && typeof oldNode === 'object';
  const newIsElement = newNode != null && typeof newNode === 'object';

  if (!oldIsElement && !newIsElement) {
    const text = newNode == null ? '' : String(newNode);

    if (node.nodeValue !== text) {
      node.nodeValue = text;
    }
  } else if (!oldIsElement || !newIsElement || oldNode.tagName !== newNode.tagName) {
    node.replaceWith(renderNode(newNode, ns));
  } else if (node instanceof Element) {
    patchProps(node, oldNode.props ?? {}, newNode.props ?? {}, ns);
    patchChildren(node, oldNode.children, newNode.children, namespaceOfChildren(newNode, ns));
  }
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
      element.setAttribute(name, value === true ? '' : String(value));
    }

    return;
  }

  const target = element as unknown as Record<string, unknown>;

  if (name.startsWith('on')) {
    target[name] = typeof value === 'function' ? value : null;
  } else if (value == null || value === false) {
    element.removeAttribute(name);
  } else {
    const property = name === 'class' ? 'className' : name;

    // A boolean property (`hidden`, `disabled`) takes `true` itself: as a text it would be `''`, which is false.
    target[property] = value === true ? (typeof target[property] === 'boolean' ? true : '') : String(value);
  }
}

// The children of an SVG's `<foreignObject>` are HTML again.
function namespaceOfChildren(velement: VElement, namespace: string): string {
  return velement.tagName === 'foreignObject' ? '' : namespace;
}

function namespaceOf(vnode: VNode): string {
  return vnode !== null && typeof vnode === 'object' && vnode.tagName === 'svg' ? SVG_NAMESPACE : '';
}
