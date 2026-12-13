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
 * The form of a micro-app, inside its `MicroAppProvider`: its texts from the app's i18next (the labels by the fields'
 * paths, under `labels`), a failed `submit`'s message from the provider (`formErrorMessage`), and `DialogForm`, the
 * content of a form dialog. `field` has the bindings of the fields (`<TextField bind={field.name} />`): the kit's
 * Mantine fields, `@local/ui-elements`' fields, the file upload.
 * biome-ignore lint/suspicious/noExplicitAny: Zod's own constraint for an object schema.
 */
function useForm<S extends z.ZodObject<any>>(schema: S, options: UseFormOptions<S>): UseFormReturn<S> {
  const form = useCoreForm(schema, options);
  const { requestSubmit, isDirty } = form;
  const formRef = form.form.ref;

  // `valid` by a ref: the component stays the same, and renders with the form (its children are new each time), so it
  // reads the latest (the dialog's Confirm looks disabled while invalid, with `disableInvalidConfirm`).
  const valid = useRef(form.valid);
  valid.current = form.valid;

  // A stable component (`requestSubmit`, `isDirty` and the form's ref are stable): a new one per render would remount
  // the inputs and lose the focus. The empty span finds the dialog's `<form>` for the form (the focus on the first
  // invalid field, by its name among the form's elements).
  const DialogForm = useMemo(
    () => ({ children }: { children?: ReactNode }) => (
      <Form confirm={requestSubmit} dirty={isDirty} valid={valid.current}>
        <span
          hidden
          ref={(element) =>
            formRef(element?.closest('form') ?? null)}
        />
        {children}
      </Form>
    ),
    [requestSubmit, isDirty, formRef],
  );

  return { ...form, DialogForm };
}
