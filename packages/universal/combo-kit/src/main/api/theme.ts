export type { ComboSelectionMarkPosition, ComboTheme };

/**
 * Where an option's selection mark is: before its content, after it, or none (`selectionMark…Position`).
 */
type ComboSelectionMarkPosition = 'start' | 'end' | 'none';

/**
 * The look of the library's popup (`comboPopup()`): CSS values, put into its stylesheet. `option…`: an option
 * (`Active`: highlighted by keyboard or pointer, `Selected`: picked); `group…`: a group's heading; `status…`: the
 * status line ("Loading…", "No matches"); `selectionMark…`: the mark of a picked option (a tick, a checkbox; `Multiple`:
 * with `multiple`, `MultipleUnselected`: an option that is not picked there, e.g. an empty box). The default:
 * `createComboTheme()`.
 *
 * A mark's icon is a CSS image (`url(…)` of an SVG, or a variable of a UI library), drawn as a mask in its color: only
 * its shape counts. A two-color icon: a second layer behind it (`…SecondaryIcon`, `…SecondaryColor`; `none`: none).
 */
type ComboTheme = {
  backgroundColor: string;
  borderColor: string;
  borderRadius: string;
  boxShadow: string;
  fontFamily: string;
  /** The base size: everything else is relative to it (`em`). */
  fontSize: string;
  groupTextColor: string;
  /** The popup's height at most (never more than the room beside the anchor). */
  maxHeight: string;
  optionActiveBackgroundColor: string;
  optionBorderRadius: string;
  optionDisabledTextColor: string;
  /** A picked option that is highlighted. Default: `optionActiveBackgroundColor`. */
  optionSelectedActiveBackgroundColor?: string;
  optionSelectedBackgroundColor: string;
  optionSelectedFontWeight: string;
  optionSelectedTextColor: string;
  selectionMarkColor: string;
  selectionMarkIcon: string;
  /** Default: `selectionMarkColor`. */
  selectionMarkMultipleColor?: string;
  /** Default: `selectionMarkIcon`. */
  selectionMarkMultipleIcon?: string;
  /** Default: `selectionMarkPosition`. */
  selectionMarkMultiplePosition?: ComboSelectionMarkPosition;
  /** Default: `selectionMarkSecondaryColor`. */
  selectionMarkMultipleSecondaryColor?: string;
  /** Default: `selectionMarkSecondaryIcon`. */
  selectionMarkMultipleSecondaryIcon?: string;
  selectionMarkMultipleUnselectedColor: string;
  selectionMarkMultipleUnselectedIcon: string;
  selectionMarkMultipleUnselectedSecondaryColor: string;
  selectionMarkMultipleUnselectedSecondaryIcon: string;
  selectionMarkPosition: ComboSelectionMarkPosition;
  selectionMarkSecondaryColor: string;
  selectionMarkSecondaryIcon: string;
  statusTextColor: string;
  textColor: string;
};
