import type { MenuTheme } from '@local/menu-kit';
import { createMenuTheme } from '@local/menu-kit';

import type { FormsTheme } from '../api/theme.js';

export { menuThemeOf };

// menu-kit's popup menu in the forms' theme, one per theme.
const menuThemes = new WeakMap<FormsTheme, MenuTheme>();

function menuThemeOf(theme: FormsTheme): MenuTheme {
  let menuTheme = menuThemes.get(theme);

  if (menuTheme === undefined) {
    menuTheme = createMenuTheme({
      backgroundColor: theme.fieldBackgroundColor,
      borderColor: theme.borderColor,
      borderRadius: theme.popupBorderRadius,
      boxShadow: theme.popupBoxShadow,
      checkboxMarkColor: theme.accentColor,
      detailTextColor: theme.mutedTextColor,
      fontSize: theme.fontSize,
      itemActiveBackgroundColor: theme.hoverBackgroundColor,
      itemBorderRadius: theme.borderRadius,
      itemDangerTextColor: theme.dangerColor,
      itemFocusRingColor: theme.accentColor,
      itemIconColor: theme.mutedTextColor,
      radioMarkColor: theme.accentColor,
      sectionTextColor: theme.mutedTextColor,
      separatorColor: theme.dividerColor,
      textColor: theme.fieldTextColor,
    });
    menuThemes.set(theme, menuTheme);
  }

  return menuTheme;
}
