import type { EN } from '../texts/en.js';
import type { TextParams } from './i18n.js';

export type { UploadManagerParams, UploadManagerTextKey };

/** The keys of the upload manager's texts (the namespace `'uploadManager'`). */
type UploadManagerTextKey = keyof typeof EN;

/** The values each text gets in the adapter's `translate` (raw numbers; `error` the error's message). */
type UploadManagerParams = TextParams<typeof EN>;
