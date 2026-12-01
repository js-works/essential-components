import { Group, Stack } from '@mantine/core';
import { z } from 'zod';

import { NativeSelectField, NumberField, SwitchField, TextField, useForm } from '@local/mantine-kit/form';
import { DatePickerField } from '@local/mantine-kit/form/dates';

import type { Employee, Team } from '../../../domain/index.js';
import { useTranslate } from '../../../shared/lib/i18n/index.js';

export { EmployeeForm, employeeSchema };

// An employee's data: the name and a valid email are required, the email unique (the server says so); the hours of a
// week (1 to 60) and the vacation days of a year (0 to 40); since when.
const employeeSchema = z.object({
  name: z.string().trim().min(1),
  email: z.email(),
  title: z.string().trim().default(''),
  teamId: z.string().min(1),
  weeklyHours: z.number().min(1).max(60),
  vacationDays: z.number().min(0).max(40),
  startDate: z.string().min(1),
  active: z.boolean().default(true),
});

function EmployeeForm({ employee, teams, save }: {
  employee?: Employee;
  teams: readonly Team[];
  save: (values: z.output<typeof employeeSchema>) => Promise<void>;
}) {
  const t = useTranslate();
  const { DialogForm, field } = useForm(employeeSchema, {
    labels: 'employeeForm',
    initial: employee ?? { teamId: teams[0]?.id, weeklyHours: 40, vacationDays: 30, active: true },
    submit: save,
  });

  return (
    <DialogForm>
      <Stack gap="sm">
        <TextField autoComplete="off" data-autofocus bind={field.name} />
        <TextField autoComplete="off" type="email" bind={field.email} />
        <TextField autoComplete="off" bind={field.title} />
        <NativeSelectField data={teams.map((team) => ({ value: team.id, label: team.name }))} bind={field.teamId} />
        <Group grow align="flex-start">
          <NumberField allowDecimal={false} suffix={` ${t('employees.hoursUnit')}`} bind={field.weeklyHours} />
          <NumberField allowDecimal={false} suffix={` ${t('employees.daysUnit')}`} bind={field.vacationDays} />
        </Group>
        <DatePickerField valueFormat="ll" popoverProps={{ floatingStrategy: 'fixed' }} bind={field.startDate} />
        <SwitchField bind={field.active} />
      </Stack>
    </DialogForm>
  );
}
