import type { LitElement } from 'lit';

import type { Group } from '../core/groups.js';
import type { Texts } from '../core/texts.js';
import type { CockpitElement, NavItem } from '../index.js';
import type { BottomBar } from './cockpit-bottom-bar.js';
import type { Footer } from './cockpit-footer.js';
import type { CockpitMenus } from './cockpit-menus.js';
import type { Palette } from './cockpit-palette.js';
import type { PaneMenu } from './cockpit-pane-menu.js';
import type { Sidebar } from './cockpit-sidebar.js';
import type { StartPage } from './cockpit-start-page.js';
import type { Topbar } from './cockpit-topbar.js';

export type { CockpitContext, CockpitHost, CockpitLayout };

// The cockpit element as its parts see it: its public properties and Lit's update cycle.
type CockpitHost = LitElement & CockpitElement;

// The navigation's layout, from the attribute `nav` and the cockpit's own width.
type CockpitLayout = {
  // Narrower than `NARROW`: the sidebar always a rail, the topbar too, `auto` the bottom bar.
  narrow: boolean;
  // The topbar (`nav="top"`, `top-switcher`), unless too narrow.
  topbar: boolean;
  // The item switcher (`nav="top-switcher"`): one dropdown with the open item in the top line.
  switcher: boolean;
  // The topbar's two-pane menus (`nav="top"`).
  paneMenus: boolean;
  // The bottom bar: `nav="bottom"`, `auto` when narrow, every navigation on a phone except the topbars.
  bottom: boolean;
  // The phone's top bar: `nav="top"` or `top-switcher` on a phone.
  phoneTop: boolean;
  // A phone's layout (the bottom bar or the phone's top bar): the sidebar in a sheet, the menus as bottom sheets.
  mobile: boolean;
  // The rail: collapsed by the user, too narrow, or while the search is open.
  rail: boolean;
};

// What the parts of the cockpit (`cockpit-*.ts`) share: the element's internal state they read, and each other.
type CockpitContext = {
  // The prefix of the ids in its shadow root.
  readonly id: string;
  readonly texts: Texts;
  readonly layout: CockpitLayout;
  // The open item's id; none: the start page.
  readonly active: string | undefined;
  // The open items, in the order they were opened (the taskbar's).
  readonly opened: readonly string[];
  readonly recentItems: readonly NavItem[];
  // The items of the navigation, the search and the start page: all but the hidden ones.
  readonly shownItems: readonly NavItem[];
  readonly pinnedItems: readonly NavItem[];
  // The items neither hidden nor pinned themselves.
  readonly unpinnedItems: readonly NavItem[];
  // The items in the groups of the topbar and the rail: neither hidden nor pinned, nor in a pinned folder.
  readonly groupedItems: readonly NavItem[];
  // The pinned folders, with their items.
  readonly pinnedFolders: ReadonlyArray<{ parent: string; group: Group }>;
  // The search panel is available.
  readonly searchable: boolean;
  // More items than `FEW`.
  readonly many: boolean;
  itemOf: (id: string | undefined) => NavItem | undefined;
  subgroupIcon: (group: string, subgroup: string) => string | undefined;
  labelOf: (group: Group) => string;
  el: (selector: string) => HTMLElement | null;
  openStartPage: () => void;
  readonly menus: CockpitMenus;
  readonly sidebar: Sidebar;
  readonly footer: Footer;
  readonly topbar: Topbar;
  readonly paneMenu: PaneMenu;
  readonly bottomBar: BottomBar;
  readonly palette: Palette;
  readonly startPage: StartPage;
};
