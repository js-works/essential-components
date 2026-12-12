import { MantineProvider } from '@mantine/core';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import i18next from 'i18next';
import { I18nextProvider } from 'react-i18next';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { defineUseForm } from '../../main/core/form-engine/define-use-form.js';
import { DatePickerField, TimeField } from '../../main/form/dates/index.js';
import { NativeSelectField, TextField } from '../../main/form/index.js';

const useForm = defineUseForm();

// An app's i18next, in English: the date picker's locale and texts come from it.
const i18n = i18next.createInstance();

beforeAll(async () => {
  await i18n.init({ lng: 'en-US', resources: {} });
});

const SCHEMA = z.object({
  kind: z.enum(['a', 'b']),
  day: z.string().min(1),
  time: z.string().min(1),
  name: z.string().optional(),
});

function Booking({ submit = () => {} }: { submit?: (data: z.output<typeof SCHEMA>) => void }) {
  const form = useForm(SCHEMA, { submit, initial: { kind: 'b', day: '2026-01-31', time: '09:30' } });

  return (
    <form {...form.form}>
      <NativeSelectField bind={form.field.kind} data={['a', 'b']} />
      <DatePickerField bind={form.field.day} />
      <TimeField bind={form.field.time} />
      <TextField bind={form.field.name} />
      <p data-testid="echo">{form.field.name.value || '(empty)'}</p>
      <button type="submit">Save</button>
    </form>
  );
}

const renderBooking = (submit?: (data: z.output<typeof SCHEMA>) => void) =>
  render(
    <I18nextProvider i18n={i18n}>
      <MantineProvider>
        <Booking submit={submit} />
      </MantineProvider>
    </I18nextProvider>,
  );

describe('more fields', () => {
  it('show the form\'s values: a native select, a day, a time', () => {
    renderBooking();

    expect((screen.getByLabelText(/^Kind/) as HTMLSelectElement).value).toBe('b');
    // In the locale's medium format.
    expect(screen.getByText('Jan 31, 2026')).toBeTruthy();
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

  it('pick a day in the date picker, which closes on the pick', async () => {
    const submit = vi.fn();
    renderBooking(submit);

    fireEvent.click(screen.getByText('Jan 31, 2026'));

    // The picker in its own shadow root, at the month of the value.
    const picker = await waitFor(() => {
      const root = document.querySelector<HTMLElement>('.mantine-Popover-dropdown div')?.shadowRoot;

      expect(root?.querySelector('.cal-title')?.textContent).toBe('January 2026');

      return root!;
    });

    fireEvent.click(picker.querySelectorAll<HTMLElement>('.cal-cell:not(.cal-cell--adjacent)')[14]!);

    await waitFor(() => expect(screen.getByText('Jan 15, 2026')).toBeTruthy());
    await waitFor(() => expect(document.querySelector('.mantine-Popover-dropdown')).toBeNull());
    await act(async () => {
      fireEvent.click(screen.getByText('Save'));
    });

    expect(submit).toHaveBeenCalledWith(expect.objectContaining({ day: '2026-01-15' }), expect.anything());
  });

  it('give the current value in the binding, for what depends on it', () => {
    renderBooking();

    fireEvent.change(screen.getByLabelText(/^Name/), { target: { value: 'Ann' } });
    expect(screen.getByTestId('echo').textContent).toBe('Ann');
  });
});
