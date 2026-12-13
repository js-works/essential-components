import type { ReactNode } from 'react';

import type { DatePickerProperties } from '@local/ui-elements/date-picker';
import type { FieldBinding } from '@local/ui-elements/react';

export type { DatePickerFieldProps };

/**
 * A field of the date picker (`@local/ui-elements/date-picker`) in a popover, for a `z.string()`: the picker's value text, e.g.
 * `2026-12-04`, `2026-W49`, `2026-Q4`, a range `2026-12-01,2026-12-14`. Its properties as the picker's
 * (`selectionMode`, `maxSheetCount`, `minDate`, …; `date` by default).
 */
type DatePickerFieldProps = Partial<DatePickerProperties> & {
  /** The binding to a field of the form (`form.field.date`). */
  bind: FieldBinding<string>;
  /** In place of the binding's label. */
  label?: string;
  /** Shown dimmed while the field is empty. */
  placeholder?: string;
  /** Below the label, like Mantine's inputs'. */
  description?: ReactNode;
  disabled?: boolean;
  /** A button that empties the field while it has a value. */
  clearable?: boolean;
};
