import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { defineUseForm } from '../../main/core/form-engine/define-use-form.js';
import type { FieldBinding, I18nAdapter } from '../../main/form/index.js';

type TextInputProps = {
  bind: FieldBinding<string>;
};

// A plain field over a binding, as an app's own field would be.
function TextInput({ bind }: TextInputProps) {
  return (
    <div>
      <label>
        {bind.label}
        <input
          name={bind.name}
          value={bind.value}
          required={bind.required}
          maxLength={bind.maxLength}
          onChange={(event) => bind.onChange(event.target.value)}
          onBlur={bind.onBlur}
        />
      </label>
      {bind.error === '' ? null : <span role="alert">{bind.error}</span>}
    </div>
  );
}

type NumberInputProps = {
  bind: FieldBinding<number | null>;
};

function NumberInput({ bind }: NumberInputProps) {
  return (
    <label>
      {bind.label}
      <input
        name={bind.name}
        value={bind.value ?? ''}
        onChange={(event) => bind.onChange(event.target.value === '' ? null : Number(event.target.value))}
      />
    </label>
  );
}

const useForm = defineUseForm();

const SCHEMA = z.object({
  name: z.string().min(2).max(20),
  age: z.number().optional(),
  tags: z.array(z.string()).optional(),
  address: z.object({ city: z.string() }),
});

type Submit = (data: z.output<typeof SCHEMA>) => void | { fieldErrors?: Record<string, string>; formError?: string };

type PersonProps = {
  submit?: Submit;
};

function Person({ submit = () => {} }: PersonProps) {
  const { form, field, valid, reset } = useForm(SCHEMA, { submit, initial: { name: 'Al' } });

  return (
    <form {...form}>
      <TextInput bind={field.name} />
      <NumberInput bind={field.age} />
      <TextInput bind={field.address.city} />
      <p data-testid="tags">{JSON.stringify(field.tags.value)}</p>
      <p data-testid="valid">{String(valid)}</p>
      <button type="submit">Save</button>
      <button type="button" onClick={reset}>Reset</button>
    </form>
  );
}

const input = (label: string) => screen.getByLabelText(label) as HTMLInputElement;

describe('the bindings of useForm', () => {
  it('give each field its value (empty ones in the field\'s form), name, label, required and limits', () => {
    render(<Person />);

    expect(input('Name').value).toBe('Al');
    expect(input('Name').name).toBe('name');
    expect(input('Name').required).toBe(true);
    expect(input('Name').maxLength).toBe(20);
    expect(input('City').name).toBe('address.city');
    expect(input('Age').value).toBe('');
    expect(screen.getByTestId('tags').textContent).toBe('[]');
  });

  it('show a message on blur after a change, then follow the value', () => {
    render(<Person />);

    fireEvent.change(input('Name'), { target: { value: 'A' } });
    expect(screen.queryByRole('alert')).toBeNull();

    fireEvent.blur(input('Name'));
    expect(screen.getByRole('alert').textContent).toMatch(/between 2 and 20/);

    fireEvent.change(input('Name'), { target: { value: 'Ann' } });
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('submit the parsed data (an empty number left out, nested values)', async () => {
    const submit = vi.fn();
    render(<Person submit={submit} />);

    fireEvent.change(input('Age'), { target: { value: '42' } });
    fireEvent.change(input('Age'), { target: { value: '' } });
    fireEvent.change(input('City'), { target: { value: 'Rome' } });
    await act(async () => {
      fireEvent.click(screen.getByText('Save'));
    });

    expect(submit).toHaveBeenCalledWith({ name: 'Al', address: { city: 'Rome' } }, expect.anything());
  });

  it('show every message on an invalid submit and focus the first invalid field', async () => {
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

  it('show the server\'s field errors', async () => {
    render(<Person submit={() => ({ fieldErrors: { 'address.city': 'Unknown town' } })} />);

    fireEvent.change(input('City'), { target: { value: 'Atlantis' } });
    await act(async () => {
      fireEvent.click(screen.getByText('Save'));
    });

    expect(screen.getByRole('alert').textContent).toBe('Unknown town');
  });

  it('are reset with the form: the values and the messages', () => {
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

  it('have translated labels, again when the language changes', () => {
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
      const { field } = useTranslatedForm(SCHEMA, { labels: 'person' });
      return <TextInput bind={field.name} />;
    }

    render(<Translated />);
    expect(input('Full name')).toBeTruthy();

    act(() => {
      language = 'de';
      for (const listener of listeners) listener();
    });

    expect(input('Voller Name')).toBeTruthy();
  });

  it('tell whether a value differs from the initial one', () => {
    let isDirty = () => false;

    function Dirty() {
      const form = useForm(SCHEMA, { initial: { name: 'Al' } });
      isDirty = form.isDirty;
      return <TextInput bind={form.field.name} />;
    }

    render(<Dirty />);
    expect(isDirty()).toBe(false);

    fireEvent.change(input('Name'), { target: { value: 'Bo' } });
    expect(isDirty()).toBe(true);

    fireEvent.change(input('Name'), { target: { value: 'Al' } });
    expect(isDirty()).toBe(false);
  });

  it('are typed by the schema: a field takes only a binding of its value', () => {
    function Typed() {
      const { field } = useForm(SCHEMA, {});
      return (
        <>
          <NumberInput bind={field.age} />
          {/* @ts-expect-error: a string field in a number field */}
          <NumberInput bind={field.name} />
        </>
      );
    }

    expect(Typed).toBeTypeOf('function');
  });

  it('refuse a submit while a field has a bad input, which no schema knows of, and report it', async () => {
    const submit = vi.fn();

    function Upload() {
      const { form, field } = useForm(SCHEMA, { submit, initial: { name: 'Al', address: { city: 'Rome' } } });
      return (
        <form {...form}>
          <TextInput bind={field.name} />
          <input data-testid="upload" />
          <button type="submit">Save</button>
        </form>
      );
    }

    render(<Upload />);
    const upload = screen.getByTestId('upload') as HTMLInputElement;
    const report = vi.fn(() => false);
    Object.defineProperty(upload, 'validity', { value: { badInput: true } });
    Object.defineProperty(upload, 'reportValidity', { value: report });

    await act(async () => {
      fireEvent.click(screen.getByText('Save'));
    });

    expect(submit).not.toHaveBeenCalled();
    expect(report).toHaveBeenCalledOnce();
  });
});
