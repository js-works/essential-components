import { useContext, useEffect, useId, useMemo, useRef, useState } from 'react';

import type {
  ColumnSort,
  DataTableProps,
  FilterValue,
  RowLoader,
  RowPage,
  RowSource,
  TableAction,
  TableFilters,
} from '../api/react/index.js';
import {
  columnItems,
  defaultActionOf,
  generalToolbarItems,
  groupItems,
  pinnedToolbarItems,
  selectionModeOf,
  selectionToolbarItems,
} from './actions.js';
import { ConfigContext } from './config.js';
import { sameValue, withoutKey } from './filters.js';
import type { RowGroupEntry } from './grouping.js';
import { flatRows, groupedLinesOf, groupKeyOf, moveInSegments, rowGroupsOf, segmentsOf } from './grouping.js';
import { withHeaders } from './headers.js';
import { useDelayedFlag, useElementHeight, useScrollbarWidth } from './hooks.js';
import { createLayout, withoutHidden } from './layout.js';
import { withKey } from './state/keys.js';
import { gridOf } from './state/table-grid.js';
import { useColumnWidths } from './state/use-column-widths.js';
import { useContextMenu } from './state/use-context-menu.js';
import { useControllerTarget } from './state/use-controller-target.js';
import { useRowEdit } from './state/use-row-edit.js';
import { useRowMoves } from './state/use-row-moves.js';
import { useRowSelection } from './state/use-row-selection.js';
import { useSourceChanges } from './state/use-source-changes.js';
import { useTexts } from './texts.js';
import { hasContent } from './utils.js';

export type { DataTableState, SearchBox };
export { DEFAULT_PAGE_SIZE, DEFAULT_PAGE_SIZE_OPTIONS, useDataTable };

const DEFAULT_PAGE_SIZE = 25;
const DEFAULT_PAGE_SIZE_OPTIONS: readonly number[] = [10, 25, 50, 100];
const SPINNER_DELAY = 200;

const EMPTY_RESULT: RowPage<never> = { rows: [], total: 0 };
const EMPTY_KEYS: ReadonlySet<string> = new Set();
const EMPTY_FILTERS: Readonly<Record<string, FilterValue>> = {};

// What `useDataTable` gives the view.
type DataTableState<Row> = ReturnType<typeof useDataTable<Row>>;

// What the filter popup needs: whether it is open, and the filter to focus when it opens (from a pill).
type FilterPanelState = { open: boolean; focusKey: string | undefined };

// What a search box needs: its text and what to do on typing, Enter and Escape.
type SearchBox = {
  text: string;
  onChange: (text: string) => void;
  onSubmit: () => void;
  onClear: () => void;
};

// The filters a table starts with (`defaultFilters`): only those of a filter of the table (`filters`); the others are
// ignored, and said so while developing.
function initialFilters(
  defaults: Readonly<Record<string, FilterValue>> | undefined,
  filterDefs: TableFilters | undefined,
): Readonly<Record<string, FilterValue>> {
  if (defaults === undefined) {
    return EMPTY_FILTERS;
  }

  const keys = new Set(Object.keys(filterDefs ?? {}));
  const unknown = Object.keys(defaults).filter((key) => !keys.has(key));

  if (unknown.length === 0) {
    return defaults;
  }

  if (import.meta.env.DEV) {
    console.warn(`DataTable: \`defaultFilters\` without a filter are ignored: ${unknown.join(', ')}.`);
  }

  return Object.fromEntries(Object.entries(defaults).filter(([key]) => keys.has(key)));
}

// The function that loads the rows: the source itself, or its `load`.
function loaderOf<Row>(source: RowSource<Row>): RowLoader<Row> {
  return typeof source === 'function' ? source : source.load;
}

// The columns hidden at the start: `hidden` counts only on a `hideable` column (it could not be shown again otherwise).
function initialHiddenKeys<Row>(columns: DataTableProps<Row>['columns']): ReadonlySet<string> {
  const { leaves } = createLayout(columns);

  return new Set(
    leaves.filter(({ column }) => column.hideable === true && column.hidden === true).map(({ column }) => column.key),
  );
}

// The state and behavior of the data table, independent of any UI library: the query (paging, sorting, the search,
// the filters) and the load, put together with the parts in `state/` (selection, editing, moving rows, the context
// menu, the column widths, the grid, the controller). An implementation renders what this hook returns with the
// controls of its UI library.
function useDataTable<Row>(props: DataTableProps<Row>) {
  const {
    source,
    rowKey = 'id' as keyof Row & string,
    columns: givenColumns,
    labels,
    selectionAppearance = 'accent',
    density = 'normal',
    striped = false,
    renderDetail,
    actions = [],
    groupBy,
  } = props;
  // There is no selection prop: the mode follows from the action definitions.
  const selection = selectionModeOf(actions);
  const texts = useTexts();
  const { i18n } = useContext(ConfigContext);
  // A column without a header gets the app's text (`labels`) or its key made readable; again with the language
  // (`texts` is new then).
  const columns = useMemo(() => withHeaders(givenColumns, labels, i18n), [givenColumns, labels, i18n, texts]);
  const keyOf = (row: Row): string => String(row[rowKey]);

  // A table whose rows can be moved (`reorder`) has no column sorting: the moved order is the order. With `groupBy`,
  // a row may be moved into another group (or out of every group).
  const reorderable = props.reorder !== undefined;
  const [sort, setSort] = useState<ColumnSort | undefined>(reorderable ? undefined : props.defaultSort);
  const [searchText, setSearchText] = useState('');
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(() => initialFilters(props.defaultFilters, props.filters));
  const idBase = useId();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(props.defaultPageSize ?? DEFAULT_PAGE_SIZE);
  const [result, setResult] = useState<RowPage<Row>>(EMPTY_RESULT);
  // The page and the page size of the rows shown (of the last finished load): the footer shows them, not the requested
  // ones, so it changes together with the rows.
  const [shown, setShown] = useState(() => ({ page: 1, pageSize: props.defaultPageSize ?? DEFAULT_PAGE_SIZE }));
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [expandedKeys, setExpandedKeys] = useState(EMPTY_KEYS);
  const [filterPanel, setFilterPanel] = useState<FilterPanelState>({ open: false, focusKey: undefined });
  // Counts the reloads: a new count starts a new load with the same query.
  const [reloads, setReloads] = useState(0);
  // Collapsed groups, by key: a matter of the view (no new load), kept across loads (a group stays collapsed on the
  // next page).
  const [collapsedGroups, setCollapsedGroups] = useState(EMPTY_KEYS);
  const [hiddenKeys, setHiddenKeys] = useState<ReadonlySet<string>>(() => initialHiddenKeys(columns));

  const sourceRef = useRef(source);
  const spinnerVisible = useDelayedFlag(loading, SPINNER_DELAY);
  const [headerRef, headerHeight, headerElement] = useElementHeight<HTMLDivElement>();
  // The loading overlay ends where the scrollbar of the rows area begins.
  const [scrollerRef, scrollbarWidth, scroller] = useScrollbarWidth<HTMLDivElement>();
  const headerId = (key: string) => `${idBase}-header-${key.replace(/\W/g, '_')}`;

  // All columns (for the filters, the column toggle menu and the edit form), and the ones shown. `hidden` counts only
  // on a `hideable` column (it could not be shown again otherwise). The hidden columns are not kept: a remount starts
  // again from `hidden`.
  const allLayout = useMemo(() => createLayout(columns), [columns]);
  const layout = useMemo(() => createLayout(withoutHidden(columns, hiddenKeys)), [columns, hiddenKeys]);

  const moves = useRowMoves<Row>({
    reorder: props.reorder,
    texts,
    onSaveFailed: () => setReloads((count) => count + 1),
  });

  // The runs of the page: without `groupBy` one run of all rows, with it the groups (also the empty ones of the source).
  const loadedSegments = useMemo(
    () =>
      segmentsOf(
        result.rows,
        groupBy === undefined ? undefined : (row: Row) => groupKeyOf(row, groupBy),
        result.groups,
      ),
    [result, groupBy],
  );
  const segments = moves.moved?.segments ?? loadedSegments;
  const rows = useMemo(() => flatRows(segments), [segments]);

  const rowSelection = useRowSelection({ mode: selection, rows, loadedRows: result.rows, rowKey, keyOf, actions });

  const rowEdit = useRowEdit({
    props,
    allLayout,
    rows,
    keyOf,
    blocked: loading || filterPanel.open,
    texts,
    // The saved row (what `saveRow` returns, else the draft) takes the place of the row on the page, without a new
    // load.
    replaceRow: (key, next) => {
      const swap = (list: readonly Row[]) => list.map((candidate) => (keyOf(candidate) === key ? next : candidate));

      setResult((current) => ({ ...current, rows: swap(current.rows) }));
      moves.replaceRow(swap);
    },
    // A created row comes first on the page (and counts), until the next load puts it where the source has it.
    insertRow: (created) => {
      setResult((current) => ({ ...current, rows: [created, ...current.rows], total: current.total + 1 }));
      moves.insertRow(created);
    },
  });
  const { edit } = rowEdit;

  useEffect(() => {
    sourceRef.current = source;
  });

  useEffect(() => {
    let current = true;
    const controller = new AbortController();

    setLoading(true);

    loaderOf(sourceRef.current)({ page, pageSize, sort, search, filters }, controller.signal).then(
      (next) => {
        if (current) {
          setResult(next);
          setShown({ page, pageSize });
          moves.reset();
          rowEdit.dropEdit();
          setLoaded(true);
          setLoading(false);
        }
      },
      (error: unknown) => {
        if (current) {
          setLoading(false);
          console.error(error);
        }
      },
    );

    // A newer load (or the unmount) aborts this one. Its response, or its rejection, is ignored and not logged.
    return () => {
      current = false;
      controller.abort();
    };
  }, [page, pageSize, sort, search, filters, reloads]);

  const pageCount = Math.max(1, Math.ceil(result.total / pageSize));
  const shownPageCount = Math.max(1, Math.ceil(result.total / shown.pageSize));

  useEffect(() => {
    if (loaded && page > pageCount) {
      setPage(pageCount);
    }
  }, [loaded, page, pageCount]);

  const footerMode = props.footer ?? 'always';
  const pageSizeOptions = useMemo(() => {
    const options = props.pageSizeOptions ?? DEFAULT_PAGE_SIZE_OPTIONS;

    return [...new Set([...options, pageSize])].sort((a, b) => a - b);
  }, [props.pageSizeOptions, pageSize]);

  // The entries of the column toggle menu: the hideable columns. The last shown column cannot be hidden.
  const columnToggles = allLayout.leaves
    .filter(({ column }) => column.hideable === true)
    .map(({ column }) => {
      const visible = !hiddenKeys.has(column.key);

      return {
        key: column.key,
        label: column.header,
        checked: visible,
        disabled: visible && layout.leaves.length <= 1,
      };
    });
  const toggleColumn = (key: string, visible: boolean) => setHiddenKeys(withKey(hiddenKeys, key, !visible));

  // Column sorting is off in a reorderable table: `sortable` is ignored, and said so while developing (once, not on
  // every render: the columns may be a new array each time).
  const ignoredSort = reorderable && allLayout.leaves.some(({ column }) => column.sortable);

  useEffect(() => {
    if (ignoredSort && import.meta.env.DEV) {
      console.warn('DataTable: `sortable` columns are ignored in a table with `reorder` (its rows are moved).');
    }
  }, [ignoredSort]);

  const details = rows.map((row) => renderDetail?.(row) ?? null);
  // Without any data row, there is no details toggle column and no action column (header cells and dividers included).
  const hasDetails = details.some(hasContent);
  const rowsWithDetails = rows.filter((_, index) => hasContent(details[index]));
  const allDetailsExpanded = rowsWithDetails.length > 0 && rowsWithDetails.every((row) => expandedKeys.has(keyOf(row)));
  const rowActions = columnItems(actions);
  const defaultAction = defaultActionOf(actions);
  // The actions at the end of every group header (only with `groupBy`), in the action column too.
  const groupActions = groupBy === undefined ? [] : groupItems(actions);
  const hasActionColumn = (rowActions.length > 0 && rows.length > 0)
    || (groupActions.length > 0 && segments.some((segment) => segment.key !== undefined));

  // Other rows (a new page, page size, sorting, search, new filters, a reload): the selection and the details are
  // cleared. So the selection never spans pages.
  const resetView = () => {
    rowSelection.clearSelection();
    setExpandedKeys(EMPTY_KEYS);
  };

  // The same size changes nothing (it would clear the selection and go back to page 1).
  const changePageSize = (next: number) => {
    if (next === pageSize) {
      return;
    }

    resetView();
    setPageSize(next);
    setPage(1);
  };

  const table = useControllerTarget(props.controller, {
    // The row is found on the page by its key (a row that is not shown cannot be edited).
    editRow: (row) => rowEdit.editRow(row as Row),
    // The template of a new row is a row of the app's row type.
    addRow: (template) => rowEdit.addRow(template as Row),
    // The current page again, with page size, sort, search and filters kept. Selection and details are cleared,
    // like on every new load. A page that no longer exists goes to the last one (see the page count above).
    reload: () => {
      resetView();
      setReloads((current) => current + 1);
    },
    clearRowSelection: rowSelection.clearSelection,
    getSelectedRows: () => rowSelection.selectedRows,
    getPageSize: () => pageSize,
    setPageSize: changePageSize,
  }, rowSelection.selectedRows);

  useSourceChanges(source, edit !== undefined || filterPanel.open, () => table.reload());

  // New filters (all of them at once: "Apply" of the filter popup, a pill's ×, "Clear all") start on the first page and
  // clear the selection. Equal filters do nothing.
  const applyFilters = (next: Readonly<Record<string, FilterValue>>) => {
    if (sameValue(filters, next)) {
      return;
    }

    resetView();
    setPage(1);
    setFilters(next);
  };

  // A new search starts on the first page, like a new sorting.
  const applySearch = (text: string) => {
    const next = text.trim();

    if (next !== search) {
      resetView();
      setPage(1);
      setSearch(next);
    }
  };

  // What is typed is only a draft: it is searched for on Enter (like a text filter). Emptying the box removes the
  // search at once.
  const changeSearchText = (text: string) => {
    setSearchText(text);

    if (text.trim() === '') {
      applySearch('');
    }
  };

  const clearSearch = () => {
    setSearchText('');
    applySearch('');
  };

  const goToPage = (next: number) => {
    if (next !== page) {
      resetView();
      setPage(Math.min(Math.max(next, 1), pageCount));
    }
  };

  // A new sorting clears the selection (like a new search), and starts on the first page.
  const sortBy = (key: string) => {
    if (reorderable) {
      return;
    }

    resetView();
    setPage(1);
    setSort({ key, direction: sort?.key === key && sort.direction === 'asc' ? 'desc' : 'asc' });
  };

  // Row groups (`groupBy`): the runs of the page with a group (see `rowGroupsOf`).
  const rowGroups = useMemo(
    () => (groupBy === undefined ? undefined : rowGroupsOf(segments, result.groups, moves.moved?.deltas)),
    [groupBy, segments, result.groups, moves.moved],
  );
  const isGroupCollapsed = (key: string) => collapsedGroups.has(key);
  const toggleGroup = (key: string) => setCollapsedGroups(withKey(collapsedGroups, key, !collapsedGroups.has(key)));
  const lines = useMemo(
    () => groupedLinesOf(segments, rowGroups, (key) => collapsedGroups.has(key)),
    [segments, rowGroups, collapsedGroups],
  );

  // Rows can be moved only without search and filters (within a filtered subset, where a row lands among the hidden
  // ones is unclear), within the page. A single row can still move into another group (e.g. an empty one).
  const canReorder = reorderable && search === '' && Object.keys(filters).length === 0 && edit === undefined
    && (rows.length > 1 || (rows.length === 1 && segments.length > 1));

  // Moves a row (the line `from`) into the slot `slot` of the other lines (see `moveInSegments`; with groups, also into
  // another group): at once on the screen, then `reorder` saves it (see `useRowMoves`). Nothing when nothing would
  // change.
  const moveLine = (from: number, slot: number) => {
    const line = lines[from];
    const plan = canReorder && !loading && line?.type === 'row'
      ? moveInSegments(segments, line.index, slot, isGroupCollapsed)
      : undefined;

    if (plan !== undefined) {
      moves.move(plan, segments, groupBy !== undefined, setCollapsedGroups);
    }
  };

  const contextMenu = useContextMenu({
    actions,
    mode: selection,
    rows,
    keyOf,
    rowGroups,
    editKey: edit?.key,
    selectedRows: rowSelection.selectedRows,
    isSelected: rowSelection.isSelected,
    selectOnly: rowSelection.selectOnly,
  });

  const { columnWidths, ...columnWidthActions } = useColumnWidths({
    layout,
    tableOf: () => scroller?.querySelector<HTMLElement>('[role="table"]') ?? null,
    headerId,
  });
  const grid = gridOf({ reorderable, selection, hasDetails, hasActionColumn, layout, columnWidths });

  const { selectedRows } = rowSelection;

  return {
    texts,
    emptyText: Object.keys(filters).length > 0 ? texts.emptyFilters : search === '' ? texts.empty : texts.emptySearch,
    filters,
    applyFilters,
    removeFilter: (key: string) => applyFilters(withoutKey(filters, key)),
    clearFilters: () => applyFilters(EMPTY_FILTERS),
    // The filters of the table (`filters`), in their order, each labeled by its own label, else by the header of the
    // column of its key (hidden ones too), else by its key. Only they are in the filter popup.
    filterColumns: useMemo(() => {
      const headers = new Map(allLayout.leaves.map(({ column }) => [column.key as string, column.header]));

      return Object.entries(props.filters ?? {}).map(([key, entry]) => {
        const { label, filter } = typeof entry === 'function' ? { label: undefined, filter: entry } : entry;

        return { key, header: label ?? headers.get(key) ?? key, filter };
      });
    }, [allLayout, props.filters]),
    columnToggles,
    toggleColumn,
    filterPanel,
    openFilters: (focusKey?: string) => setFilterPanel({ open: true, focusKey }),
    closeFilters: () => setFilterPanel({ open: false, focusKey: undefined }),
    headerId,
    // Empty groups of the source are shown too: only a page without any line is empty.
    isEmpty: loaded && lines.length === 0 && edit?.isNew !== true,
    // The footer (`footer`): always with rows; `auto` only when there is something to page or to choose (more than one
    // page, or more rows than the smallest page size); `never` not. From the last load, so a new load does not flicker.
    footerShown: rows.length > 0 && (footerMode === 'always'
      || (footerMode === 'auto' && (shownPageCount > 1 || result.total > Math.min(...pageSizeOptions)))),
    // What the footer shows: the page, the page size and the number of pages of the rows shown (the last finished
    // load); and what is being loaded instead (a page clicked, a page size chosen), for its indicators.
    shownPage: shown.page,
    shownPageSize: shown.pageSize,
    shownPageCount,
    pendingPage: loading && page !== shown.page && pageSize === shown.pageSize ? page : undefined,
    pendingPageSize: loading && pageSize !== shown.pageSize ? pageSize : undefined,
    // The Reload button of the toolbar: the same as the controller's reload().
    reload: props.reloadable === true ? table.reload : undefined,
    // A checkbox in every group header that selects the group's rows (opt-in, like in other grids): only with multi
    // selection.
    selectableGroups: props.selectableGroups === true && selection === 'multi',
    // What the action column shows of an action: its icon (with the label as tooltip), its label, or both.
    rowActionLook: props.rowActionLook ?? 'icon',
    searchBox: props.searchable === true
      ? { text: searchText, onChange: changeSearchText, onSubmit: () => applySearch(searchText), onClear: clearSearch }
      : undefined,
    selection,
    selectionAppearance,
    density,
    striped,

    rows,
    total: result.total,
    loading,
    loaded,
    spinnerVisible,
    headerRef,
    headerElement,
    headerHeight,
    scrollerRef,
    scroller,
    scrollbarWidth,

    sort,
    sortBy,
    resizeColumn: columnWidthActions.resizeColumn,
    freezeColumns: columnWidthActions.freezeColumns,
    resetColumnWidths: columnWidthActions.resetColumnWidths,
    hasResizedColumns: columnWidthActions.hasResizedColumns,
    optimizeColumnWidths: () => columnWidthActions.optimizeColumnWidths(grid.tracks, grid.leafTrackStart),
    ariaSort: (key: string): 'ascending' | 'descending' | 'none' => {
      if (sort?.key !== key) {
        return 'none';
      }

      return sort.direction === 'asc' ? 'ascending' : 'descending';
    },

    page,
    pageCount,
    pageSize,
    pageSizeOptions,
    goToPage,
    changePageSize,

    layout,
    gridTemplateColumns: grid.tracks.join(' '),
    headerRows: grid.headerRows,
    // Grid placement for the cells. The values go straight onto `grid-column` and `grid-row`, so the stylesheet needs
    // nothing of them.
    headerRowSpan: `1 / span ${grid.headerRows}`,
    columnSpan: (column: number, span: number) => `${column} / span ${span}`,
    firstLeafColumn: grid.firstLeafColumn,
    handleColumn: grid.handleColumn,
    selectionColumn: grid.selectionColumn,
    hasSelectionColumn: grid.hasSelectionColumn,
    detailsColumn: grid.detailsColumn,
    // Moving rows (`reorder`): whether the table can, whether it can now (no search, no filters), and the move.
    reorderable,
    canReorder,
    hasHandleColumn: grid.hasHandleColumn,
    moveLine,
    announcement: moves.announcement,
    actionColumn: grid.actionColumn,
    metaEdges: grid.metaEdges,

    keyOf,
    selectedRows,
    isSelected: rowSelection.isSelected,
    allSelected: rowSelection.allSelected,
    someSelected: rowSelection.someSelected,
    clearSelection: rowSelection.clearSelection,
    keyDownRoot: rowSelection.keyDownRoot,
    selectByClick: rowSelection.selectByClick,
    selectOnly: rowSelection.selectOnly,
    selectAll: rowSelection.selectAll,
    clickRow: rowSelection.clickRow,
    doubleClickRow: rowSelection.doubleClickRow,
    hasDefaultAction: defaultAction !== undefined,

    // Row groups: undefined without `groupBy`. The lines: the group headers and the rows, in the order shown.
    rowGroups,
    lines,
    isGroupCollapsed,
    toggleGroup,
    // The checkbox of a group (multi selection): all its rows of the page, or none.
    selectGroup: (group: RowGroupEntry<Row>, included: boolean) => rowSelection.selectGroup(group.rows, included),
    groupSelection: (group: RowGroupEntry<Row>) => rowSelection.groupSelection(group.rows),

    details,
    hasDetails,
    allDetailsExpanded,
    isExpanded: (key: string) => expandedKeys.has(key),
    toggleDetails: (key: string) => setExpandedKeys(withKey(expandedKeys, key, !expandedKeys.has(key))),
    toggleAllDetails: () => setExpandedKeys(allDetailsExpanded ? EMPTY_KEYS : new Set(rowsWithDetails.map(keyOf))),

    generalActions: generalToolbarItems(actions),
    pinnedActions: pinnedToolbarItems(actions),
    selectionActions: selectionToolbarItems(actions, selectedRows.length, selectedRows[0]),
    // While rows are selected, the selection bar takes the place of the toolbar's bar.
    selectionActive: selection !== 'none' && selectedRows.length > 0,
    rowActions,
    // The actions of the action column for one row (`visible`).
    rowActionsFor: (row: Row) => columnItems(actions, row),
    hasActionColumn,
    invokeFromToolbar: (action: TableAction<Row>) => invokeFromToolbar(action, selectedRows),
    invokeForRow: (row: Row, action: TableAction<Row>) => {
      if (action.type === 'singleRow') {
        action.onClick(row);
      }
    },
    groupActions,
    invokeForGroup: (group: RowGroupEntry<Row>, action: TableAction<Row>) => {
      if (action.type === 'group') {
        action.onClick(group);
      }
    },
    hasContextMenu: contextMenu.hasContextMenu,
    contextActions: contextMenu.contextActions,
    prepareContextMenu: contextMenu.prepareContextMenu,
    invokeFromContextMenu: contextMenu.invokeFromContextMenu,

    // Row editing: the edited row (undefined while none is), its draft and state, and what the editors and the buttons
    // do. While a row is edited, the rest of the table is blocked, like while loading.
    edit,
    formFields: rowEdit.formFields,
    fieldId: (key: string) => `${idBase}-field-${key.replace(/\W/g, '_')}`,
    blocked: loading || edit !== undefined,
    changeDraft: rowEdit.changeDraft,
    saveEdit: rowEdit.saveEdit,
    cancelEdit: rowEdit.cancelEdit,
    keyDownEdit: rowEdit.keyDownEdit,
  };
}

// A toolbar's action: a general one alone, a multi-row one with the selected rows, a single-row one with the only one.
function invokeFromToolbar<Row>(action: TableAction<Row>, selectedRows: readonly Row[]): void {
  switch (action.type) {
    case 'general':
      action.onClick();
      break;
    case 'multiRow':
      action.onClick(selectedRows);
      break;
    case 'singleRow': {
      const [only] = selectedRows;

      if (only !== undefined) {
        action.onClick(only);
      }
    }
  }
}
