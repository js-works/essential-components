import { act, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { AbstractAutocompleteField, AbstractSelectField, FieldOption } from '../../main/index.js';
import { createAutocompleteFieldComponent, createSelectFieldComponent } from '../../main/react/index.js';

const LANGUAGES: readonly FieldOption[] = [
  { value: 'de', label: 'German' },
  { value: 'en', label: 'English' },
];

describe('the choice field components', () => {
  it('set the options before the values, and report the user\'s changes', () => {
    const SelectField = createSelectFieldComponent();
    const onChange = vi.fn();
    const { container, rerender } = render(
      <SelectField label="Language" options={LANGUAGES} value="en" onChange={onChange} />,
    );
    const field = container.firstElementChild as AbstractSelectField;

    expect(field.localName).toMatch(/^internal-select-field-\d+$/);
    expect(field.label).toBe('Language');
    expect(field.selectedOptions).toEqual([LANGUAGES[1]]);

    act(() => {
      field.dispatchEvent(new Event('change'));
    });
    expect(onChange).toHaveBeenCalledWith(['en']);

    rerender(<SelectField options={LANGUAGES} values={['de', 'en']} multiple onChange={onChange} />);
    expect(field.multiple).toBe(true);
    expect(field.values).toEqual(['de', 'en']);
    expect(field.label).toBe('');
  });

  it('give the autocomplete its loader and its values with their labels', () => {
    const AutocompleteField = createAutocompleteFieldComponent();
    const load = () => Promise.resolve(LANGUAGES);
    const { container } = render(
      <AutocompleteField load={load} minQueryLength={2} selectedOptions={[{ value: 'u1', label: 'Jane Doe' }]} />,
    );
    const field = container.firstElementChild as AbstractAutocompleteField;

    expect(field.load).toBe(load);
    expect(field.minQueryLength).toBe(2);
    expect(field.values).toEqual(['u1']);
    expect(field.selectedOptions[0]!.label).toBe('Jane Doe');
  });
});
