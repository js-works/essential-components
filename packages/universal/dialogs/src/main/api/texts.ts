import type { EN } from "../texts/en.js";
import type { TextParams } from "./i18n.js";

export type { DialogsParams, DialogsTextKey };

/** The keys of the texts of the dialogs (the namespace `'dialogs'`). */
type DialogsTextKey = keyof typeof EN;

/** The values each text gets in the adapter's `translate` (none so far: every text is `null`). */
type DialogsParams = TextParams<typeof EN>;
