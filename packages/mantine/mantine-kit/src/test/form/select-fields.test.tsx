import { MantineProvider } from '@mantine/core';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { defineUseForm } from '../../main/core/form-engine/define-use-form.js';
import type { AutocompleteLoad } from '../../main/form/index.js';
import { AutocompleteField, ComboField, SelectField } from '../../main/form/index.js';

const useForm = defineUseForm();

const SCHEMA = z.object({
  role: z.enum(['admin', 'user']),
  tags: z.array(z.string()).min(1),
  country: z.string().optional(),
  person: z.string().optional(),
  people: z.array(z.string()).optional(),
});

type Data = z.output<typeof SCHEMA>;

const OPTIONS = [{ value: 'p1', label: 'Anna', description: 'Acme' }, { value: 'p2', label: 'Ben' }];

function Choices({ submit = () => {}, load }: { submit?: (data: Data) => void; load: AutocompleteLoad }) {
  const form = useForm(SCHEMA, { submit, initial: { role: 'user', tags: ['b'] } });

  return (
    <form {...form.form}>
      <SelectField bind={form.field.role} data={['admin', 'user']} />
      <SelectField multiple bind={form.field.tags} data={['a', 'b', 'c']} />
      <ComboField bind={form.field.country} data={['de', 'at']} />
      <AutocompleteField bind={form.field.person} load={load} />
      <AutocompleteField multiple bind={form.field.people} load={load} minQueryLength={0} />
      <button type="submit">Save</button>
    </form>
  );
}

const renderChoices = (props: { submit?: (data: Data) => void; load?: AutocompleteLoad } = {}) =>
  render(
    <MantineProvider>
      <Choices submit={props.submit} load={props.load ?? (() => Promise.resolve(OPTIONS))} />
    </MantineProvider>,
  );

// Only checked by `tsc`: a multiple field takes an array's field, a single one a value's.
function TypeChecks() {
  const form = useForm(SCHEMA, {});

  return (
    <>
      {/* @ts-expect-error: one value, an array's field */}
      <SelectField bind={form.field.tags} data={[]} />
      {/* @ts-expect-error: several values, a value's field */}
      <ComboField multiple bind={form.field.country} data={[]} />
      {/* @ts-expect-error: no `load` */}
      <AutocompleteField bind={form.field.person} />
    </>
  );
}

void TypeChecks;

// The field's input (its label names its list too).
const inputOf = (label: RegExp) =>
  screen.getAllByLabelText(label).find((element) => element.tagName === 'INPUT') as HTMLInputElement;

const pills = () => [...document.querySelectorAll('.mantine-Pill-root')];

describe('select fields', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('submit one value, or several with `multiple`', async () => {
    const submit = vi.fn();
    renderChoices({ submit });

    await act(async () => {
      fireEvent.click(screen.getByText('Save'));
    });

    expect(submit).toHaveBeenCalledWith(expect.objectContaining({ role: 'user', tags: ['b'] }), expect.anything());
  });

  it('show the pills of `multiple`', () => {
    renderChoices();

    expect(pills().map((pill) => pill.textContent)).toEqual(['b']);
  });

  it('make no values of `multiple` empty (a required field)', async () => {
    const submit = vi.fn();
    renderChoices({ submit });

    // The pill's remove button.
    const remove = pills()[0]?.querySelector('button');
    await act(async () => {
      fireEvent.click(remove!);
    });
    await act(async () => {
      fireEvent.click(screen.getByText('Save'));
    });

    expect(submit).not.toHaveBeenCalled();
  });

  it('let a combo be typed into, a select not', () => {
    renderChoices();

    expect(inputOf(/^Role/).readOnly).toBe(true);
    expect(inputOf(/^Country/).readOnly).toBe(false);
  });

  it('load the options while typing, the older load aborted', async () => {
    const signals: AbortSignal[] = [];
    const load = vi.fn<AutocompleteLoad>((_query, signal) => {
      signals.push(signal);
      return Promise.resolve(OPTIONS);
    });
    renderChoices({ load });

    const input = inputOf(/^Person/);
    await act(async () => {
      fireEvent.click(input);
      fireEvent.change(input, { target: { value: 'a' } });
    });
    await act(async () => {
      vi.advanceTimersByTime(100);
      fireEvent.change(input, { target: { value: 'an' } });
    });
    await act(async () => {
      vi.advanceTimersByTime(300);
    });

    expect(load.mock.calls.map(([query]) => query)).toEqual(['an']);
    expect(signals[0]?.aborted).toBe(false);
  });

  it('load all options when the list opens, with `minQueryLength={0}`', async () => {
    const load = vi.fn<AutocompleteLoad>(() => Promise.resolve(OPTIONS));
    renderChoices({ load });

    await act(async () => {
      fireEvent.click(inputOf(/^People/));
    });
    await act(async () => {
      vi.advanceTimersByTime(300);
    });

    expect(load).toHaveBeenCalledWith('', expect.any(AbortSignal));
  });
});
