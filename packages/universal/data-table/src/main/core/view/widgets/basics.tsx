import { Radio as BaseRadio } from '@base-ui/react/radio';
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group';
import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';
import type { ReactElement, ReactNode } from 'react';
import { useContext, useLayoutEffect, useRef } from 'react';

import { flag, isShiftClick } from '../../utils.js';
import * as styles from '../classes.js';
import { icons } from '../icons.js';
import { LayerContext } from '../layer.js';

export type { Option };
export { Checkbox, ChevronButton, ClearButton, LoadingBar, Pill, Segmented, TextButton, WithTip };

type Option = { value: string; label: string };

// The tooltip of a trigger (Base UI's Tooltip): shown on hover (after the delay of the provider at the root) and on
// keyboard focus, hidden on leave, blur, Escape and click. The trigger element itself is ours: Base UI renders it
// through `render` and adds its handlers. Without a tip, the trigger is returned as it is. The popup is rendered into
// the layer of the root, so it gets the tokens of the theme.
// Base UI's tooltip is visual only (no aria-describedby). So with `describe`, the trigger carries the tip as its
// `aria-description`, for triggers whose name is not the tip already (a button with a label, a sortable header).
// `offset`: the gap to the trigger in pixels (4 by default).
type WithTipProps = {
  tip: string | undefined;
  describe: boolean;
  disabled?: boolean;
  offset?: number;
  children: ReactElement;
};

function WithTip({ tip, describe, disabled = false, offset = 4, children }: WithTipProps) {
  const layer = useContext(LayerContext);

  if (tip === undefined) {
    return children;
  }

  return (
    <BaseTooltip.Root disabled={disabled}>
      <BaseTooltip.Trigger render={children} aria-description={describe ? tip : undefined} />
      <BaseTooltip.Portal container={layer}>
        <BaseTooltip.Positioner
          className={styles.tooltipPositioner}
          side="top"
          sideOffset={offset}
          positionMethod="fixed"
        >
          <BaseTooltip.Popup className={styles.tooltip}>{tip}</BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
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

// A row of connected buttons of which exactly one is chosen: Base UI's radio group (one tab stop, the arrow keys
// move the choice).
function Segmented<V extends string>(props: SegmentedProps<V>) {
  const { value, options, label, labelledBy, small = false, onChange } = props;

  return (
    <BaseRadioGroup<V>
      className={styles.segmented}
      data-small={flag(small)}
      aria-label={label}
      aria-labelledby={labelledBy}
      value={value}
      onValueChange={onChange}
    >
      {options.map((option) => (
        <BaseRadio.Root<V>
          key={option.value}
          value={option.value}
          className={styles.segment}
          nativeButton
          render={<button type="button" />}
        >
          {option.label}
        </BaseRadio.Root>
      ))}
    </BaseRadioGroup>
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
