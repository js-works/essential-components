import { act, render } from '@testing-library/react';
import i18next from 'i18next';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { CheckboxElement, NumberFieldElement, SelectFieldElement, TextFieldElement } from '@local/ui-elements';

import type { UseFormReturn } from '../../main/form/index.js';
import { Checkbox, NumberField, SelectField, TextField, useForm } from '../../main/form/index.js';
import { AppRoot } from '../../main/index.js';

const i18n = i18next.createInstance();
void i18n.init({
  lng: 'en',
  initAsync: false,
  keySeparator: false,
  resources: { en: { translation: { 'person.name': 'Full name' } } },
});

const SCHEMA = z.object({
  name: z.string().min(3),
  age: z.number().optional(),
  member: z.boolean().optional(),
  languages: z.array(z.string()).optional(),
});

const LANGUAGES = [{ value: 'de', label: 'German' }, { value: 'en', label: 'English' }];

let form: UseFormReturn<typeof SCHEMA> | undefined;

function Person() {
  form = useForm(SCHEMA, { labels: 'person', initial: { name: 'Ann', age: 30 } });
  const { field } = form;

  return (
    <form {...form.form}>
      <TextField bind={field.name} />
      <NumberField bind={field.age} />
      <Checkbox bind={field.member} label="Member" />
      <SelectField bind={field.languages} options={LANGUAGES} multiple label="Languages" />
    </form>
  );
}

function renderPerson() {
  const { container } = render(
    <AppRoot i18n={i18n}>
      <Person />
    </AppRoot>,
  );

  const find = <E extends Element>(type: abstract new(...args: never[]) => E) =>
    [...container.querySelectorAll('*')].find((each): each is E => each instanceof type)!;

  return {
    form: container.querySelector('form')!,
    name: find(TextFieldElement),
    age: find(NumberFieldElement),
    member: find(CheckboxElement),
    languages: find(SelectFieldElement),
  };
}

function type(field: TextFieldElement, value: string): void {
  const input = field.shadowRoot!.querySelector('input')!;

  act(() => {
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  });
}

describe('the fields of @local/ui-elements bound to the form', () => {
  it('get the value, the label from the app\'s i18next, `required` and the schema\'s limits', () => {
    const { form: element, name, age, member, languages } = renderPerson();

    expect(element.noValidate).toBe(true);
    expect(name.value).toBe('Ann');
    expect(name.label).toBe('Full name');
    expect(name.required).toBe(true);
    expect(name.minLength).toBe(3);
    expect(age.value).toBe(30);
    expect(age.required).toBe(false);
    expect(member.checked).toBe(false);
    expect(languages.values).toEqual([]);
  });

  it('change the form\'s values', () => {
    const { name } = renderPerson();

    type(name, 'Annabel');

    expect(form?.isDirty()).toBe(true);
  });

  it('show the form\'s message when the form shows it: on blur after a change, then while typing', () => {
    const { name } = renderPerson();

    type(name, 'An');
    expect(name.error).toBe('');

    act(() => {
      name.shadowRoot!.querySelector('input')!.dispatchEvent(
        new FocusEvent('focusout', { bubbles: true, composed: true }),
      );
    });
    expect(name.error).not.toBe('');

    type(name, 'Anna');
    expect(name.error).toBe('');
  });

  it('show every message on a submit', async () => {
    const { name } = renderPerson();

    type(name, '');

    await act(async () => {
      await form?.requestSubmit();
    });

    expect(name.error).not.toBe('');
  });
});
