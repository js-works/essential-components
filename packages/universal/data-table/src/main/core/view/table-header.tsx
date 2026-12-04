import { flag } from '../utils.js';
import * as classes from './classes.js';
import { ColumnResizer } from './column-resizer.js';
import type { TableParts } from './table-parts.js';
import { Checkbox, ChevronButton, SortButton } from './widgets/index.js';

export { TableHeader };

type TableHeaderProps<Row> = {
  parts: TableParts<Row>;
};

// The header row of the grid: the meta columns' headers (select all, expand all details), the column groups, the
// columns' headers (sorting, resizing), the action column's.
function TableHeader<Row>({ parts }: TableHeaderProps<Row>) {
  const { nav, sticky } = parts;
  const { texts, layout, sort, rows } = nav;
  const { stickyAttributes, stickyStyle } = sticky;

  return (
    <div
      role="row"
      ref={nav.headerRef}
      data-groups={flag(nav.headerRows === 2)}
      className={classes.headerRow}
    >
      {nav.hasHandleColumn && (
        <div
          role="columnheader"
          className={classes.headerTall}
          style={stickyStyle('handle', {
            gridColumn: nav.handleColumn,
            gridRow: nav.headerRowSpan,
          })}
          {...stickyAttributes('handle')}
          data-meta={nav.metaEdges('handle')}
        />
      )}
      {nav.hasSelectionColumn && (
        <div
          role="columnheader"
          inert={nav.blocked}
          className={classes.headerTall}
          style={stickyStyle('selection', {
            gridColumn: nav.selectionColumn,
            gridRow: nav.headerRowSpan,
          })}
          {...stickyAttributes('selection')}
          data-meta={nav.metaEdges('selection')}
          data-select={flag(rows.length > 0)}
          onClick={(event) => {
            // The free space of the cell is a click on the select-all checkbox.
            if (event.target === event.currentTarget && rows.length > 0) {
              nav.selectAll(!nav.allSelected);
            }
          }}
        >
          <Checkbox
            label={nav.allSelected ? texts.deselectAll : texts.selectAll}
            disabled={rows.length === 0}
            checked={nav.allSelected}
            indeterminate={nav.someSelected}
            onChange={(checked) => nav.selectAll(checked)}
          />
        </div>
      )}
      {nav.hasDetails && (
        <div
          role="columnheader"
          inert={nav.blocked}
          className={classes.headerTall}
          style={stickyStyle('details', {
            gridColumn: nav.detailsColumn,
            gridRow: nav.headerRowSpan,
          })}
          {...stickyAttributes('details')}
          data-meta={nav.metaEdges('details')}
        >
          <ChevronButton
            label={nav.allDetailsExpanded ? texts.collapseAllDetails : texts.expandAllDetails}
            expanded={nav.allDetailsExpanded}
            onClick={nav.toggleAllDetails}
          />
        </div>
      )}
      {layout.groups.map((group) => (
        <div
          key={group.start}
          role="columnheader"
          inert={nav.blocked}
          className={classes.groupHeader}
          style={{ gridColumn: nav.columnSpan(nav.firstLeafColumn + group.start, group.span) }}
        >
          <div className={classes.groupTitle}>{group.header}</div>
        </div>
      ))}
      {nav.headerRows === 2
        && layout.leaves.map(({ column, grouped }, index) =>
          grouped
            ? null
            : (
              <div
                key={`filler-${column.key}`}
                role="presentation"
                className={classes.headerFiller}
                style={{ gridColumn: nav.firstLeafColumn + index }}
              />
            )
        )}
      {layout.leaves.map(({ column }, index) => {
        // A table whose rows are moved has no column sorting.
        const sortable = column.sortable === true && !nav.reorderable;
        const resizable = column.resizable !== false;

        return (
          <div
            key={column.key}
            role="columnheader"
            inert={nav.blocked}
            id={nav.headerId(column.key)}
            aria-sort={sortable ? nav.ariaSort(column.key) : undefined}
            data-align={column.align}
            data-sortable={flag(sortable)}
            data-resizable={flag(resizable)}
            data-sorted={flag(sort?.key === column.key)}
            onClick={sortable ? () => nav.sortBy(column.key) : undefined}
            className={nav.headerRows === 2 ? classes.headerSub : classes.headerTall}
            style={{ gridColumn: nav.firstLeafColumn + index }}
          >
            {sortable
              ? (
                <SortButton
                  tip={sort?.key === column.key && sort.direction === 'asc'
                    ? texts.sortDesc
                    : texts.sortAsc}
                  header={column.header}
                  direction={sort?.key === column.key ? sort.direction : undefined}
                />
              )
              : <span className={classes.headerText}>{column.header}</span>}
            {resizable && (
              <ColumnResizer
                onStart={nav.freezeColumns}
                onResize={(width) => nav.resizeColumn(column.key, width)}
              />
            )}
          </div>
        );
      })}
      {nav.hasActionColumn && (
        <div
          role="columnheader"
          inert={nav.blocked}
          className={classes.headerTall}
          style={stickyStyle('action', {
            gridColumn: nav.actionColumn,
            gridRow: nav.headerRowSpan,
          })}
          {...stickyAttributes('action')}
        />
      )}
    </div>
  );
}
