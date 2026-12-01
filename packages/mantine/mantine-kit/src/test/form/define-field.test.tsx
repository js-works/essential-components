import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { defineUseForm } from '../../main/core/form-engine/define-use-form.js';
import type { FormField, I18nAdapter } from '../../main/form/index.js';
import { defineField } from '../../main/form/index.js';

// A plain field component, as an app writes one per kind of input; `renders` counts its renders per field.
const renders = new Map<string, number>();

const TextField = defineField<string, { placeholder?: string }>((f, props) => {
  renders.set(f.name, (renders.get(f.name) ?? 0) + 1);

  return (
    <div>
      <label htmlFor={f.id}>{f.label}</label>
      <input
        id={f.id}
        name={f.name}
        ref={f.ref}
        value={f.value ?? ''}
        onChange={f.onChange}
        onBlur={f.onBlur}
        required={f.required}
        maxLength={f.maxLength}
        aria-invalid={f['aria-invalid']}
        data-invalid={f.invalid ? '' : undefined}
        placeholder={props.placeholder}
      />
      {f.error === undefined ? null : <span role="alert">{f.error}</span>}
    </div>
  );
});

const NumberField = defineField<number>((f) => (
  <div>
    <label htmlFor={f.id}>{f.label}</label>
    <input id={f.id} ref={f.ref} value={f.value ?? ''} onChange={f.onChange} onBlur={f.onBlur} />
    {f.error === undefined ? null : <span role="alert">{f.error}</span>}
  </div>
));

const useForm = defineUseForm();

const SCHEMA = z.object({
  name: z.string().min(2).max(20),
  age: z.number().optional(),
  address: z.object({ city: z.string() }),
});

type Submit = (data: z.output<typeof SCHEMA>) => void | { fieldErrors?: Record<string, string>; formError?: string };

let formRenders = 0;

function Person({ submit = () => {}, validateOn }: { submit?: Submit; validateOn?: 'blur' | 'change' }) {
  const form = useForm(SCHEMA, { submit, initial: { name: 'Al' } });
  formRenders++;

  return (
    <form {...form.form}>
      <TextField bind={form.field.name} validateOn={validateOn} placeholder="Your name" />
      <NumberField bind={form.field.age} />
      <TextField bind={form.field.address.city} label="Town" />
      <p data-testid="valid">{String(form.valid)}</p>
      <button type="submit">Save</button>
      <button type="button" onClick={form.reset}>Reset</button>
    </form>
  );
}

const input = (label: string) => screen.getByLabelText(label) as HTMLInputElement;

describe('defineField', () => {
  it('gives the render function the field: value, label, id, name, limits, its own props', () => {
    render(<Person />);

    const name = input('Name');
    expect(name.value).toBe('Al');
    expect(name.name).toBe('name');
    expect(name.required).toBe(true);
    expect(name.maxLength).toBe(20);
    expect(name.placeholder).toBe('Your name');
    expect(input('Town').name).toBe('address.city');
    expect(input('Age').required).toBe(false);
  });

  it('renders only the changed field again, not the form', () => {
    render(<Person />);
    renders.clear();
    const before = formRenders;

    fireEvent.change(input('Town'), { target: { value: 'Rome' } });

    expect(input('Town').value).toBe('Rome');
    expect(renders.get('address.city')).toBe(1);
    expect(renders.get('name')).toBeUndefined();
    // The form only when its validity changes (the city was missing).
    expect(formRenders - before).toBe(1);

    fireEvent.change(input('Town'), { target: { value: 'Romeo' } });
    expect(formRenders - before).toBe(1);
  });

  it('marks a field invalid while typing, its message on blur', () => {
    render(<Person />);

    fireEvent.change(input('Name'), { target: { value: 'A' } });
    expect(input('Name').hasAttribute('data-invalid')).toBe(false);
    expect(screen.queryByRole('alert')).toBeNull();

    fireEvent.blur(input('Name'));
    expect(input('Name').getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByRole('alert').textContent).toMatch(/between 2 and 20/);

    // Once visible, the message follows the value and goes when it is valid.
    fireEvent.change(input('Name'), { target: { value: 'Ann' } });
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('shows the message while typing with validateOn="change"', () => {
    render(<Person validateOn="change" />);

    fireEvent.change(input('Name'), { target: { value: 'A' } });

    expect(screen.getByRole('alert').textContent).toMatch(/between 2 and 20/);
  });

  it('submits the parsed data (a number from its text, nested values)', async () => {
    const submit = vi.fn();
    render(<Person submit={submit} />);

    fireEvent.change(input('Age'), { target: { value: '42' } });
    fireEvent.change(input('Town'), { target: { value: 'Rome' } });
    await act(async () => {
      fireEvent.click(screen.getByText('Save'));
    });

    expect(submit).toHaveBeenCalledWith({ name: 'Al', age: 42, address: { city: 'Rome' } }, expect.anything());
  });

  it('shows every message on an invalid submit and focuses the first invalid field', async () => {
    const submit = vi.fn();
    render(<Person submit={submit} />);

    fireEvent.change(input('Name'), { target: { value: '' } });
    await act(async () => {
      fireEvent.click(screen.getByText('Save'));
    });

    expect(submit).not.toHaveBeenCalled();
    expect(screen.getAllByRole('alert')).toHaveLength(2);
    expect(document.activeElement).toBe(input('Name'));
    expect(screen.getByTestId('valid').textContent).toBe('false');
  });

  it('shows the server\'s field errors', async () => {
    render(<Person submit={() => ({ fieldErrors: { 'address.city': 'Unknown town' } })} />);

    fireEvent.change(input('Town'), { target: { value: 'Atlantis' } });
    await act(async () => {
      fireEvent.click(screen.getByText('Save'));
    });

    expect(screen.getByRole('alert').textContent).toBe('Unknown town');
  });

  it('resets the values and the messages', async () => {
    render(<Person />);

    fireEvent.change(input('Name'), { target: { value: 'X' } });
    fireEvent.blur(input('Name'));
    expect(screen.getByRole('alert')).toBeTruthy();

    act(() => {
      fireEvent.click(screen.getByText('Reset'));
    });

    expect(input('Name').value).toBe('Al');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('translates the labels and renders the fields again when the language changes', () => {
    let language = 'en';
    const listeners = new Set<() => void>();
    const adapter: I18nAdapter = {
      currentLocale: () => language,
      translate: (_, key) => (key === 'person.name' ? (language === 'en' ? 'Full name' : 'Voller Name') : null),
      onChange: (listener) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
    };
    const useTranslatedForm = defineUseForm({ useI18n: () => adapter });

    function Translated() {
      const form = useTranslatedForm(SCHEMA, { labels: 'person' });
      return <TextField bind={form.field.name} />;
    }

    render(<Translated />);
    expect(input('Full name')).toBeTruthy();

    act(() => {
      language = 'de';
      for (const listener of listeners) listener();
    });

    expect(input('Voller Name')).toBeTruthy();
  });

  it('tells whether a value differs from the initial one', () => {
    let isDirty = () => false;

    function Dirty() {
      const form = useForm(SCHEMA, { initial: { name: 'Al' } });
      isDirty = form.isDirty;
      return <TextField bind={form.field.name} />;
    }

    render(<Dirty />);
    expect(isDirty()).toBe(false);

    fireEvent.change(input('Name'), { target: { value: 'Bo' } });
    expect(isDirty()).toBe(true);

    fireEvent.change(input('Name'), { target: { value: 'Al' } });
    expect(isDirty()).toBe(false);
  });

  it('keeps the form props and the handles the same across renders', () => {
    const seen: unknown[] = [];

    function Stable() {
      const form = useForm(SCHEMA, {});
      seen.push(form.form, form.field.name);
      return <TextField bind={form.field.name} validateOn="change" />;
    }

    const { rerender } = render(<Stable />);
    rerender(<Stable />);

    expect(seen).toHaveLength(4);
    expect(seen[2]).toBe(seen[0]);
    expect(seen[3]).toBe(seen[1]);
  });

  it('refuses a bind that is no field of a form', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => render(<TextField bind={{} as FormField<string>} />)).toThrow(/field of a form/);
  });

  it('types the handles by the schema: a field component takes only a field of its value type', () => {
    function Typed() {
      const form = useForm(SCHEMA, {});
      return (
        <>
          <NumberField bind={form.field.age} />
          {/* @ts-expect-error: a string field in a number field component */}
          <NumberField bind={form.field.name} />
        </>
      );
    }

    expect(Typed).toBeTypeOf('function');
  });
});
