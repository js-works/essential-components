export type { MenuTheme };

/**
 * The look of the library's popup menu (`createPopupMenu()`): CSS values, put into its stylesheet. `item…`: an item
 * (`Active`: highlighted by keyboard or pointer, `Danger`, `Disabled`); `section…`: a section's heading; `separator…`:
 * the line between sections; `sheet…`: the menu as a sheet at the bottom of the window; `itemMenuButton…`: the ⋯ of an item with a menu of its own; `submenuArrow…`: the arrow of an item with a submenu; `checkboxMark…`, `radioMark…`: the
 * mark of a checkbox or radio item (`Unchecked`: not checked, e.g. an empty box; `none` by default). The default:
 * `createMenuTheme()`.
 *
 * An icon is a CSS image (`url(…)` of an SVG, or a variable of a UI library), drawn as a mask in its color: only its
 * shape counts. A two-color mark: a second layer behind it (`…SecondaryIcon`, `…SecondaryColor`; `none`: none).
 */
type MenuTheme = {
  backgroundColor: string;
  borderColor: string;
  borderRadius: string;
  boxShadow: string;
  checkboxMarkColor: string;
  checkboxMarkIcon: string;
  checkboxMarkSecondaryColor: string;
  checkboxMarkSecondaryIcon: string;
  checkboxMarkUncheckedColor: string;
  checkboxMarkUncheckedIcon: string;
  checkboxMarkUncheckedSecondaryColor: string;
  checkboxMarkUncheckedSecondaryIcon: string;
  /** The `detail` and the shortcut. */
  detailTextColor: string;
  fontFamily: string;
  /** The base size: everything else is relative to it (`em`). */
  fontSize: string;
  itemActiveBackgroundColor: string;
  itemBorderRadius: string;
  itemDangerTextColor: string;
  itemDisabledTextColor: string;
  /** The ring of the highlighted item while the menu has the focus from the keyboard. */
  itemFocusRingColor: string;
  itemIconColor: string;
  /** The ⋯ of an item with a menu of its own. */
  itemMenuButtonColor: string;
  itemMenuButtonIcon: string;
  /** The popup's height at most (never more than the room beside its anchor). */
  maxHeight: string;
  minWidth: string;
  radioMarkColor: string;
  radioMarkIcon: string;
  radioMarkSecondaryColor: string;
  radioMarkSecondaryIcon: string;
  radioMarkUncheckedColor: string;
  radioMarkUncheckedIcon: string;
  radioMarkUncheckedSecondaryColor: string;
  radioMarkUncheckedSecondaryIcon: string;
  sectionTextColor: string;
  separatorColor: string;
  /** What dims the page behind a sheet (`sheet`). */
  sheetBackdropColor: string;
  sheetBorderRadius: string;
  submenuArrowColor: string;
  submenuArrowIcon: string;
  textColor: string;
};
