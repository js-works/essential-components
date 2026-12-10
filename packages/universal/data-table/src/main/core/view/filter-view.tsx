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
import { FILTER_VIEW_CLOSE_TIME, FILTER_VIEW_OPEN_TIME, FOCUSABLE, NOSE_MARGIN, TEXT_INPUT } from './filter-shared.js';
import { icons } from './icons.js';
import { LayerContext } from './layer.js';
import { SaveFilterFooter } from './saved-filters.js';
import { ActionButton } from './widgets/index.js';

export { FilterView };

type FilterViewProps = {
  columns: readonly FilterColumn[];
  filters: Filters;
  texts: Texts;
  // The filter to focus when the view opens (a pill was clicked), else the first one.
  focusKey: string | undefined;
  // Closed, but still rolling up (its animation).
  closing?: boolean;
  // The filter button: the nose of the view points to its middle.
  anchorRef: RefObject<HTMLElement | null>;
  // Saved filters (optional, the app stores them): a row between the filters and the buttons, as in the drawer.
  savedFilters?: SavedFilters | undefined;
  onApply: (filters: Filters) => void;
  onCancel: () => void;
};

// The filter view: it takes the place of the column headers, the rows and the footer while it is shown (the toolbar
// stays). One row per filterable column, its header as the label and its filter as the control, in as many columns as
// fit. Everything changed here is a draft: "Apply" (or Enter in a text input) applies it, all filters at once; "Cancel"
// and Escape throw it away; "Reset" puts it back to the applied filters, "Clear" empties it (neither applies anything:
// Apply does). It is mounted on every opening, so the draft
// starts with the applied filters each time.
function FilterView(props: FilterViewProps) {
  const { columns, filters, texts, focusKey, closing = false, anchorRef, savedFilters, onApply, onCancel } = props;
  const id = useId();
  const layer = useContext(LayerContext);
  const labelsOf = useLabelsOfColumn();
  const [draft, setDraft] = useState(filters);
  // Whether Reset and Clear would change something (else they are not shown).
  const changed = !sameValue(draft, filters);
  const filled = Object.keys(draft).length > 0;
  const apply = () => onApply(draft);
  const ref = useRef<HTMLElement>(null);
  // The width of the widest label, measured: every label gets it, so every control gets its full width (at most
  // 20rem) and the controls line up. Before it is measured, the stylesheet sizes each label to its own text.
  const [labelWidth, setLabelWidth] = useState<number | undefined>(undefined);

  useLayoutEffect(() => {
    const labels = [...(ref.current?.querySelectorAll<HTMLElement>('[data-filter-label]') ?? [])];

    setLabelWidth(labels.length === 0 ? undefined : Math.ceil(Math.max(...labels.map((label) => label.scrollWidth))));
  }, [columns, texts]);

  // A column: the label, the gap and the control.
  // (Before the labels are measured: room for a label of about 4rem.)
  const themed = useThemed();
  const columnWidth = themed(
    labelWidth === undefined
      ? 'calc(24rem + var(--param-spacing-sm))'
      : `calc(${labelWidth}px + var(--param-spacing-sm) + 20rem)`,
  );
  const single = columns.length <= 2;
  // The width of the filters (one or two columns and the gap), centered in the view. The button row below gets the
  // same width (plus its side padding) and is centered too, so Apply ends where the last column ends.
  const blockWidth = single ? columnWidth : themed(`calc(2 * ${columnWidth} + var(--param-spacing-sm))`);

  // The view is only as wide as its filters, at the end of the table, and moved towards the start only as far as its nose needs to reach the middle of the
  // button (a button far from the end, in a wide table; never past the table's start). `endOffset` is the distance of
  // the view's end from the end of the table, `noseEnd` where the nose sits: under the middle of the filter button,
  // measured from the end of the view (kept a little away from its corners). Both again whenever the view or the table
  // changes its size. Without the button: no offset and no nose.
  const [noseEnd, setNoseEnd] = useState<number | undefined>(undefined);
  const [endOffset, setEndOffset] = useState(0);
  // How far the view reaches up over the row of the filter pills (while filters are active), so it starts where it does
  // without them, and its nose stays at the button (with pills it hung a row lower). The pills are faded
  // and disabled meanwhile anyway.
  const [reachUp, setReachUp] = useState(0);

  useLayoutEffect(() => {
    const view = ref.current;

    if (view === null) {
      return;
    }

    const update = () => {
      const anchor = anchorRef.current;

      const area = view.parentElement;

      if (anchor === null || area === null) {
        setNoseEnd(undefined);
        setEndOffset(0);
        setReachUp(0);
        return;
      }

      const box = view.getBoundingClientRect();
      const button = anchor.getBoundingClientRect();
      const areaBox = area.getBoundingClientRect();
      // The pills' row (the last part of the toolbar, which then gives up its bottom padding): reaching up by its top
      // puts the view where it is without pills.
      const pills = anchor.closest(`.${styles.toolbar}`)?.querySelector(`:scope > .${styles.filterPills}`)
        ?.getBoundingClientRect();

      setReachUp(pills === undefined ? 0 : Math.max(0, Math.round(areaBox.top - pills.top)));
      const rtl = getComputedStyle(view).direction === 'rtl';

      // The middle of the button, from the end of the table.
      const middle = (rtl ? button.left - areaBox.left : areaBox.right - button.right) + button.width / 2;
      const offset = Math.min(
        Math.max(0, middle - (box.width - NOSE_MARGIN)),
        Math.max(0, areaBox.width - box.width),
      );

      setEndOffset(Math.round(offset));
      setNoseEnd(Math.round(Math.min(Math.max(middle - offset, NOSE_MARGIN), box.width - NOSE_MARGIN)));
    };
    const observer = new ResizeObserver(update);

    update();
    observer.observe(view);
    if (view.parentElement !== null) observer.observe(view.parentElement);

    return () => observer.disconnect();
  }, []);

  // It unrolls from its top edge down on opening, and rolls up after closing: its height, measured, from 0 and back to
  // 0 (`data-animating` lifts its min height and cuts off what does not fit yet). Closing during the opening starts from
  // the height reached. Not with reduced motion (the view comes and goes at once), nor without `animate` (jsdom).
  const animationRef = useRef<Animation>(undefined);

  useLayoutEffect(() => {
    const view = ref.current;

    if (
      view === null || typeof view.animate !== 'function'
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    // Opening measures the full height, so without a running animation (in development, React runs this effect twice:
    // the second run would measure the first one's height 0); closing measures the height reached, and then cancels.
    const running = animationRef.current;

    if (!closing) {
      running?.cancel();
      view.removeAttribute('data-animating');
    }

    const height = `${view.getBoundingClientRect().height}px`;

    running?.cancel();
    view.setAttribute('data-animating', '');

    const animation = closing
      ? view.animate([{ height }, { height: '0px', opacity: 0 }], {
        duration: FILTER_VIEW_CLOSE_TIME,
        easing: 'ease-in',
        fill: 'forwards',
      })
      : view.animate([{ height: '0px', opacity: 0 }, { height }], {
        duration: FILTER_VIEW_OPEN_TIME,
        easing: 'ease-in-out',
      });

    if (!closing) {
      animation.onfinish = () => view.removeAttribute('data-animating');
    }
    animationRef.current = animation;
  }, [closing]);

  // A click outside closes the view, but only while nothing was changed since it opened (else the draft would be lost
  // by accident). Not outside: the view, its popups (in the layer) and the filter button, which toggles the view. The
  // click that closes it does nothing else: the faded table below acts like a scrim, so a row is not selected by it.
  useEffect(() => {
    if (closing || changed) {
      return;
    }

    const pointerDown = (event: PointerEvent) => {
      const inside = [ref.current, layer, anchorRef?.current].some((part) =>
        part != null && event.composedPath().includes(part)
      );

      if (inside || event.button !== 0) {
        return;
      }

      const swallow = (click: MouseEvent) => {
        click.stopPropagation();
        click.preventDefault();
      };

      // Only the click of this gesture: removed right after its pointer is released (the click comes before that).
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

  // The control of that filter (its first input or button), or of the first one, gets the focus.
  useEffect(() => {
    const rows = [...(ref.current?.querySelectorAll('[data-filter-key]') ?? [])];
    const row = rows.find((candidate) => candidate.getAttribute('data-filter-key') === focusKey) ?? rows[0];

    (row?.querySelector<HTMLElement>(TEXT_INPUT) ?? row?.querySelector<HTMLElement>(FOCUSABLE))?.focus();
  }, []);

  // Enter in a text input applies (not in a select, which opens its list on Enter, nor in an autocomplete with its
  // list open: their keys are handled already), Escape cancels. The select lists
  // and the date popover are popups of their own (in the layer; their keys bubble up to here through the portal): their
  // keys belong to them.
  const keyDown = (event: KeyboardEvent<HTMLElement>) => {
    const target = event.target;

    if (
      event.nativeEvent.isComposing || event.defaultPrevented
      || (target instanceof Node && layer?.contains(target) === true)
    ) {
      return;
    }

    // The input of an autocomplete while its list is open: Enter chooses an option, Escape closes the list.
    if (target instanceof HTMLElement && target.getAttribute('aria-expanded') === 'true') {
      return;
    }

    if (event.key === 'Enter' && target instanceof HTMLInputElement) {
      event.preventDefault();
      apply();
    } else if (event.key === 'Escape') {
      event.stopPropagation();
      onCancel();
    }
  };

  return (
    <section
      ref={ref}
      className={styles.filterView}
      aria-label={texts.filters}
      // Only as wide as its filters (and their side padding and lines), at most the room before the button's end.
      style={{
        width: themed(`calc(${blockWidth} + 2 * var(--param-spacing-md) + 2px)`),
        maxWidth: `calc(100% - ${endOffset}px)`,
        marginInlineEnd: endOffset,
        // Up over the pills (see `reachUp`): the same tiny gap below the bar as without them.
        ...(reachUp > 0 ? { marginTop: themed(`calc(var(--param-spacing-xs) / 2 - ${reachUp}px)`) } : {}),
      }}
      // While it rolls up after closing: gone for the user already.
      data-closing={flag(closing)}
      inert={closing}
      aria-hidden={closing || undefined}
      onKeyDown={keyDown}
    >
      {noseEnd !== undefined && (
        <span className={styles.filterViewNose} aria-hidden="true" style={{ insetInlineEnd: noseEnd }} />
      )}
      <div className={styles.filterViewBody}>
        {/* The columns of filters, at the right edge (one column only for one or two filters). */}
        <div
          className={styles.filterViewColumns}
          data-single={flag(single)}
          style={{ columns: single ? 1 : `2 ${columnWidth}`, width: `min(100%, ${blockWidth})` }}
        >
          {columns.map((column, index) => {
            const labelId = `${id}-label-${index}`;

            return (
              <div
                key={column.key}
                className={styles.filterPanelRow}
                data-filter-key={column.key}
                style={labelWidth === undefined
                  ? undefined
                  : { gridTemplateColumns: `${labelWidth}px minmax(0, 20rem)` }}
              >
                <span id={labelId} className={styles.filterPanelLabel} data-filter-label>
                  {column.header}
                  {/* Set in the draft: a dot after the label. Its room is always kept, so no label moves. */}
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
      </div>
      {/* The saved filters (like the drawer's): as wide as the buttons' row below. */}
      {savedFilters !== undefined && (
        <SaveFilterFooter
          place="view"
          savedFilters={savedFilters}
          draft={draft}
          texts={texts}
          width={themed(`min(100%, calc(${blockWidth} + 2 * var(--param-spacing-md)))`)}
          onLoad={setDraft}
        />
      )}
      {
        /* Below the filters, the title (with Clear) on the left, the buttons on the right: Reset | Cancel [Apply] (ghost buttons, a divider between the ones
      that change the draft and the ones that close the view, Apply filled).
      Reset puts the draft back to the applied filters, Clear empties it; neither applies anything. Each is shown only
      when it would change something: Reset while the draft differs from the applied filters, Clear while the draft
      has a filter. The divider goes with them. */
      }
      <div
        className={styles.filterPanelFooter}
        style={{ width: themed(`min(100%, calc(${blockWidth} + 2 * var(--param-spacing-md)))`) }}
      >
        {
          /* On the left the drawer's title (else the left side looks empty): Tabler's `filter-2` (in the accent while a
        filter is set in the draft) and the number of filters set in the draft (the filter button's badge; without the
        word "Filters": the section's name is its label), and Clear, the × (only while a filter is set). Not a button
        itself. */
        }
        <span className={styles.filterSidebarTitle}>
          <span className={styles.filterSidebarIcon} data-active={flag(filled)} aria-hidden="true">
            <icons.FilterLines />
          </span>
          {filled && <span className={styles.filterBadge} aria-hidden="true">{Object.keys(draft).length}</span>}
          {filled && (
            <ActionButton
              look={{ icon: <icons.Close size={14} />, tip: texts.clear }}
              variant="secondary"
              placement="tool"
              onClick={() => setDraft({})}
            />
          )}
        </span>
        {
          /* Reset: an icon-only ghost button, named and tipped by its text, like the drawer's (Tabler's `rotate`).
        Cancel with a `chevron-up` (the view rolls up), Apply with its check. Cancel in the top corner was dropped: it
        costs a row of room above the filters. */
        }
        {changed && (
          <ActionButton
            look={{ icon: <icons.Rotate size={16} />, tip: texts.resetFilters }}
            variant="secondary"
            placement="tool"
            onClick={() => setDraft(filters)}
          />
        )}
        {changed && <span className={styles.toolbarDivider} />}
        <ActionButton
          look={{ icon: <icons.ChevronUp />, label: texts.cancelFilters }}
          variant="secondary"
          placement="tool"
          onClick={onCancel}
        />
        <button type="button" className={styles.applyButton} data-with-icon="" onClick={apply}>
          <icons.Check />
          {texts.applyFilters}
        </button>
      </div>
    </section>
  );
}
