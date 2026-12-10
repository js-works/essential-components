import type { FocusEvent, KeyboardEvent, MouseEvent, PointerEvent, ReactElement, ReactNode } from 'react';
import { cloneElement, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { flag, isShiftClick } from '../../utils.js';
import * as styles from '../classes.js';
import { icons } from '../icons.js';
import { LayerContext } from '../layer.js';
import { addAnchorName, removeAnchorName } from './anchors.js';

export type { Option };
export { Checkbox, ChevronButton, ClearButton, LoadingBar, Pill, Segmented, TextButton, WithTip };

type Option = { value: string; label: string };

// A tooltip opens after this pause on its trigger, and at once while another one was hidden less than
// `TIP_INSTANT_MS` ago (moving from one trigger to the next).
const TIP_DELAY_MS = 300;
const TIP_INSTANT_MS = 400;

let lastTipHidden = 0;
let tipCounter = 0;

// The handlers of a trigger that the tooltip adds to its own (the trigger's are called first).
type TipTriggerProps = {
  onPointerEnter?: (event: PointerEvent<HTMLElement>) => void;
  onPointerLeave?: (event: PointerEvent<HTMLElement>) => void;
  onFocus?: (event: FocusEvent<HTMLElement>) => void;
  onBlur?: (event: FocusEvent<HTMLElement>) => void;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void;
};

// The tooltip of a trigger: shown on hover (not on touch: a tap would conflict with the click) and on keyboard focus,
// hidden on leave, blur, Escape and click. The trigger element itself is ours: the tooltip adds its handlers to it.
// Without a tip, the trigger is returned as it is. The tip is a popover in the top layer, rendered into the layer of
// the root (so it gets the theme's rules), placed above the trigger by CSS anchor positioning (below it where there is
// no room). Visual only (no `aria-describedby`): with `describe`, the trigger carries the tip as its
// `aria-description`, for triggers whose name is not the tip already (a button with a label, a sortable header).
// `gap`: `wide` for a trigger inside a larger shape (the sort button in its header cell).
type WithTipProps = {
  tip: string | undefined;
  describe: boolean;
  disabled?: boolean;
  gap?: 'normal' | 'wide';
  children: ReactElement<TipTriggerProps>;
};

function WithTip({ tip, describe, disabled = false, gap = 'normal', children }: WithTipProps) {
  const layer = useContext(LayerContext);
  const [anchorName] = useState(() => `--data-table-tip-${++tipCounter}`);
  // The trigger the tip is shown at, `null` while hidden.
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const hide = () => {
    clearTimeout(timer.current);
    setAnchor((shown) => {
      if (shown !== null) {
        lastTipHidden = Date.now();
      }

      return null;
    });
  };

  const showSoon = (element: HTMLElement) => {
    clearTimeout(timer.current);

    if (disabled) {
      return;
    }

    if (Date.now() - lastTipHidden < TIP_INSTANT_MS) {
      setAnchor(element);
    } else {
      timer.current = setTimeout(() => setAnchor(element), TIP_DELAY_MS);
    }
  };

  useEffect(() => {
    if (disabled) {
      hide();
    }
  }, [disabled]);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Shown: placed at its trigger, in the top layer (a test's DOM has no Popover API).
  useLayoutEffect(() => {
    const element = tipRef.current;

    if (anchor === null || element === null) {
      return;
    }

    addAnchorName(anchor, anchorName);
    element.style.setProperty('position-anchor', anchorName);

    if ('showPopover' in element && element.isConnected) {
      element.showPopover();
    }

    return () => removeAnchorName(anchor, anchorName);
  }, [anchor, anchorName]);

  if (tip === undefined) {
    return children;
  }

  const own = children.props;

  const trigger = cloneElement(children, {
    'aria-description': describe ? tip : undefined,
    onPointerEnter: (event: PointerEvent<HTMLElement>) => {
      own.onPointerEnter?.(event);

      if (event.pointerType !== 'touch') {
        showSoon(event.currentTarget);
      }
    },
    onPointerLeave: (event: PointerEvent<HTMLElement>) => {
      own.onPointerLeave?.(event);
      hide();
    },
    onFocus: (event: FocusEvent<HTMLElement>) => {
      own.onFocus?.(event);

      if (focusVisible(event.currentTarget)) {
        showSoon(event.currentTarget);
      }
    },
    onBlur: (event: FocusEvent<HTMLElement>) => {
      own.onBlur?.(event);
      hide();
    },
    onClick: (event: MouseEvent<HTMLElement>) => {
      own.onClick?.(event);
      hide();
    },
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      own.onKeyDown?.(event);

      if (event.key === 'Escape') {
        hide();
      }
    },
  } as TipTriggerProps);

  return (
    <>
      {trigger}
      {anchor !== null && layer !== null && createPortal(
        <div ref={tipRef} popover="manual" role="tooltip" className={styles.tooltip} data-gap={gap}>
          {tip}
        </div>,
        layer,
      )}
    </>
  );
}

// Whether the focus came from the keyboard (an environment without `:focus-visible` counts it as such).
function focusVisible(element: HTMLElement): boolean {
  try {
    return element.matches(':focus-visible');
  } catch {
    return true;
  }
}

function Pill({ children }: { children: ReactNode }) {
  return <span className={styles.pill}>{children}</span>;
}

// A quiet button that looks like a link: Reset, Clear all, Cancel.
function TextButton(props: { children: ReactNode; muted?: boolean; onClick: () => void }) {
  const { children, muted = false, onClick } = props;

  return (
    <button type="button" className={styles.textButton} data-muted={flag(muted)} onClick={onClick}>
      {children}
    </button>
  );
}

type SegmentedProps<V extends string> = {
  value: V;
  options: readonly { value: V; label: string }[];
  // The accessible name of the group: a label of its own, or the id of an element that names it.
  label?: string;
  labelledBy?: string;
  small?: boolean;
  onChange: (value: V) => void;
};

// The arrow keys of a radio group: the next or the previous choice (mirrored right-to-left).
const SEGMENT_STEPS: Readonly<Record<string, 1 | -1>> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

// A row of connected buttons of which exactly one is chosen: a radio group (WAI-ARIA's pattern) of buttons with
// `role="radio"`: one tab stop (the chosen one), the arrow keys move the choice and the focus, around the ends.
function Segmented<V extends string>(props: SegmentedProps<V>) {
  const { value, options, label, labelledBy, small = false, onChange } = props;
  const chosen = Math.max(0, options.findIndex((option) => option.value === value));

  const keyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = SEGMENT_STEPS[event.key];

    if (step === undefined || options.length === 0) {
      return;
    }

    event.preventDefault();

    const horizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
    const rtl = horizontal && getComputedStyle(event.currentTarget).direction === 'rtl';
    const index = (chosen + (rtl ? -step : step) + options.length) % options.length;
    const next = options[index];

    if (next !== undefined) {
      onChange(next.value);
      event.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[index]?.focus();
    }
  };

  return (
    <div
      role="radiogroup"
      className={styles.segmented}
      data-small={flag(small)}
      aria-label={label}
      aria-labelledby={labelledBy}
      onKeyDown={keyDown}
    >
      {options.map((option, index) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          className={styles.segment}
          aria-checked={option.value === value}
          tabIndex={index === chosen ? 0 : -1}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

// The loading indicator: a thin gray bar with a sliding segment (no spinner).
function LoadingBar({ label }: { label: string }) {
  return <span role="status" aria-label={label} className={styles.loadingBar} />;
}

type CheckboxProps = {
  label: string;
  checked: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  // `shift` comes from the native click event and drives the block selection.
  onChange: (checked: boolean, shift: boolean) => void;
};

function Checkbox({ label, checked, indeterminate = false, disabled, onChange }: CheckboxProps) {
  const ref = useRef<HTMLInputElement>(null);

  // `indeterminate` is a property only, there is no attribute for it.
  useLayoutEffect(() => {
    if (ref.current !== null) {
      ref.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <input
      ref={ref}
      type="checkbox"
      className={styles.check}
      aria-label={label}
      checked={checked}
      disabled={disabled}
      onChange={(event) => onChange(event.currentTarget.checked, isShiftClick(event.nativeEvent))}
    />
  );
}

// The details toggle. The chevron points right when collapsed and turns down (animated) when expanded.
function ChevronButton(props: { label: string; expanded: boolean; onClick: () => void }) {
  const { label, expanded, onClick } = props;

  return (
    <button type="button" className={styles.detailToggle} aria-label={label} aria-expanded={expanded} onClick={onClick}>
      <span className={styles.chevron} data-expanded={flag(expanded)}>
        <icons.ChevronRight />
      </span>
    </button>
  );
}

function ClearButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className={styles.clearButton} aria-label={label} onClick={onClick}>
      <icons.Close size={14} />
    </button>
  );
}
