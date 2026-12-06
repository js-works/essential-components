import { Button, Group, Stack } from '@mantine/core';
import { z } from 'zod';

import { useFlows } from '@local/mantine-kit/dialogs';
import { TextField, useForm } from '@local/mantine-kit/form';

import { pageExample } from './example-app';

export { DialogsExample };

const projectSchema = z.object({ name: z.string().trim().min(2), lead: z.string().trim().min(2) });

type ProjectFormProps = {
  save: (values: z.output<typeof projectSchema>) => Promise<void>;
};

// The form in the dialog: saved before the dialog closes; a name "boom" fails, and the dialog shows why.
function ProjectForm({ save }: ProjectFormProps) {
  const { DialogForm, field } = useForm(projectSchema, { labels: 'project', submit: save });

  return (
    <DialogForm>
      <Stack gap="sm">
        <TextField bind={field.name} data-autofocus />
        <TextField bind={field.lead} />
      </Stack>
    </DialogForm>
  );
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// A form flow and a confirm flow, each with its toast.
function Flows() {
  const { formFlow, confirmFlow, dialogs } = useFlows();

  return (
    <Group className="mantine-kit-docs-example__page">
      <Button
        onClick={() =>
          void formFlow({
            title: 'New project',
            content: (
              <ProjectForm
                save={async (values) => {
                  await pause(600);

                  if (values.name.toLowerCase() === 'boom') {
                    throw new Error('The server is down.');
                  }
                }}
              />
            ),
            success: 'The project was created.',
          })}
      >
        New project
      </Button>
      <Button
        color="danger"
        variant="light"
        onClick={() =>
          void confirmFlow({
            title: 'Delete "Office move"?',
            content: 'Its tasks and documents are deleted too.',
            critical: true,
            run: () => pause(1000),
            success: 'Deleted.',
          })}
      >
        Delete
      </Button>
      <Button variant="default" onClick={() => void dialogs.info({ title: 'Note', content: 'A plain dialog.' })}>
        Info
      </Button>
    </Group>
  );
}

const DialogsExample = pageExample(Flows);
