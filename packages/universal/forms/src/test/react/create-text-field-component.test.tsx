import { act, render } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { AbstractTextField } from '../../main/index.js';
import type { I18nAdapter } from '../../main/react/index.js';
import { createTextFieldComponent } from '../../main/react/index.js';

const adapterOf = (locale: string): I18nAdapter => ({ currentLocale: () => locale, translate: () => null });

const fieldIn = (container: HTMLElement) => container.firstElementChild as AbstractTextField;

const inputOf = (field: AbstractTextField) => field.shadowRoot!.querySelector('input')!;

describe('createTextFieldComponent', () => {
  it('registers one element class per adapter, under internal tags', () => {
    const english = adapterOf('en-US');
    const german = adapterOf('de-DE');
    let current = english;
    const TextField = createTextFieldComponent({ useI18n: () => current });

    const first = render(<TextField />);
    const second = render(<TextField />);

    const englishTag = fieldIn(first.container).localName;

    expect(englishTag).toMatch(/^internal-text-field-\d+$/);
    expect(fieldIn(second.container).localName).toBe(englishTag);
    expect(fieldIn(first.container)).toBeInstanceOf(AbstractTextField);

    current = german;
    first.rerender(<TextField />);

    expect(fieldIn(first.container).localName).toMatch(/^internal-text-field-\d+$/);
    expect(fieldIn(first.container).localName).not.toBe(englishTag);
  });

  it('sets its props as the element\'s properties, and their defaults when they go', () => {
    const TextField = createTextFieldComponent();
    const { container, rerender } = render(
      <TextField name="email" label="Email" required maxLength={20} autoComplete="email" defaultValue="a@b.c" />,
    );
    const field = fieldIn(container);

    expect(field.name).toBe('email');
    expect(field.label).toBe('Email');
    expect(field.required).toBe(true);
    expect(field.maxLength).toBe(20);
    expect(field.autocomplete).toBe('email');
    expect(field.value).toBe('a@b.c');

    rerender(<TextField name="email" />);

    expect(field.required).toBe(false);
    expect(field.maxLength).toBe(Infinity);
    expect(field.autocomplete).toBe('');
  });

  it('sets a controlled value, and reports the user\'s changes and the blur', () => {
    const TextField = createTextFieldComponent();
    const onChange = vi.fn();
    const onBlur = vi.fn();
    const { container, rerender } = render(<TextField value="one" onChange={onChange} onBlur={onBlur} />);
    const field = fieldIn(container);
    const input = inputOf(field);

    expect(field.value).toBe('one');

    act(() => {
      input.value = 'two';
      input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      input.dispatchEvent(new FocusEvent('focusout', { bubbles: true, composed: true }));
    });

    expect(onChange).toHaveBeenCalledWith('two');
    expect(onBlur).toHaveBeenCalledOnce();

    rerender(<TextField value="three" onChange={onChange} />);
    expect(field.value).toBe('three');
  });

  it('gives the element to its ref', () => {
    const TextField = createTextFieldComponent();
    const ref = createRef<AbstractTextField>();
    const { unmount } = render(<TextField ref={ref} />);

    expect(ref.current).toBeInstanceOf(AbstractTextField);

    unmount();
    expect(ref.current).toBeNull();
  });
});
