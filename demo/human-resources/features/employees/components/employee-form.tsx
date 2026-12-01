import { Divider, Group, SimpleGrid, Stack, Text } from '@mantine/core';
import { z } from 'zod';

import { NumberField, SwitchField, TextareaField, TextField, useForm } from '@local/mantine-kit/form';
import { DatePickerField } from '@local/mantine-kit/form/dates';

import type { Employee, HrData } from '../../../domain/index.js';
import { EMPLOYMENT_TYPES, todayDate } from '../../../domain/index.js';
import { useTranslate } from '../../../shared/lib/i18n/index.js';
import { FormSelectField } from '../../../shared/ui/form-select.js';
import { departmentOptions, managerOptions } from '../../hr/index.js';

export { EmployeeForm, employeeSchema, newEmployeeSchema };

// An employee: the first and the last name and a valid email are required, the email unique (the server says so); the
// birth date; notes; the job (title, department, manager or none, place, contract, hours of a week: 1 to 60); the
// first day.
// A new one also has their first salary (a year's gross), and whether their onboarding checklist starts (ignored when
// edited).
const employeeSchema = z.object({
  firstName: z.string().trim().min(1),
  lastName: z.string().trim().min(1),
  email: z.email(),
  phone: z.string().trim().default(''),
  birthDate: z.string().min(1),
  title: z.string().trim().min(1),
  departmentId: z.string().min(1),
  managerId: z.string().optional().transform((value) => value ?? null),
  location: z.string().trim().default(''),
  employmentType: z.enum(EMPLOYMENT_TYPES),
  weeklyHours: z.number().min(1).max(60),
  startDate: z.string().min(1),
  salary: z.number().optional(),
  notes: z.string().trim().default(''),
  onboarding: z.boolean().default(false),
});

// The same fields; the salary required (the schemas have one type, so one form serves both).
const newEmployeeSchema = employeeSchema.refine((values) => (values.salary ?? 0) > 0, {
  path: ['salary'],
  message: 'errors.salaryRequired',
});

function EmployeeForm({ data, employee, save }: {
  data: HrData;
  employee?: Employee;
  save: (values: z.output<typeof employeeSchema>) => Promise<void>;
}) {
  const t = useTranslate();
  const today = todayDate();
  // A new employee also gets their salary (an edit has no such field).
  const { DialogForm, field } = useForm(employee === undefined ? newEmployeeSchema : employeeSchema, {
    labels: 'employeeForm',
    initial: employee === undefined
      ? {
        departmentId: data.departments[0]?.id,
        employmentType: 'fullTime',
        weeklyHours: 40,
        location: 'Stuttgart',
        startDate: today,
        onboarding: true,
      }
      : { ...employee, managerId: employee.managerId ?? undefined },
    submit: save,
  });
  const datePicker = { valueFormat: 'll', popoverProps: { floatingStrategy: 'fixed' as const } };

  return (
    <DialogForm>
      {/* Two columns (2026-10-10, the user's wish): the person on the left, the job on the right; one when narrow. */}
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg">
        <Stack gap="sm">
          <Text size="xs" c="dimmed" tt="uppercase" fw={600}>{t('employees.person')}</Text>
          <SimpleGrid cols={2} spacing="sm">
            <TextField autoComplete="off" data-autofocus bind={field.firstName} />
            <TextField autoComplete="off" bind={field.lastName} />
          </SimpleGrid>
          <TextField autoComplete="off" type="email" bind={field.email} />
          <SimpleGrid cols={2} spacing="sm">
            <TextField autoComplete="off" type="tel" bind={field.phone} />
            <DatePickerField {...datePicker} bind={field.birthDate} />
          </SimpleGrid>
          {/* Free notes (2026-10-10, the user's wish): growing with their text, 3 to 6 rows. */}
          <TextareaField autosize minRows={3} maxRows={6} bind={field.notes} />
        </Stack>
        <Stack gap="sm">
          <Text size="xs" c="dimmed" tt="uppercase" fw={600}>{t('employees.job')}</Text>
          <TextField autoComplete="off" bind={field.title} />
          <SimpleGrid cols={2} spacing="sm">
            <FormSelectField data={departmentOptions(data)} bind={field.departmentId} />
            <FormSelectField
              data={managerOptions(data, today, employee?.id)}
              clearable
              placeholder={t('common.none')}
              bind={field.managerId}
            />
          </SimpleGrid>
          <SimpleGrid cols={2} spacing="sm">
            <FormSelectField
              bind={field.employmentType}
              data={EMPLOYMENT_TYPES.map((value) => ({ value, label: t(`employmentType.${value}`) }))}
            />
            <NumberField allowDecimal={false} suffix={` ${t('common.hoursUnit')}`} bind={field.weeklyHours} />
          </SimpleGrid>
          <Group grow align="flex-start">
            <TextField autoComplete="off" bind={field.location} />
            <DatePickerField {...datePicker} bind={field.startDate} />
          </Group>
          {employee === undefined && (
            <NumberField
              allowDecimal={false}
              thousandSeparator
              min={0}
              step={1000}
              prefix="€ "
              description={t('employees.salaryHint')}
              withAsterisk
              bind={field.salary}
            />
          )}
        </Stack>
      </SimpleGrid>
      {
        /* A new employee: whether their onboarding checklist starts with them (on by default; like the hire's), below
        both columns. */
      }
      {employee === undefined && (
        <>
          <Divider my="md" />
          <SwitchField bind={field.onboarding} />
        </>
      )}
    </DialogForm>
  );
}
