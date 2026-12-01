import type * as React from 'react';
import type { ComponentType, ReactNode } from 'react';
import type { z } from 'zod';

import type { FormFields } from './fields.js';

export type { FormProps, SubmitContext, SubmitOutcome, SubmitResult, UseFormOptions, UseFormReturn };

/* ------------------------------------------------------------------ Form */

interface SubmitResult {
  /** Field path (e.g. "address.zip") to a message key or text. */
  fieldErrors?: Record<string, string>;
  formError?: string;
}

interface SubmitContext {
  /** The submit event of the `<form>`; absent for `requestSubmit()`. */
  event?: React.FormEvent<HTMLFormElement>;
  /** The button that triggered the submit (the native `SubmitEvent.submitter`). */
  submitter: HTMLButtonElement | HTMLInputElement | null;
  setErrors(fieldErrors: Record<string, string>, formError?: string): void;
  reset(): void;
}

type DeepPartial<T> = T extends Date ? T : T extends object ? { [K in keyof T]?: DeepPartial<T[K]> } : T;

interface UseFormOptions<S extends z.ZodObject<any>> {
  /** Prefix of the label keys, e.g. "customer" gives "customer.name". */
  labels?: string;
  /** Initial values, e.g. for edit forms. */
  initial?: DeepPartial<z.input<S>>;
  /** Called with the parsed data on a valid submit of the `<form>`. Optional when someone else submits (see below). */
  submit?(
    data: z.output<S>,
    ctx: SubmitContext,
  ): void | SubmitResult | Promise<void | SubmitResult>;
}

/** The props of the `<form>` (`<form {...form}>`); the same object on every render. */
interface FormProps {
  readonly noValidate: true;
  readonly onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  readonly ref: (el: HTMLFormElement | null) => void;
}

interface UseFormReturn<S extends z.ZodObject<any>> {
  form: FormProps;
  /** The handles of the fields, for the field components' `bind`; the same objects on every render. */
  field: FormFields<S['shape']>;
  submitting: boolean;
  /** `true` if the schema currently reports no errors (regardless of user interaction). */
  valid: boolean;
  /** A form-wide error (server, or an object refinement without a path), already translated. */
  formError: string | undefined;
  reset(): void;
  /**
   * Validates and submits like a submit of the `<form>`, without a `<form>` event: for a `<form>` owned by someone else
   * (e.g. a dialog: overlays' `<Form confirm={requestSubmit}>`). Stable across renders. Resolves with the outcome:
   * `{ ok: true }` when `submit` succeeded, `{ ok: false }` when the form is invalid or the server reported field
   * errors, `{ ok: false, error }` with the form-wide error (server, or a thrown `submit`).
   */
  requestSubmit(): Promise<SubmitOutcome>;
  /**
   * Whether a value differs from its initial one (`initial`, else the schema's default), e.g. to ask before
   * discarding the form. A value changed and changed back does not count; empty values (`undefined`, `null`, `''`)
   * are alike. A function, stable across renders: it reads the values of the moment.
   */
  isDirty(): boolean;
  /**
   * The content of a form dialog (`dialogs.form`): the overlays' `<Form>` bound to `requestSubmit` and `isDirty`
   * (closing a changed form asks first); in place of a `<form>` of the app's. The same component on every render.
   */
  DialogForm: ComponentType<{ children?: ReactNode }>;
}

type SubmitOutcome = { ok: true } | { ok: false; error?: string };
