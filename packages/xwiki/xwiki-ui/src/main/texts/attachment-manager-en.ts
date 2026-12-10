export { EN };

// The attachment manager's English (en-US) texts as functions of their values and the locale: the default when the
// adapter has no translation, and the master of the MessageFormat 2 messages in `locales/xwiki-attachment-manager/`
// (`src/test/texts/texts.test.ts` checks that they match). Only values, `number()` and English's two plural forms.
// `error` comes as the error's message.

const number = (value: number, locale: string) => new Intl.NumberFormat(locale).format(value);

const files = (count: number, locale: string) => (count === 1 ? 'one file' : `${number(count, locale)} files`);

const EN = {
  columnName: () => 'Name',
  columnType: () => 'Type',
  columnSize: () => 'Size',
  columnDate: () => 'Date',
  columnAuthor: () => 'Posted by',
  columnVersion: () => 'Version',
  sizeSmall: () => 'Small (< 100 kB)',
  sizeMedium: () => 'Medium (100 kB – 1 MB)',
  sizeLarge: () => 'Large (≥ 1 MB)',
  empty: () => 'No attachments',
  upload: () => 'Upload',
  uploadTitle: () => 'Upload files',
  uploadDone: () => 'Done',
  download: () => 'Download',
  delete: () => 'Delete',
  deleteOne: () => 'Delete file',
  deleteTitle: ({ count }: { count: number }) => (count === 1 ? 'Delete file' : 'Delete files'),
  deleteQuestion: ({ name }: { name: string }) => `Delete "${name}"? This cannot be undone.`,
  deleteQuestionMany: ({ count }: { count: number }, locale: string) =>
    `Delete these ${number(count, locale)} files? This cannot be undone.`,
  uploaded: ({ count }: { count: number }, locale: string) => `Uploaded ${files(count, locale)}`,
  deleted: ({ count }: { count: number }, locale: string) => `Deleted ${files(count, locale)}`,
  deleteFailed: ({ error }: { error: string }) => `Could not delete: ${error}`,
};
