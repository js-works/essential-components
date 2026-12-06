import type { I18nAdapter } from './i18n.js';
import type { CockpitTheme } from './theme.js';

export type {
  AppFrameClass,
  AppFrameClassConfig,
  AppFrameCrumb,
  AppFrameElement,
  AppFrameFolder,
  AppFrameLink,
  AppFrameModule,
  AppFrameNav,
  AppFrameNavigateDetail,
  AppFrameStep,
};

/**
 * A link of the header (a module, an entry of the switcher): a real `<a href>`, so a middle click opens a new tab; a
 * plain click fires `navigate` first (see `AppFrameNavigateDetail`).
 */
type AppFrameLink = {
  id: string;
  label: string;
  href: string;
  /** SVG markup, drawn in `currentColor`, and a line below the label, muted (only in the switcher's menu). */
  icon?: string;
  description?: string;
};

/**
 * A folder of modules: it only opens and closes (no page of its own); its modules are links (two levels at most). In
 * the tabs a tab with a dropdown, in the rail a button with a flyout.
 */
type AppFrameFolder = {
  id: string;
  label: string;
  /** SVG markup, drawn in `currentColor`. */
  icon?: string;
  children: readonly AppFrameLink[];
};

/** A module: a link, or a folder of links. */
type AppFrameModule = AppFrameLink | AppFrameFolder;

/**
 * How the modules are shown: `tabs` in the header's line; `tree` in a column at the start, with the icon, the title
 * and the switcher on top of it, collapsible to a rail of icons (`collapsed`), the breadcrumb in the header's line.
 */
type AppFrameNav = 'tabs' | 'tree';

/** A crumb after "Home"; the last one is the current page (no link, its `href` ignored). */
type AppFrameCrumb = {
  label: string;
  href?: string;
};

/** Back or Forward is possible; `page`, the page it leads to, names it in the tooltip ("Back to …"). */
type AppFrameStep = {
  page?: string;
};

/**
 * The detail of the cancelable `navigate` event (a plain click on a link, "Home", a crumb, an entry of the switcher).
 * A router adapter calls `preventDefault()` and navigates itself; else the browser follows the link.
 */
type AppFrameNavigateDetail = {
  href: string;
};

/**
 * The frame of an app: its header and the app's content (the default slot) below it. The header: one line with its
 * icon, its title (a switcher when `switcher` has entries), its modules as tabs (a menu when narrow), the host's slot
 * `end` (e.g. a user menu) and Back and Forward (hidden when narrow); below it the breadcrumb ("Home", then `crumbs`).
 * With `nav="tree"` the modules are a tree beside the content (see `AppFrameNav`). It never changes the URL itself: it
 * only shows the state and fires events (`navigate`, `back`, `forward`, and `collapse-change` when the user collapses
 * or expands the tree: the host keeps `collapsed`, e.g. per user).
 */
type AppFrameElement = HTMLElement & {
  /** SVG markup; `''`: none. */
  icon: string;
  /** Not `title`: that is the global attribute of every element (its tooltip). */
  heading: string;
  /** The other apps the title switches to (with the current one, see `activeSwitcherItem`); `[]`: the title is text. */
  switcher: readonly AppFrameLink[];
  activeSwitcherItem: string;
  modules: readonly AppFrameModule[];
  /** The attribute `nav` (default `tabs`): an invalid attribute is the default, an invalid value a `RangeError`. */
  nav: AppFrameNav;
  /**
   * The attribute `collapsed`: the tree as a rail (`nav="tree"`). The element toggles it itself and fires
   * `collapse-change` (an `Event`, bubbling); below 1024px it is always a rail, below 720px the tree is the menu of the
   * tabs' narrow header.
   */
  collapsed: boolean;
  /** The `id` of the current module (a link, also one in a folder); `''`: none (e.g. the start page). */
  activeModule: string;
  homeHref: string;
  crumbs: readonly AppFrameCrumb[];
  /** `null`: at that end of the history (the button disabled). */
  back: AppFrameStep | null;
  forward: AppFrameStep | null;
  theme: CockpitTheme;
};

type AppFrameClassConfig = {
  /** The first value of the element's `theme`. */
  theme?: CockpitTheme;
  /**
   * The texts (the namespace `'cockpit'`, `CockpitTextKey`): the adapter, the same for every element of the class.
   * Without one: English and en-US.
   */
  i18n?: I18nAdapter;
};

type AppFrameClass = new() => AppFrameElement;
