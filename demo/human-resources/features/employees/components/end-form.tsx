import { Stack, Text } from '@mantine/core';
import { z } from 'zod';

import { SwitchField, useForm } from '@local/mantine-kit/form';
import { DatePickerField } from '@local/mantine-kit/form/dates';

import { useTranslate } from '../../../shared/lib/i18n/index.js';

export { EndForm, endSchema };

// The end of an employment: the last day (not before the first: the server says so), and whether the offboarding
// checklist starts (unless there is one).
const endSchema = z.object({
  endDate: z.string().min(1),
  offboarding: z.boolean().default(false),
});

function EndForm({ name, initial, canStartOffboarding, save }: {
  name: string;
  initial: string;
  canStartOffboarding: boolean;
  save: (values: z.output<typeof endSchema>) => Promise<void>;
}) {
  const t = useTranslate();
  const { DialogForm, field } = useForm(endSchema, {
    labels: 'endForm',
    initial: { endDate: initial, offboarding: canStartOffboarding },
    submit: save,
  });

  return (
    <DialogForm>
      <Stack gap="sm">
        <Text size="sm">{t('employees.endExplain', { name })}</Text>
        <DatePickerField
          valueFormat="ll"
          popoverProps={{ floatingStrategy: 'fixed' }}
          data-autofocus
          bind={field.endDate}
        />
        {canStartOffboarding && <SwitchField bind={field.offboarding} />}
      </Stack>
    </DialogForm>
  );
}
