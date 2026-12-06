import { Stack, Text } from '@mantine/core';
import { useState } from 'react';

import { FileUpload } from '@local/mantine-kit/upload';

import { pageExample } from './example-app';
import { fakeUpload } from './fake-upload';

export { UploadExample };

// The upload in Mantine's look, with the made-up upload; the number of finished files below it.
function Attachments() {
  const [done, setDone] = useState(0);

  return (
    <Stack className="mantine-kit-docs-example__page">
      <FileUpload
        multiple
        previews
        label="Attachments"
        upload={fakeUpload}
        onChange={(items) => setDone(items.filter((item) => item.status === 'done').length)}
      />
      <Text size="sm">Done: {done}</Text>
    </Stack>
  );
}

const UploadExample = pageExample(Attachments);
