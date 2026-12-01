import { Stack } from '@mantine/core';
import { z } from 'zod';

import { TextareaField, TextField, useForm } from '@local/mantine-kit/form';

export { RoleForm };

type Values = { name: string; description: string };

// A role's name and description, as the content of a form dialog (its permissions are edited on its page), validated by
// form-validation: the name is required; the server refuses a name another role has.
const roleSchema = z.object({
  name: z.string().trim().min(1),
  description: z.string().trim().default(''),
});

function RoleForm({ initial, save }: { initial?: Values; save: (values: Values) => Promise<void> }) {
  const { DialogForm, field } = useForm(roleSchema, { initial, submit: save });

  return (
    <DialogForm>
      <Stack gap="sm">
        <TextField bind={field.name} label="Name" data-autofocus autoComplete="off" />
        <TextareaField bind={field.description} label="Description" autosize minRows={2} />
      </Stack>
    </DialogForm>
  );
}
