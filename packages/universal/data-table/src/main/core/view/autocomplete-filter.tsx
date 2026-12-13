import { useRef, useState } from 'react';

import type { FieldOption } from '@local/ui-elements';
import { AutocompleteField } from '@local/ui-elements/react';

import type { AutocompleteFilterSettings, FilterProps, FilterValue } from '../../api/react/index.js';
import { useTexts } from '../texts.js';
import * as styles from './classes.js';
import { useColumnLabels } from './filter-labels.js';
import { useLabelText } from './table-ui-elements.js';

export { AutocompleteFilterInput, autocompleteIdsOf };

type AutocompleteFilterProps = FilterProps & AutocompleteFilterSettings;

// The chosen values: a string, or with `multiple` a list of them.
function autocompleteIdsOf(value: FilterValue | undefined): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : typeof value === 'string'
    ? [value]
    : [];
}

// The autocomplete field of `@local/ui-elements`: `load(query, signal)` with the trimmed query, once it has `minQueryLength`
// characters (1 by default; with 0 also with '' when the list opens); the field debounces, aborts an older query and
// shows the list's state. A multiple filter shows its values as comma-separated text (`maxChips` 0, the default), or as
// at most `maxChips` chips and a `+N` for the rest. The labels of the chosen values are kept by the table for the
// column (the pill reads them), and given back to the field when it is made anew.
function AutocompleteFilterInput(props: AutocompleteFilterProps) {
  const { value, onChange, labelledBy, load, multiple = false, minQueryLength = 1, maxChips = 0 } = props;
  const labels = useColumnLabels();
  const texts = useTexts();
  const label = useLabelText(labelledBy);
  const latest = useRef(load);
  const [loaded] = useState(() => new Map<string, string>());
  const ids = autocompleteIdsOf(value);
  const selectedOptions: FieldOption[] = ids.map((id) => ({ value: id, label: labels.get(id) ?? id }));

  latest.current = load;

  // One loader for the field's life (a new function would load again); the app's `load` may be new on every render.
  // It notes the labels of what it loads, for the values chosen from them.
  const [loader] = useState(() => async (query: string, signal: AbortSignal) => {
    const options = await latest.current(query.trim(), signal);

    options.forEach((option) => loaded.set(option.value, option.label));

    return options;
  });

  return (
    <AutocompleteField
      className={styles.filterField}
      label={label}
      placeholder={texts.filterAll}
      multiple={multiple}
      maxChips={maxChips}
      minQueryLength={minQueryLength}
      load={loader}
      selectedOptions={selectedOptions}
      values={ids}
      onChange={(next) => {
        next.forEach((value) => labels.set(value, loaded.get(value) ?? labels.get(value) ?? value));

        onChange(next.length === 0 ? undefined : multiple ? [...next] : next[0]);
      }}
    />
  );
}
