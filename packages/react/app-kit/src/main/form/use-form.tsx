import type { ReactNode } from 'react';
import { useMemo, useRef } from 'react';
import type { z } from 'zod';

import { Form } from '@local/dialogs/react';

import type { UseFormOptions, UseFormReturn } from '../core/form-engine/api/form.js';
import { defineUseForm } from '../core/form-engine/define-use-form.js';
import { useI18nAdapter } from '../core/micro-app/i18n-adapter.js';
import { useFormErrorMessage } from '../core/micro-app/provider.js';

export { useForm };

const useCoreForm = /* @__PURE__ */ defineUseForm({ useI18n: useI18nAdapter, useErrorMessage: useFormErrorMessage });

/**
 * The form of a micro-app, inside its `AppRoot`: its texts from the app's i18next (the labels by the fields'
 * paths, under `labels`), a failed `submit`'s message from the provider (`formErrorMessage`), and `DialogForm`, the
 * content of a form dialog. `field` has the bindings of the fields of `@local/ui-elements`
 * (`<TextField bind={field.name} />`).
 * biome-ignore lint/suspicious/noExplicitAny: Zod's own constraint for an object schema.
 */
function useForm<S extends z.ZodObject<any>>(schema: S, options: UseFormOptions<S>): UseFormReturn<S> {
  const form = useCoreForm(schema, options);
  const { requestSubmit, isDirty } = form;

  // `valid` by a ref: the component stays the same, and renders with the form (its children are new each time), so it
  // reads the latest (the dialog's Confirm looks disabled while invalid, with `disableInvalidConfirm`).
  const valid = useRef(form.valid);
  valid.current = form.valid;

  // A stable component (`requestSubmit` and `isDirty` are stable): a new one per render would remount the inputs and
  // lose the focus.
  const DialogForm = useMemo(
    () => ({ children }: { children?: ReactNode }) => (
      <Form confirm={requestSubmit} dirty={isDirty} valid={valid.current}>
        {children}
      </Form>
    ),
    [requestSubmit, isDirty],
  );

  return { ...form, DialogForm };
}
