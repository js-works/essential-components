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

import { defineField } from '../../core/form-engine/define-field.js';
import { type ControlledProps, mantineInputProps } from './input-props.js';

export { CheckboxField, NativeSelectField, NumberField, PasswordField, SwitchField, TextareaField, TextField };

// The ready field components of Mantine's inputs: `<TextField bind={form.field.name} />`, with every other prop of the
// Mantine input (`placeholder`, `description`, …). The label, the required mark and the error from the form, the
// message as a popover; the schema's limits as the input's.

/** Mantine's `TextInput` as a field of a string. */
const TextField = defineField<string, Omit<TextInputProps, ControlledProps>>((f, props) => (
  <TextInput {...props} {...mantineInputProps(f)} value={f.value ?? ''} onChange={f.onChange} maxLength={f.maxLength} />
));

/** Mantine's `Textarea` as a field of a string. */
const TextareaField = defineField<string, Omit<TextareaProps, ControlledProps>>((f, props) => (
  <Textarea {...props} {...mantineInputProps(f)} value={f.value ?? ''} onChange={f.onChange} maxLength={f.maxLength} />
));

/** Mantine's `PasswordInput` as a field of a string. */
const PasswordField = defineField<string, Omit<PasswordInputProps, ControlledProps>>((f, props) => (
  <PasswordInput
    {...props}
    {...mantineInputProps(f)}
    value={f.value ?? ''}
    onChange={f.onChange}
    maxLength={f.maxLength}
  />
));

/**
 * Mantine's `NumberInput` as a field of a number; `min` and `max` from the schema.
 *
 * Mantine gives a string while the text is no number yet (`''`, `'1.'`): the form makes `''` empty and keeps the rest
 * as it is, which the schema reports.
 */
const NumberField = defineField<number, Omit<NumberInputProps, ControlledProps>>((f, props) => (
  <NumberInput
    {...props}
    {...mantineInputProps(f)}
    value={f.value ?? ''}
    onChange={f.onChange}
    min={f.min}
    max={f.max}
  />
));

/** The browser's own select (`data`: the options): no popup of Mantine's, so nothing to place in a dialog. */
const NativeSelectField = defineField<string, Omit<NativeSelectProps, ControlledProps>>((f, props) => (
  <NativeSelect {...props} {...mantineInputProps(f)} value={f.value ?? ''} onChange={f.onChange} />
));

/** Mantine's `Checkbox` as a field of a boolean (`z.literal(true)` for one that must be checked). */
const CheckboxField = defineField<boolean, Omit<CheckboxProps, ControlledProps>>((f, props) => (
  <Checkbox {...props} {...mantineInputProps(f)} checked={f.value ?? false} onChange={f.onChange} />
));

/** Mantine's `Switch` as a field of a boolean. */
const SwitchField = defineField<boolean, Omit<SwitchProps, ControlledProps>>((f, props) => (
  <Switch {...props} {...mantineInputProps(f)} checked={f.value ?? false} onChange={f.onChange} />
));
