import type { EN } from '../texts/attachment-manager-en.js';
import type { TextParams } from './i18n.js';

export type { XWikiAttachmentManagerParams, XWikiAttachmentManagerTextKey };

/** The keys of the attachment manager's texts (the namespace `'xwikiAttachmentManager'`). */
type XWikiAttachmentManagerTextKey = keyof typeof EN;

/** The values each text gets in the adapter's `translate` (raw numbers; `error` the error's message). */
type XWikiAttachmentManagerParams = TextParams<typeof EN>;
