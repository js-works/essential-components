import { Avatar, Group, ThemeIcon } from '@mantine/core';

import { AnchorLink } from '@local/mantine-kit';

import type { AccessData, PrincipalRef } from '../../domain/index.js';
import { appIcons } from './icons.js';

export { PrincipalLabel, principalName, UserAvatar };

// A user's initials in a circle, in a color from their name.
function UserAvatar({ name, size = 26 }: { name: string; size?: number }) {
  return <Avatar name={name} color="initials" size={size} radius="xl" />;
}

function principalName(data: AccessData, principal: PrincipalRef): string {
  return principal.type === 'user'
    ? data.users.find((user) => user.id === principal.id)?.name ?? 'Unknown user'
    : data.groups.find((group) => group.id === principal.id)?.name ?? 'Unknown group';
}

// A user (avatar) or a group (group icon) with its name as a link to its page.
function PrincipalLabel({ data, principal }: { data: AccessData; principal: PrincipalRef }) {
  const name = principalName(data, principal);

  return (
    <Group gap={8} wrap="nowrap">
      {principal.type === 'user'
        ? <UserAvatar name={name} size={22} />
        : (
          <ThemeIcon size={22} radius="xl" variant="light" aria-hidden>
            {appIcons.groups}
          </ThemeIcon>
        )}
      {principal.type === 'user'
        ? <AnchorLink to="/users/$userId" params={{ userId: principal.id }} size="sm" truncate>{name}</AnchorLink>
        : <AnchorLink to="/groups/$groupId" params={{ groupId: principal.id }} size="sm" truncate>{name}</AnchorLink>}
    </Group>
  );
}
