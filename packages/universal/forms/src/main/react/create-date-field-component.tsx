import type { ReactNode } from 'react';
import { createElement, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { constant } from '../core/utils.js';
import type { I18nAdapter } from '../index.js';
import { AbstractDateField } from '../index.js';
import type { DateFieldProps, FormsComponentConfig } from './api.js';
import { assignRef } from './assign-ref.js';
import { createRegistry } from './registry.js';

export { createDateFieldComponent };

// The props that become properties of the element, with the value for "not set". The mode before the value: the value
// is read in the mode.
const PROPERTY_DEFAULTS = constant(
  {
    name: '',
    label: '',
    description: '',
    placeholder: '',
    required: false,
    disabled: false,
    selectionMode: 'date',
    minDate: '',
    maxDate: '',
    maxSheetCount: 1,
  } as const satisfies Partial<Record<keyof AbstractDateField, unknown>>,
);

const PROPERTIES = constant(Object.keys(PROPERTY_DEFAULTS) as readonly (keyof typeof PROPERTY_DEFAULTS)[]);

const useNoI18nAdapter = (): I18nAdapter | undefined => undefined;

/**
 * A React component of the date field (`AbstractDateField`). The element class is registered on the first render on
 * the client, one per adapter (`useI18n`), under a tag of its own (`internal-date-field-1`, …); on the server the
 * component renders nothing.
 */
function createDateFieldComponent(config: FormsComponentConfig = {}): (props: DateFieldProps) => ReactNode {
  const { useI18n = useNoI18nAdapter } = config;

  const tagOf = createRegistry('date-field', (adapter) =>
    class extends AbstractDateField {
      constructor() {
        super(adapter);
      }
    });

  function DateField(props: DateFieldProps): ReactNode {
    const { ref, id, className, style, lang, value, onChange, onBlur } = props;
    const adapter = useI18n();
    const [element, setElement] = useState<AbstractDateField | null>(null);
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

      if (value !== undefined && element.value !== value) {
        element.value = value;
      }
    });

    useEffect(() => {
      if (element === null) {
        return;
      }

      const change = () => handlers.current.onChange?.(element.value);
      const blur = () => handlers.current.onBlur?.();

      element.addEventListener('change', change);
      element.addEventListener('focusout', blur);

      return () => {
        element.removeEventListener('change', change);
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

  return DateField;
}
