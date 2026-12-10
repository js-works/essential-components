import type { KeyboardEvent, MouseEvent } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';

import type { SelectionMode } from '../../api/index.js';
import type { ActionInput } from '../actions.js';
import { defaultActionOf } from '../actions.js';
import { isPlainRowClick, isPlainRowDoubleClick, isTextEditingTarget } from '../utils.js';

export type { RowSelection };
export { useRowSelection };

// The selected rows by their key, with their row objects.
type RowSelection<Row> = ReadonlyMap<string, Row>;

type RowSelectionParams<Row> = {
  mode: SelectionMode;
  // The rows of the page, in the order shown.
  rows: readonly Row[];
  // The rows of the last load: newer objects of selected rows are taken over.
  loadedRows: readonly Row[];
  rowKey: keyof Row & string;
  keyOf: (row: Row) => string;
  actions: readonly ActionInput<Row>[];
};

// The selection of the page's rows: by click (like a file manager), Shift + click (a range from the anchor row),
// Ctrl/Cmd + click, the checkboxes (a row, a group, the page), and Escape.
function useRowSelection<Row>({ mode, rows, loadedRows, rowKey, keyOf, actions }: RowSelectionParams<Row>) {
  const [selected, setSelected] = useState<RowSelection<Row>>(() => new Map());
  const anchorRef = useRef<string | undefined>(undefined);
  // The selected rows (all of the current page), in the order they were selected. The same array until the selection
  // changes: the selection hook of a controller relies on that.
  const selectedRows = useMemo(() => [...selected.values()], [selected]);
  const pageKeys = rows.map(keyOf);
  const pageSelectedCount = pageKeys.filter((key) => selected.has(key)).length;

  // A new load may bring newer objects of selected rows: the selection takes them over.
  useEffect(() => {
    setSelected((current) => {
      const updates = loadedRows
        .map((row) => [String(row[rowKey]), row] as const)
        .filter(([key, row]) => current.has(key) && current.get(key) !== row);

      return updates.length === 0 ? current : withRows(current, updates);
    });
  }, [loadedRows, rowKey]);

  const clearSelection = () => {
    anchorRef.current = undefined;
    setSelected(new Map());
  };

  // Multi mode: toggles the row, or with shift changes the range from the anchor row to this row (like Gmail).
  const selectByClick = (key: string, shift: boolean) => {
    const anchor = anchorRef.current;
    const anchorIndex = anchor === undefined ? -1 : pageKeys.indexOf(anchor);
    const rowOf = (candidate: string) => rows[pageKeys.indexOf(candidate)];

    anchorRef.current = key;

    if (shift && anchor !== undefined && anchor !== key && anchorIndex !== -1) {
      const included = selected.has(anchor);
      const clickedIndex = pageKeys.indexOf(key);
      const range = pageKeys.slice(Math.min(anchorIndex, clickedIndex), Math.max(anchorIndex, clickedIndex) + 1);

      setSelected(
        withRows(selected, range.map((rangeKey) => [rangeKey, included ? rowOf(rangeKey) : undefined] as const)),
      );
    } else {
      setSelected(withRows(selected, [[key, selected.has(key) ? undefined : rowOf(key)]]));
    }
  };

  const selectOnly = (key: string) => {
    const row = rows[pageKeys.indexOf(key)];

    setSelected(row === undefined ? new Map() : new Map([[key, row]]));
  };

  // The select-all checkbox: selects all rows of the page, or none.
  const selectAll = (included: boolean) =>
    setSelected(withRows(selected, rows.map((row) => [keyOf(row), included ? row : undefined] as const)));

  // Escape clears the selection, but only when nothing else took it: an open menu or select (their popups are in the
  // layer, and their Escape bubbles up to here through the portal), a select's input (it closes its list) and a text
  // input keep theirs.
  const keyDownRoot = (event: KeyboardEvent<HTMLElement>, layer: HTMLElement | null) => {
    const target = event.target;

    if (
      event.key !== 'Escape' || selected.size === 0 || event.nativeEvent.isComposing || event.defaultPrevented
      || isTextEditingTarget(target)
      || (target instanceof Node && layer?.contains(target) === true)
    ) {
      return;
    }

    clearSelection();
  };

  // A row click works like in a file manager: a plain click selects only this row (the anchor for Shift + click),
  // Ctrl/Cmd + click toggles it. So the first click of a double click already leaves the selection the double click
  // ends with, and nothing has to be put back. The checkbox toggles either way.
  const applyRowClick = (key: string, shift: boolean, toggle: boolean) => {
    if (mode === 'single' || (!shift && !toggle)) {
      anchorRef.current = key;
      selectOnly(key);
    } else {
      selectByClick(key, shift);
    }
  };

  // For the onClick of a data row. Does nothing without a selection mode. The second click of a double click changes
  // nothing on its own.
  const clickRow = (event: MouseEvent<HTMLElement>, key: string) => {
    if (mode !== 'none' && isPlainRowClick(event) && event.detail < 2) {
      applyRowClick(key, event.shiftKey, event.ctrlKey || event.metaKey);
    }
  };

  // A double click on the free space of a row runs the default action. It changes the selection no further: its first
  // click has already selected only this row (see `applyRowClick`).
  const doubleClickRow = (event: MouseEvent<HTMLElement>, row: Row) => {
    const action = defaultActionOf(actions, row);

    if (action !== undefined && isPlainRowDoubleClick(event)) {
      action.onClick(row);
    }
  };

  // The checkbox of a group (multi selection): all its rows of the page, or none.
  const selectGroup = (groupRows: readonly Row[], included: boolean) =>
    setSelected(withRows(selected, groupRows.map((row) => [keyOf(row), included ? row : undefined] as const)));

  const groupSelection = (groupRows: readonly Row[]): 'all' | 'some' | 'none' => {
    const count = groupRows.filter((row) => selected.has(keyOf(row))).length;

    return count === 0 ? 'none' : count === groupRows.length ? 'all' : 'some';
  };

  return {
    selectedRows,
    isSelected: (key: string) => selected.has(key),
    allSelected: rows.length > 0 && pageSelectedCount === rows.length,
    someSelected: pageSelectedCount > 0 && pageSelectedCount < rows.length,
    clearSelection,
    keyDownRoot,
    selectByClick,
    selectOnly,
    selectAll,
    clickRow,
    doubleClickRow,
    selectGroup,
    groupSelection,
  };
}

// The selection with these rows added (a row) or removed (undefined).
function withRows<Row>(selection: RowSelection<Row>, entries: readonly (readonly [string, Row | undefined])[]) {
  const next = new Map(selection);

  for (const [key, row] of entries) {
    if (row === undefined) {
      next.delete(key);
    } else {
      next.set(key, row);
    }
  }

  return next;
}
