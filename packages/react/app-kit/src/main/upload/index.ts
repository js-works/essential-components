// The entry `@local/app-kit/upload`: the file upload in an app's look and texts (`FileUpload`, also a field of a form by
// its `bind`: `<FileUpload bind={field.attachments} />`), the upload manager (`UploadManager`, its service's types),
// and everything of `@local/ui-elements/file-upload/react` as it is.
export * from '@local/ui-elements/file-upload/react';
export type {
  UploadedFile,
  UploadMode,
  UploadPosition,
  UploadService,
  UploadServiceParams,
} from '@local/upload-manager';

export { FileUpload } from './file-upload.js';
export type { UploadManagerProps } from './upload-manager.js';
export { UploadManager } from './upload-manager.js';
