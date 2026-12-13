import type { EN } from '../texts/en.js';
import type { TextParams } from './i18n.js';

export type { UiElementsParams, UiElementsTextKey };

/** The keys of the library's texts (the namespace `'uiElements'`). */
type UiElementsTextKey = keyof typeof EN;

/** The values each text gets in the adapter's `translate`. */
type UiElementsParams = TextParams<typeof EN>;
