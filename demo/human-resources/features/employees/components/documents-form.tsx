import { Stack, Text } from '@mantine/core';
import { z } from 'zod';

import { SelectField, useForm } from '@local/mantine-kit/form';
import { FileUpload } from '@local/mantine-kit/upload';
import type { UploadFunction } from '@local/ui-elements/file-upload';

import { DOCUMENT_CATEGORIES } from '../../../domain/index.js';
import { useTranslate } from '../../../shared/lib/i18n/index.js';

export { DocumentsForm, documentsSchema };

// Documents for an employee's records: their category, and the files, uploaded at once. The files' value is the ids of
// the uploaded files (none: "required"); a failed or unfinished upload keeps the form from saving, shown by the upload.
// "Save" attaches the uploaded files. Like the Time Tracker's doctor's note.
const documentsSchema = z.object({
  category: z.enum(DOCUMENT_CATEGORIES),
  files: z.array(z.string()).min(1),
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
        <SelectField
          bind={field.category}
          data={DOCUMENT_CATEGORIES.map((value) => ({ value, label: t(`documentCategory.${value}`) }))}
        />
        <FileUpload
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
