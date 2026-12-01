import { MantineProvider } from '@mantine/core';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { defineUseForm } from '../../main/core/form-engine/define-use-form.js';
import { DateField } from '../../main/form/dates/index.js';
import {
  CheckboxField,
  NumberField,
  SelectField,
  SwitchField,
  TextareaField,
  TextField,
} from '../../main/form/index.js';

const useForm = defineUseForm();

const SCHEMA = z.object({
  name: z.string().min(2),
  notes: z.string().optional(),
  age: z.number().max(130).optional(),
  role: z.enum(['admin', 'user']),
  terms: z.boolean(),
  newsletter: z.boolean().optional(),
  birthday: z.date().optional(),
});

type Data = z.output<typeof SCHEMA>;

function Profile({ submit = () => {} }: { submit?: (data: Data) => void }) {
  const form = useForm(SCHEMA, {
    submit,
    initial: { role: 'user', birthday: new Date(2000, 0, 31) },
  });

  return (
    <form {...form.form}>
      <TextField bind={form.field.name} placeholder="Your name" description="As in your passport" />
      <TextareaField bind={form.field.notes} />
      <NumberField bind={form.field.age} />
      <SelectField bind={form.field.role} data={['admin', 'user']} />
      <CheckboxField bind={form.field.terms} label="I agree" />
      <SwitchField bind={form.field.newsletter} />
      <DateField bind={form.field.birthday} valueFormat="YYYY-MM-DD" />
      <button type="submit">Save</button>
    </form>
  );
}

function renderProfile(submit?: (data: Data) => void) {
  return render(
    <MantineProvider>
      <Profile submit={submit} />
    </MantineProvider>,
  );
}

const input = (label: RegExp) => screen.getByLabelText(label) as HTMLInputElement;
const popover = () => document.querySelector('.mantine-kit__field-error');

describe('the Mantine fields', () => {
  it('render Mantine inputs with the label, the required mark and their own props', () => {
    renderProfile();

    expect(input(/^Name/).placeholder).toBe('Your name');
    expect(screen.getByText('As in your passport')).toBeTruthy();
    expect(input(/^Name/).required).toBe(true);
    expect(input(/^Notes/).tagName).toBe('TEXTAREA');
    expect(input(/^Notes/).required).toBe(false);
    expect((screen.getAllByLabelText(/^Role/)[0] as HTMLInputElement).value).toBe('user');
    expect(input(/^I agree/).type).toBe('checkbox');
    expect(input(/^Newsletter/).type).toBe('checkbox');
    expect(input(/^Birthday/).value).toBe('2000-01-31');
  });

  it('mark a field red while typing, the message as a popover on blur', () => {
    renderProfile();
    const name = input(/^Name/);

    fireEvent.change(name, { target: { value: 'A' } });
    expect(name.hasAttribute('data-error')).toBe(false);

    fireEvent.blur(name);
    expect(name.hasAttribute('data-error')).toBe(true);
    expect(popover()?.textContent).toMatch(/at least 2/);

    fireEvent.change(name, { target: { value: 'Ann' } });
    expect(popover()).toBeNull();
  });

  it('submit the values in their types: text, number, choice, checkbox, date', async () => {
    const submit = vi.fn();
    renderProfile(submit);

    fireEvent.change(input(/^Name/), { target: { value: 'Ann' } });
    fireEvent.change(input(/^Age/), { target: { value: '42' } });
    fireEvent.click(input(/^I agree/));
    await act(async () => {
      fireEvent.click(screen.getByText('Save'));
    });

    expect(submit).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Ann', age: 42, role: 'user', terms: true, birthday: new Date(2000, 0, 31) }),
      expect.anything(),
    );
  });

  it('keep a number within the schema\'s limits (Mantine clamps it on blur)', () => {
    renderProfile();

    fireEvent.change(input(/^Age/), { target: { value: '200' } });
    fireEvent.blur(input(/^Age/));

    expect(input(/^Age/).value).toBe('130');
    expect(input(/^Age/).hasAttribute('data-error')).toBe(false);
  });

  it('take only the fields of their value type', () => {
    function Typed() {
      const form = useForm(SCHEMA, {});
      return (
        <>
          {/* An enum's field in a text or select field: fine. */}
          <TextField bind={form.field.role} />
          {/* @ts-expect-error: a string field in a number field */}
          <NumberField bind={form.field.name} />
          {/* @ts-expect-error: a string field in a date field */}
          <DateField bind={form.field.name} />
          {/* @ts-expect-error: a date field in a text field */}
          <TextField bind={form.field.birthday} />
        </>
      );
    }

    expect(Typed).toBeTypeOf('function');
  });
});
