import type { EN } from '../texts/en.js';
import type { TextParams } from './i18n.js';

export type { MenuParams, MenuTextKey };

/** The keys of the library's texts (the namespace `'menuKit'`). */
type MenuTextKey = keyof typeof EN;

/** The values each text gets in the adapter's `translate`. */
type MenuParams = TextParams<typeof EN>;
