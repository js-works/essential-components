import type { KeyboardEvent, RefObject } from 'react';
import { useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

import type { SavedFilters } from '../../api/react/index.js';
import { useThemed } from '../config.js';
import { sameValue, withoutKey } from '../filters.js';
import type { Texts } from '../texts.js';
import { flag } from '../utils.js';
import * as styles from './classes.js';
import { ColumnLabelsContext, useLabelsOfColumn } from './filter-labels.js';
import type { FilterColumn, Filters } from './filter-shared.js';
import { FOCUSABLE, TEXT_INPUT } from './filter-shared.js';
import { icons } from './icons.js';
import { LayerContext } from './layer.js';
import { SaveFilterFooter } from './saved-filters.js';
import { ActionButton } from './widgets/index.js';

export { FilterSidebar };

type FilterDrawerProps = {
  columns: readonly FilterColumn[];
  filters: Filters;
  texts: Texts;
  // The filter to focus when the drawer opens (a pill was clicked), else the first one.
  focusKey: string | undefined;
  // Closed, but still being covered up (its animation): gone for the user already.
  closing?: boolean;
  // Its closing animation has ended: it can go.
  onClosed?: () => void;
  // The filter button: a click on it is not outside (it toggles the drawer).
  anchorRef: RefObject<HTMLElement | null>;
  // Saved filters (optional, the app stores them): a menu next to the title loads one into the draft, "Save as…" at
  // the bottom saves the draft.
  savedFilters?: SavedFilters | undefined;
  onApply: (filters: Filters) => void;
  onCancel: () => void;
};

// A prototype: the filter button opens the filters in a drawer over the rows, at the right
// edge of the table, sliding in from the right. Mounted on every opening, so the draft starts with the applied filters
// each time. Like the filter view: Apply (or Enter in a text input) applies, Cancel (or Escape) throws the draft away.
// The buttons at the top (the filter view's order: Reset | Cancel [Apply]; Clear is the × of the title), the filters below (label on the left,
// right aligned).
function FilterSidebar(props: FilterDrawerProps) {
  const { columns, filters, texts, focusKey, closing = false, onClosed, anchorRef, savedFilters, onApply, onCancel } =
    props;
  const id = useId();
  const layer = useContext(LayerContext);
  const labelsOf = useLabelsOfColumn();
  const ref = useRef<HTMLElement>(null);
  const [draft, setDraft] = useState(filters);
  const changed = !sameValue(draft, filters);
  const filled = Object.keys(draft).length > 0;
  const apply = () => onApply(draft);
  // Two columns of filters when one column would scroll: decided once, when the drawer opens (see below), so it never switches while it is open. The
  // first column as long as the second or one longer. One column anyway in a narrow drawer (see the stylesheet).
  const [twoColumns, setTwoColumns] = useState(false);
  const firstColumnSize = Math.ceil(columns.length / 2);
  const bodyRef = useRef<HTMLDivElement>(null);

  // It covers the toolbar's bar (the search, the filter button, the actions) and the row of the filter pills too
  // : it reaches up by the distance from the top of the bar (or of
  // the pills, without a bar; both part of the toolbar, above the table area) to its own cell, measured, and again
  // when the table changes its size (the pills may wrap differently).
  const [reachUp, setReachUp] = useState(0);
  const themed = useThemed();

  useLayoutEffect(() => {
    const cell = ref.current?.parentElement;
    const content = cell?.parentElement;
    const top = content?.querySelector(`.${styles.toolbarBar}`) ?? content?.querySelector(`.${styles.filterPills}`);
    const reachOf = () =>
      cell == null || top == null
        ? 0
        : Math.max(0, cell.getBoundingClientRect().top - top.getBoundingClientRect().top);
    const body = bodyRef.current;

    // One column would scroll: before the first paint, in one column, before it reaches up (it grows by that, so the
    // filters may scroll by that much less; 1px for rounding).
    if (body != null) {
      setTwoColumns(body.scrollHeight - body.clientHeight > reachOf() + 1);
    }

    if (cell == null || top == null) {
      return;
    }

    const update = () => setReachUp(reachOf());
    const observer = new ResizeObserver(update);

    update();
    observer.observe(cell);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const rows = [...(ref.current?.querySelectorAll('[data-filter-key]') ?? [])];
    const row = rows.find((candidate) => candidate.getAttribute('data-filter-key') === focusKey) ?? rows[0];

    (row?.querySelector<HTMLElement>(TEXT_INPUT) ?? row?.querySelector<HTMLElement>(FOCUSABLE))?.focus();
  }, []);

  // Escape closes it also while the focus is elsewhere (e.g. on the page after a click on a disabled part): on the
  // document. Not the Escape of a popup (in the layer: it closes the popup), nor one handled already (the drawer's own,
  // below, stops it).
  useEffect(() => {
    if (closing) {
      return;
    }

    const keyDown = (event: globalThis.KeyboardEvent) => {
      const inLayer = event.target instanceof Node && layer?.contains(event.target) === true;
      // An input with its list open (an autocomplete): its Escape closes the list.
      const expanded = event.target instanceof HTMLElement && event.target.getAttribute('aria-expanded') === 'true';

      if (event.key === 'Escape' && !event.defaultPrevented && !event.isComposing && !inLayer && !expanded) {
        onCancel();
      }
    };

    document.addEventListener('keydown', keyDown);

    return () => document.removeEventListener('keydown', keyDown);
  }, [closing, layer, onCancel]);

  // A click outside closes it, but only while nothing was changed since it opened (else the draft would be lost by
  // accident; like the filter view). Not outside: the drawer, its popups (in the layer) and the filter button (it
  // toggles). The click that closes it does nothing else (it is swallowed: a row is not selected by it).
  useEffect(() => {
    if (closing || changed) {
      return;
    }

    const pointerDown = (event: PointerEvent) => {
      const inside = [ref.current, layer, anchorRef.current].some((part) =>
        part != null && event.composedPath().includes(part)
      );

      if (inside || event.button !== 0) {
        return;
      }

      const swallow = (click: MouseEvent) => {
        click.stopPropagation();
        click.preventDefault();
      };

      document.addEventListener('click', swallow, { capture: true });
      document.addEventListener(
        'pointerup',
        () => setTimeout(() => document.removeEventListener('click', swallow, { capture: true })),
        { capture: true, once: true },
      );
      onCancel();
    };

    document.addEventListener('pointerdown', pointerDown, { capture: true });

    return () => document.removeEventListener('pointerdown', pointerDown, { capture: true });
  }, [closing, changed, layer, anchorRef, onCancel]);

  // The keys of the filter view: Enter in a text input applies, Escape cancels (not in the popups of the layer, nor in
  // an autocomplete with its list open).
  const keyDown = (event: KeyboardEvent<HTMLElement>) => {
    const target = event.target;

    if (
      event.nativeEvent.isComposing || event.defaultPrevented
      || (target instanceof Node && layer?.contains(target) === true)
    ) {
      return;
    }

    if (target instanceof HTMLElement && target.getAttribute('aria-expanded') === 'true') {
      return;
    }

    if (event.key === 'Enter' && target instanceof HTMLInputElement) {
      event.preventDefault();
      apply();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      onCancel();
    }
  };

  return (
    <section
      ref={ref}
      className={styles.filterSidebar}
      aria-label={texts.filters}
      data-two-columns={flag(twoColumns)}
      data-closing={flag(closing)}
      inert={closing}
      aria-hidden={closing || undefined}
      // Covered up completely (the clip's transition, not the popups' or the buttons' inside it): it can go.
      onTransitionEnd={(event) => {
        if (closing && event.target === event.currentTarget && event.propertyName === 'clip-path') onClosed?.();
      }}
      // Up to the top of the toolbar's bar (or of the pills), and a bit higher still: as much as its header's extra room
      // on top, so its buttons stay on the line of the toolbar's (see the stylesheet).
      style={{ marginTop: themed(`calc(${-reachUp}px - var(--param-spacing-xs) / 2)`) }}
      onKeyDown={keyDown}
    >
      <div className={styles.filterSidebarHeader}>
        {
          /* The title: Tabler's `filter-2` (in the accent while a filter is set in the
        draft, like the filter button's), "Filters" (the filter button's size and weight), the number of filters set in
        the draft (the filter button's badge), and Clear, the × (only while a filter is set, like the × after the
        filter button). Not a button itself. */
        }
        <span className={styles.filterSidebarTitle}>
          <span className={styles.filterSidebarIcon} data-active={flag(filled)} aria-hidden="true">
            <icons.FilterLines />
          </span>
          {texts.filters}
          {filled && <span className={styles.filterBadge} aria-hidden="true">{Object.keys(draft).length}</span>}
          {filled && (
            <ActionButton
              // Tabler's `eraser` (the × is Cancel, at the end).
              look={{ icon: <icons.Eraser size={16} />, tip: texts.clear }}
              variant="secondary"
              placement="tool"
              onClick={() => setDraft({})}
            />
          )}
        </span>
        {
          /* Reset, with the divider after it, only while it would change something: while the draft differs from the
        applied filters, like the ×. Icon only: Tabler's `rotate` (the common Reset icon; not `arrow-back-up`, which
        reads as Undo), named and tipped "Reset". */
        }
        {changed && (
          <>
            <ActionButton
              look={{ icon: <icons.Rotate size={16} />, tip: texts.resetFilters }}
              variant="secondary"
              placement="tool"
              onClick={() => setDraft(filters)}
            />
            <span className={styles.toolbarDivider} />
          </>
        )}
        {
          /* A check and the text. */
        }
        <button type="button" className={styles.applyButton} data-with-icon="" onClick={apply}>
          <icons.Check />
          {texts.applyFilters}
        </button>
        {
          /* Cancel: an icon-only ×, named and tipped "Cancel", at the very end, where a drawer's close button is. Arrows
        (`arrow-left`, `arrow-right`, `arrow-bar-to-right`, …) and a text button before Apply were weighed: the × is
        what a drawer's close looks like. */
        }
        <ActionButton
          look={{ icon: <icons.Close size={16} />, tip: texts.cancelFilters }}
          variant="secondary"
          placement="tool"
          onClick={onCancel}
        />
      </div>
      <div ref={bodyRef} className={styles.filterSidebarBody}>
        {columns.map((column, index) => {
          const labelId = `${id}-label-${index}`;

          return (
            <div
              key={column.key}
              className={styles.filterSidebarRow}
              data-filter-key={column.key}
              data-column={twoColumns ? (index < firstColumnSize ? '1' : '2') : undefined}
            >
              <span id={labelId} className={styles.filterPanelLabel}>
                {column.header}
                <span
                  className={styles.filterPanelDot}
                  data-set={flag(draft[column.key] !== undefined)}
                  aria-hidden="true"
                />
              </span>
              <div className={styles.filterPanelControl}>
                <ColumnLabelsContext value={labelsOf(column.key)}>
                  {column.filter({
                    value: draft[column.key],
                    onChange: (value) =>
                      setDraft((current) =>
                        value === undefined ? withoutKey(current, column.key) : { ...current, [column.key]: value }
                      ),
                    labelledBy: labelId,
                  })}
                </ColumnLabelsContext>
              </div>
            </div>
          );
        })}
      </div>
      {savedFilters !== undefined && (
        <SaveFilterFooter place="drawer" savedFilters={savedFilters} draft={draft} texts={texts} onLoad={setDraft} />
      )}
    </section>
  );
}
