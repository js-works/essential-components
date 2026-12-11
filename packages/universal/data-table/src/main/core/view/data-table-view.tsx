import type { PointerEvent, ReactElement } from 'react';
import { useCallback, useContext, useRef, useState } from 'react';

import type { DataTableProps } from '../../api/react/index.js';
import { ConfigContext } from '../config.js';
import { useNarrowerThan } from '../hooks.js';
import type { RowEdit } from '../state/use-row-edit.js';
import { provideStylesheet } from '../stylesheet.js';
import { useDataTable } from '../use-data-table.js';
import { flag } from '../utils.js';
import * as classes from './classes.js';
import { EditForm } from './edit-form.js';
import { FilterSidebar } from './filter-drawer.js';
import type { FilterLabels } from './filter-labels.js';
import { FilterLabelsContext } from './filter-labels.js';
import { FilterButton, FilterPills } from './filter-panel.js';
import { FilterView } from './filter-view.js';
import { Footer, ToolbarPager } from './footer.js';
import { icons } from './icons.js';
import { LayerContext } from './layer.js';
import { RowContextMenu } from './row-context-menu.js';
import { useRowDrag } from './row-drag.js';
import { TableCards } from './table-cards.js';
import { TableHeader } from './table-header.js';
import { TableLines } from './table-lines.js';
import type { TableParts } from './table-parts.js';
import { useStickyColumns } from './table-parts.js';
import { Toolbar } from './toolbar.js';
import { useEditFormMotion } from './use-edit-form-motion.js';
import { useFilterPanels } from './use-filter-panels.js';
import { ActionButton, LoadingBar, ToggleMenu } from './widgets/index.js';

export { DataTableView };

// Below this width of the data table (in pixels, 36rem at a 16px root) its rows are cards
// instead of a table (see `renderCard`).
const CARDS_BELOW = 576;

type LayoutMode = 'auto' | 'table' | 'cards';

const LAYOUT_MODES: readonly LayoutMode[] = ['auto', 'table', 'cards'];

// The whole data table: the toolbar (with the filter button and the pills), the grid, the header rows, the data
// rows, the detail rows and the empty state, or the filter view in place of the grid and the footer. The root carries
// the id of its theme (`data-data-table-theme`), which its stylesheet is scoped to (see stylesheet.ts).
function DataTableView<Row>(props: DataTableProps<Row>) {
  const { title, subtitle, empty } = props;
  const { stylesheet } = useContext(ConfigContext);
  const nav = useDataTable<Row>(props);
  // Where the widgets render their popups (see layer.ts).
  const [layer, setLayer] = useState<HTMLDivElement | null>(null);
  // The labels of the values chosen in the filters (see filter-labels.ts).
  const [filterLabels] = useState<FilterLabels>(() => new Map());
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const { texts, selection } = nav;
  const drag = useRowDrag(nav.lines.length, nav.canReorder, nav.moveLine);
  const rootRef = useRef<HTMLDivElement>(null);
  const [rootElement, setRootElement] = useState<HTMLDivElement | null>(null);
  // The root element.
  const setRoot = useCallback((root: HTMLDivElement | null) => {
    rootRef.current = root;
    setRootElement(root);

    if (root !== null) {
      // Before the first paint (a ref is set in the commit).
      provideStylesheet(root, stylesheet);
    }
  }, [stylesheet]);
  // The layout (the "Layout" choice of the column menu): automatic (cards in a narrow table, see
  // `renderCard`), always the table, or always cards. A matter of the view: not kept after a remount.
  // Set by the app (`layout`): fixed, and no choice in the menu.
  const [chosenLayout, setLayoutMode] = useState<LayoutMode>('auto');
  const layoutMode = props.layout ?? chosenLayout;
  const pagerInToolbar = props.pagerPosition === 'toolbar';
  const narrow = useNarrowerThan(rootElement, CARDS_BELOW);
  const cards = layoutMode === 'cards' || (layoutMode === 'auto' && narrow);
  const sticky = useStickyColumns(nav);
  const { scrollEdges } = sticky;
  const { closing, cancelEdit } = useEditFormMotion(rootRef, nav.edit, nav.cancelEdit);
  const {
    drawerFlag,
    sidebar,
    setSidebar,
    filtersOpen,
    closeSidebar,
    closeFilterView,
    filterViewKey,
    closingFilterViewKey,
    sidebarKey,
    closingSidebarKey,
    onSidebarClosed,
  } = useFilterPanels(filterButtonRef, nav.filterPanel.open, nav.closeFilters);

  const filterDrawer = (key: number, closing: boolean) => (
    <FilterSidebar
      key={key}
      columns={nav.filterColumns}
      filters={nav.filters}
      texts={texts}
      focusKey={sidebar.focusKey}
      closing={closing}
      onClosed={onSidebarClosed}
      anchorRef={filterButtonRef}
      savedFilters={props.savedFilters}
      onApply={(next) => {
        nav.applyFilters(next);
        closeSidebar();
      }}
      onCancel={closeSidebar}
    />
  );

  const filterView = (key: number, closing: boolean) => (
    <FilterView
      key={key}
      columns={nav.filterColumns}
      filters={nav.filters}
      texts={texts}
      focusKey={nav.filterPanel.focusKey}
      closing={closing}
      anchorRef={filterButtonRef}
      savedFilters={props.savedFilters}
      onApply={(next) => {
        nav.applyFilters(next);
        closeFilterView();
      }}
      onCancel={closeFilterView}
    />
  );

  // Text is selectable in one cell at a time: the cell where the mouse went down is marked, and only a marked cell
  // has `user-select: text` (see `.table`), so a drag never reaches the next cell. The cells of a group header are
  // never marked: their text is not for selecting (the header bands have `user-select: none`).
  const selectingRef = useRef<HTMLElement | null>(null);
  const markSelectableCell = (event: PointerEvent<HTMLElement>) => {
    const found = event.target instanceof Element ? event.target.closest<HTMLElement>('[role="cell"]') : null;
    const cell = found?.parentElement?.hasAttribute('data-group-key') === true ? null : found;

    if (cell !== selectingRef.current) {
      selectingRef.current?.removeAttribute('data-selecting');
      cell?.setAttribute('data-selecting', '');
      selectingRef.current = cell;
    }
  };

  // The empty state: in the grid's empty row, or in the list of cards.
  const emptyContent = (
    <>
      {empty ?? <span className={classes.dimmed}>{nav.emptyText}</span>}
      {empty === undefined && Object.keys(nav.filters).length > 0 && (
        // A ghost button in the text color (neutral, like the other view controls).
        <ActionButton
          look={{ label: texts.clearFilters }}
          variant="secondary"
          placement="tool"
          onClick={nav.clearFilters}
        />
      )}
    </>
  );

  // The edit form of the edited row (or of the new one), below it.
  const renderEditForm = (edit: RowEdit<Row>): ReactElement => (
    <EditForm
      rowKey={edit.key}
      isNew={edit.isNew}
      row={edit.row}
      draft={edit.draft}
      saving={edit.saving}
      error={edit.error}
      fields={nav.formFields}
      texts={texts}
      fieldId={nav.fieldId}
      onChange={nav.changeDraft}
      onSave={nav.saveEdit}
      closing={closing}
      onCancel={cancelEdit}
      onKeyDown={(event) => nav.keyDownEdit(event, layer, cancelEdit)}
    />
  );

  const parts: TableParts<Row> = { nav, drag, sticky, renderGroup: props.renderGroup, renderEditForm };

  return (
    <div
      ref={setRoot}
      className={classes.root}
      data-data-table-theme={stylesheet.id}
      aria-busy={nav.loading}
      data-density={nav.density}
      data-selection={selection}
      data-selection-appearance={nav.selectionAppearance}
      data-striped={flag(nav.striped)}
      data-dimmed={flag(nav.spinnerVisible)}
      data-dragging={flag(drag.drag !== undefined)}
      data-editing={flag(nav.edit !== undefined)}
      data-edit-closing={flag(closing)}
      data-cards={flag(cards)}
      data-filter-drawer={flag(sidebar.open)}
      onKeyDown={(event) => nav.keyDownRoot(event, layer)}
    >
      <LayerContext value={layer}>
        <FilterLabelsContext value={filterLabels}>
          <div className={classes.content}>
            {/* While a row is edited, the toolbar is blocked too (also the search box and the filter button). */}
            <div
              className={classes.blocker}
              inert={nav.edit !== undefined}
              data-blocked={flag(nav.edit !== undefined)}
            >
              <Toolbar
                title={title}
                subtitle={subtitle}
                // The total of the last finished load (`showTotal`): not before the first one.
                total={props.showTotal === true && nav.loaded ? texts.totalCount({ count: nav.total }) : undefined}
                generalActions={nav.generalActions}
                pinnedActions={nav.pinnedActions}
                selectionActions={nav.selectionActions}
                invoke={nav.invokeFromToolbar}
                texts={texts}
                search={nav.searchBox}
                // While the filter view is shown, everything of the bar but the filter button is disabled.
                filtering={nav.filterPanel.open}
                // The pager in the toolbar (`pagerPosition: 'toolbar'`), when the footer would be shown; no footer then.
                pager={pagerInToolbar && nav.footerShown
                  ? (
                    <ToolbarPager
                      texts={texts}
                      total={nav.total}
                      page={nav.shownPage}
                      pageCount={nav.shownPageCount}
                      pageSize={nav.shownPageSize}
                      pendingPageSize={nav.pendingPageSize}
                      pageSizeOptions={nav.pageSizeOptions}
                      onPage={nav.goToPage}
                      onPageSize={nav.changePageSize}
                    />
                  )
                  : undefined}
                disabled={sidebar.open}
                reload={nav.reload}
                filterButton={nav.filterColumns.length > 0 && (
                  drawerFlag
                    ? (
                      <FilterButton
                        count={Object.keys(nav.filters).length}
                        open={sidebar.open}
                        texts={texts}
                        buttonRef={filterButtonRef}
                        onToggle={() => (sidebar.open ? closeSidebar() : setSidebar({ open: true }))}
                        onClear={() => {
                          nav.clearFilters();
                          if (sidebar.open) closeSidebar();
                        }}
                      />
                    )
                    : (
                      <FilterButton
                        count={Object.keys(nav.filters).length}
                        open={nav.filterPanel.open}
                        texts={texts}
                        buttonRef={filterButtonRef}
                        onToggle={() => (nav.filterPanel.open ? closeFilterView() : nav.openFilters())}
                        onClear={() => {
                          nav.clearFilters();
                          if (nav.filterPanel.open) closeFilterView();
                        }}
                      />
                    )
                )}
                columnMenu={
                  <ToggleMenu
                    icon={<icons.Columns />}
                    label={texts.columns}
                    choice={props.layout === undefined
                      ? {
                        label: texts.layout,
                        value: layoutMode,
                        options: [
                          { value: 'auto', label: texts.layoutAuto },
                          { value: 'table', label: texts.layoutTable },
                          { value: 'cards', label: texts.layoutCards },
                        ],
                        onChange: (value) => setLayoutMode(LAYOUT_MODES.find((mode) => mode === value) ?? 'auto'),
                      }
                      : undefined}
                    // The column widths are the table's: disabled while the rows are cards.
                    actions={[{
                      key: 'optimize-widths',
                      label: texts.optimizeColumnWidths,
                      icon: <icons.FitWidth size={16} />,
                      disabled: cards,
                      onSelect: nav.optimizeColumnWidths,
                    }, {
                      key: 'reset-widths',
                      label: texts.resetColumnWidths,
                      icon: <icons.ArrowBackUp size={16} />,
                      disabled: cards || !nav.hasResizedColumns,
                      onSelect: nav.resetColumnWidths,
                    }]}
                    entries={nav.columnToggles}
                    onToggle={nav.toggleColumn}
                  />
                }
                // Shown while the filter view is shown too, but disabled and a bit faded like the bar's other parts.
                pills={
                  <FilterPills
                    columns={nav.filterColumns}
                    filters={nav.filters}
                    texts={texts}
                    onOpen={nav.selectionActive
                      ? undefined
                      : drawerFlag
                      ? (key) => setSidebar({ open: true, focusKey: key })
                      : nav.openFilters}
                    onRemove={nav.removeFilter}
                    onClearAll={nav.clearFilters}
                    inactive={nav.filterPanel.open}
                    disabled={sidebar.open}
                  />
                }
                selectable={selection !== 'none'}
                selectedCount={nav.selectedRows.length}
                onCancelSelection={nav.clearSelection}
                loading={nav.loading}
              />
            </div>
            {
              /* The grid with the footer, and the filter view: stacked in one cell, so the height is the larger of the
              two. While the view is shown, the grid and the footer stay (with their scroll position and state), faded
              and inert below it: the table keeps its height, and nothing below it moves. */
            }
            <div className={classes.stack} data-filtering={flag(filtersOpen)}>
              {/* One list, so the closed view keeps its instance (its key) while it rolls up. */}
              {[
                closingFilterViewKey !== undefined && filterView(closingFilterViewKey, true),
                nav.filterPanel.open && filterView(filterViewKey, false),
              ]}
              <div className={classes.tableArea} inert={filtersOpen}>
                <div className={classes.scrollArea}>
                  <div
                    ref={nav.scrollerRef}
                    className={classes.scroller}
                    data-overflow-start={flag(scrollEdges.start)}
                    data-overflow-end={flag(scrollEdges.end)}
                    onPointerDown={markSelectableCell}
                  >
                    {cards
                      ? (
                        <RowContextMenu
                          role="list"
                          items={nav.contextActions}
                          available={nav.hasContextMenu}
                          prepare={nav.prepareContextMenu}
                          invoke={nav.invokeFromContextMenu}
                          className={classes.cards}
                        >
                          <TableCards parts={parts} />
                          {nav.isEmpty && (
                            <div role="listitem" className={classes.cardsEmpty} inert={nav.blocked}>
                              {emptyContent}
                            </div>
                          )}
                        </RowContextMenu>
                      )
                      : (
                        <RowContextMenu
                          items={nav.contextActions}
                          available={nav.hasContextMenu}
                          prepare={nav.prepareContextMenu}
                          invoke={nav.invokeFromContextMenu}
                          className={classes.table}
                          style={{ gridTemplateColumns: nav.gridTemplateColumns }}
                        >
                          <TableHeader parts={parts} />
                          <TableLines parts={parts} />
                          {nav.isEmpty && (
                            <div role="row" className={classes.row} inert={nav.blocked}>
                              <div role="cell" className={classes.emptyCell}>
                                {emptyContent}
                              </div>
                            </div>
                          )}
                        </RowContextMenu>
                      )}
                  </div>
                  {nav.spinnerVisible && (
                    <div
                      className={classes.overlay}
                      style={{ top: cards ? 0 : nav.headerHeight, right: nav.scrollbarWidth }}
                    >
                      <LoadingBar label={texts.loading} />
                    </div>
                  )}
                </div>
                {nav.footerShown && !pagerInToolbar && (
                  <div inert={nav.blocked} data-blocked={flag(nav.edit !== undefined)}>
                    <Footer
                      texts={texts}
                      total={nav.total}
                      page={nav.shownPage}
                      pageCount={nav.shownPageCount}
                      pageSize={nav.shownPageSize}
                      // The indicators of what is loading: the page's ring after the delay of the loading bar, like it;
                      // the page size's spinner at once (it replaces the chevron as the menu closes, which would else
                      // turn back first).
                      pendingPage={nav.spinnerVisible ? nav.pendingPage : undefined}
                      pendingPageSize={nav.pendingPageSize}
                      pageSizeOptions={nav.pageSizeOptions}
                      onPage={nav.goToPage}
                      onPageSize={nav.changePageSize}
                    />
                  </div>
                )}
              </div>
              {/* The filter drawer (a prototype): in the same cell, over the table area, at its end. */}
              {/* One list, so the closed drawer keeps its instance (its key) while it is covered up. */}
              {drawerFlag && [
                closingSidebarKey !== undefined && filterDrawer(closingSidebarKey, true),
                sidebar.open && filterDrawer(sidebarKey, false),
              ]}
            </div>
          </div>
        </FilterLabelsContext>
      </LayerContext>
      {nav.hasHandleColumn && (
        <div role="status" className={classes.liveRegion}>
          {nav.announcement}
        </div>
      )}
      <div ref={setLayer} className={classes.layer} />
    </div>
  );
}
