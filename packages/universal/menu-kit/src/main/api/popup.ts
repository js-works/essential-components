import type { Menu, MenuPlacement } from './base.js';
import type { I18nAdapter } from './i18n.js';
import type { MenuTheme } from './theme.js';

export type { MenuEntry, MenuItem, MenuSection, PopupMenu, PopupMenuConfig, PopupMenuSettings, SubmenuItem };

/** An item of the library's popup menu (`createPopupMenu()`): an action, or a checkbox or radio item. */
type MenuItem = {
  label: string;
  /** A CSS image (`url(…)` of an SVG, a UI library's variable), drawn as a mask in the theme's `itemIconColor`. */
  icon?: string;
  /** The keys that do the same outside the menu, as text ("Ctrl C"); the menu does not listen for them. */
  shortcut?: string;
  /** A muted text before the end, e.g. a setting's current value ("Dark"). */
  detail?: string;
  /** Default: `'action'`. A checkbox or radio item keeps the menu open when chosen. */
  kind?: 'action' | 'checkbox' | 'radio';
  /** A checkbox's or radio item's state: the app's (new items for a change, `update({ items })`). */
  checked?: boolean;
  danger?: boolean;
  disabled?: boolean;
  /** Called when the item is chosen, after the menu closed (a checkbox or radio item: it stays open). */
  onSelect?: () => void;
  /**
   * The item's own menu, beside its action: a ⋯ at its end, → (the ContextMenu key, Shift+F10) on the highlighted
   * item open it; choosing the item still calls `onSelect`.
   */
  menu?: readonly MenuEntry[];
};

/** An item that opens a submenu: it does nothing else. */
type SubmenuItem = {
  label: string;
  /** A CSS image, like `MenuItem.icon`. */
  icon?: string;
  /** A muted text before the arrow, e.g. the submenu's current choice ("Dark"). */
  detail?: string;
  disabled?: boolean;
  /** The submenu's entries. */
  submenu: readonly MenuEntry[];
};

/** Items separated by lines from the others, with an optional heading. */
type MenuSection = { label?: string; items: readonly (MenuItem | SubmenuItem)[] };

/** An entry of a menu: an item, or a section of items. Items next to each other without a section are one. */
type MenuEntry = MenuItem | SubmenuItem | MenuSection;

/** What can be changed later by `update()`; an `undefined` field changes nothing. */
type PopupMenuSettings = {
  /** The entries; new ones build the submenus again. */
  items: readonly MenuEntry[];
  /** Default: `'bottom-start'`. */
  placement?: MenuPlacement;
  /** Where the focus goes back to when the menu closes from the keyboard or by a choice. Default: the trigger. */
  returnFocus?: () => HTMLElement | null;
  /**
   * Every menu of it a sheet at the bottom of the window (a phone's layout): a child sheet over its parent, with an
   * entry back to it first. Default: `false`.
   */
  sheet?: boolean;
};

/**
 * The elements of the client, and the look. The menu creates its popup and its submenus' popups in the container
 * (each a `div` of its own, siblings: a submenu's popup must not be inside its parent's).
 */
type PopupMenuConfig = PopupMenuSettings & {
  /**
   * An empty element of the client; the menu owns its content (the popups: popovers with `role="menu"`, in the top
   * layer, so its place in the layout does not matter) and adds nothing outside it.
   */
  container: HTMLElement;
  /** The button that opens it. None for a context menu (`openAt()`). */
  triggerElement?: HTMLElement;
  /** What the popup is placed at. Default: the trigger. */
  anchorElement?: HTMLElement;
  /** The look, of the menu and its submenus. Default: `createMenuTheme()`. */
  theme?: MenuTheme;
  /** The library's texts ("Back to …" in a sheet) and the locale. Without: English. */
  i18n?: I18nAdapter;
};

/** A menu of the library's popup, from `createPopupMenu()`: its submenus are its own. */
type PopupMenu = Pick<Menu<never>, 'open' | 'openAt' | 'close' | 'toggle'> & {
  /** Changes settings; an `undefined` field changes nothing. */
  update: (settings: Partial<PopupMenuSettings>) => void;
  /** Destroys the menu and its submenus and removes their popups (the container is left empty). */
  destroy: () => void;
};
