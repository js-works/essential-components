import { useState } from 'react';

import type { Layout } from '../layout.js';
import { MAX_OPTIMAL_COLUMN_WIDTH, MIN_COLUMN_WIDTH } from '../utils.js';

export type { ColumnWidths };
export { useColumnWidths };

// The widths set by the user, by column key. A dragged column is fixed; an optimized one (`grow`) is at least as wide
// as its content and shares the free width with the other optimized ones, in proportion to its width, so the table
// keeps filling its view.
type ColumnWidths = Readonly<Record<string, { px: number; grow: boolean }>>;

type ColumnWidthsParams<Row> = {
  // The shown columns.
  layout: Layout<Row>;
  // The table's element, to measure.
  tableOf: () => HTMLElement | null;
  headerId: (key: string) => string;
};

// The column widths set by dragging or by "Optimize": not kept after a remount, like the hidden columns.
function useColumnWidths<Row>({ layout, tableOf, headerId }: ColumnWidthsParams<Row>) {
  const [columnWidths, setColumnWidths] = useState<ColumnWidths>({});

  // The header cell of every shown column, with its column.
  const headersOf = (table: HTMLElement) =>
    layout.leaves.flatMap(({ column }) => {
      const header = table.querySelector<HTMLElement>(`[id="${headerId(column.key)}"]`);

      return header === null ? [] : [{ column, width: header.getBoundingClientRect().width }];
    });

  return {
    columnWidths,
    resizeColumn: (key: string, width: number | undefined) =>
      setColumnWidths(({ [key]: _old, ...rest }) =>
        width === undefined ? rest : { ...rest, [key]: { px: width, grow: false } }
      ),
    // Fixes the columns that have no width of their own yet at what they are now (pixels), when a drag starts: the
    // others are `fr` tracks, which would share out the free width again with every step and change with the dragged
    // column. So only the dragged column changes (the table may become wider than its view).
    freezeColumns: () => {
      const table = tableOf();

      if (table === null) {
        return;
      }

      const widths = headersOf(table)
        .filter(({ column }) => columnWidths[column.key] === undefined)
        .map(({ column, width }) => [column.key, { px: Math.round(width), grow: false }] as const);

      setColumnWidths((current) => ({ ...Object.fromEntries(widths), ...current }));
    },
    resetColumnWidths: () => setColumnWidths({}),
    hasResizedColumns: Object.keys(columnWidths).length > 0,
    // Sets every resizable column to the width its content needs now: the table is laid out once with `max-content`
    // tracks for them (the rows of the page, the headers; `tracks` from `leafTrackStart` on are the shown columns'),
    // the header cells' widths are read, and the table goes back before anything is painted. Capped (a column with long
    // texts would take the whole table), and not narrower than a column can be made by hand. The columns then grow to
    // fill the view.
    optimizeColumnWidths: (tracks: readonly string[], leafTrackStart: number) => {
      const table = tableOf();

      if (table === null) {
        return;
      }

      const saved = table.style.gridTemplateColumns;
      const leafCount = layout.leaves.length;

      table.style.gridTemplateColumns = tracks.map((track, index) =>
        index >= leafTrackStart && index < leafTrackStart + leafCount ? 'max-content' : track
      ).join(' ');

      const widths = headersOf(table)
        .filter(({ column }) => column.resizable !== false)
        .map(({ column, width }) => {
          const px = Math.round(Math.min(MAX_OPTIMAL_COLUMN_WIDTH, Math.max(MIN_COLUMN_WIDTH, width)));

          return [column.key, { px, grow: true }] as const;
        });

      table.style.gridTemplateColumns = saved;
      setColumnWidths((current) => ({ ...current, ...Object.fromEntries(widths) }));
    },
  };
}
