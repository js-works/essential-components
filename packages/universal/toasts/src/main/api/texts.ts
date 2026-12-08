import type { EN } from "../texts/en.js";
import type { TextParams } from "./i18n.js";

export type { ToastsParams, ToastsTextKey };

/** The keys of the texts of the toasts (the namespace `'toasts'`). */
type ToastsTextKey = keyof typeof EN;

/** The values each text gets in the adapter's `translate` (none so far: every text is `null`). */
type ToastsParams = TextParams<typeof EN>;
