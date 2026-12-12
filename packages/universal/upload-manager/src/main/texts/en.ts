export { EN };

// The upload manager's English (en-US) texts as functions of their values and the locale: the default when the
// adapter has no translation, and the master of the MessageFormat 2 messages in `locales/upload-manager/`
// (`src/test/texts/texts.test.ts` checks that they match). Only values, `number()` and English's two plural forms.
// `error` comes as the error's message.

const number = (value: number, locale: string) => new Intl.NumberFormat(locale).format(value);

const files = (count: number, locale: string) => (count === 1 ? 'one file' : `${number(count, locale)} files`);

const EN = {
  columnName: () => 'Name',
  columnType: () => 'Type',
  columnSize: () => 'Size',
  columnDate: () => 'Uploaded',
  columnAuthor: () => 'Uploaded by',
  sizeSmall: () => 'Small (< 100 kB)',
  sizeMedium: () => 'Medium (100 kB – 1 MB)',
  sizeLarge: () => 'Large (≥ 1 MB)',
  empty: () => 'No files',
  download: () => 'Download',
  downloadSelectedFile: () => 'Selected file',
  downloadSelectedFileGz: () => 'Selected file as GZ',
  downloadSelected: ({ count, format }: { count: number; format: string }) =>
    `Selected ${count === 1 ? 'file' : 'files'} as ${format}`,
  downloadAll: ({ format }: { format: string }) => `All files as ${format}`,
  downloadFailed: ({ error }: { error: string }) => `Could not download: ${error}`,
  packing: ({ count, format }: { count: number; format: string }, locale: string) =>
    `Packing ${files(count, locale)} as ${format}…`,
  packed: ({ count, format }: { count: number; format: string }, locale: string) =>
    `Packed ${files(count, locale)} as ${format}`,
  upload: () => 'Upload',
  uploadTitle: () => 'Upload files',
  uploadFailed: ({ name, error }: { name: string; error: string }) => `Could not upload "${name}": ${error}`,
  close: () => 'Close',
  apply: () => 'Apply',
  addFiles: ({ count }: { count: number }, locale: string) => `Add ${files(count, locale)}`,
  discardFiles: () => 'Discard',
  stagedPending: () => 'Wait until every file is uploaded, or remove the failed ones.',
  added: ({ count }: { count: number }, locale: string) => `Added ${files(count, locale)}`,
  addFailed: ({ error }: { error: string }) => `Could not add the files: ${error}`,
  rename: () => 'Rename',
  renameTitle: () => 'Rename file',
  renameName: () => 'Name',
  renameEmpty: () => 'Please enter a name.',
  renamed: ({ name }: { name: string }) => `"${name}" renamed`,
  delete: () => 'Delete',
  deleteOne: () => 'Delete file',
  deleteTitle: ({ count }: { count: number }) => (count === 1 ? 'Delete file' : 'Delete files'),
  deleteQuestion: ({ name }: { name: string }) => `Delete "${name}"? This cannot be undone.`,
  deleteQuestionMany: ({ count }: { count: number }, locale: string) =>
    `Delete these ${number(count, locale)} files? This cannot be undone.`,
  deleted: ({ count }: { count: number }, locale: string) => `Deleted ${files(count, locale)}`,
  deleteFailed: ({ error }: { error: string }) => `Could not delete: ${error}`,
};
