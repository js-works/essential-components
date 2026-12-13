import type { DateInputProps, TimeInputProps } from '@mantine/dates';
import { DateInput, TimeInput } from '@mantine/dates';

import type { FieldBinding } from '@local/ui-elements/react';

import { type ControlledProps, mantineInputProps } from '../mantine/input-props.js';

export type { DateFieldProps, TimeFieldProps };
export { DateField, TimeField };

/** The props of `DateField`: Mantine's `DateInput`'s and the binding (the day as `YYYY-MM-DD`, `''` while empty). */
type DateFieldProps = Omit<DateInputProps, ControlledProps> & {
  /** The binding to a field of the form (`form.field.birthday`). */
  bind: FieldBinding<string>;
};

/** The props of `TimeField`: Mantine's `TimeInput`'s and the binding. */
type TimeFieldProps = Omit<TimeInputProps, ControlledProps> & {
  /** The binding to a field of the form (`form.field.start`). */
  bind: FieldBinding<string>;
};

/**
 * A date field of a `z.date()`: Mantine's `DateInput` gives the day as `YYYY-MM-DD`, which the form reads as that day
 * in local time.
 */
function DateField({ bind, ...props }: DateFieldProps) {
  return (
    <DateInput
      {...mantineInputProps(bind)}
      {...props}
      value={bind.value === '' ? null : bind.value}
      onChange={(value) => bind.onChange(value ?? '')}
    />
  );
}

/** A time of a string field (`z.string()`): `HH:mm`, Mantine's `TimeInput` (the browser's time input). */
function TimeField({ bind, ...props }: TimeFieldProps) {
  return (
    <TimeInput
      {...mantineInputProps(bind)}
      {...props}
      value={bind.value}
      onChange={(event) => bind.onChange(event.currentTarget.value)}
    />
  );
}
