import type { I18nAdapter } from './i18n.js';
import type { ComboTheme } from './theme.js';

export type { ComboPopupConfig };

/** The library's popup (`comboPopup()`): its look, its texts, and an option's content. */
type ComboPopupConfig<T> = {
  /** The look. Default: `createComboTheme()`. */
  theme?: ComboTheme;
  /** The texts of the status line and the locale. Without: English. */
  i18n?: I18nAdapter;
  /** An option's content (beside the tick). Default: its label (`getLabel`). */
  renderOption?: (item: T) => string | Node;
};
