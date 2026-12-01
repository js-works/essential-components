import { Stack, Text } from '@mantine/core';
import { z } from 'zod';

import type { UploadFunction } from '@local/file-upload';
import { useForm } from '@local/mantine-kit/form';
import { FileUploadField } from '@local/mantine-kit/upload';

import { DOCUMENT_CATEGORIES } from '../../../domain/index.js';
import { useTranslate } from '../../../shared/lib/i18n/index.js';
import { FormSelectField } from '../../../shared/ui/form-select.js';

export { DocumentsForm, documentsSchema };

// Documents for an employee's records: their category, and the files, uploaded at once. The files' value is the state
// of each file (no file: no value, so "required"); a failed or unfinished upload is an error of the field, shown by the
// upload. "Save" attaches the uploaded files. Like the Time Tracker's doctor's note.
const documentsSchema = z.object({
  category: z.enum(DOCUMENT_CATEGORIES),
  files: z
    .array(z.object({ status: z.string(), result: z.string().optional() }))
    .min(1)
    .refine(
      (files) => !files.some((file) => file.status === 'error' || file.status === 'aborted'),
      'errors.uploadFailed',
    )
    .refine((files) => files.every((file) => file.status === 'done'), 'errors.uploadPending'),
});

function DocumentsForm({ name, upload, save }: {
  name: string;
  upload: UploadFunction;
  save: (values: z.output<typeof documentsSchema>) => Promise<void>;
}) {
  const t = useTranslate();
  const { DialogForm, field } = useForm(documentsSchema, {
    labels: 'documentsForm',
    initial: { category: 'other' },
    submit: save,
  });

  return (
    <DialogForm>
      <Stack gap="sm">
        <Text size="sm" c="dimmed">{t('documents.explain', { name })}</Text>
        <FormSelectField
          bind={field.category}
          data={DOCUMENT_CATEGORIES.map((value) => ({ value, label: t(`documentCategory.${value}`) }))}
        />
        <FileUploadField
          bind={field.files}
          className="human-resources__upload"
          accept="application/pdf,image/*,.doc,.docx"
          multiple
          upload={upload}
        />
      </Stack>
    </DialogForm>
  );
}
