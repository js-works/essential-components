// A small virtual DOM, based on the article of Jason Yu (many thanks):
// https://dev.to/ycmjason/building-a-simple-virtual-dom-from-scratch-3d05
// Children are diffed by their position (no keys).

export type { VElement, VNode, VProps };
export { h, render };

type VProps = Record<string, string | number | boolean | ((event: Event) => void) | null | undefined>;

type Patch = (node: ChildNode) => void;

type VElement = {
  tagName: string;
  props: VProps | null;
  children: VNode[];
};

type VNode = string | number | VElement | null | undefined;

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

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

function renderElement(velement: VElement, namespace: string): Element {
  const ns = namespace || namespaceOf(velement);
  const element = ns === '' ? document.createElement(velement.tagName) : document.createElementNS(ns, velement.tagName);

  for (const [name, value] of Object.entries(velement.props ?? {})) {
    if (value != null && value !== false) {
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
    if (value !== oldProps[name]) {
      patches.push((node) => {
        if (node instanceof Element) {
          updateProp(node, name, value, namespace);
        }
      });
    }
  }

  for (const name of Object.keys(oldProps)) {
    if (!(name in newProps)) {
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

function diffChildren(oldChildren: VNode[], newChildren: VNode[], namespace: string): Patch {
  const childPatches: Patch[] = oldChildren.map((oldChild, index) =>
    index < newChildren.length ? diff(oldChild, newChildren[index], namespace) : (node) => node.remove()
  );

  const additions = newChildren.slice(oldChildren.length);

  return (parent) => {
    // A copy: the patches replace and remove nodes.
    const nodes = [...parent.childNodes].slice(0, childPatches.length);

    nodes.forEach((node, index) => childPatches[index]?.(node));

    for (const child of additions) {
      parent.appendChild(renderNode(child, namespace));
    }
  };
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
