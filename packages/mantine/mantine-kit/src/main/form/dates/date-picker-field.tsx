import { CloseButton, Input, InputBase, Popover } from '@mantine/core';
import { useEffect, useRef, useState } from 'react';

import type { DatePickerProperties, DatePickerSelectionMode } from '@local/date-picker';
import { createDatePicker } from '@local/date-picker';

import type { FieldRenderProps } from '../../core/form-engine/api/fields.js';
import { defineField } from '../../core/form-engine/define-field.js';
import { useI18nAdapter } from '../../core/micro-app/i18n-adapter.js';
import { useTexts } from '../../core/micro-app/use-texts.js';
import { createMantineDatePickerTheme } from '../../themes/date-picker.js';
import type { DatePickerFieldProps } from '../api/dates.js';
import { mantineInputProps } from '../mantine/input-props.js';
import { formatPickerValue } from './format-picker-value.js';

export { DatePickerField };

// The modes of several values: the popover stays open for more.
const MULTI_MODES: readonly DatePickerSelectionMode[] = ['dates', 'weeks', 'months', 'quarters', 'years'];

type OwnProps = Omit<DatePickerFieldProps, 'bind' | 'label' | 'labelKey' | 'validateOn'>;

/**
 * The field: Mantine's `InputBase` as a button with the value formatted in the locale (`formatPickerValue`), which opens
 * a Mantine `Popover` with the date picker. Like the kit's selects, the popover is inside the app (a dialog's focus
 * stays in it) and fixed (a dialog's scrolling body does not clip it), and Escape closes only the popover.
 */
const DatePickerField = defineField<string, OwnProps>((f, props) => <PickerInput field={f} {...props} />);

type PickerInputProps = OwnProps & {
  field: FieldRenderProps<string>;
};

function PickerInput({ field: f, placeholder, description, disabled, clearable, ...properties }: PickerInputProps) {
  const [open, setOpen] = useState(false);
  const i18n = useI18nAdapter();
  const { text } = useTexts();
  const value = f.value ?? '';
  const mode = properties.selectionMode ?? 'date';

  const close = () => {
    setOpen(false);
    f.onBlur();
  };

  // Done with one pick (a single mode) or with a range's end; the others stay open for more (several, a time).
  const onPick = (picked: string) => {
    f.onChange(picked);

    if (isComplete(mode, picked)) {
      close();
    }
  };

  return (
    <Popover
      opened={open}
      onChange={(opened) => (opened ? setOpen(true) : close())}
      position="bottom-start"
      shadow="md"
      withinPortal={false}
      floatingStrategy="fixed"
      closeOnEscape={false}
    >
      <Popover.Target>
        <InputBase
          {...mantineInputProps(f)}
          component="button"
          type="button"
          pointer
          disabled={disabled}
          description={description}
          onClick={() => (open ? close() : setOpen(true))}
          onKeyDown={(event) => onEscape(event, open, close)}
          rightSection={clearable && value !== '' && !disabled
            ? <CloseButton size="sm" onClick={(event) => clear(event, f)} aria-label={text('datePickerClear')} />
            : null}
          rightSectionPointerEvents={clearable && value !== '' ? 'all' : 'none'}
        >
          {value === ''
            ? <Input.Placeholder>{placeholder}</Input.Placeholder>
            : formatPickerValue(value, mode, i18n.currentLocale())}
        </InputBase>
      </Popover.Target>
      <Popover.Dropdown onKeyDown={(event) => onEscape(event, open, close)}>
        <Calendar value={value} properties={properties} onChange={onPick} />
      </Popover.Dropdown>
    </Popover>
  );
}

type CalendarProps = {
  value: string;
  properties: Partial<DatePickerProperties>;
  onChange: (value: string) => void;
};

// The date picker in a container of its own, in Mantine's look (`createMantineDatePickerTheme`) and the app's texts (its
// i18next, the namespace `datePicker`). Created when the popover opens, with the field's value; its state is its own.
function Calendar({ value, properties, onChange }: CalendarProps) {
  const i18n = useI18nAdapter();
  const ref = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onChange);
  const initialRef = useRef({ value, properties });

  onChangeRef.current = onChange;

  useEffect(() => {
    if (ref.current === null) {
      return;
    }

    const picker = createDatePicker({
      highlightCurrent: true,
      ...initialRef.current.properties,
      value: initialRef.current.value,
      theme: createMantineDatePickerTheme(),
      i18n,
      onChange: (changed) => onChangeRef.current(changed),
    });

    picker.render(ref.current);

    return () => picker.destroy();
  }, [i18n]);

  return <div ref={ref} />;
}

// Escape with the popover open closes only the popover (not a dialog around the field).
function onEscape(
  event: { key: string; preventDefault: () => void; stopPropagation: () => void },
  open: boolean,
  close: () => void,
) {
  if (event.key === 'Escape' && open) {
    event.preventDefault();
    event.stopPropagation();
    close();
  }
}

// The clear button sits in the field's button: its click must not open the popover.
function clear(event: { stopPropagation: () => void }, f: FieldRenderProps<string>): void {
  event.stopPropagation();
  f.onChange('');
}

function isComplete(mode: DatePickerSelectionMode, value: string): boolean {
  const count = value === '' ? 0 : value.split(',').length;

  if (mode === 'time' || mode === 'timeRange' || mode.startsWith('dateTime') || MULTI_MODES.includes(mode)) {
    return false;
  }

  return mode.endsWith('Range') ? count === 2 : count === 1;
}
