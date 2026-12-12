import { Input, Stack } from '@mantine/core';
import type { ReactNode } from 'react';
import { z } from 'zod';

import type { FieldBinding } from '@local/mantine-kit/form';
import { mantineInputProps, NativeSelectField, useForm } from '@local/mantine-kit/form';

import type { AccessData, PrincipalRef, Scope } from '../../../domain/index.js';
import { scopeLabel } from '../../../domain/index.js';
import { ScopePicker } from './scope-picker.js';

export { GrantForm };

// "Grant access", as the content of a form dialog: who (a user or a group), which role, where (a scope), validated by
// form-validation (2026-10-06; a check of its own before): all three are required. Any of them may be given (e.g. the
// user of the page it is opened on). Native selects: a Mantine select would open outside the modal dialog.
const grantSchema = z.object({
  who: z.string().min(1),
  roleId: z.string().min(1),
  scopeId: z.string().min(1),
});

function GrantForm({ data, principal, roleId, scopeId, save }: {
  data: AccessData;
  principal?: PrincipalRef;
  roleId?: string;
  scopeId?: string;
  save: (principal: PrincipalRef, roleId: string, scopeId: string) => Promise<void>;
}) {
  const { DialogForm, field } = useForm(grantSchema, {
    initial: { who: principal === undefined ? undefined : `${principal.type}:${principal.id}`, roleId, scopeId },
    submit: async (values) => {
      const [type, id = ''] = values.who.split(':') as ['user' | 'group', string];

      await save({ type, id }, values.roleId, values.scopeId);
    },
  });
  const sorted = <T extends { name: string }>(items: readonly T[]) =>
    [...items].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <DialogForm>
      <Stack gap="sm">
        <NativeSelectField
          bind={field.who}
          label="Who"
          data={[
            { value: '', label: 'Choose a user or a group…' },
            {
              group: 'Groups',
              items: sorted(data.groups).map((group) => ({ value: `group:${group.id}`, label: group.name })),
            },
            {
              group: 'Users',
              items: sorted(data.users).map((user) => ({
                value: `user:${user.id}`,
                label: user.active ? user.name : `${user.name} (disabled)`,
              })),
            },
          ]}
        />
        <NativeSelectField
          data={[
            { value: '', label: 'Choose a role…' },
            ...sorted(data.roles).map((candidate) => ({ value: candidate.id, label: candidate.name })),
          ]}
          bind={field.roleId}
          label="Role"
        />
        <ScopeField bind={field.scopeId} scopes={data.scopes} label="Where" />
      </Stack>
    </DialogForm>
  );
}

// The scope tree as a field of the form: Mantine's wrapper (label, the hint below the tree, the error), so it looks and
// behaves like the other fields (the message's popover follows the focus in the tree).
type ScopeFieldProps = {
  bind: FieldBinding<string>;
  scopes: readonly Scope[];
  label?: string;
};

function ScopeField({ bind, scopes, label }: ScopeFieldProps) {
  const { name: _name, ...input } = mantineInputProps(bind);

  return (
    <ScopeInput scopes={scopes} {...input} label={label ?? input.label} value={bind.value} onChange={bind.onChange} />
  );
}

type ScopeInputProps = {
  scopes: readonly Scope[];
  value?: string;
  onChange: (id: string) => void;
  onBlur?: () => void;
  label: ReactNode;
  error?: ReactNode;
  required?: boolean;
};

function ScopeInput({ scopes, value, onChange, onBlur, label, error, required }: ScopeInputProps) {
  const chosen = value === '' || value === undefined ? undefined : value;

  return (
    <Input.Wrapper
      label={label}
      error={error}
      required={required}
      description={chosen === undefined
        ? 'The role applies to the chosen scope and everything below it.'
        : `On ${scopeLabel(scopes, chosen)}, and everything below it.`}
      inputWrapperOrder={['label', 'input', 'description', 'error']}
      onBlur={onBlur}
    >
      <ScopePicker scopes={scopes} value={chosen} onChange={onChange} />
    </Input.Wrapper>
  );
}
