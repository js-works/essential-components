import { Button, Code, Group, Stack, Text, Title } from '@mantine/core';
import { useState } from 'react';
import { z } from 'zod';

import { DateField } from '../main/form/dates/index.js';
import type { AutocompleteOption } from '../main/form/index.js';
import {
  AutocompleteField,
  CheckboxField,
  ComboField,
  NumberField,
  PasswordField,
  SelectField,
  SwitchField,
  TextareaField,
  TextField,
  useForm,
} from '../main/form/index.js';

export { FormDemo };

// The schema is the single source of truth: types, required, bounds, defaults and the messages' parameters all come
// from it. `signup.passwordsDiffer` and `signup.taken` are the app's own messages (keys of its i18next).
const SCHEMA = z
  .object({
    name: z.string().min(2).max(40),
    email: z.email(),
    age: z.number().int().min(18).max(120),
    password: z.string().min(8),
    confirm: z.string(),
    country: z.enum(['de', 'at', 'ch']),
    languages: z.array(z.string()).min(1),
    city: z.string().optional(),
    mentor: z.string().optional(),
    team: z.array(z.string()).optional(),
    birthday: z.date().optional(),
    about: z.string().max(200).optional(),
    newsletter: z.boolean().default(false),
    terms: z.literal(true),
  })
  .refine((data) => data.password === data.confirm, { path: ['confirm'], message: 'signup.passwordsDiffer' });

const COUNTRIES = [
  { value: 'de', label: 'Germany' },
  { value: 'at', label: 'Austria' },
  { value: 'ch', label: 'Switzerland' },
];

const LANGUAGES = ['English', 'German', 'French', 'Italian', 'Spanish'];

const CITIES = ['Berlin', 'Hamburg', 'Munich', 'Vienna', 'Zurich', 'Geneva', 'Basel', 'Graz'];

const PEOPLE: readonly AutocompleteOption[] = [
  { value: 'p1', label: 'Anna Schmidt', description: 'Sales' },
  { value: 'p2', label: 'Ben Keller', description: 'Engineering' },
  { value: 'p3', label: 'Clara Weber', description: 'Engineering' },
  { value: 'p4', label: 'David Huber', description: 'Finance' },
  { value: 'p5', label: 'Eva Brunner', description: 'Sales' },
];

// A made-up search on a server: the people whose name or department contains the text, after 500ms.
async function findPeople(query: string, signal: AbortSignal): Promise<readonly AutocompleteOption[]> {
  await new Promise((resolve) => setTimeout(resolve, 500));
  signal.throwIfAborted();
  const text = query.toLowerCase();

  return PEOPLE.filter((person) => `${person.label} ${person.description}`.toLowerCase().includes(text));
}

// A made-up server: it knows one email, and fails for one name.
async function signUp(data: z.output<typeof SCHEMA>): Promise<{ taken: boolean }> {
  await new Promise((resolve) => setTimeout(resolve, 600));

  if (data.name.toLowerCase() === 'boom') {
    throw new Error('The server is down.');
  }

  return { taken: data.email.toLowerCase() === 'taken@example.com' };
}

// A sign-up form of the kit's Mantine fields: each field renders again only when its own value or message changes.
function FormDemo() {
  const [sent, setSent] = useState<string>();
  const form = useForm(SCHEMA, {
    labels: 'signup',
    submit: async (data, { reset }) => {
      const { taken } = await signUp(data);

      if (taken) {
        return { fieldErrors: { email: 'signup.taken' } };
      }

      const { confirm: _confirm, ...shown } = data;

      setSent(JSON.stringify(shown, null, 2));
      reset();

      return undefined;
    },
  });
  const { field } = form;

  return (
    <Group align="start" gap="xl" grow>
      <form {...form.form}>
        <Stack maw={420}>
          <TextField bind={field.name} autoComplete="off" />
          <TextField bind={field.email} type="email" autoComplete="off" />
          <NumberField bind={field.age} />
          <PasswordField bind={field.password} validateOn="change" autoComplete="new-password" />
          <PasswordField bind={field.confirm} autoComplete="new-password" />
          <SelectField bind={field.country} data={COUNTRIES} />
          <SelectField multiple bind={field.languages} data={LANGUAGES} />
          <ComboField bind={field.city} data={CITIES} clearable />
          <AutocompleteField bind={field.mentor} load={findPeople} clearable />
          <AutocompleteField multiple bind={field.team} load={findPeople} minQueryLength={0} />
          <DateField bind={field.birthday} valueFormat="YYYY-MM-DD" clearable />
          <TextareaField bind={field.about} autosize minRows={2} />
          <SwitchField bind={field.newsletter} />
          <CheckboxField bind={field.terms} />
          {form.formError === undefined ? null : <Text c="danger" role="alert">{form.formError}</Text>}
          <Group>
            <Button type="submit" loading={form.submitting}>Sign up</Button>
            <Button variant="default" onClick={form.reset}>Reset</Button>
          </Group>
          <Text size="sm" c="dimmed">
            Try: an email that is already taken (taken@example.com), the name "boom" (the server fails), different
            passwords.
          </Text>
        </Stack>
      </form>
      <Stack>
        <Title order={4}>State</Title>
        <Code>valid: {String(form.valid)} · submitting: {String(form.submitting)}</Code>
        <Title order={4}>Sent to the server</Title>
        <Code block>{sent ?? 'Nothing sent yet.'}</Code>
      </Stack>
    </Group>
  );
}
