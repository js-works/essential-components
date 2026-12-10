import type { PointerEvent } from 'react';
import { useRef, useState } from 'react';

import type {
  AutocompleteFilterSettings,
  AutocompleteOption,
  FilterProps,
  FilterValue,
} from '../../api/react/index.js';
import { useTexts } from '../texts.js';
import { flag } from '../utils.js';
import * as styles from './classes.js';
import { useColumnLabels } from './filter-labels.js';
import { icons } from './icons.js';
import { ClearButton } from './widgets/index.js';
import { ComboPopup, useKitCombo } from './widgets/kit-combo.js';

export { AutocompleteFilterInput, autocompleteIdsOf, LOAD_DELAY };

type Option = AutocompleteOption;

type AutocompleteFilterProps = FilterProps & AutocompleteFilterSettings;

// How long typing must pause before `load` is called, in milliseconds.
const LOAD_DELAY = 250;

// The chosen values: a string, or with `multiple` a list of them.
function autocompleteIdsOf(value: FilterValue | undefined): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : typeof value === 'string'
    ? [value]
    : [];
}

// A text input whose list of options is loaded while typing (a combo of `@local/combo-kit`): `load(query, signal)` is
// called LOAD_DELAY ms after the last key, once the trimmed query has `minQueryLength` characters (1 by default; with 0
// it is also called with '' when the list opens). A newer query aborts the older one (`signal`). The list shows the
// state: below the minimum `Texts.typeToSearch`, while loading `Texts.loading` (or the previous options, faded),
// `Texts.emptySearch` without options, `Texts.loadFailed` when `load` fails. A single filter shows the label of its
// value in the input. A multiple one shows its values before the input: as comma-separated text (`maxChips` 0, the
// default), or as at most `maxChips` chips and a `+N` chip for the rest. Backspace in its empty input removes the last
// value.
function AutocompleteFilterInput(props: AutocompleteFilterProps) {
  const { value, onChange, labelledBy, load, multiple = false, minQueryLength = 1, maxChips = 0 } = props;
  // The labels of the values chosen so far, by value (kept by the table for the column, and read by the pill).
  const labels = useColumnLabels();
  const texts = useTexts();
  const selected: Option[] = autocompleteIdsOf(value).map((id) => ({ value: id, label: labels.get(id) ?? id }));
  const latest = useRef({ load, minQueryLength });
  // The query whose options are there (a load answered it), to tell a pending one.
  const [answered, setAnswered] = useState<string>();

  latest.current = { load, minQueryLength };

  // The kit's source: below the minimum no load (the list says so); the kit debounces and aborts.
  const [source] = useState(() => async (query: string, { signal }: { signal: AbortSignal }) => {
    if (query.trim().length < latest.current.minQueryLength) {
      setAnswered(query);
      return [];
    }

    try {
      return await latest.current.load(query.trim(), signal);
    } finally {
      if (!signal.aborted) {
        setAnswered(query);
      }
    }
  });

  const remember = (chosen: readonly Option[]) => chosen.forEach((option) => labels.set(option.value, option.label));

  const kit = useKitCombo<Option>({
    items: source,
    selected,
    multiple,
    editable: true,
    debounce: LOAD_DELAY,
    onChange: (next) => {
      remember(next);
      onChange(next.length === 0 ? undefined : multiple ? next.map((option) => option.value) : next[0]!.value);
    },
  });

  const { combo, state, input } = kit;
  const query = state?.query ?? '';
  const options = state?.options ?? [];
  const short = query.trim() !== '' && query.trim().length < minQueryLength;
  const pending = state?.open === true && !short && answered !== query;

  const status = state?.open !== true
    ? ''
    : short
    ? texts.typeToSearch
    : state.error
    ? texts.loadFailed
    : pending || state.loading
    ? (options.length === 0 ? texts.loading : '')
    : options.length === 0
    ? texts.emptySearch
    : '';

  const clear = () => {
    if (input !== null) {
      input.value = '';
    }

    combo?.close();
    onChange(undefined);
  };

  const chips = maxChips > 0 ? selected.slice(0, maxChips) : [];
  const hidden = selected.length - chips.length;

  // A press on a button of the field keeps the focus in the input (its blur would close the list).
  const keepFocus = (event: PointerEvent) => event.preventDefault();

  const field = (
    <input
      ref={kit.inputRef}
      type="text"
      className={multiple ? styles.chipsInput : styles.input}
      aria-labelledby={labelledBy}
      placeholder={selected.length === 0 ? texts.filterAll : undefined}
    />
  );

  return (
    <div ref={kit.anchorRef} className={`${styles.field} ${styles.listField}`}>
      {multiple
        ? (
          <div className={`${styles.input} ${styles.chipsField}`} data-text={flag(maxChips === 0)}>
            {maxChips === 0 && selected.length > 0 && (
              <span className={styles.chipsText}>{selected.map((option) => option.label).join(', ')}</span>
            )}
            {chips.map((option) => (
              <span key={option.value} className={styles.chip}>
                <span className={styles.chipText}>{option.label}</span>
                <button
                  type="button"
                  className={styles.chipRemove}
                  aria-label={texts.removeValue({ label: option.label })}
                  onPointerDown={keepFocus}
                  onClick={() => combo?.remove(option)}
                >
                  <icons.Close size={12} />
                </button>
              </span>
            ))}
            {/* Not focusable: a click on it opens the list (with every value). */}
            {maxChips > 0 && hidden > 0 && (
              <span
                className={`${styles.chip} ${styles.chipMore}`}
                onPointerDown={keepFocus}
                onClick={() => combo?.open()}
              >
                +{hidden}
              </span>
            )}
            {field}
          </div>
        )
        : field}
      {(selected.length > 0 || query !== '') && <ClearButton label={texts.clearFilter} onClick={clear} />}
      {
        /* Opens and closes the list with the mouse (a click on the input does not close it). Not reachable with Tab
          and hidden from assistive technology: the keyboard has the arrow keys and Escape. */
      }
      <button
        type="button"
        className={`${styles.clearButton} ${styles.fieldToggle}`}
        tabIndex={-1}
        aria-hidden
        onPointerDown={keepFocus}
        onClick={() => combo?.toggle()}
      >
        <icons.ChevronDown size={14} />
      </button>
      <ComboPopup
        popupRef={kit.popupRef}
        open={state?.open ?? false}
        className={`${styles.popup} ${styles.autocompletePopup}`}
        loading={(pending || state?.loading === true) && options.length > 0}
      >
        <div role="status" className={styles.autocompleteStatus}>{status}</div>
        {state !== null && (
          <div
            role="listbox"
            id={state.listboxId}
            className={styles.autocompleteList}
            aria-multiselectable={multiple || undefined}
            aria-labelledby={labelledBy}
          >
            {options.map((option, index) => {
              const checked = state.isSelected(option);

              return (
                <div
                  key={option.value}
                  id={state.optionId(index)}
                  role="option"
                  className={styles.selectItem}
                  aria-selected={checked}
                  data-selected={flag(checked)}
                  data-highlighted={flag(state.activeIndex === index)}
                  onPointerMove={() => combo?.highlight(index)}
                  onClick={() => combo?.pick(index)}
                >
                  {multiple
                    ? (
                      <input
                        type="checkbox"
                        className={styles.check}
                        checked={checked}
                        readOnly
                        tabIndex={-1}
                        aria-hidden
                      />
                    )
                    : <span className={styles.selectCheck}>{checked && <icons.Check size={14} />}</span>}
                  <span className={styles.selectText}>
                    {option.content === undefined ? option.label : option.content()}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </ComboPopup>
    </div>
  );
}
