// The entry `@local/mantine-kit/form`: a micro-app's forms with Zod (`useForm`, inside its `MicroAppProvider`; with
// `DialogForm` for a form dialog), the fields as field components: Mantine's inputs ready (`TextField`, …; the date
// field in `/form/dates`), others by `defineField`; a field's message as a popover (`FieldError`).
export type * from '../core/form-engine/api/index.js';
export { defineField } from '../core/form-engine/define-field.js';
export { useFieldValue } from '../core/form-engine/use-field-value.js';
export { FieldError } from './field-error.js';
export {
  CheckboxField,
  NativeSelectField,
  NumberField,
  PasswordField,
  SelectField,
  SwitchField,
  TextareaField,
  TextField,
} from './mantine/fields.js';
export { mantineInputProps } from './mantine/input-props.js';
export { useForm } from './use-form.js';
