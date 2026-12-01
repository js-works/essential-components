import { Stack } from '@mantine/core';
import { z } from 'zod';

import { NativeSelectField, SwitchField, TextField, useForm } from '@local/mantine-kit/form';

import type { User, UserValues } from '../../../domain/index.js';

export { DEPARTMENTS, UserForm };

const DEPARTMENTS = ['Management', 'Marketing', 'Sales', 'Finance', 'Human Resources', 'IT', 'Legal', 'Operations'];

// A new user, or a user's data, as the content of a form dialog, validated by form-validation (2026-10-06; a check of
// its own before): the name is required, the email required and valid; the server refuses an email another user has.
const userSchema = z.object({
  name: z.string().trim().min(1),
  email: z.email(),
  title: z.string().trim().default(''),
  department: z.string().min(1),
  active: z.boolean().default(true),
});

function UserForm({ user, save }: { user?: User; save: (values: UserValues) => Promise<void> }) {
  const { DialogForm, field } = useForm(userSchema, {
    initial: user ?? { department: DEPARTMENTS[0], active: true },
    submit: save,
  });

  return (
    <DialogForm>
      <Stack gap="sm">
        <TextField data-autofocus autoComplete="off" bind={field.name} label="Name" />
        <TextField type="email" autoComplete="off" bind={field.email} label="Email" />
        <TextField autoComplete="off" bind={field.title} label="Title" />
        <NativeSelectField data={DEPARTMENTS} bind={field.department} label="Department" />
        <SwitchField bind={field.active} label="Active (may sign in and has access)" />
      </Stack>
    </DialogForm>
  );
}
