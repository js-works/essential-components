// The entry `@local/mantine-kit/form`: a micro-app's forms with Zod (`useForm`, inside its `MicroAppProvider`; with
// `DialogForm` for a form dialog), whose `field` has the bindings of the fields (`FieldBinding` of `@local/ui-elements`):
// Mantine's inputs ready (`TextField`, …; the choices `SelectField`, `ComboField`, `AutocompleteField`, each with
// `multiple`; the date field in `/form/dates`), and every other field that takes a binding (`@local/ui-elements`' fields, the
// file upload); a field's message as a popover (`FieldError`).
export type { FieldBinding } from '@local/ui-elements/react';

export type * from '../core/form-engine/api/index.js';
export type * from './api/select.js';
export { FieldError } from './field-error.js';
export type {
  CheckboxFieldProps,
  NativeSelectFieldProps,
  NumberFieldProps,
  PasswordFieldProps,
  SwitchFieldProps,
  TextareaFieldProps,
  TextFieldProps,
} from './mantine/fields.js';
export {
  CheckboxField,
  NativeSelectField,
  NumberField,
  PasswordField,
  SwitchField,
  TextareaField,
  TextField,
} from './mantine/fields.js';
export { mantineInputProps } from './mantine/input-props.js';
export { AutocompleteField, ComboField, SelectField } from './mantine/select-fields.js';
export { useForm } from './use-form.js';
