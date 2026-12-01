import type { DateInputProps, DatePickerInputProps, TimeInputProps } from '@mantine/dates';
import { DateInput, DatePickerInput, TimeInput } from '@mantine/dates';

import { defineField } from '../../core/form-engine/define-field.js';
import { type ControlledProps, mantineInputProps } from '../mantine/input-props.js';

export { DateField, DatePickerField, TimeField };

// A date field of a `z.date()`: Mantine's `DateInput` gives the day as `YYYY-MM-DD`, which the form reads as that day
// in local time.
const DateField = defineField<Date, Omit<DateInputProps, ControlledProps>>((f, props) => (
  <DateInput
    {...props}
    {...mantineInputProps(f)}
    value={f.value ?? null}
    onChange={(value) => f.onChange(value)}
  />
));

// A day of a string field (`z.string()`), as Mantine keeps it: `YYYY-MM-DD`; Mantine's `DatePickerInput` (a calendar,
// no typing).
const DatePickerField = defineField<string, Omit<DatePickerInputProps, ControlledProps>>((f, props) => (
  <DatePickerInput
    {...(props as DatePickerInputProps)}
    {...mantineInputProps(f)}
    type="default"
    value={f.value ?? null}
    onChange={(value) => f.onChange(value)}
  />
));

// A time of a string field (`z.string()`): `HH:mm`, Mantine's `TimeInput` (the browser's time input).
const TimeField = defineField<string, Omit<TimeInputProps, ControlledProps>>((f, props) => (
  <TimeInput {...props} {...mantineInputProps(f)} value={f.value ?? ''} onChange={f.onChange} />
));
