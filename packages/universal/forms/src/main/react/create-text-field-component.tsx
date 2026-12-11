import type { ReactNode } from 'react';
import { createElement, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { constant } from '../core/utils.js';
import type { I18nAdapter } from '../index.js';
import { AbstractTextField } from '../index.js';
import type { FormsComponentConfig, TextFieldProps } from './api.js';
import { assignRef } from './assign-ref.js';
import { createRegistry } from './registry.js';

export { createTextFieldComponent };

// The props that become properties of the element, with the value for "not set". `defaultValue` before `value`: the
// default sets the value of a field the user has not changed yet.
const PROPERTY_DEFAULTS = constant(
  {
    name: '',
    label: '',
    description: '',
    placeholder: '',
    defaultValue: '',
    required: false,
    disabled: false,
    readOnly: false,
    minLength: 0,
    maxLength: Infinity,
  } as const satisfies Partial<Record<keyof AbstractTextField, unknown>>,
);

const PROPERTIES = constant(Object.keys(PROPERTY_DEFAULTS) as readonly (keyof typeof PROPERTY_DEFAULTS)[]);

const useNoI18nAdapter = (): I18nAdapter | undefined => undefined;

/**
 * A React component of the text field (`AbstractTextField`). The element class is registered on the first render on
 * the client, one per adapter (`useI18n`), under a tag of its own (`internal-text-field-1`, …); on the server the
 * component renders nothing.
 */
function createTextFieldComponent(config: FormsComponentConfig = {}): (props: TextFieldProps) => ReactNode {
  const { useI18n = useNoI18nAdapter } = config;

  const tagOf = createRegistry('text-field', (adapter) =>
    class extends AbstractTextField {
      constructor() {
        super(adapter);
      }
    });

  function TextField(props: TextFieldProps): ReactNode {
    const { ref, id, className, style, lang, value, autoComplete, onChange, onBlur } = props;
    const adapter = useI18n();
    const [element, setElement] = useState<AbstractTextField | null>(null);
    const handlers = useRef({ onChange, onBlur });

    useLayoutEffect(() => {
      handlers.current = { onChange, onBlur };
    });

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

      if (element.autocomplete !== (autoComplete ?? '')) {
        element.autocomplete = autoComplete ?? '';
      }

      if (value !== undefined && element.value !== value) {
        element.value = value;
      }
    });

    useEffect(() => {
      if (element === null) {
        return;
      }

      const input = () => handlers.current.onChange?.(element.value);
      const blur = () => handlers.current.onBlur?.();

      element.addEventListener('input', input);
      element.addEventListener('focusout', blur);

      return () => {
        element.removeEventListener('input', input);
        element.removeEventListener('focusout', blur);
      };
    }, [element]);

    useLayoutEffect(() => (element === null ? undefined : assignRef(ref, element)), [element, ref]);

    // The server has no custom elements: nothing to render there.
    if (typeof customElements === 'undefined') {
      return null;
    }

    return createElement(tagOf(adapter), { ref: setElement, id, className, style, lang });
  }

  return TextField;
}
