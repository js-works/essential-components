import type { ReactNode } from 'react';
import { memo, useCallback, useEffect, useSyncExternalStore } from 'react';

import type {
  FieldComponent,
  FieldComponentProps,
  FieldRender,
  FieldRenderProps,
  FormField,
  ValidateOn,
} from './api/index.js';
import { coreOf } from './form-core.js';
import { warnOnce } from './i18n.js';
import { coerce, readValue } from './values.js';

export { defineField };

/**
 * A field component from a render function, written once per kind of UI component: the render function maps the
 * field (`FieldRenderProps<T>`) onto its component (the prop names, the value's conversion, where the label and the
 * message go); the component takes the render function's other props plus `bind` and its options. It renders again
 * only on a change of its own field (its value, its error, the language), not with the form (`memo`: its `bind` and
 * options stay the same).
 */
function defineField<T, P extends object = object>(render: FieldRender<T, P>): FieldComponent<T, P> {
  function Field(props: Omit<P, keyof FieldComponentProps<T>> & FieldComponentProps<T>): ReactNode {
    const { bind, label, labelKey, validateOn = 'blur', ...rest } = props;
    const { core, path } = coreOf(bind as FormField<unknown>);
    const subscribe = useCallback((listener: () => void) => core.subscribe(path, listener), [core, path]);
    const version = () => core.version(path);
    useSyncExternalStore(subscribe, version, version);

    const store = core.store;
    const info = store.byPath.get(path)!;
    const err = core.displayed(path);
    const message = err !== undefined && core.messageVisible(path) ? core.t.message(err, core.adapter) : undefined;

    // The native element's validity (`:invalid`, `:user-invalid`), and a warning when the component gives no element.
    useEffect(() => {
      const element = store.elements.get(path);
      if (element === undefined) {
        warnOnce(
          `ref:${path}`,
          `The field "${path}" got no element by ref. Focus on errors and :user-invalid do not work for it.`,
        );
        return;
      }
      const invalid = store.serverErrors.get(path) ?? store.errors.get(path);
      (element as HTMLInputElement).setCustomValidity?.(invalid ? core.t.message(invalid, core.adapter) : '');
    });

    const field: FieldRenderProps<T> = {
      value: store.values[path] as T | undefined,
      onChange: (valueOrEvent) => core.change(path, coerce(info, readValue(valueOrEvent)), validateOn as ValidateOn),
      onBlur: () => core.blur(path),
      ref: core.refFor(path),
      id: core.idOf(path),
      name: path,
      label: label ?? core.t.label(labelKey ?? (core.labels ? `${core.labels}.${path}` : path), path, core.adapter),
      required: info.required,
      error: message,
      invalid: err !== undefined,
      'aria-invalid': err === undefined ? undefined : true,
      min: info.min,
      max: info.max,
      minLength: info.minLength,
      maxLength: info.maxLength,
    };

    return render(field, rest as unknown as P);
  }

  return memo(Field) as FieldComponent<T, P>;
}
