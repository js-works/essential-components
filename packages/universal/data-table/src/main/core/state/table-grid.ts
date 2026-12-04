import type { SelectionMode } from '../../api/index.js';
import type { Layout } from '../layout.js';
import type { ColumnWidths } from './use-column-widths.js';

export type { MetaColumn };
export { gridOf };

type MetaColumn = 'handle' | 'selection' | 'details';

type GridParams<Row> = {
  reorderable: boolean;
  selection: SelectionMode;
  hasDetails: boolean;
  hasActionColumn: boolean;
  layout: Layout<Row>;
  columnWidths: ColumnWidths;
};

// The grid of the table: the meta columns (the drag handle, selection, details toggle) come first, then the columns,
// then the action column. The handle column is there whenever the table is reorderable (also while its handles are
// hidden), so the columns do not jump. Only multi selection has a column (checkboxes); single selection is the
// highlighted row, without a control. The column numbers are 1-based (`grid-column`).
function gridOf<Row>({ reorderable, selection, hasDetails, hasActionColumn, layout, columnWidths }: GridParams<Row>) {
  const hasHandleColumn = reorderable;
  const hasSelectionColumn = selection === 'multi';
  const metaColumns = [
    ...(hasHandleColumn ? ['handle' as const] : []),
    ...(hasSelectionColumn ? ['selection' as const] : []),
    ...(hasDetails ? ['details' as const] : []),
  ];
  const selectionColumn = hasHandleColumn ? 2 : 1;
  // The tracks before the first data column.
  const leafTrackStart = metaColumns.length;
  const firstLeafColumn = leafTrackStart + 1;

  const tracks = [
    ...metaColumns.map(() => 'max-content'),
    // A number is a share of the free width (`fr`), a string a CSS length of its own (a fixed track, e.g. `3rem`); a
    // column the user resized has its width in pixels (see `ColumnWidths`).
    ...layout.leaves.map(({ column }) => {
      const set = columnWidths[column.key];

      return set !== undefined
        ? set.grow ? `minmax(${set.px}px, ${set.px}fr)` : `${set.px}px`
        : typeof column.width === 'string'
        ? column.width
        : `minmax(0, ${column.width ?? 1}fr)`;
    }),
    ...(hasActionColumn ? ['max-content'] : []),
  ];

  return {
    hasHandleColumn,
    hasSelectionColumn,
    handleColumn: 1,
    selectionColumn,
    detailsColumn: selectionColumn + (hasSelectionColumn ? 1 : 0),
    firstLeafColumn,
    actionColumn: firstLeafColumn + layout.leaves.length,
    leafTrackStart,
    tracks,
    headerRows: layout.groups.length > 0 ? 2 : 1,
    // The `data-meta` of a meta cell: which outer edges of the meta columns it has (`first`, `last`, both, or none).
    metaEdges: (column: MetaColumn) =>
      [column === metaColumns[0] ? 'first' : '', column === metaColumns.at(-1) ? 'last' : ''].filter(Boolean).join(' '),
  };
}
