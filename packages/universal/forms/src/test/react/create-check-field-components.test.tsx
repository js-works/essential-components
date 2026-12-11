import { act, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { AbstractCheckbox, AbstractCheckboxGroup, AbstractRadioGroup } from '../../main/index.js';
import {
  createCheckboxComponent,
  createCheckboxGroupComponent,
  createRadioGroupComponent,
} from '../../main/react/index.js';

const OPTIONS = [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }];

describe('the check field components', () => {
  it('set their props and report the user\'s changes', () => {
    const Checkbox = createCheckboxComponent();
    const CheckboxGroup = createCheckboxGroupComponent();
    const RadioGroup = createRadioGroupComponent();
    const onCheck = vi.fn();
    const onValues = vi.fn();
    const onValue = vi.fn();
    const { container } = render(
      <>
        <Checkbox label="Accept" checked onChange={onCheck} />
        <CheckboxGroup label="Fruit" options={OPTIONS} values={['b']} onChange={onValues} />
        <RadioGroup label="Size" options={OPTIONS} value="a" onChange={onValue} />
      </>,
    );
    const [box, group, radios] = [...container.children] as [
      AbstractCheckbox,
      AbstractCheckboxGroup,
      AbstractRadioGroup,
    ];

    expect(box.localName).toMatch(/^internal-checkbox-\d+$/);
    expect(box.checked).toBe(true);
    expect(group.values).toEqual(['b']);
    expect(radios.value).toBe('a');

    act(() => {
      box.dispatchEvent(new Event('change'));
      group.dispatchEvent(new Event('change'));
      radios.dispatchEvent(new Event('change'));
    });
    expect(onCheck).toHaveBeenCalledWith(true);
    expect(onValues).toHaveBeenCalledWith(['b']);
    expect(onValue).toHaveBeenCalledWith('a');
  });
});
