import type {
  CheckboxProps,
  NativeSelectProps,
  NumberInputProps,
  PasswordInputProps,
  SelectProps,
  SwitchProps,
  TextareaProps,
  TextInputProps,
} from '@mantine/core';
import { Checkbox, NativeSelect, NumberInput, PasswordInput, Select, Switch, Textarea, TextInput } from '@mantine/core';

import { defineField } from '../../core/form-engine/define-field.js';
import { type ControlledProps, mantineInputProps } from './input-props.js';

export {
  CheckboxField,
  NativeSelectField,
  NumberField,
  PasswordField,
  SelectField,
  SwitchField,
  TextareaField,
  TextField,
};

// The ready field components of Mantine's inputs: `<TextField bind={form.field.name} />`, with every other prop of the
// Mantine input (`placeholder`, `description`, …). The label, the required mark and the error from the form, the
// message as a popover; the schema's limits as the input's.

const TextField = defineField<string, Omit<TextInputProps, ControlledProps>>((f, props) => (
  <TextInput {...props} {...mantineInputProps(f)} value={f.value ?? ''} onChange={f.onChange} maxLength={f.maxLength} />
));

const TextareaField = defineField<string, Omit<TextareaProps, ControlledProps>>((f, props) => (
  <Textarea {...props} {...mantineInputProps(f)} value={f.value ?? ''} onChange={f.onChange} maxLength={f.maxLength} />
));

const PasswordField = defineField<string, Omit<PasswordInputProps, ControlledProps>>((f, props) => (
  <PasswordInput
    {...props}
    {...mantineInputProps(f)}
    value={f.value ?? ''}
    onChange={f.onChange}
    maxLength={f.maxLength}
  />
));

// Mantine gives a string while the text is no number yet (`''`, `'1.'`): the form makes `''` empty and keeps the rest
// as it is, which the schema reports.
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

// A string field or an enum's (`data`: the options).
const SelectField = defineField<string, Omit<SelectProps, ControlledProps>>((f, props) => (
  <Select
    {...props}
    {...mantineInputProps(f)}
    value={f.value ?? null}
    onChange={(value) => f.onChange(value)}
  />
));

// The browser's own select (`data`: the options): no popup of Mantine's, so nothing to place in a dialog.
const NativeSelectField = defineField<string, Omit<NativeSelectProps, ControlledProps>>((f, props) => (
  <NativeSelect {...props} {...mantineInputProps(f)} value={f.value ?? ''} onChange={f.onChange} />
));

const CheckboxField = defineField<boolean, Omit<CheckboxProps, ControlledProps>>((f, props) => (
  <Checkbox {...props} {...mantineInputProps(f)} checked={f.value ?? false} onChange={f.onChange} />
));

const SwitchField = defineField<boolean, Omit<SwitchProps, ControlledProps>>((f, props) => (
  <Switch {...props} {...mantineInputProps(f)} checked={f.value ?? false} onChange={f.onChange} />
));
