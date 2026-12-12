import type { I18nAdapter } from './i18n.js';

export type {
  UploadedFile,
  UploadManagerClass,
  UploadManagerClassConfig,
  UploadManagerElement,
  UploadPosition,
  UploadService,
  UploadServiceParams,
};

/** The config of `createUploadManagerClass()`: the same for every element of the class. */
type UploadManagerClassConfig = {
  /**
   * The locale and the texts: the manager's (the namespace `'uploadManager'`) and those of the components in it
   * (`'dataTable'`, `'fileUpload'`, `'dialogs'`, `'toasts'`); en-US and English without one.
   */
  i18n?: I18nAdapter;
  /**
   * The service of an element whose app sets none (`service` null), asked whenever the element sets its table up:
   * when it is connected, on a new `heading` or `service`, and on any attribute a subclass observes. For a subclass
   * bound to one system: XWiki's reads its attribute `page` (`static observedAttributes = ['heading',
   * 'upload-position', 'page']`).
   */
  defaultService?: (element: UploadManagerElement) => UploadService | null;
};

/** An element class made by `createUploadManagerClass()`, to register under a tag of the app's choice. */
type UploadManagerClass = {
  new(): UploadManagerElement;
  readonly prototype: UploadManagerElement;
};

/** The upload manager: the files of one place (a page, a record), with upload, download and delete. */
type UploadManagerElement = HTMLElement & {
  /** The title above the table; '' shows none. */
  heading: string;
  /** Where the files come from; null (the default): none, the element is empty. */
  service: UploadService | null;
  /**
   * Where the upload is (the attribute `upload-position`): `inline` (the default) a dropzone below the table, `drawer`
   * an "Upload" action in the table's toolbar that opens a drawer with it. An invalid attribute is `inline`; an invalid
   * property throws a `RangeError`.
   */
  uploadPosition: UploadPosition;
  /** Loads the files again. */
  reload: () => void;
};

/** Where the upload manager's upload is: below the table, or in a drawer (see `uploadPosition`). */
type UploadPosition = 'inline' | 'drawer';

/** A file, in its current version. */
type UploadedFile = {
  /** The file name, unique in its place. */
  name: string;
  /** In bytes. */
  size: number;
  /** Who uploaded it, as it is shown (a name). */
  author?: string;
  /** When it was uploaded. */
  date: Date;
  /** Where to download it. */
  url: string;
};

/** What `upload` gets: the file, a signal that aborts it, and a callback for its progress (0 to 1). */
type UploadServiceParams = {
  file: File;
  signal: AbortSignal;
  onProgress: (fraction: number) => void;
};

/** The files of one place: the app's server, a wiki's REST API (e.g. `@local/xwiki-ui`'s), a made-up one. */
type UploadService = {
  /** All files. */
  list: (signal: AbortSignal) => Promise<readonly UploadedFile[]>;
  /** Adds a file (one with the name of a file replaces it, or becomes its next version). */
  upload: (params: UploadServiceParams) => Promise<void>;
  /** Deletes a file. */
  delete: (name: string) => Promise<void>;
};
