import type { I18nAdapter } from './i18n.js';

export type {
  XWikiAttachment,
  XWikiAttachmentManagerClass,
  XWikiAttachmentManagerClassConfig,
  XWikiAttachmentManagerElement,
  XWikiAttachmentService,
  XWikiUploadParams,
};

/** The config of `createXWikiAttachmentManagerClass()`: the same for every element of the class. */
type XWikiAttachmentManagerClassConfig = {
  /**
   * The locale and the texts: the manager's (the namespace `'xwikiAttachmentManager'`) and those of the components in
   * it (`'dataTable'`, `'fileUpload'`, `'dialogs'`, `'toasts'`); en-US and English without one.
   */
  i18n?: I18nAdapter;
};

/** An element class made by `createXWikiAttachmentManagerClass()`, to register under a tag of the app's choice. */
type XWikiAttachmentManagerClass = {
  new(): XWikiAttachmentManagerElement;
  readonly prototype: XWikiAttachmentManagerElement;
};

/** The attachment manager: the attachments of one XWiki page, with upload, download and delete. */
type XWikiAttachmentManagerElement = HTMLElement & {
  /**
   * The page whose attachments are shown, as XWiki writes a reference: `Space.Page`, `A.B.Page`, `wiki:Space.Page`;
   * '' for the current page. Used by the default service (XWiki's REST API).
   */
  page: string;
  /** The title above the table; '' shows none. */
  heading: string;
  /** Where the attachments come from; null (the default): XWiki's REST API for `page`. */
  service: XWikiAttachmentService | null;
  /** Loads the attachments again. */
  reload: () => void;
};

/** An attachment of a page, in its current version. */
type XWikiAttachment = {
  /** The file name, unique on the page. */
  name: string;
  /** In bytes. */
  size: number;
  mimeType: string;
  /** Who uploaded the current version: the reference of the user's page, e.g. `XWiki.Admin`. */
  author: string;
  /** When the current version was uploaded. */
  date: Date;
  version: string;
  /** Where to download the current version. */
  url: string;
};

/** What `upload` gets: the file, a signal that aborts it, and a callback for its progress (0 to 1). */
type XWikiUploadParams = {
  file: File;
  signal: AbortSignal;
  onProgress: (fraction: number) => void;
};

/**
 * The attachments of one page: XWiki's REST API (`createRestAttachmentService()`), or anything with the same three
 * functions (e.g. a made-up one for a demo or a test).
 */
type XWikiAttachmentService = {
  /** All attachments of the page. */
  list: (signal: AbortSignal) => Promise<readonly XWikiAttachment[]>;
  /** Adds a file, or a new version of the attachment with the same name. */
  upload: (params: XWikiUploadParams) => Promise<void>;
  /** Deletes an attachment (all its versions). */
  delete: (name: string) => Promise<void>;
};
