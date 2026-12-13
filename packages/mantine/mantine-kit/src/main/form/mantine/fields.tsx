import type {
  CheckboxProps,
  NativeSelectProps,
  NumberInputProps,
  PasswordInputProps,
  SwitchProps,
  TextareaProps,
  TextInputProps,
} from '@mantine/core';
import { Checkbox, NativeSelect, NumberInput, PasswordInput, Switch, Textarea, TextInput } from '@mantine/core';

import type { FieldBinding } from '@local/ui-elements/react';

import { type ControlledProps, mantineInputProps } from './input-props.js';

export type {
  CheckboxFieldProps,
  NativeSelectFieldProps,
  NumberFieldProps,
  PasswordFieldProps,
  SwitchFieldProps,
  TextareaFieldProps,
  TextFieldProps,
};
export { CheckboxField, NativeSelectField, NumberField, PasswordField, SwitchField, TextareaField, TextField };

// The ready fields of Mantine's inputs: `<TextField bind={form.field.name} />`, with every other prop of the Mantine
// input (`placeholder`, `description`, …). The label, the required mark and the error from the binding, the message as
// a popover; the schema's limits as the input's.

type BoundProps<P, V> = Omit<P, ControlledProps> & {
  /** The binding to a field of the form (`form.field.name`). */
  bind: FieldBinding<V>;
};

/** The props of `TextField`: Mantine's `TextInput`'s and the binding. */
type TextFieldProps = BoundProps<TextInputProps, string>;

/** The props of `TextareaField`: Mantine's `Textarea`'s and the binding. */
type TextareaFieldProps = BoundProps<TextareaProps, string>;

/** The props of `PasswordField`: Mantine's `PasswordInput`'s and the binding. */
type PasswordFieldProps = BoundProps<PasswordInputProps, string>;

/** The props of `NumberField`: Mantine's `NumberInput`'s and the binding. */
type NumberFieldProps = BoundProps<NumberInputProps, number | null>;

/** The props of `NativeSelectField`: Mantine's `NativeSelect`'s and the binding. */
type NativeSelectFieldProps = BoundProps<NativeSelectProps, string>;

/** The props of `CheckboxField`: Mantine's `Checkbox`'s and the binding. */
type CheckboxFieldProps = BoundProps<CheckboxProps, boolean>;

/** The props of `SwitchField`: Mantine's `Switch`'s and the binding. */
type SwitchFieldProps = BoundProps<SwitchProps, boolean>;

/** Mantine's `TextInput` as a field of a string. */
function TextField({ bind, ...props }: TextFieldProps) {
  return (
    <TextInput
      maxLength={bind.maxLength}
      {...mantineInputProps(bind)}
      {...props}
      value={bind.value}
      onChange={(event) => bind.onChange(event.currentTarget.value)}
    />
  );
}

/** Mantine's `Textarea` as a field of a string. */
function TextareaField({ bind, ...props }: TextareaFieldProps) {
  return (
    <Textarea
      maxLength={bind.maxLength}
      {...mantineInputProps(bind)}
      {...props}
      value={bind.value}
      onChange={(event) => bind.onChange(event.currentTarget.value)}
    />
  );
}

/** Mantine's `PasswordInput` as a field of a string. */
function PasswordField({ bind, ...props }: PasswordFieldProps) {
  return (
    <PasswordInput
      maxLength={bind.maxLength}
      {...mantineInputProps(bind)}
      {...props}
      value={bind.value}
      onChange={(event) => bind.onChange(event.currentTarget.value)}
    />
  );
}

/**
 * Mantine's `NumberInput` as a field of a number; `min` and `max` from the schema.
 *
 * Mantine gives a string while the text is no number yet (`''`, `'1.'`): the form makes `''` empty and keeps the rest
 * as it is, which the schema reports.
 */
function NumberField({ bind, ...props }: NumberFieldProps) {
  return (
    <NumberInput
      min={bind.min}
      max={bind.max}
      {...mantineInputProps(bind)}
      {...props}
      value={bind.value ?? ''}
      onChange={(value) => (bind.onChange as (value: unknown) => void)(value)}
    />
  );
}

/** The browser's own select (`data`: the options): no popup of Mantine's, so nothing to place in a dialog. */
function NativeSelectField({ bind, ...props }: NativeSelectFieldProps) {
  return (
    <NativeSelect
      {...mantineInputProps(bind)}
      {...props}
      value={bind.value}
      onChange={(event) => bind.onChange(event.currentTarget.value)}
    />
  );
}

/** Mantine's `Checkbox` as a field of a boolean (`z.literal(true)` for one that must be checked). */
function CheckboxField({ bind, ...props }: CheckboxFieldProps) {
  return (
    <Checkbox
      {...mantineInputProps(bind)}
      {...props}
      checked={bind.value}
      onChange={(event) => bind.onChange(event.currentTarget.checked)}
    />
  );
}

/** Mantine's `Switch` as a field of a boolean. */
function SwitchField({ bind, ...props }: SwitchFieldProps) {
  return (
    <Switch
      {...mantineInputProps(bind)}
      {...props}
      checked={bind.value}
      onChange={(event) => bind.onChange(event.currentTarget.checked)}
    />
  );
}
