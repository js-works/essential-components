import type { ReactNode } from 'react';

import type { FilterValue, TableFilter } from '../../api/react/index.js';
import * as styles from './classes.js';

export type { FilterColumn, Filters };
export {
  FILTER_DRAWER_CLOSE_TIME,
  FILTER_VIEW_CLOSE_TIME,
  FILTER_VIEW_OPEN_TIME,
  filterKeyOf,
  focusFilter,
  NOSE_MARGIN,
};

// A column as the filter view and the pills need it.
type FilterColumn = { key: string; header: ReactNode; filter: TableFilter };

type Filters = Readonly<Record<string, FilterValue>>;

// What the view may focus in a filter: a built-in filter's field (of `@local/ui-elements`; not the select in front of a text
// filter), else its first text or number input, else its first control (a custom filter). A select may have a hidden
// input of its own for forms.
const TEXT_INPUT = 'input:not([type="hidden"], [type="checkbox"], [tabindex="-1"], [aria-hidden="true"], [readonly])';
const FOCUSABLE = `${TEXT_INPUT}, button:not([tabindex="-1"]), [role="combobox"]`;

// The least distance (px) of the nose of the filter view from its corners.
const NOSE_MARGIN = 16;

// How long the filter view unrolls on opening and rolls up after closing (ms; the table fades in the same times, see
// `.stack` in the stylesheet).
const FILTER_VIEW_OPEN_TIME = 250;
const FILTER_VIEW_CLOSE_TIME = 250;

// How long a closed filter drawer stays at most (ms): it goes when its transition ends (250ms in the stylesheet,
// `[data-closing]`, which starts only when the closing is rendered); this is the fallback, e.g. without transitions.
const FILTER_DRAWER_CLOSE_TIME = 500;

// Focuses the control of the filter of `key`, or of the first filter (`[data-filter-key]` rows inside `container`).
function focusFilter(container: HTMLElement | null, key: string | undefined): void {
  const rows = [...(container?.querySelectorAll('[data-filter-key]') ?? [])];
  const row = rows.find((candidate) => candidate.getAttribute('data-filter-key') === key) ?? rows[0];
  const control = row?.querySelector<HTMLElement>(`.${styles.filterField}`)
    ?? row?.querySelector<HTMLElement>(TEXT_INPUT)
    ?? row?.querySelector<HTMLElement>(FOCUSABLE);

  control?.focus();
}

// Whom a key in the filters belongs to: a popup's (the layer's, or a field's own popover in its shadow root) or an
// input's whose list is open (`popup`: it chooses or closes there), a text input's (`input`: Enter applies), or the
// filters' (`other`). The keys of a field in a shadow root come from its host: the path tells where they are.
function filterKeyOf(event: Event, layer: HTMLElement | null): 'popup' | 'input' | 'other' {
  const path = event.composedPath();
  const target = path[0];

  if (
    (layer !== null && path.includes(layer))
    || path.some((node) => node instanceof HTMLElement && node.hasAttribute('popover'))
    || (target instanceof HTMLElement && target.getAttribute('aria-expanded') === 'true')
  ) {
    return 'popup';
  }

  return target instanceof HTMLInputElement && !target.readOnly ? 'input' : 'other';
}
