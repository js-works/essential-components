import type { FieldRenderProps } from '../../core/form-engine/api/fields.js';
import { FieldError } from '../field-error.js';

export type { ControlledProps };
export { mantineInputProps };

// The props of a Mantine input that the field sets (the form's): left out of the field component's own.
type ControlledProps =
  | 'value'
  | 'defaultValue'
  | 'checked'
  | 'defaultChecked'
  | 'onChange'
  | 'onBlur'
  | 'error'
  | 'name'
  | 'id'
  | 'required';

/**
 * What every Mantine input of a field gets (public, for an app's own field of a Mantine-like input, `defineField`): its id, name, element, label, required, blur, and the error: the message as
 * a popover (`FieldError`, in Mantine's error element), `true` while marked invalid without a message (the red frame).
 */
function mantineInputProps<T>(f: FieldRenderProps<T>) {
  return {
    id: f.id,
    name: f.name,
    ref: f.ref,
    label: f.label,
    required: f.required,
    onBlur: f.onBlur,
    error: f.error === undefined ? (f.invalid || undefined) : <FieldError message={f.error} />,
  };
}
