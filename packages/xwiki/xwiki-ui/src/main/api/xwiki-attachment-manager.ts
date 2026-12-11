import type { UploadManagerClassConfig, UploadManagerElement } from '@local/upload-manager';

export type { XWikiAttachmentManagerClass, XWikiAttachmentManagerClassConfig, XWikiAttachmentManagerElement };

/** The config of `createXWikiAttachmentManagerClass()`: the upload manager's, without `defaultService` (XWiki's REST API). */
type XWikiAttachmentManagerClassConfig = Omit<UploadManagerClassConfig, 'defaultService'>;

/** An element class made by `createXWikiAttachmentManagerClass()`, to register under a tag of the app's choice. */
type XWikiAttachmentManagerClass = {
  new(): XWikiAttachmentManagerElement;
  readonly prototype: XWikiAttachmentManagerElement;
};

/** The upload manager of an XWiki page (its attachments): without a `service` of the app's, XWiki's REST API for `page`. */
type XWikiAttachmentManagerElement = UploadManagerElement & {
  /**
   * The page whose attachments are shown, as XWiki writes a reference: `Space.Page`, `A.B.Page`, `wiki:Space.Page`;
   * '' for the current page.
   */
  page: string;
};
