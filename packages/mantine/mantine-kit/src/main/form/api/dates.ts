import type { ReactNode } from 'react';

import type { DatePickerProperties } from '@local/date-picker';

import type { FieldComponentProps } from '../../core/form-engine/api/fields.js';

export type { DatePickerFieldProps };

/**
 * A field of the date picker (`@local/date-picker`) in a popover, for a `z.string()`: the picker's value text, e.g.
 * `2026-12-04`, `2026-W49`, `2026-Q4`, a range `2026-12-01,2026-12-14`. Its properties as the picker's
 * (`selectionMode`, `maxSheetCount`, `minDate`, …; `date` by default).
 */
type DatePickerFieldProps = FieldComponentProps<string> & Partial<DatePickerProperties> & {
  /** Shown dimmed while the field is empty. */
  placeholder?: string;
  /** Below the label, like Mantine's inputs'. */
  description?: ReactNode;
  disabled?: boolean;
  /** A button that empties the field while it has a value. */
  clearable?: boolean;
};
