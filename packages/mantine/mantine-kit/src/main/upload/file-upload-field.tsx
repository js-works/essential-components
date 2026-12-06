import type { FileItem, FileUploadProps } from '@local/file-upload/react';

import { defineField } from '../core/form-engine/define-field.js';
import { FileUpload } from './file-upload.js';

export type { UploadedFile };
export { FileUploadField };

/** A file of the field's value: its state and, once uploaded, the app's result (e.g. the stored file's id). */
type UploadedFile = { status: string; result?: string };

// The form's props of the upload: the field sets them.
type ControlledProps = 'onChange' | 'error' | 'label' | 'name' | 'required' | 'ref';

/**
 * The file upload as a field (a schema like `z.array(z.object({ status: z.string(), result: z.string().optional() }))`
 * with refinements for failed and unfinished uploads): its value the files that were not rejected (`undefined` without
 * one, so "required"); its message shown by the upload itself (`error`, no popover). `onItems`: every change of the
 * upload's items, e.g. to discard uploaded files when the dialog is cancelled.
 */
const FileUploadField = defineField<
  readonly UploadedFile[],
  Omit<FileUploadProps, ControlledProps> & { onItems?: (items: readonly FileItem[]) => void }
>((f, { onItems, ...props }) => (
  <FileUpload
    {...props}
    ref={f.ref}
    name={f.name}
    label={f.label}
    required={f.required}
    error={f.error}
    onChange={(items) => {
      onItems?.(items);
      const files = items
        .filter((item) => item.status !== 'rejected')
        .map(({ status, result }) => ({ status, result }));

      f.onChange(files.length === 0 ? undefined : files);
    }}
  />
));
