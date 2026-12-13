import type { FieldBinding } from '@local/ui-elements/react';

import { FieldError } from '../field-error.js';

export type { ControlledProps };
export { mantineInputProps };

// The props of a Mantine input that the field sets (the binding's): left out of the field component's own.
type ControlledProps =
  | 'value'
  | 'defaultValue'
  | 'checked'
  | 'defaultChecked'
  | 'onChange'
  | 'onBlur'
  | 'error'
  | 'name'
  | 'required';

/**
 * What every Mantine input of a field gets from its binding (public, for an app's own field of a Mantine-like input):
 * its name, label, required, blur, and the message as a popover (`FieldError`, in Mantine's error element). Spread
 * before the input's own props, so a `label` given there wins.
 */
function mantineInputProps(bind: Omit<FieldBinding<unknown>, 'value' | 'onChange'>) {
  return {
    name: bind.name,
    label: bind.label,
    required: bind.required,
    onBlur: bind.onBlur,
    error: bind.error === undefined || bind.error === '' ? undefined : <FieldError message={bind.error} />,
  };
}
