import type { HTMLAttributes, ReactElement, ReactNode } from 'react';
import { Fragment } from 'react';

import type { RowGroupEntry } from '../grouping.js';
import { flag, formatValue, hasContent } from '../utils.js';
import { ActionList } from './actions.js';
import * as classes from './classes.js';
import { icons } from './icons.js';
import type { TableParts } from './table-parts.js';
import { cellContent, groupToggleOf, rowHandlersOf } from './table-parts.js';
import { Checkbox, ChevronButton } from './widgets/index.js';

export { TableLines };

type TableLinesProps<Row> = {
  parts: TableParts<Row>;
};

// The lines of the grid below the header: a new row's form, then the group headers and the rows (each with its detail
// row and, while edited, its form).
function TableLines<Row>({ parts }: TableLinesProps<Row>) {
  const { nav, drag, sticky, renderEditForm } = parts;
  const { texts, layout, rows, selection } = nav;
  const { stickyAttributes, stickyStyle } = sticky;
  const rowHandlers = (row: Row, key: string) => rowHandlersOf(nav, row, key);
  const groupToggle = (group: RowGroupEntry<Row>) => groupToggleOf(parts, group);

  // The header row of a group (the line `line`), over the whole width: a checkbox for its rows (`selectableGroups`,
  // with multi selection; none for an empty group), then a button that collapses and expands the group, with a chevron
  // and the group's content (without the checkbox, it starts in the first column):
  // `renderGroup`, else its key and the number of its rows (of the source's total, when it gives one and the page
  // shows only a part of the group). The group actions at its end, in the action column. During a drag it slides aside like a row.
  const renderGroupRow = (group: RowGroupEntry<Row>, line: number): ReactElement => {
    const selectedState = nav.groupSelection(group);
    const shown = group.rows.length;
    // With the checkbox (`selectableGroups`, only with multi selection), the toggle starts after the selection column;
    // without it, in the first column, so the caret and the name are not pushed to the right by an empty cell.
    const withCheckbox = nav.selectableGroups;
    const look = drag.lookOf(line);
    const withActions = nav.groupActions.length > 0;

    return (
      <div
        role="row"
        className={classes.groupRow}
        data-line={line}
        data-group-key={group.key}
        inert={nav.blocked}
        data-blocked={flag(nav.edit !== undefined)}
      >
        {
          /* With a checkbox, the band starts in the selection column: an empty band cell in the handle column before
        it, so the band runs through from the left edge. */
        }
        {withCheckbox && nav.hasHandleColumn && (
          <div
            role="presentation"
            className={classes.groupCell}
            data-drag={look.state}
            style={{ ...look.style, gridColumn: nav.handleColumn }}
            data-meta={nav.metaEdges('handle')}
          />
        )}
        {withCheckbox && (
          <div
            role="cell"
            className={classes.groupCell}
            data-drag={look.state}
            style={{ ...look.style, gridColumn: nav.selectionColumn }}
            data-meta={nav.metaEdges('selection')}
          >
            {shown > 0 && (
              <Checkbox
                label={selectedState === 'all' ? texts.deselectGroup : texts.selectGroup}
                checked={selectedState === 'all'}
                indeterminate={selectedState === 'some'}
                onChange={(checked) => nav.selectGroup(group, checked)}
              />
            )}
          </div>
        )}
        <div
          role="cell"
          className={classes.groupCell}
          data-drag={look.state}
          style={{
            ...look.style,
            gridColumn: `${withCheckbox ? nav.selectionColumn + 1 : 1} / ${withActions ? nav.actionColumn : -1}`,
          }}
        >
          {groupToggle(group)}
        </div>
        {withActions && (
          <div
            role="cell"
            className={classes.groupCell}
            data-drag={look.state}
            style={{ ...look.style, gridColumn: nav.actionColumn }}
          >
            <div className={classes.rowActions}>
              <ActionList
                items={nav.groupActions}
                placement="row"
                rowActionLook={nav.rowActionLook}
                invoke={(action) => nav.invokeForGroup(group, action)}
              />
            </div>
          </div>
        )}
      </div>
    );
  };

  // The cells of the data columns of a row: its `render`, else its value as text.
  const renderDataCells = (shown: Row, mark: HTMLAttributes<HTMLDivElement>): ReactNode =>
    layout.leaves.map(({ column }) => (
      <div
        key={column.key}
        role="cell"
        className={classes.cell}
        {...mark}
        data-align={column.align}
        data-wrap={flag(column.wrap === true)}
      >
        {cellContent(column.render ? column.render(shown) : formatValue(shown[column.key]))}
      </div>
    ));

  return (
    <>
      {/* A new row (`addRow`) is only its form, at the top of the rows. */}
      {nav.edit?.isNew === true && <Fragment key={nav.edit.key}>{renderEditForm(nav.edit)}</Fragment>}
      {nav.lines.map((line, lineIndex) => {
        // The lines: group headers and rows (the rows of a collapsed group are left out). The stripes
        // start again in every group, and in every run of rows without a group.
        if (line.type === 'group') {
          return line.group === undefined
            ? null
            : (
              <Fragment key={`group:${line.group.key}:${line.segment}`}>
                {renderGroupRow(line.group, lineIndex)}
              </Fragment>
            );
        }

        const { index } = line;

        if (index >= rows.length) {
          return null;
        }

        const row = rows[index] as Row;

        const key = nav.keyOf(row);
        const stripeIndex = line.local;
        const selected = nav.isSelected(key);
        const detail = nav.details[index];
        const expandable = hasContent(detail);
        const expanded = expandable && nav.isExpanded(key);
        // Every cell of the row and of its detail row: selected, and during a drag lifted and moved
        // with the pointer, or moved aside to make room (the transform).
        const look = drag.lookOf(lineIndex);
        const mark = {
          'data-selected': flag(selected),
          'data-drag': look.state,
          style: look.style,
        };
        // In edit mode, the edit form follows the row (after its detail row) and takes its place: the
        // row folds up (see above). While a row is edited, every row is blocked (the form is not); the
        // others are faded.
        const edit = nav.edit?.key === key ? nav.edit : undefined;
        const otherEdited = nav.edit !== undefined && edit === undefined;
        const rowInert = nav.blocked;

        return (
          <Fragment key={key}>
            <div
              role="row"
              className={classes.dataRow}
              data-row-key={key}
              data-line={lineIndex}
              inert={rowInert}
              data-blocked={flag(otherEdited)}
              data-editing={flag(edit !== undefined)}
              data-stripe={flag(nav.striped && stripeIndex % 2 === 0)}
              aria-selected={selection !== 'none' ? selected : undefined}
              {...rowHandlers(row, key)}
            >
              {
                /* The drag handle cell is a control cell (clicking it never selects). Its handle is only
                          there while rows can be moved (no search, no filters); the cell stays, so nothing shifts. */
              }
              {nav.hasHandleColumn && (
                <div
                  role="cell"
                  className={classes.cell}
                  {...mark}
                  style={stickyStyle('handle', mark.style)}
                  {...stickyAttributes('handle')}
                  data-meta={nav.metaEdges('handle')}
                  data-control
                >
                  {nav.reorderable && (
                    <button
                      type="button"
                      className={classes.dragHandle}
                      aria-label={texts.moveRow}
                      aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"
                      inert={!nav.canReorder}
                      data-inactive={flag(!nav.canReorder)}
                      {...drag.handleProps(lineIndex)}
                    >
                      <icons.Grip />
                    </button>
                  )}
                </div>
              )}
              {
                /* The free space of the selection cell is a click on its checkbox (a few pixels
                          beside it still hit), with Shift for a range. The details toggle cell is not a control cell:
                          clicking its free space selects the row, like a data cell. The checkbox and the chevron
                          inside are their own targets, so each still does its own job exactly once. */
              }
              {nav.hasSelectionColumn && (
                <div
                  role="cell"
                  className={classes.cell}
                  {...mark}
                  style={stickyStyle('selection', mark.style)}
                  {...stickyAttributes('selection')}
                  data-meta={nav.metaEdges('selection')}
                  data-select
                  onClick={(event) => {
                    if (event.target !== event.currentTarget) {
                      return;
                    }

                    nav.selectByClick(key, event.shiftKey);
                  }}
                >
                  <Checkbox
                    label={selected ? texts.deselectRow : texts.selectRow}
                    checked={selected}
                    onChange={(_, shift) => nav.selectByClick(key, shift)}
                  />
                </div>
              )}
              {nav.hasDetails && (
                <div
                  role="cell"
                  className={classes.cell}
                  {...mark}
                  style={stickyStyle('details', mark.style)}
                  {...stickyAttributes('details')}
                  data-meta={nav.metaEdges('details')}
                >
                  {expandable && (
                    <ChevronButton
                      label={expanded ? texts.collapseDetails : texts.expandDetails}
                      expanded={expanded}
                      onClick={() => nav.toggleDetails(key)}
                    />
                  )}
                </div>
              )}
              {renderDataCells(row, mark)}
              {nav.hasActionColumn && (
                <div
                  role="cell"
                  className={classes.cell}
                  {...mark}
                  style={stickyStyle('action', mark.style)}
                  {...stickyAttributes('action')}
                  data-divider="start"
                  data-control
                >
                  <div className={classes.rowActions} data-row-actions>
                    <ActionList
                      items={nav.rowActionsFor(row)}
                      placement="row"
                      rowActionLook={nav.rowActionLook}
                      invoke={(action) => nav.invokeForRow(row, action)}
                    />
                  </div>
                </div>
              )}
            </div>
            {expanded && (
              <div
                role="row"
                className={classes.detailRow}
                data-row-key={key}
                data-line={lineIndex}
                inert={rowInert}
                data-blocked={flag(otherEdited)}
                {...rowHandlers(row, key)}
              >
                {nav.hasHandleColumn && (
                  <div
                    role="presentation"
                    className={classes.cell}
                    {...mark}
                    data-meta={nav.metaEdges('handle')}
                  />
                )}
                {nav.hasSelectionColumn && (
                  <div
                    role="presentation"
                    className={classes.cell}
                    {...mark}
                    data-meta={nav.metaEdges('selection')}
                  />
                )}
                {nav.hasDetails && (
                  <div
                    role="presentation"
                    className={classes.cell}
                    {...mark}
                    data-meta={nav.metaEdges('details')}
                  />
                )}
                <div
                  role="cell"
                  className={classes.detailCell}
                  data-detail
                  {...mark}
                  style={{
                    ...look.style,
                    gridColumn: nav.columnSpan(nav.firstLeafColumn, layout.leaves.length),
                  }}
                >
                  {cellContent(detail)}
                </div>
                {nav.hasActionColumn && (
                  <div
                    role="presentation"
                    className={classes.cell}
                    {...mark}
                    data-divider="start"
                  />
                )}
              </div>
            )}
            {edit !== undefined && renderEditForm(edit)}
          </Fragment>
        );
      })}
    </>
  );
}
