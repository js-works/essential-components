import type { EN } from '../texts/en.js';
import type { TextParams } from './i18n.js';

export type { FormsParams, FormsTextKey };

/** The keys of the library's texts (the namespace `'forms'`). */
type FormsTextKey = keyof typeof EN;

/** The values each text gets in the adapter's `translate`. */
type FormsParams = TextParams<typeof EN>;
