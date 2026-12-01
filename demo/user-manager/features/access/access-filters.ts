import { selectFilter } from '@local/mantine-kit/table';

export { principalTypeFilter };

// The filter of who a grant is for: a user or a group.
const principalTypeFilter = selectFilter({
  options: [{ value: 'User', label: 'User' }, { value: 'Group', label: 'Group' }],
  multiple: true,
});
