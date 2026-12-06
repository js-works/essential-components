import { Button, Code, Group, Stack, Text } from '@mantine/core';
import { useState } from 'react';
import { z } from 'zod';

import type { AutocompleteOption } from '@local/mantine-kit/form';
import { AutocompleteField, CheckboxField, SelectField, TextField, useForm } from '@local/mantine-kit/form';
import { DatePickerField } from '@local/mantine-kit/form/dates';
import type { UploadFunction } from '@local/mantine-kit/upload';
import { FileUploadField } from '@local/mantine-kit/upload';

import { pageExample } from './example-app';

export { FormExample };

const SCHEMA = z.object({
  name: z.string().trim().min(2),
  email: z.email(),
  country: z.enum(['de', 'at', 'ch']),
  mentor: z.string().optional(),
  start: z.string().min(1),
  documents: z
    .array(z.object({ status: z.string(), result: z.string().optional() }))
    .refine((files) => files.every((file) => file.status === 'done'), 'Wait until every file is uploaded.')
    .optional(),
  terms: z.literal(true),
});

const COUNTRIES = [
  { value: 'de', label: 'Germany' },
  { value: 'at', label: 'Austria' },
  { value: 'ch', label: 'Switzerland' },
];

const PEOPLE: readonly AutocompleteOption[] = [
  { value: 'p1', label: 'Anna Schmidt', description: 'Sales' },
  { value: 'p2', label: 'Ben Keller', description: 'Engineering' },
  { value: 'p3', label: 'Clara Weber', description: 'Engineering' },
  { value: 'p4', label: 'David Huber', description: 'Finance' },
];

// A made-up search on a server: the people whose name or department contains the text, after 400ms.
async function findPeople(query: string, signal: AbortSignal): Promise<readonly AutocompleteOption[]> {
  await new Promise((resolve) => setTimeout(resolve, 400));
  signal.throwIfAborted();
  const text = query.toLowerCase();

  return PEOPLE.filter((person) => `${person.label} ${person.description}`.toLowerCase().includes(text));
}

// A made-up upload: nothing is sent, the progress is made up, the result a made-up id.
const fakeUpload: UploadFunction = ({ file, signal, onProgress }) =>
  new Promise((resolve, reject) => {
    let progress = 0;

    const timer = setInterval(() => {
      progress = Math.min(1, progress + 0.1);
      onProgress(progress);

      if (progress === 1) {
        clearInterval(timer);
        resolve(`id-${file.name}`);
      }
    }, 150);

    signal.addEventListener('abort', () => {
      clearInterval(timer);
      reject(signal.reason);
    });
  });

// A form of the kit's fields: the schema gives the types, required, the limits and the messages.
function SignUpForm() {
  const [sent, setSent] = useState<string>();
  const form = useForm(SCHEMA, {
    labels: 'signup',
    submit: async (data, { reset }) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      setSent(JSON.stringify(data, null, 2));
      reset();

      return undefined;
    },
  });
  const { field } = form;

  return (
    <form {...form.form} className="mantine-kit-docs-example__page">
      <Stack maw={420}>
        <TextField bind={field.name} autoComplete="off" />
        <TextField bind={field.email} type="email" autoComplete="off" />
        <SelectField bind={field.country} data={COUNTRIES} />
        <AutocompleteField bind={field.mentor} load={findPeople} minQueryLength={0} clearable />
        <DatePickerField bind={field.start} clearable />
        <FileUploadField bind={field.documents} multiple upload={fakeUpload} />
        <CheckboxField bind={field.terms} />
        <Group>
          <Button type="submit" loading={form.submitting}>Sign up</Button>
          <Button variant="default" onClick={form.reset}>Reset</Button>
        </Group>
        <Text size="sm" c="dimmed">Sent:</Text>
        <Code block>{sent ?? 'Nothing yet.'}</Code>
      </Stack>
    </form>
  );
}

const FormExample = pageExample(SignUpForm);
