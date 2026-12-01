import { Alert, Badge, Button, Group, Stack, Tabs, Text } from '@mantine/core';
import { useNavigate, useParams } from '@tanstack/react-router';
import { useEffect, useState } from 'react';

import { AnchorLink } from '@local/mantine-kit';
import { useToast } from '@local/mantine-kit/dialogs';

import { appIcons } from '../../../shared/ui/icons.js';
import { PageHeader } from '../../../shared/ui/parts.js';
import { GrantTable } from '../../access/index.js';
import { useAccessData, useChanged, useIamService } from '../../iam/index.js';
import { PermissionMatrix } from '../components/permission-matrix.js';
import { useCreateRoleFlow, useDeleteRolesFlow, useRenameRoleFlow } from '../role-flows.js';

export { RolePage };

// One role: its permissions (a matrix; edited in place, then "Save" or "Reset"), and where it is granted.
function RolePage() {
  const { roleId } = useParams({ from: '/roles/$roleId' });
  const data = useAccessData();
  const service = useIamService();
  const changed = useChanged();
  const toasts = useToast();
  const createRole = useCreateRoleFlow();
  const renameRole = useRenameRoleFlow();
  const deleteRoles = useDeleteRolesFlow();
  const navigate = useNavigate();
  const role = data?.roles.find((candidate) => candidate.id === roleId);
  const [draft, setDraft] = useState<readonly string[]>();
  const [saving, setSaving] = useState(false);

  useEffect(() => setDraft(undefined), [roleId]);

  if (data === undefined) {
    return <></>;
  }

  if (role === undefined) {
    return (
      <Text p="md">
        This role does not exist (anymore). <AnchorLink to="/roles">All roles</AnchorLink>
      </Text>
    );
  }

  const value = draft ?? role.permissionIds;
  const dirty = draft !== undefined
    && (draft.length !== role.permissionIds.length || draft.some((id) => !role.permissionIds.includes(id)));
  const grants = data.grants.filter((grant) => grant.roleId === role.id).length;

  const save = async () => {
    setSaving(true);

    try {
      await service.updateRole(role.id, { name: role.name, description: role.description, permissionIds: value });
      await changed();
      setDraft(undefined);
      toasts.success(`Role "${role.name}" saved`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Stack gap="md">
      <PageHeader
        title={role.name}
        subtitle={role.description}
        badges={role.builtIn ? <Badge variant="outline">Built-in</Badge> : undefined}
        actions={
          <>
            {!role.builtIn && (
              <Button
                size="xs"
                variant="default"
                leftSection={appIcons.edit}
                onClick={() => void renameRole(role)}
              >
                Edit
              </Button>
            )}
            <Button size="xs" variant="default" leftSection={appIcons.copy} onClick={() => void createRole(role)}>
              Duplicate
            </Button>
            {!role.builtIn && (
              <Button
                size="xs"
                variant="default"
                leftSection={appIcons.remove}
                onClick={async () => {
                  if (await deleteRoles([role])) {
                    void navigate({ to: '/roles' });
                  }
                }}
              >
                Delete
              </Button>
            )}
          </>
        }
      />
      <Tabs defaultValue="permissions" keepMounted={false}>
        <Tabs.List className="user-manager__tabs">
          <Tabs.Tab value="permissions">Permissions ({role.permissionIds.length})</Tabs.Tab>
          <Tabs.Tab value="granted">Granted ({grants})</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="permissions" pt="md">
          <Stack gap="md">
            {role.builtIn && (
              <Alert variant="light" color="gray">
                A built-in role cannot be changed. Duplicate it to make your own.
              </Alert>
            )}
            {!role.builtIn && (
              <Group justify="space-between" className="user-manager__save-bar" data-dirty={dirty || undefined}>
                <Text size="sm" c="dimmed">
                  {dirty ? 'Unsaved changes.' : 'Check the permissions this role gives.'}
                </Text>
                <Group gap="xs">
                  <Button
                    size="xs"
                    variant="default"
                    disabled={!dirty || saving}
                    onClick={() =>
                      setDraft(undefined)}
                  >
                    Reset
                  </Button>
                  <Button
                    size="xs"
                    disabled={!dirty}
                    loading={saving}
                    onClick={() =>
                      void save()}
                  >
                    Save
                  </Button>
                </Group>
              </Group>
            )}
            <PermissionMatrix
              permissions={data.permissions}
              scopes={data.scopes}
              value={value}
              {...(role.builtIn ? {} : { onChange: setDraft })}
            />
          </Stack>
        </Tabs.Panel>
        <Tabs.Panel value="granted" pt="md">
          <GrantTable
            name={`role:${role.id}`}
            filter={(grant) => grant.roleId === role.id}
            preset={{ roleId: role.id }}
            hide={['role']}
          />
        </Tabs.Panel>
      </Tabs>
    </Stack>
  );
}
