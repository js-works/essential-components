import type { CSSProperties, KeyboardEvent, MouseEvent, ReactElement, ReactNode } from 'react';

import type { DataTableProps } from '../../api/react/index.js';
import type { RowGroupEntry } from '../grouping.js';
import { useScrollEdges, useStickyOffsets } from '../hooks.js';
import type { RowEdit } from '../state/use-row-edit.js';
import type { DataTableState } from '../use-data-table.js';
import { flag, suppressesTextSelection, suppressesWordSelection } from '../utils.js';
import * as classes from './classes.js';
import { icons } from './icons.js';
import type { RowDrag } from './row-drag.js';

export type { StickyColumn, TableParts };
export { cellContent, groupToggleOf, rowHandlersOf, useStickyColumns };

type StickyColumn = 'handle' | 'selection' | 'details' | 'action';

// What the parts of the view (the header, the lines, the cards) share: the table's state, the row drag, the fixed
// columns, the app's `renderGroup`, and the edit form.
type TableParts<Row> = {
  nav: DataTableState<Row>;
  drag: RowDrag;
  sticky: ReturnType<typeof useStickyColumns>;
  renderGroup: DataTableProps<Row>['renderGroup'];
  renderEditForm: (edit: RowEdit<Row>) => ReactElement;
};

function useStickyColumns<Row>(nav: DataTableState<Row>) {
  // The fixed columns: the control columns (handle, selection, details) stay at the start while the table is
  // scrolled sideways, the action column at the end. A start column's offset is the width of those before it.
  const startColumns = (['handle', 'selection', 'details'] as const).filter((column) =>
    column === 'handle' ? nav.hasHandleColumn : column === 'selection' ? nav.hasSelectionColumn : nav.hasDetails
  );
  const startOffsets = useStickyOffsets(nav.headerElement, startColumns.length);
  const scrollEdges = useScrollEdges(nav.scroller);
  const stickyAttributes = (column: StickyColumn) =>
    column === 'action'
      ? { 'data-sticky': 'end' }
      : {
        'data-sticky': 'start',
        'data-sticky-edge': flag(column === startColumns[startColumns.length - 1]),
      };
  const stickyStyle = (column: StickyColumn, style?: CSSProperties) =>
    column === 'action' ? style : { ...style, insetInlineStart: startOffsets[startColumns.indexOf(column)] ?? 0 };

  return { scrollEdges, stickyAttributes, stickyStyle };
}

// A data row and its detail row are one unit: both select from their free space, and both suppress the text
// selection that shift + mouse down would otherwise start.
function rowHandlersOf<Row>(nav: DataTableState<Row>, row: Row, key: string) {
  const { selection } = nav;

  return {
    onClick: selection === 'none' ? undefined : (event: MouseEvent<HTMLElement>) => nav.clickRow(event, key),
    // Single selection has no control: the row itself is focusable. Space selects it, the arrows move to the previous
    // or next row and select it. Keys inside a cell (an input, a button, a menu) are theirs.
    tabIndex: selection === 'single' ? 0 : undefined,
    onKeyDown: selection === 'single'
      ? (event: KeyboardEvent<HTMLElement>) => {
        if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) {
          return;
        }

        const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;

        if (event.key === ' ') {
          event.preventDefault();
          nav.selectOnly(key);
        } else if (step !== 0) {
          const rows = [
            ...event.currentTarget.parentElement?.querySelectorAll<HTMLElement>('[role="row"][data-row-key]') ?? [],
          ];
          const next = rows[rows.indexOf(event.currentTarget) + step];

          if (next !== undefined) {
            event.preventDefault();
            next.focus();
            nav.selectOnly(next.dataset.rowKey ?? '');
          }
        }
      }
      : undefined,
    onDoubleClick: nav.hasDefaultAction
      ? (event: MouseEvent<HTMLElement>) => nav.doubleClickRow(event, row)
      : undefined,
    // Shift + mouse down would select the text between the last click and this one, and the second mouse down of a
    // double click would select a word. Neither is wanted where the gesture already means something else.
    onMouseDown: selection === 'multi' || nav.hasDefaultAction
      ? (event: MouseEvent<HTMLElement>) => {
        const range = selection === 'multi' && suppressesTextSelection(event);
        const word = nav.hasDefaultAction && suppressesWordSelection(event);

        if (range || word) {
          event.preventDefault();
        }
      }
      : undefined,
  };
}

// Plain text gets an element of its own (`data-cell-text`): a click on it counts like one on the free space of the
// cell (see `isRowTarget`), and its cursor follows the cell's. Whatever a custom `render` or `renderDetail` returns
// is its own target.
function cellContent(content: ReactNode): ReactNode {
  return (
    typeof content === 'string' || typeof content === 'number'
      ? <span className={classes.cellText} data-cell-text>{content}</span>
      : content
  );
}

// The button of a group header that collapses and expands it: a caret and the group's content (`renderGroup`, else its
// key and the number of its rows). In the grid and in the cards alike.
function groupToggleOf<Row>(parts: TableParts<Row>, group: RowGroupEntry<Row>): ReactElement {
  const { nav, renderGroup } = parts;
  const { texts } = nav;
  const collapsed = nav.isGroupCollapsed(group.key);
  const shown = group.rows.length;

  return (
    <button
      type="button"
      className={classes.groupToggle}
      aria-expanded={!collapsed}
      onClick={() => nav.toggleGroup(group.key)}
    >
      {/* A filled caret, not the chevron of the row details: a group hides or shows rows, not a row's content. */}
      <span className={classes.chevron} data-expanded={flag(!collapsed)}>
        <icons.CaretRight />
      </span>
      {renderGroup !== undefined ? renderGroup(group) : (
        <>
          <span className={classes.groupLabel}>{group.key === '' ? texts.emptyGroup : group.key}</span>
          <span className={classes.groupCount}>
            {group.total === undefined || group.total === shown
              ? texts.groupCount({ count: group.total ?? shown })
              : texts.groupPartial({ shown, total: group.total })}
          </span>
        </>
      )}
    </button>
  );
}
