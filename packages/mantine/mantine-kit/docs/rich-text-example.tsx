import '@local/mantine-kit/rich-text/styles.css';

import { Stack, Text } from '@mantine/core';
import { useState } from 'react';

import type { MentionOption } from '@local/mantine-kit/rich-text';
import { RichText, RichTextEditor } from '@local/mantine-kit/rich-text';

import { pageExample } from './example-app';

export { RichTextExample };

const PEOPLE: readonly MentionOption[] = [
  { id: 'p1', label: 'Helena Brandt' },
  { id: 'p2', label: 'Jonas Weber' },
  { id: 'p3', label: 'Maria Keller' },
];

const mentions = {
  suggest: (query: string) => PEOPLE.filter((person) => person.label.toLowerCase().includes(query.toLowerCase())),
  labelOf: (id: string) => PEOPLE.find((person) => person.id === id)?.label ?? '(deleted)',
};

const START = JSON.stringify([
  {
    type: 'paragraph',
    content: [
      { type: 'text', text: 'The budget was approved. ', styles: {} },
      { type: 'mention', props: { id: 'p2' } },
      { type: 'text', text: ' presents the plan next time.', styles: {} },
    ],
  },
  { type: 'bulletListItem', content: 'Type / for the blocks' },
  { type: 'bulletListItem', content: 'Type @ to mention someone' },
]);

// The editor with mentions, and the read-only view of its value.
function Minutes() {
  const [value, setValue] = useState(START);

  return (
    <Stack className="mantine-kit-docs-example__page">
      <RichTextEditor label="Minutes" value={value} onChange={setValue} mentions={mentions} minRows={5} />
      <Text size="sm" fw={500}>Read-only (RichText)</Text>
      <RichText value={value} mentions={mentions} />
    </Stack>
  );
}

const RichTextExample = pageExample(Minutes);
