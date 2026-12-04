import type { RefObject } from 'react';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

import { FILTER_DRAWER_CLOSE_TIME, FILTER_VIEW_CLOSE_TIME } from './filter-shared.js';
import { reducedMotion } from './motion.js';

export { useFilterPanels };

// A prototype: the filters in a sidebar at the right edge (like AG Grid's), instead of the filter view.
// Which one stays is open (see the todo in `CLAUDE.md`). Until then a page flag, not an API (a check item in the root
// page's kebab menu): the attribute `data-data-table-filter-drawer` on `<html>`; every
// table follows it live.
const FILTER_DRAWER_FLAG = 'data-data-table-filter-drawer';

function subscribeFilterDrawerFlag(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: [FILTER_DRAWER_FLAG] });
  return () => observer.disconnect();
}

function useFilterDrawerFlag(): boolean {
  return useSyncExternalStore(
    subscribeFilterDrawerFlag,
    () => document.documentElement.hasAttribute(FILTER_DRAWER_FLAG),
    () => false,
  );
}

// Whether the filter drawer is animated (opens and closes with a transition, see the stylesheet).
const DRAWER_ANIMATION = true;

// The filter view (below the toolbar) and the filter drawer (a prototype, see `FilterSidebar`): which is open, and the
// closed one that still plays its closing. `filterPanelOpen` and `closeFilters`: the table's state of the filter view.
function useFilterPanels(
  filterButtonRef: RefObject<HTMLButtonElement | null>,
  filterPanelOpen: boolean,
  closeFilters: () => void,
) {
  // The filter view by a key per opening: after closing, the closed one stays a moment (by its key) and rolls up, while
  // everything else is back at once; one opened meanwhile is a new one (a new key). With reduced motion it goes at once.
  const [filterViewKey, setFilterViewKey] = useState(0);
  const [closingFilterViewKey, setClosingFilterViewKey] = useState<number | undefined>(undefined);
  const filterViewTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(filterViewTimerRef.current), []);

  // The filter sidebar (a prototype, see `FilterSidebar`): shown instead of the filter button and the filter view.
  const drawerFlag = useFilterDrawerFlag();
  const [sidebar, setSidebar] = useState<{ open: boolean; focusKey?: string | undefined }>({ open: false });
  // A switch of the flag closes what is open (the drawer, or the filter view), its draft dropped.
  const drawerFlagRef = useRef(drawerFlag);
  useEffect(() => {
    if (drawerFlagRef.current === drawerFlag) return;
    drawerFlagRef.current = drawerFlag;
    setSidebar({ open: false });
    closeFilters();
  }, [drawerFlag, closeFilters]);
  // The filter view or the drawer is open: everything else of the table but the filter button is disabled and faded.
  const filtersOpen = filterPanelOpen || sidebar.open;
  // The drawer by a key per opening, like the filter view: after closing, the closed one stays a moment (by its key)
  // and is covered up from the left (its animation; it goes when the animation ends, at the latest after
  // `FILTER_DRAWER_CLOSE_TIME`); one opened meanwhile is a new one. With
  // reduced motion it goes at once.
  const [sidebarKey, setSidebarKey] = useState(0);
  const [closingSidebarKey, setClosingSidebarKey] = useState<number | undefined>(undefined);
  const sidebarTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(sidebarTimerRef.current), []);

  // Closing the drawer gives the focus back to the filter button (like the filter view): once it is shown again (it is
  // hidden while the drawer is open, see the stylesheet), so after the render.
  const closeSidebar = () => {
    setTimeout(() => filterButtonRef.current?.focus());
    setSidebar({ open: false });
    setSidebarKey((key) => key + 1);

    if (DRAWER_ANIMATION && !reducedMotion()) {
      clearTimeout(sidebarTimerRef.current);
      setClosingSidebarKey(sidebarKey);
      sidebarTimerRef.current = setTimeout(() => setClosingSidebarKey(undefined), FILTER_DRAWER_CLOSE_TIME);
    }
  };

  // Closing the filter view gives the focus back to the filter button (the focused control goes away with the view).
  const closeFilterView = () => {
    filterButtonRef.current?.focus();
    closeFilters();
    setFilterViewKey((key) => key + 1);

    if (!reducedMotion()) {
      clearTimeout(filterViewTimerRef.current);
      setClosingFilterViewKey(filterViewKey);
      filterViewTimerRef.current = setTimeout(() => setClosingFilterViewKey(undefined), FILTER_VIEW_CLOSE_TIME);
    }
  };

  return {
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
    // The closed drawer's animation ended: it goes.
    onSidebarClosed: () => {
      clearTimeout(sidebarTimerRef.current);
      setClosingSidebarKey(undefined);
    },
  };
}
