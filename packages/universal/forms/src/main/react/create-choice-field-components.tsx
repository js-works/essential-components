import type { ReactNode } from 'react';
import { createElement, useEffect, useLayoutEffect, useRef, useState } from 'react';

import type { ChoiceFieldBase } from '../choice-field/choice-field-base.js';
import { constant } from '../core/utils.js';
import type { FieldOption, I18nAdapter } from '../index.js';
import { AbstractAutocompleteField, AbstractComboField, AbstractSelectField } from '../index.js';
import type {
  AutocompleteFieldProps,
  ChoiceFieldProps,
  ComboFieldProps,
  FormsComponentConfig,
  SelectFieldProps,
} from './api.js';
import { assignRef } from './assign-ref.js';
import { createRegistry } from './registry.js';

export { createAutocompleteFieldComponent, createComboFieldComponent, createSelectFieldComponent };

// The props the three share that become properties of the element, with the value for "not set".
const PROPERTY_DEFAULTS = constant({
  name: '',
  label: '',
  description: '',
  placeholder: '',
  required: false,
  disabled: false,
  multiple: false,
});

const PROPERTIES = constant(Object.keys(PROPERTY_DEFAULTS) as readonly (keyof typeof PROPERTY_DEFAULTS)[]);

const useNoI18nAdapter = (): I18nAdapter | undefined => undefined;

/**
 * A React component of the select field (`AbstractSelectField`). The element class is registered on the first render
 * on the client, one per adapter (`useI18n`), under a tag of its own (`internal-select-field-1`, …); on the server
 * the component renders nothing.
 */
function createSelectFieldComponent(config: FormsComponentConfig = {}): (props: SelectFieldProps) => ReactNode {
  return createChoiceFieldComponent<AbstractSelectField, SelectFieldProps>(
    config,
    'select-field',
    (adapter) =>
      class extends AbstractSelectField {
        constructor() {
          super(adapter);
        }
      },
    (element, props) => {
      setChanged(element, 'options', props.options);
    },
  );
}

/** A React component of the combo field (`AbstractComboField`), like `createSelectFieldComponent`. */
function createComboFieldComponent(config: FormsComponentConfig = {}): (props: ComboFieldProps) => ReactNode {
  return createChoiceFieldComponent<AbstractComboField, ComboFieldProps>(
    config,
    'combo-field',
    (adapter) =>
      class extends AbstractComboField {
        constructor() {
          super(adapter);
        }
      },
    (element, props) => {
      setChanged(element, 'options', props.options);
    },
  );
}

/** A React component of the autocomplete field (`AbstractAutocompleteField`), like `createSelectFieldComponent`. */
function createAutocompleteFieldComponent(
  config: FormsComponentConfig = {},
): (props: AutocompleteFieldProps) => ReactNode {
  return createChoiceFieldComponent<AbstractAutocompleteField, AutocompleteFieldProps>(
    config,
    'autocomplete-field',
    (adapter) =>
      class extends AbstractAutocompleteField {
        constructor() {
          super(adapter);
        }
      },
    (element, props) => {
      setChanged(element, 'load', props.load);
      setChanged(element, 'minQueryLength', props.minQueryLength ?? 1);

      if (props.selectedOptions !== undefined && !sameValues(element.selectedOptions, props.selectedOptions)) {
        element.selectedOptions = props.selectedOptions;
      }
    },
  );
}

// What the three components share: the registry, the common props, the values, the events, the ref. `setOwn` sets
// the props of the kind.
function createChoiceFieldComponent<E extends ChoiceFieldBase, P extends ChoiceFieldProps<E>>(
  config: FormsComponentConfig,
  name: string,
  classOf: (adapter: I18nAdapter | undefined) => CustomElementConstructor,
  setOwn: (element: E, props: P) => void,
): (props: P) => ReactNode {
  const { useI18n = useNoI18nAdapter } = config;
  const tagOf = createRegistry(name, classOf);

  function ChoiceField(props: P): ReactNode {
    const { ref, id, className, style, lang, onChange, onBlur } = props;
    const adapter = useI18n();
    const [element, setElement] = useState<E | null>(null);
    const handlers = useRef({ onChange, onBlur });

    useLayoutEffect(() => {
      handlers.current = { onChange, onBlur };
    });

    // Only the properties that changed; the kind's first (the options before the values that need their labels).
    useLayoutEffect(() => {
      if (element === null) {
        return;
      }

      setOwn(element, props);

      for (const property of PROPERTIES) {
        const next = props[property] ?? PROPERTY_DEFAULTS[property];

        if (element[property] !== next) {
          Reflect.set(element, property, next);
        }
      }

      const values = props.values ?? (props.value === undefined ? undefined : props.value === '' ? [] : [props.value]);

      if (values !== undefined && !sameStrings(element.values, values)) {
        element.values = values;
      }
    });

    useEffect(() => {
      if (element === null) {
        return;
      }

      const change = () => handlers.current.onChange?.(element.values);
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

  return ChoiceField;
}

function setChanged<E extends object, K extends keyof E>(element: E, property: K, value: E[K]): void {
  if (element[property] !== value) {
    element[property] = value;
  }
}

function sameStrings(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((each, index) => each === b[index]);
}

function sameValues(a: readonly FieldOption[], b: readonly FieldOption[]): boolean {
  return a.length === b.length
    && a.every((each, index) => each.value === b[index]!.value && each.label === b[index]!.label);
}
