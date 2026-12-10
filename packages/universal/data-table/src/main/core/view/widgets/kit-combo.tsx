import type { ReactNode } from 'react';
import { useContext, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import type { Combo, ComboItems, ComboState } from '@local/combo-kit';
import { createCombo } from '@local/combo-kit';

import { LayerContext } from '../layer.js';

export type { ComboOption, KitCombo };
export { ComboPopup, useKitCombo };

// An option of our selects and autocompletes: its value is its identity.
type ComboOption = { value: string; label: string };

type KitComboOptions<T extends ComboOption> = {
  // An array: its identity may change on every render; it counts as new when its values or labels change.
  items: ComboItems<T>;
  selected: readonly T[];
  multiple: boolean;
  // `false`: a select (the input read-only, typing jumps to an option).
  editable: boolean;
  debounce?: number;
  onChange: (selected: readonly T[]) => void;
};

type KitCombo<T> = {
  combo: Combo<T> | null;
  state: ComboState<T> | null;
  input: HTMLInputElement | null;
  inputRef: (element: HTMLInputElement | null) => void;
  // What the popup is placed at (default: the input), e.g. the whole field.
  anchorRef: (element: HTMLElement | null) => void;
  popupRef: (element: HTMLElement | null) => void;
};

// The values and labels of a list of options, to tell a new list from a new array.
function keyOf(items: ComboItems<ComboOption>): unknown {
  return typeof items === 'function' ? items : items.map((item) => `${item.value}\u0000${item.label}`).join('\u0001');
}

function sameValues(a: readonly ComboOption[], b: readonly ComboOption[]): boolean {
  return a.length === b.length && a.every((item, index) => item.value === b[index]?.value);
}

// A combo of `@local/combo-kit` (`createCombo()`, headless) for React: the kit handles the input's keys and typing,
// the loading, the selection, and shows and places the popup (a popover in the top layer); React renders the popup's
// content in the table's look (see `ComboPopup`). The input is not controlled by React: the kit writes its text.
function useKitCombo<T extends ComboOption>(options: KitComboOptions<T>): KitCombo<T> {
  const { items, selected, multiple, editable, debounce } = options;
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [popup, setPopup] = useState<HTMLElement | null>(null);
  const [combo, setCombo] = useState<Combo<T> | null>(null);
  const [state, setState] = useState<ComboState<T> | null>(null);
  // The latest options: the kit calls them later, from its own listeners.
  const latest = useRef(options);
  const itemsKey = keyOf(items);

  latest.current = options;

  useLayoutEffect(() => {
    if (input === null || popup === null) {
      return;
    }

    const created = createCombo<T>({
      inputElement: input,
      popupContainer: popup,
      anchorElement: anchor ?? undefined,
      items: latest.current.items,
      selected: latest.current.selected,
      multiple: latest.current.multiple,
      editable: latest.current.editable,
      debounce: latest.current.debounce,
      getValue: (item) => item.value,
      getLabel: (item) => item.label,
      onChange: (next) => latest.current.onChange(next),
    });

    const unsubscribe = created.subscribe(setState);

    setCombo(created);
    setState(created.state);

    return () => {
      unsubscribe();
      created.destroy();
      setCombo(null);
      setState(null);
    };
  }, [input, anchor, popup]);

  useLayoutEffect(() => {
    combo?.update({ items: latest.current.items });
  }, [combo, itemsKey]);

  useLayoutEffect(() => {
    combo?.update({ multiple, editable, debounce });
  }, [combo, multiple, editable, debounce]);

  // A change from outside (Reset, Clear, the other mode's value).
  useLayoutEffect(() => {
    if (combo !== null && !sameValues(combo.state.selected, selected)) {
      combo.setSelected(selected);
    }
  });

  return { combo, state, input, inputRef: setInput, anchorRef: setAnchor, popupRef: setPopup };
}

type ComboPopupProps = {
  popupRef: (element: HTMLElement | null) => void;
  open: boolean;
  className: string;
  loading?: boolean;
  children: ReactNode;
};

// The popup of a kit combo, in the layer of the root (so it gets the theme's rules): a popover from the start, so it
// is never seen before the kit takes it over. Its content only while it is open.
function ComboPopup({ popupRef, open, className, loading = false, children }: ComboPopupProps) {
  const layer = useContext(LayerContext);

  if (layer === null) {
    return null;
  }

  return createPortal(
    <div ref={popupRef} popover="manual" className={className} data-loading={loading ? '' : undefined}>
      {open ? children : null}
    </div>,
    layer,
  );
}
