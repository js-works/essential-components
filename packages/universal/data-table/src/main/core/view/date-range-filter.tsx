import type { KeyboardEvent, ReactNode } from 'react';
import { useContext, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { DateField } from '@local/ui-elements/react';

import type { DateRangeFilterValue, FilterProps, FilterValue } from '../../api/react/index.js';
import { useLocale, useTexts } from '../texts.js';
import { flag } from '../utils.js';
import { Calendar } from './calendar.js';
import * as styles from './classes.js';
import { icons } from './icons.js';
import { LayerContext } from './layer.js';
import { useLabelText } from './table-ui-elements.js';
import { addAnchorName, removeAnchorName } from './widgets/anchors.js';
import { ClearButton } from './widgets/index.js';

export { DateInput, DateRangeFilterInput, formatRange, rangeOf };

// The date range filter (a field of `@local/ui-elements`) and the date editor of a row (our own trigger and popover with the
// date picker, see calendar.tsx). The filter's value is `{ from, to }` (yyyy-mm-dd, both inclusive); cleared, the
// filter is gone.

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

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

let popoverCounter = 0;

// A trigger and its popover with a calendar: a native `popover="auto"` in the top layer (Escape and a click outside
// close it), rendered into the layer of the root (so it gets the theme's rules) and placed below the trigger by CSS
// anchor positioning (`.datePopup`). Not modal. Opened, it has the focus (Tab goes on into the calendar); closed with
// the focus inside, the focus goes back to the trigger.
function useDatePopover() {
  const [open, setOpen] = useState(false);
  const [anchorName] = useState(() => `--data-table-popover-${++popoverCounter}`);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  // Whether it was open when the trigger was pressed: the press closes it already (outside the popover).
  const openOnPress = useRef(false);

  useLayoutEffect(() => {
    const trigger = triggerRef.current;
    const popup = popupRef.current;

    if (!open || trigger === null || popup === null) {
      return;
    }

    const onToggle = (event: Event) => {
      if ((event as ToggleEvent).newState === 'closed') {
        setOpen(false);
      }
    };

    addAnchorName(trigger, anchorName);
    popup.style.setProperty('position-anchor', anchorName);
    popup.addEventListener('toggle', onToggle);

    // A test's DOM has no Popover API.
    if ('showPopover' in popup && popup.isConnected) {
      popup.showPopover();
    }

    popup.focus({ preventScroll: true });

    return () => {
      popup.removeEventListener('toggle', onToggle);
      removeAnchorName(trigger, anchorName);

      if (popup.contains(popup.ownerDocument.activeElement) || popup.matches(':focus-within')) {
        trigger.focus({ preventScroll: true });
      }

      if ('hidePopover' in popup && popup.matches(':popover-open')) {
        popup.hidePopover();
      }
    };
  }, [open, anchorName]);

  const trigger = {
    ref: triggerRef,
    'aria-expanded': open,
    onPointerDown: () => {
      openOnPress.current = open;
    },
    onClick: () => {
      setOpen(!open && !openOnPress.current);
      openOnPress.current = false;
    },
  };

  return { open, setOpen, popupRef, trigger };
}

type DatePopoverProps = {
  popover: ReturnType<typeof useDatePopover>;
  children: ReactNode;
};

function DatePopover({ popover, children }: DatePopoverProps) {
  const layer = useContext(LayerContext);

  // Escape without the Popover API (it closes a popover itself).
  const keyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      popover.setOpen(false);
    }
  };

  if (!popover.open || layer === null) {
    return null;
  }

  return createPortal(
    <div
      ref={popover.popupRef}
      popover="auto"
      tabIndex={-1}
      className={`${styles.popup} ${styles.datePopup}`}
      onKeyDown={keyDown}
    >
      {children}
    </div>,
    layer,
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
  const popover = useDatePopover();
  const shown = ISO_DATE.test(value) ? dateFormatOf(locale).format(localDate(value)) : value;

  return (
    <div className={styles.field}>
      <button
        type="button"
        className={`${styles.input} ${styles.select}`}
        data-empty={flag(value === '')}
        aria-labelledby={labelledBy}
        aria-haspopup="dialog"
        {...popover.trigger}
      >
        <span className={styles.selectText}>{value === '' ? placeholder : shown}</span>
      </button>
      <DatePopover popover={popover}>
        <Calendar
          value={ISO_DATE.test(value) ? value : ''}
          onChange={(date) => {
            // A click on the picked day unpicks it in the picker: the editor keeps the date.
            if (date !== '') {
              onChange(date);
            }

            popover.setOpen(false);
          }}
        />
      </DatePopover>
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

// The date field of `@local/ui-elements` in its range mode, with two months side by side: the first click sets the start, the
// second one the end, which sets the range in the draft and closes the calendars; its clear button removes it. The
// field writes the range `from,to` (in order; a one-day range `A,A`).
function DateRangeFilterInput({ value, onChange, labelledBy }: FilterProps) {
  const texts = useTexts();
  const label = useLabelText(labelledBy);
  const range = rangeOf(value);
  // The start alone, while the end is still to come: the field reports it too, and it must stay the field's value
  // (the draft has no range yet).
  const [start, setStart] = useState<string>();

  return (
    <DateField
      className={styles.filterField}
      label={label}
      placeholder={texts.filterAll}
      selectionMode="dateRange"
      maxSheetCount={2}
      value={start ?? (range === undefined ? '' : `${range.from},${range.to}`)}
      onChange={(next) => {
        const [from, to] = next === '' ? [] : next.split(',');

        if (from !== undefined && to === undefined) {
          setStart(from);
          return;
        }

        setStart(undefined);
        onChange(from === undefined || to === undefined ? undefined : { from, to });
      }}
    />
  );
}
