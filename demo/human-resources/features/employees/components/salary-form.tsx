import { Group, Stack, Text } from '@mantine/core';
import { z } from 'zod';

import { useFormat } from '@local/mantine-kit';
import { NumberField, TextareaField, useForm } from '@local/mantine-kit/form';
import { DatePickerField } from '@local/mantine-kit/form/dates';

import type { SalaryChange } from '../../../domain/index.js';
import { SALARY_REASONS } from '../../../domain/index.js';
import { formatMoney } from '../../../shared/lib/format.js';
import { useTranslate } from '../../../shared/lib/i18n/index.js';
import { FormSelectField } from '../../../shared/ui/form-select.js';

export { SalaryForm, salarySchema };

// A change of the salary: from a date on (not before the first day: the server says so), the new yearly gross, why,
// a note.
const salarySchema = z.object({
  from: z.string().min(1),
  amount: z.number().min(1),
  reason: z.enum(SALARY_REASONS),
  note: z.string().trim().default(''),
});

function SalaryForm({ current, from, save }: {
  current: SalaryChange | undefined;
  from: string;
  save: (values: z.output<typeof salarySchema>) => Promise<void>;
}) {
  const format = useFormat();
  const t = useTranslate();
  const { DialogForm, field } = useForm(salarySchema, {
    labels: 'salaryForm',
    initial: { from, amount: current?.amount, reason: 'raise' },
    submit: save,
  });

  return (
    <DialogForm>
      <Stack gap="sm">
        {current !== undefined && (
          <Text size="sm" c="dimmed">{t('salary.current', { amount: formatMoney(format, current.amount) })}</Text>
        )}
        <Group grow align="flex-start">
          <NumberField
            allowDecimal={false}
            thousandSeparator
            min={0}
            step={1000}
            prefix="€ "
            data-autofocus
            bind={field.amount}
          />
          <DatePickerField valueFormat="ll" popoverProps={{ floatingStrategy: 'fixed' }} bind={field.from} />
        </Group>
        <FormSelectField
          bind={field.reason}
          data={SALARY_REASONS.map((value) => ({ value, label: t(`salaryReason.${value}`) }))}
        />
        <TextareaField autosize minRows={2} bind={field.note} />
      </Stack>
    </DialogForm>
  );
}
