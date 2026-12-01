import type { NamedExoticComponent, ReactNode } from 'react';
import type { z } from 'zod';

export type { FieldComponent, FieldComponentProps, FieldRender, FieldRenderProps, FormField, FormFields, ValidateOn };

/* ---------------------------------------------------------------- Fields */

declare const fieldBrand: unique symbol;

/**
 * The handle of a field of a form (`form.field.customer.name`), given to a field component as `bind`. Opaque: its
 * internals are the library's. Typed by its value: a field component takes the fields whose values it can show (a
 * `TextField` a string field and an enum's, a `DateField` no string field).
 */
type FormField<T> = { readonly [fieldBrand]: () => T };

type ValidateOn = 'blur' | 'change';

/** What a field component's render function gets, to map onto its UI component. */
type FieldRenderProps<T> = {
  /** The form's value; `undefined` while empty. */
  value: T | undefined;
  /** An event (a native input's, its `checked` for a checkbox) or the value itself. */
  onChange: (valueOrEvent: unknown) => void;
  onBlur: () => void;
  /** The focusable element (focus on an error, the native validity for `:user-invalid`). */
  ref: (element: Element | null) => void;
  id: string;
  name: string;
  label: string;
  required: boolean;
  /** The message, only while it is visible (a field turned invalid while typing gets it on blur). */
  error: string | undefined;
  /** Marked as invalid, also before its message is visible. */
  invalid: boolean;
  'aria-invalid': true | undefined;
  /** The schema's limits, where it has them. */
  min: number | undefined;
  max: number | undefined;
  minLength: number | undefined;
  maxLength: number | undefined;
};

/** The props a field component adds to those of its render function. */
type FieldComponentProps<T> = {
  bind: FormField<T>;
  /** A finished label text, wins over everything else. */
  label?: string;
  /** The i18n key of the label (default: the form's `labels` prefix and the field's path). */
  labelKey?: string;
  /** `change`: the message while typing; `blur` (the default): like the browser's `:user-invalid`. */
  validateOn?: ValidateOn;
};

type FieldRender<T, P> = (field: FieldRenderProps<T>, props: P) => ReactNode;

/**
 * A field component: the render function's own props (without those of the field) plus `bind` and its options.
 * Memoized: it renders again on a change of its field or of its props, not with the form.
 */
type FieldComponent<T, P> = NamedExoticComponent<Omit<P, keyof FieldComponentProps<T>> & FieldComponentProps<T>>;

type Unwrap<T> = T extends z.ZodOptional<infer I> ? Unwrap<I>
  : T extends z.ZodNullable<infer I> ? Unwrap<I>
  : T extends z.ZodDefault<infer I> ? Unwrap<I>
  : T;

/** The handles of a form's fields, nested like its schema. */
type FormFields<Shape> = {
  [K in keyof Shape]: Unwrap<Shape[K]> extends z.ZodObject<infer S> ? FormFields<S>
    : FormField<NonNullable<z.input<Unwrap<Shape[K]>>>>;
};
