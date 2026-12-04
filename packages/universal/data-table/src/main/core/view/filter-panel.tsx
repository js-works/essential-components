import type { Ref } from 'react';

import type { Texts } from '../texts.js';
import { useLocale } from '../texts.js';
import { flag } from '../utils.js';
import * as styles from './classes.js';
import { summaryOf } from './column-filters.js';
import { useLabelsOfColumn } from './filter-labels.js';
import type { FilterColumn, Filters } from './filter-shared.js';
import { icons } from './icons.js';
import { ActionButton, TextButton } from './widgets/index.js';

export { FilterButton, FilterPills };

type FilterButtonProps = {
  count: number;
  open: boolean;
  texts: Texts;
  buttonRef: Ref<HTMLButtonElement>;
  onToggle: () => void;
  // Removes all filters at once (the × after the button).
  onClear: () => void;
};

// The filter button of the toolbar: a funnel, its label and the number of active filters in a badge. It shows and
// hides the filter view (which takes the place of the rows), and is pressed while the view is shown. While filters are
// active, a small × follows it directly (no line between them; each has its own hover): it removes all filters at once
// (like "Clear all" of the pills, on purpose: the × is where the filters are opened), and closes the view if it is shown.
function FilterButton({ count, open, texts, buttonRef, onToggle, onClear }: FilterButtonProps) {
  return (
    <span className={styles.filterButtonGroup}>
      {/* The label names the button (the badge is hidden from assistive technology), so it needs no tooltip. */}
      <button
        ref={buttonRef}
        type="button"
        className={styles.button}
        data-placement="tool"
        data-variant="secondary"
        data-active={flag(count > 0)}
        aria-pressed={open}
        aria-description={count > 0 ? texts.activeFilters({ count }) : undefined}
        onClick={onToggle}
      >
        {/* Tabler's `filter-2`, like the title of the filter drawer. */}
        <span className={styles.buttonIcon}>
          <icons.FilterLines />
        </span>
        <span className={styles.buttonLabel}>{texts.filters}</span>
        {count > 0 && <span className={styles.filterBadge} aria-hidden>{count}</span>}
      </button>
      {count > 0 && (
        <ActionButton
          look={{ icon: <icons.Close size={14} />, tip: texts.clearFilters }}
          variant="secondary"
          placement="tool"
          onClick={onClear}
        />
      )}
    </span>
  );
}

type FilterPillsProps = {
  columns: readonly FilterColumn[];
  filters: Filters;
  texts: Texts;
  // Undefined while the selection bar is shown: the filter button is not there then.
  onOpen: ((key: string) => void) | undefined;
  onRemove: (key: string) => void;
  onClearAll: () => void;
  // The filter view is shown: the pills stay, but are disabled and faint.
  inactive?: boolean;
  // The filter drawer is open (a prototype): the pills are disabled, natively (the row is a `<fieldset>`).
  disabled?: boolean;
};

// One pill per active filter, below the toolbar's bar, and "Clear all" at the end. A click on a pill opens the filter
// view with that filter focused, its × removes the filter at once. Nothing is shown without an active filter.
function FilterPills(props: FilterPillsProps) {
  const { columns, filters, texts, onOpen, onRemove, onClearAll, inactive = false, disabled = false } = props;
  const locale = useLocale();
  const labelsOf = useLabelsOfColumn();
  const active = columns.filter((column) => filters[column.key] !== undefined);

  if (active.length === 0) {
    return null;
  }

  return (
    <fieldset className={styles.filterPills} data-inactive={flag(inactive)} inert={inactive} disabled={disabled}>
      {active.map((column) => {
        const summary = summaryOf(column.filter, filters[column.key] ?? null, {
          locale,
          texts,
          labels: labelsOf(column.key),
        });
        const dots = <span className={styles.filterPillDots} aria-hidden>⋯</span>;

        const content = (
          <>
            <span className={styles.filterPillLabel}>
              {column.header}
              {summary.relation === ':' ? ':' : summary.relation === '' ? '' : ` ${summary.relation}`}
            </span>
            <span className={styles.filterPillValue}>
              {summary.before === true && dots}
              <span className={styles.filterPillText} data-boxed={flag(summary.boxed === true)}>{summary.value}</span>
              {summary.after === true && dots}
            </span>
            {summary.more !== undefined && <span className={styles.filterPillMore}>+{summary.more}</span>}
          </>
        );

        return (
          <span key={column.key} className={styles.filterPill}>
            {onOpen === undefined
              ? <span className={styles.filterPillMain}>{content}</span>
              : (
                <button type="button" className={styles.filterPillMain} onClick={() => onOpen(column.key)}>
                  {content}
                </button>
              )}
            <button
              type="button"
              className={styles.filterPillRemove}
              aria-label={texts.removeFilter}
              onClick={() => onRemove(column.key)}
            >
              <icons.Close size={12} />
            </button>
          </span>
        );
      })}
      <TextButton muted onClick={onClearAll}>{texts.clearAllFilters}</TextButton>
    </fieldset>
  );
}
