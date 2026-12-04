import { useState } from 'react';

import type { SelectionMode } from '../../api/index.js';
import type { TableAction } from '../../api/react/index.js';
import type { ActionInput } from '../actions.js';
import { contextMenuItems, groupContextMenuItems } from '../actions.js';
import type { RowGroupEntry } from '../grouping.js';

export type { ContextTarget };
export { useContextMenu };

// What a context menu is opened on: a data row (or its detail row), or a group header, by its key.
type ContextTarget = { type: 'row' | 'group'; key: string };

type ContextMenuParams<Row> = {
  actions: readonly ActionInput<Row>[];
  mode: SelectionMode;
  rows: readonly Row[];
  keyOf: (row: Row) => string;
  rowGroups: readonly RowGroupEntry<Row>[] | undefined;
  // The key of the row in edit mode: it has no context menu.
  editKey: string | undefined;
  selectedRows: readonly Row[];
  isSelected: (key: string) => boolean;
  selectOnly: (key: string) => void;
};

// The context menu of a row or a group header: what it shows, and the rows or the group its actions get.
function useContextMenu<Row>(params: ContextMenuParams<Row>) {
  const { actions, mode, rows, keyOf, rowGroups, editKey, selectedRows, isSelected, selectOnly } = params;
  // Of a row: the row it was opened on, and the rows its multi-row actions get. Of a group header: its group.
  const [contextRows, setContextRows] = useState<{ row: Row; rows: readonly Row[] }>();
  const [contextGroup, setContextGroup] = useState<RowGroupEntry<Row>>();
  const groupOf = (key: string) => rowGroups?.find((group) => group.key === key);
  const rowOf = (key: string) => rows.find((candidate) => keyOf(candidate) === key);

  // Whether a context menu can open on this target (else the browser's own menu opens).
  const hasContextMenu = (target: ContextTarget): boolean =>
    target.type === 'group'
      ? groupOf(target.key) !== undefined && groupContextMenuItems(actions).length > 0
      : target.key !== editKey && contextMenuItems(actions, mode, true, rowOf(target.key)).length > 0;

  // Called when the context menu is about to open on a row or a group header. On a row, like a file manager: a row that
  // is not selected becomes the only selected one; on a selected row the selection stays. False when there is nothing
  // to show.
  const prepareContextMenu = (target: ContextTarget): boolean => {
    if (target.type === 'group') {
      const group = groupOf(target.key);

      setContextRows(undefined);
      setContextGroup(group);

      return group !== undefined;
    }

    const { key } = target;
    const row = rowOf(key);

    setContextGroup(undefined);

    if (row === undefined || !hasContextMenu(target)) {
      return false;
    }

    const inSelection = isSelected(key);

    if (mode !== 'none' && !inSelection) {
      selectOnly(key);
    }

    setContextRows({ row, rows: mode !== 'multi' ? [] : inSelection ? selectedRows : [row] });

    return true;
  };

  const invokeFromContextMenu = (action: TableAction<Row>) => {
    if (action.type === 'group') {
      if (contextGroup !== undefined) {
        action.onClick(contextGroup);
      }

      return;
    }

    if (contextRows === undefined) {
      return;
    }

    switch (action.type) {
      case 'general':
        action.onClick();
        break;
      case 'singleRow':
        action.onClick(contextRows.row);
        break;
      case 'multiRow':
        action.onClick(contextRows.rows);
    }
  };

  return {
    hasContextMenu,
    // With several selected rows (a right-click on one of them), the menu is about all of them: no single-row actions.
    contextActions: contextGroup !== undefined
      ? groupContextMenuItems(actions)
      : contextMenuItems(actions, mode, contextRows === undefined || contextRows.rows.length <= 1, contextRows?.row),
    prepareContextMenu,
    invokeFromContextMenu,
  };
}
