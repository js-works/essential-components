import { Group, Stack, Text } from '@mantine/core';
import { z } from 'zod';

import { TextField, useForm } from '@local/mantine-kit/form';
import { DatePickerField } from '@local/mantine-kit/form/dates';

import type { HrData } from '../../../domain/index.js';
import { CHECKLIST_KINDS, statusOf, TASK_OWNERS, todayDate } from '../../../domain/index.js';
import { useTranslate } from '../../../shared/lib/i18n/index.js';
import { FormSelectField } from '../../../shared/ui/form-select.js';

export { ChecklistForm, checklistSchema, TaskForm, taskSchema };

// A new checklist: whose, and which kind; its tasks come from the template (the server refuses a second one of a kind,
// and an offboarding without a last day).
const checklistSchema = z.object({
  employeeId: z.string().min(1),
  kind: z.enum(CHECKLIST_KINDS),
});

function ChecklistForm({ data, save }: {
  data: HrData;
  save: (values: z.output<typeof checklistSchema>) => Promise<void>;
}) {
  const t = useTranslate();
  const today = todayDate();
  const employees = data.employees
    .filter((employee) => statusOf(employee, today) !== 'former')
    .sort((a, b) => a.name.localeCompare(b.name));
  const { DialogForm, field } = useForm(checklistSchema, {
    labels: 'checklistForm',
    initial: { kind: 'onboarding' },
    submit: save,
  });

  return (
    <DialogForm>
      <Stack gap="sm">
        <Text size="sm" c="dimmed">{t('checklists.newExplain')}</Text>
        <FormSelectField
          bind={field.employeeId}
          data={employees.map((employee) => ({ value: employee.id, label: `${employee.name} (${employee.title})` }))}
          placeholder={t('common.choose')}
          data-autofocus
        />
        <FormSelectField
          bind={field.kind}
          data={CHECKLIST_KINDS.map((value) => ({ value, label: t(`checklistKind.${value}`) }))}
        />
      </Stack>
    </DialogForm>
  );
}

// A task added by hand: what, who does it, when it is due.
const taskSchema = z.object({
  title: z.string().trim().min(1),
  owner: z.enum(TASK_OWNERS),
  due: z.string().min(1),
});

function TaskForm({ due, save }: {
  due: string;
  save: (values: z.output<typeof taskSchema>) => Promise<void>;
}) {
  const t = useTranslate();
  const { DialogForm, field } = useForm(taskSchema, {
    labels: 'taskForm',
    initial: { owner: 'hr', due },
    submit: save,
  });

  return (
    <DialogForm>
      <Stack gap="sm">
        <TextField autoComplete="off" data-autofocus bind={field.title} />
        <Group grow align="flex-start">
          <FormSelectField
            bind={field.owner}
            data={TASK_OWNERS.map((value) => ({ value, label: t(`taskOwner.${value}`) }))}
          />
          <DatePickerField valueFormat="ll" popoverProps={{ floatingStrategy: 'fixed' }} bind={field.due} />
        </Group>
      </Stack>
    </DialogForm>
  );
}
