import { Popover as BasePopover } from '@base-ui/react/popover';
import { useContext, useState } from 'react';

import type { DateRangeFilterValue, FilterProps, FilterValue } from '../../api/react/index.js';
import { useLocale, useTexts } from '../texts.js';
import { flag } from '../utils.js';
import { Calendar } from './calendar.js';
import * as styles from './classes.js';
import { icons } from './icons.js';
import { LayerContext } from './layer.js';
import { ClearButton } from './widgets/index.js';

export { DateInput, DateRangeFilterInput, formatRange, rangeOf };

// The date range filter: a trigger in the look of the select filters ("All", or the range, formatted for the locale),
// and a popover with the date picker, two months side by side (see calendar.tsx): the first click sets the
// start, the second one the end, which applies the range and closes the popover. The value is `{ from, to }`
// (yyyy-mm-dd, both inclusive); cleared, the filter is gone.

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

// What is picked so far: nothing, the start, or the start and the end (ISO dates).
type RangeSelection = {
  from: string | undefined;
  to: string | undefined;
};

// The filter value as a range, or undefined for anything else (so a broken value just shows "All").
function rangeOf(value: FilterValue | undefined): DateRangeFilterValue | undefined {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return undefined;
  }

  const { from, to } = value as { readonly [key: string]: FilterValue };

  return typeof from === 'string' && typeof to === 'string' && ISO_DATE.test(from) && ISO_DATE.test(to)
    ? { from, to }
    : undefined;
}

function localDate(iso: string): Date {
  const [year = 0, month = 1, day = 1] = iso.split('-').map(Number);

  return new Date(year, month - 1, day);
}

// The format of the dates (medium, e.g. "Sep 1, 2026"). An invalid locale falls back to en-US.
function dateFormatOf(locale: string): Intl.DateTimeFormat {
  const format = (tag: string) => new Intl.DateTimeFormat(tag, { dateStyle: 'medium' });

  try {
    return format(locale);
  } catch {
    return format('en-US');
  }
}

// "Sep 1 – 20, 2026": `formatRange` leaves out what both ends share.
function formatRange({ from, to }: DateRangeFilterValue, locale: string): string {
  return dateFormatOf(locale).formatRange(localDate(from), localDate(to));
}

// What is picked in the popover: the range, or only its start while the end is still to come ("Sep 14, 2026 – …").
function formatSelection({ from, to }: RangeSelection, locale: string): string {
  if (from === undefined) {
    return '';
  }

  return to === undefined ? `${dateFormatOf(locale).format(localDate(from))} – …` : formatRange({ from, to }, locale);
}

type PickerProps = {
  range: DateRangeFilterValue | undefined;
  locale: string;
  onPick: (range: DateRangeFilterValue) => void;
  onClear: () => void;
};

// The calendar, and below it what is picked so far and a clear button. It starts with the current range; the second
// click picks the range (the picker writes it `from,to`, in order; a one-day range `A,A`).
function RangePicker({ range, locale, onPick, onClear }: PickerProps) {
  const texts = useTexts();
  const [selection, setSelection] = useState<RangeSelection>({ from: range?.from, to: range?.to });

  const onChange = (value: string) => {
    const [from, to] = value === '' ? [] : value.split(',');

    setSelection({ from, to });

    if (from !== undefined && to !== undefined) {
      onPick({ from, to });
    }
  };

  return (
    <>
      <Calendar mode="dateRange" value={range === undefined ? '' : `${range.from},${range.to}`} onChange={onChange} />
      <div className={styles.dateRangeFooter}>
        <span aria-live="polite">{formatSelection(selection, locale)}</span>
        {selection.from === undefined ? null : (
          <button type="button" className={styles.button} onClick={onClear}>
            {texts.clear}
          </button>
        )}
      </div>
    </>
  );
}

type DateInputProps = {
  // yyyy-mm-dd, or '' for none. Anything else is shown as it is.
  value: string;
  placeholder: string | undefined;
  labelledBy: string;
  onChange: (value: string) => void;
};

// A single date (the date editor of a row): a trigger in the look of the selects (the date in the medium format of
// the locale, e.g. "Apr 6, 1953", or the placeholder, dimmed), with a calendar icon at its end, or the clear button
// while a date is set. It opens a popover with one calendar; a pick sets the date and closes it.
function DateInput({ value, placeholder, labelledBy, onChange }: DateInputProps) {
  const texts = useTexts();
  const locale = useLocale();
  const layer = useContext(LayerContext);
  const [open, setOpen] = useState(false);
  const shown = ISO_DATE.test(value) ? dateFormatOf(locale).format(localDate(value)) : value;

  return (
    <div className={styles.field}>
      <BasePopover.Root open={open} onOpenChange={setOpen} modal={false}>
        <BasePopover.Trigger
          className={`${styles.input} ${styles.select}`}
          data-empty={flag(value === '')}
          aria-labelledby={labelledBy}
        >
          <span className={styles.selectText}>{value === '' ? placeholder : shown}</span>
        </BasePopover.Trigger>
        <BasePopover.Portal container={layer}>
          <BasePopover.Positioner
            className={styles.popupPositioner}
            align="start"
            sideOffset={4}
            positionMethod="fixed"
          >
            <BasePopover.Popup className={`${styles.popup} ${styles.datePopup}`}>
              <Calendar
                mode="date"
                value={ISO_DATE.test(value) ? value : ''}
                onChange={(date) => {
                  // A click on the picked day unpicks it in the picker: the editor keeps the date.
                  if (date !== '') {
                    onChange(date);
                  }

                  setOpen(false);
                }}
              />
            </BasePopover.Popup>
          </BasePopover.Positioner>
        </BasePopover.Portal>
      </BasePopover.Root>
      {value === ''
        ? (
          <span className={styles.fieldEnd}>
            <icons.Calendar size={14} />
          </span>
        )
        : <ClearButton label={texts.clear} onClick={() => onChange('')} />}
    </div>
  );
}

function DateRangeFilterInput({ value, onChange, labelledBy }: FilterProps) {
  const texts = useTexts();
  const locale = useLocale();
  const layer = useContext(LayerContext);
  const [open, setOpen] = useState(false);
  const range = rangeOf(value);

  return (
    <div className={styles.field}>
      <BasePopover.Root open={open} onOpenChange={setOpen} modal={false}>
        <BasePopover.Trigger
          className={`${styles.input} ${styles.select}`}
          data-empty={flag(range === undefined)}
          aria-labelledby={labelledBy}
        >
          <span className={styles.selectText}>
            {range === undefined ? texts.filterAll : formatRange(range, locale)}
          </span>
        </BasePopover.Trigger>
        <BasePopover.Portal container={layer}>
          <BasePopover.Positioner
            className={styles.popupPositioner}
            align="start"
            sideOffset={4}
            positionMethod="fixed"
          >
            <BasePopover.Popup className={`${styles.popup} ${styles.datePopup}`}>
              <RangePicker
                range={range}
                locale={locale}
                onPick={(picked) => {
                  onChange(picked);
                  setOpen(false);
                }}
                onClear={() => {
                  onChange(undefined);
                  setOpen(false);
                }}
              />
            </BasePopover.Popup>
          </BasePopover.Positioner>
        </BasePopover.Portal>
      </BasePopover.Root>
      {range === undefined
        ? (
          <span className={styles.fieldEnd}>
            <icons.Calendar size={14} />
          </span>
        )
        : <ClearButton label={texts.clearFilter} onClick={() => onChange(undefined)} />}
    </div>
  );
}
