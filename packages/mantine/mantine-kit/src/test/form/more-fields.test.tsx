import { MantineProvider } from '@mantine/core';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { defineUseForm } from '../../main/core/form-engine/define-use-form.js';
import { DatePickerField, TimeField } from '../../main/form/dates/index.js';
import { NativeSelectField, TextField, useFieldValue } from '../../main/form/index.js';

const useForm = defineUseForm();

const SCHEMA = z.object({
  kind: z.enum(['a', 'b']),
  day: z.string().min(1),
  time: z.string().min(1),
  name: z.string().optional(),
});

let renders = 0;

function Echo({ form }: { form: ReturnType<typeof useForm<typeof SCHEMA>> }) {
  renders++;
  return <p data-testid="echo">{useFieldValue(form.field.name) ?? '(empty)'}</p>;
}

function Booking({ submit = () => {} }: { submit?: (data: z.output<typeof SCHEMA>) => void }) {
  const form = useForm(SCHEMA, { submit, initial: { kind: 'b', day: '2026-01-31', time: '09:30' } });

  return (
    <form {...form.form}>
      <NativeSelectField bind={form.field.kind} data={['a', 'b']} />
      <DatePickerField bind={form.field.day} valueFormat="YYYY-MM-DD" />
      <TimeField bind={form.field.time} />
      <TextField bind={form.field.name} />
      <Echo form={form} />
      <button type="submit">Save</button>
    </form>
  );
}

const renderBooking = (submit?: (data: z.output<typeof SCHEMA>) => void) =>
  render(
    <MantineProvider>
      <Booking submit={submit} />
    </MantineProvider>,
  );

describe('more fields', () => {
  it('show the form\'s values: a native select, a day, a time', () => {
    renderBooking();

    expect((screen.getByLabelText(/^Kind/) as HTMLSelectElement).value).toBe('b');
    expect(screen.getByText('2026-01-31')).toBeTruthy();
    expect((screen.getByLabelText(/^Time/) as HTMLInputElement).value).toBe('09:30');
  });

  it('submit their values as strings', async () => {
    const submit = vi.fn();
    renderBooking(submit);

    fireEvent.change(screen.getByLabelText(/^Kind/), { target: { value: 'a' } });
    fireEvent.change(screen.getByLabelText(/^Time/), { target: { value: '14:15' } });
    await act(async () => {
      fireEvent.click(screen.getByText('Save'));
    });

    expect(submit).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'a', day: '2026-01-31', time: '14:15' }),
      expect.anything(),
    );
  });

  it('follow one field with useFieldValue, rendering only on its changes', () => {
    renderBooking();
    const before = renders;

    fireEvent.change(screen.getByLabelText(/^Time/), { target: { value: '10:00' } });
    expect(renders).toBe(before);

    fireEvent.change(screen.getByLabelText(/^Name/), { target: { value: 'Ann' } });
    expect(screen.getByTestId('echo').textContent).toBe('Ann');
    expect(renders).toBe(before + 1);
  });
});
