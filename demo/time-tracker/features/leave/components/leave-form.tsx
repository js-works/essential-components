import { Alert, Group, Stack, Text } from '@mantine/core';
import { z } from 'zod';

import { useFormat } from '@local/mantine-kit';
import { NativeSelectField, TextareaField, useFieldValue, useForm } from '@local/mantine-kit/form';
import { DatePickerField } from '@local/mantine-kit/form/dates';

import type { HalfDay, Holiday, VacationBalance } from '../../../domain/index.js';
import { leaveDays } from '../../../domain/index.js';
import { formatDays } from '../../../shared/lib/format.js';
import { useTranslate } from '../../../shared/lib/i18n/index.js';

export { LeaveForm, leaveSchema };

// A request for leave: the type, the first and the last day, a half day (only for a single day), a note. The schema
// has the order of the days and the half day; the server the working days, the overlaps and the balance.
const leaveSchema = z
  .object({
    type: z.enum(['vacation', 'special', 'unpaid']),
    from: z.string().min(1),
    to: z.string().min(1),
    halfDay: z.enum(['none', 'am', 'pm']).default('none'),
    note: z.string().trim().default(''),
  })
  .refine((values) => values.to >= values.from, { path: ['to'], message: 'errors.endBeforeStart' })
  .refine((values) => values.halfDay === 'none' || values.to === values.from, {
    path: ['halfDay'],
    message: 'errors.halfDayMultiple',
  });

// Below the dates, live: the working days the request takes, and for a vacation what is left of the year's days.
function LeaveForm({ balance, holidays, initial, save }: {
  balance: VacationBalance;
  holidays: readonly Holiday[];
  initial: { from: string; to: string };
  save: (values: z.output<typeof leaveSchema>) => Promise<void>;
}) {
  const format = useFormat();
  const t = useTranslate();
  const { DialogForm, field } = useForm(leaveSchema, {
    labels: 'leaveForm',
    initial: { type: 'vacation', ...initial },
    submit: save,
  });
  // What the hint needs: the fields' values of the moment.
  const type = useFieldValue(field.type);
  const from = useFieldValue(field.from) ?? '';
  const to = useFieldValue(field.to) ?? '';
  const chosenHalfDay = useFieldValue(field.halfDay);
  const valid = from !== '' && to !== '' && to >= from;
  const halfDay: HalfDay = from === to && (chosenHalfDay === 'am' || chosenHalfDay === 'pm') ? chosenHalfDay : 'none';
  const days = valid ? leaveDays({ from, to, halfDay }, holidays) : 0;

  return (
    <DialogForm>
      <Stack gap="sm">
        <NativeSelectField
          bind={field.type}
          data={(['vacation', 'special', 'unpaid'] as const).map((value) => ({ value, label: t(`absence.${value}`) }))}
        />
        <Group grow align="flex-start">
          <DatePickerField
            valueFormat="ll"
            popoverProps={{ floatingStrategy: 'fixed' }}
            bind={field.from}
          />
          <DatePickerField
            valueFormat="ll"
            popoverProps={{ floatingStrategy: 'fixed' }}
            bind={field.to}
          />
        </Group>
        <NativeSelectField
          bind={field.halfDay}
          data={(['none', 'am', 'pm'] as const).map((value) => ({ value, label: t(`halfDay.${value}`) }))}
          description={t('leave.halfDayHint')}
        />
        <TextareaField autosize minRows={2} bind={field.note} />
        {valid && (
          <Alert
            variant="light"
            color={type === 'vacation' && days > balance.remaining ? 'danger' : 'accent'}
            p="xs"
          >
            <Text size="sm">
              {t('leave.workingDays', { count: days, days: formatDays(format, days) })}
              {type === 'vacation'
                && ` · ${t('leave.leftAfter', { days: formatDays(format, balance.remaining - days) })}`}
            </Text>
          </Alert>
        )}
      </Stack>
    </DialogForm>
  );
}
