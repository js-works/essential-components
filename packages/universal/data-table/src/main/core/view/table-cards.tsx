import type { ReactElement } from 'react';
import { Fragment } from 'react';

import type { RowGroupEntry } from '../grouping.js';
import { flag, formatValue, hasContent } from '../utils.js';
import { ActionList } from './actions.js';
import * as classes from './classes.js';
import type { TableParts } from './table-parts.js';
import { cellContent, groupToggleOf, rowHandlersOf } from './table-parts.js';
import { Checkbox, ChevronButton } from './widgets/index.js';

export { TableCards };

type TableCardsProps<Row> = {
  parts: TableParts<Row>;
};

// The rows as cards (a narrow table): a new row's form, then the group headers and the cards.
function TableCards<Row>({ parts }: TableCardsProps<Row>) {
  const { nav, renderEditForm } = parts;
  const { texts, layout, rows } = nav;
  const rowHandlers = (row: Row, key: string) => rowHandlersOf(nav, row, key);
  const groupToggle = (group: RowGroupEntry<Row>) => groupToggleOf(parts, group);

  // A narrow table (see `CARDS_BELOW`): each row is a card instead of a grid row. On top a bar with the
  // selection (its free space is a click on the checkbox, like the selection cell), the details toggle and the
  // row actions; then one line per shown column, its header as the label and its content as in a cell; the row details
  // at the end. The same row click, double click, context menu and selection as a grid row (the card is the row: the
  // label, the value and the bar are its direct children, so their free space selects). The edited row is its form.
  const renderCard = (row: Row, index: number): ReactElement => {
    const key = nav.keyOf(row);
    const edit = nav.edit?.key === key ? nav.edit : undefined;

    if (edit !== undefined) {
      return renderEditForm(edit);
    }

    const selected = nav.isSelected(key);
    const detail = nav.details[index];
    const expandable = hasContent(detail);
    const expanded = expandable && nav.isExpanded(key);

    return (
      <div
        role="listitem"
        className={classes.card}
        data-row-key={key}
        data-selected={flag(selected)}
        inert={nav.blocked}
        data-blocked={flag(nav.edit !== undefined)}
        {...rowHandlers(row, key)}
      >
        {(nav.hasSelectionColumn || nav.hasDetails || nav.hasActionColumn) && (
          <div className={classes.cardBar}>
            {nav.hasSelectionColumn && (
              <span
                className={classes.cardSelect}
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
              </span>
            )}
            {expandable && (
              <ChevronButton
                label={expanded ? texts.collapseDetails : texts.expandDetails}
                expanded={expanded}
                onClick={() => nav.toggleDetails(key)}
              />
            )}
            {nav.hasActionColumn && (
              <div className={classes.cardActions} data-row-actions>
                <ActionList
                  items={nav.rowActionsFor(row)}
                  placement="row"
                  rowActionLook={nav.rowActionLook}
                  invoke={(action) => nav.invokeForRow(row, action)}
                />
              </div>
            )}
          </div>
        )}
        {layout.leaves.map(({ column }) => (
          <Fragment key={column.key}>
            <span className={classes.cardLabel}>{column.header}</span>
            <div className={classes.cardValue} data-wrap={flag(column.wrap === true)}>
              {cellContent(column.render ? column.render(row) : formatValue(row[column.key]))}
            </div>
          </Fragment>
        ))}
        {expanded && <div className={classes.cardDetail} data-detail>{cellContent(detail)}</div>}
      </div>
    );
  };

  // A group header between the cards: its checkbox (`selectableGroups`), the toggle, its group actions.
  const renderCardGroup = (group: RowGroupEntry<Row>): ReactElement => {
    const selectedState = nav.groupSelection(group);

    return (
      <div role="listitem" className={classes.cardGroup} data-group-key={group.key} inert={nav.blocked}>
        {nav.selectableGroups && group.rows.length > 0 && (
          <Checkbox
            label={selectedState === 'all' ? texts.deselectGroup : texts.selectGroup}
            checked={selectedState === 'all'}
            indeterminate={selectedState === 'some'}
            onChange={(checked) => nav.selectGroup(group, checked)}
          />
        )}
        {groupToggle(group)}
        {nav.groupActions.length > 0 && (
          <div className={classes.cardActions}>
            <ActionList
              items={nav.groupActions}
              placement="row"
              rowActionLook={nav.rowActionLook}
              invoke={(action) => nav.invokeForGroup(group, action)}
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {nav.edit?.isNew === true && <Fragment key={nav.edit.key}>{renderEditForm(nav.edit)}</Fragment>}
      {nav.lines.map((line) => {
        if (line.type === 'group') {
          return line.group === undefined
            ? null
            : (
              <Fragment key={`group:${line.group.key}:${line.segment}`}>
                {renderCardGroup(line.group)}
              </Fragment>
            );
        }

        const row = rows[line.index];

        return row === undefined
          ? null
          : <Fragment key={nav.keyOf(row)}>{renderCard(row, line.index)}</Fragment>;
      })}
    </>
  );
}
