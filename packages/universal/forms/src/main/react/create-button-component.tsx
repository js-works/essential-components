import type { ReactNode } from 'react';
import { createElement, useLayoutEffect, useState } from 'react';

import { constant } from '../core/utils.js';
import { AbstractButton } from '../index.js';
import type { ButtonProps } from './api.js';
import { assignRef } from './assign-ref.js';
import { createRegistry } from './registry.js';

export { createButtonComponent };

// The props that become properties of the element, with the value for "not set".
const PROPERTY_DEFAULTS = constant(
  {
    type: 'submit',
    variant: 'secondary',
    size: 'medium',
    disabled: false,
  } as const satisfies Partial<Record<keyof AbstractButton, unknown>>,
);

const PROPERTIES = constant(Object.keys(PROPERTY_DEFAULTS) as readonly (keyof typeof PROPERTY_DEFAULTS)[]);

/**
 * A React component of the button (`AbstractButton`). The element class is registered on the first render on the
 * client, under a tag of its own (`internal-button-1`, …); on the server the component renders nothing.
 */
function createButtonComponent(): (props: ButtonProps) => ReactNode {
  // The button has no texts: one class, without an adapter.
  const tagOf = createRegistry('button', () => class extends AbstractButton {});

  function Button(props: ButtonProps): ReactNode {
    const { ref, id, className, style, lang, children, onClick } = props;
    const [element, setElement] = useState<AbstractButton | null>(null);

    // Only the properties that changed.
    useLayoutEffect(() => {
      if (element === null) {
        return;
      }

      for (const property of PROPERTIES) {
        const next = props[property] ?? PROPERTY_DEFAULTS[property];

        if (element[property] !== next) {
          Reflect.set(element, property, next);
        }
      }
    });

    useLayoutEffect(() => (element === null ? undefined : assignRef(ref, element)), [element, ref]);

    // The server has no custom elements: nothing to render there.
    if (typeof customElements === 'undefined') {
      return null;
    }

    return createElement(tagOf(undefined), { ref: setElement, id, className, style, lang, onClick }, children);
  }

  return Button;
}
