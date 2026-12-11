import type { CSSProperties, ReactNode, Ref } from 'react';
import { createElement, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { constant } from '../core/utils.js';
import type { FieldOption, I18nAdapter } from '../index.js';
import { AbstractCheckbox, AbstractCheckboxGroup, AbstractRadioGroup } from '../index.js';
import type { CheckboxGroupProps, CheckboxProps, FormsComponentConfig, RadioGroupProps } from './api.js';
import { assignRef } from './assign-ref.js';
import { createRegistry } from './registry.js';

export { createCheckboxComponent, createCheckboxGroupComponent, createRadioGroupComponent };

// The props the three share that become properties of the element, with the value for "not set".
const PROPERTY_DEFAULTS = constant({
  name: '',
  label: '',
  description: '',
  required: false,
  disabled: false,
});

const PROPERTIES = constant(Object.keys(PROPERTY_DEFAULTS) as readonly (keyof typeof PROPERTY_DEFAULTS)[]);

// No options: one array, so an unchanged prop is no change.
const NO_OPTIONS = constant<readonly FieldOption[]>([]);

const useNoI18nAdapter = (): I18nAdapter | undefined => undefined;

type SharedProps<E> = {
  name?: string;
  label?: string;
  description?: string;
  required?: boolean;
  disabled?: boolean;
  ref?: Ref<E>;
  id?: string;
  className?: string;
  style?: CSSProperties;
  lang?: string;
  onBlur?: () => void;
};

type Kind<E, P, V> = {
  name: string;
  classOf: (adapter: I18nAdapter | undefined) => CustomElementConstructor;
  // Sets the kind's own props (the options before the values; the default before the value), only where changed.
  setOwn: (element: E, props: P) => void;
  // What `onChange` gets.
  valueOf: (element: E) => V;
};

/**
 * A React component of the checkbox (`AbstractCheckbox`). The element class is registered on the first render on the
 * client, one per adapter (`useI18n`), under a tag of its own (`internal-checkbox-1`, …); on the server the component
 * renders nothing.
 */
function createCheckboxComponent(config: FormsComponentConfig = {}): (props: CheckboxProps) => ReactNode {
  return createCheckFieldComponent<AbstractCheckbox, CheckboxProps, boolean>(config, {
    name: 'checkbox',
    classOf: (adapter) =>
      class extends AbstractCheckbox {
        constructor() {
          super(adapter);
        }
      },
    setOwn: (element, props) => {
      setChanged(element, 'value', props.value ?? 'on');
      setChanged(element, 'defaultChecked', props.defaultChecked ?? false);

      if (props.checked !== undefined) {
        setChanged(element, 'checked', props.checked);
      }
    },
    valueOf: (element) => element.checked,
  });
}

/** A React component of the checkbox group (`AbstractCheckboxGroup`), like `createCheckboxComponent`. */
function createCheckboxGroupComponent(config: FormsComponentConfig = {}): (props: CheckboxGroupProps) => ReactNode {
  return createCheckFieldComponent<AbstractCheckboxGroup, CheckboxGroupProps, readonly string[]>(config, {
    name: 'checkbox-group',
    classOf: (adapter) =>
      class extends AbstractCheckboxGroup {
        constructor() {
          super(adapter);
        }
      },
    setOwn: (element, props) => {
      setChanged(element, 'options', props.options ?? NO_OPTIONS);
      setChanged(element, 'orientation', props.orientation ?? 'vertical');

      if (props.values !== undefined && !sameStrings(element.values, props.values)) {
        element.values = props.values;
      }
    },
    valueOf: (element) => element.values,
  });
}

/** A React component of the radio group (`AbstractRadioGroup`), like `createCheckboxComponent`. */
function createRadioGroupComponent(config: FormsComponentConfig = {}): (props: RadioGroupProps) => ReactNode {
  return createCheckFieldComponent<AbstractRadioGroup, RadioGroupProps, string>(config, {
    name: 'radio-group',
    classOf: (adapter) =>
      class extends AbstractRadioGroup {
        constructor() {
          super(adapter);
        }
      },
    setOwn: (element, props) => {
      setChanged(element, 'options', props.options ?? NO_OPTIONS);
      setChanged(element, 'orientation', props.orientation ?? 'vertical');

      if (props.value !== undefined) {
        setChanged(element, 'value', props.value);
      }
    },
    valueOf: (element) => element.value,
  });
}

// What the three components share: the registry, the common props, the events, the ref.
function createCheckFieldComponent<
  E extends HTMLElement & Record<keyof typeof PROPERTY_DEFAULTS, unknown>,
  P extends SharedProps<E> & { onChange?: (value: V) => void },
  V,
>(config: FormsComponentConfig, kind: Kind<E, P, V>): (props: P) => ReactNode {
  const { useI18n = useNoI18nAdapter } = config;
  const tagOf = createRegistry(kind.name, kind.classOf);

  function CheckField(props: P): ReactNode {
    const { ref, id, className, style, lang, onChange, onBlur } = props;
    const adapter = useI18n();
    const [element, setElement] = useState<E | null>(null);
    const handlers = useRef({ onChange, onBlur });

    useLayoutEffect(() => {
      handlers.current = { onChange, onBlur };
    });

    // Only the properties that changed.
    useLayoutEffect(() => {
      if (element === null) {
        return;
      }

      kind.setOwn(element, props);

      for (const property of PROPERTIES) {
        const next = props[property] ?? PROPERTY_DEFAULTS[property];

        if (element[property] !== next) {
          Reflect.set(element, property, next);
        }
      }
    });

    useEffect(() => {
      if (element === null) {
        return;
      }

      const change = () => handlers.current.onChange?.(kind.valueOf(element));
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

  return CheckField;
}

function setChanged<E extends object, K extends keyof E>(element: E, property: K, value: E[K]): void {
  if (element[property] !== value) {
    element[property] = value;
  }
}

function sameStrings(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((each, index) => each === b[index]);
}
