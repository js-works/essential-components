import type { ReactNode } from 'react';

import type { FilterValue, TableFilter } from '../../api/react/index.js';

export type { FilterColumn, Filters };
export { FILTER_DRAWER_CLOSE_TIME, FILTER_VIEW_CLOSE_TIME, FILTER_VIEW_OPEN_TIME, FOCUSABLE, NOSE_MARGIN, TEXT_INPUT };

// A column as the filter view and the pills need it.
type FilterColumn = { key: string; header: ReactNode; filter: TableFilter };

type Filters = Readonly<Record<string, FilterValue>>;

// What the view may focus in a filter: its first text or number input (not the select in front of a text filter), else
// its first control. A select may have a hidden input of its own for forms.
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
