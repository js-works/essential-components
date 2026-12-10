import type { EN } from '../texts/en.js';
import type { TextParams } from './i18n.js';

export type { ComboParams, ComboTextKey };

/** The keys of the library's texts (the namespace `'comboKit'`). */
type ComboTextKey = keyof typeof EN;

/** The values each text gets in the adapter's `translate`. */
type ComboParams = TextParams<typeof EN>;
