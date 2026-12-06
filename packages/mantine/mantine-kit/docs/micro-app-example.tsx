import { Badge, Stack, Text } from '@mantine/core';
import { createRootRoute, createRoute, Outlet, useNavigate } from '@tanstack/react-router';
import { z } from 'zod';

import { MicroAppFrame, PageHeader, RecordPage, StatusView } from '@local/mantine-kit';
import { useFlows } from '@local/mantine-kit/dialogs';
import { SelectField, TextField, useForm } from '@local/mantine-kit/form';
import type { TableColumns } from '@local/mantine-kit/table';
import { DataTable, localPage, useDataTableController, useTableActions } from '@local/mantine-kit/table';

import { ExampleApp } from './example-app';

export { MicroAppExample };

type Project = { id: string; name: string; lead: string; status: string };

const STATUSES = ['Planned', 'Running', 'Done'];

// The made-up data, in memory: it lives while the page is open.
const projects: Project[] = [
  { id: 'p1', name: 'Website relaunch', lead: 'Helena Brandt', status: 'Running' },
  { id: 'p2', name: 'New ERP', lead: 'Jonas Weber', status: 'Planned' },
  { id: 'p3', name: 'Office move', lead: 'Maria Keller', status: 'Running' },
  { id: 'p4', name: 'Annual report', lead: 'Lena Hoffmann', status: 'Done' },
];

const projectSchema = z.object({
  name: z.string().trim().min(2),
  lead: z.string().trim().min(2),
  status: z.enum(['Planned', 'Running', 'Done']),
});

type ProjectFormProps = {
  save: (values: z.output<typeof projectSchema>) => Promise<void>;
};

// The form of "New project", in the dialog: saved before the dialog closes.
function ProjectForm({ save }: ProjectFormProps) {
  const { DialogForm, field } = useForm(projectSchema, {
    labels: 'project',
    initial: { status: 'Planned' },
    submit: save,
  });

  return (
    <DialogForm>
      <Stack gap="sm">
        <TextField bind={field.name} data-autofocus />
        <TextField bind={field.lead} />
        <SelectField bind={field.status} data={STATUSES} />
      </Stack>
    </DialogForm>
  );
}

const columns: TableColumns<Project> = [
  { key: 'name', header: 'Name', width: 2, sortable: true },
  { key: 'lead', header: 'Lead', width: 2, sortable: true },
  { key: 'status', header: 'Status', width: 1, sortable: true },
];

// The projects: "New project" a form flow, "Delete" a confirm flow, a row opens its page.
function ProjectTable() {
  const tableCtrl = useDataTableController<Project>();
  const navigate = useNavigate();
  const { formFlow, confirmFlow } = useFlows();
  const { newAction, openAction, deleteAction } = useTableActions();

  return (
    <DataTable
      controller={tableCtrl}
      source={async (query) => localPage(projects, query, { search: ['name', 'lead'] })}
      columns={columns}
      defaultPageSize={10}
      actions={[
        newAction('New project', async () => {
          await formFlow({
            title: 'New project',
            content: (
              <ProjectForm
                save={async (values) => {
                  projects.push({ id: crypto.randomUUID(), ...values });
                  tableCtrl.reload();
                }}
              />
            ),
            success: 'The project was created.',
          });
        }),
        openAction((row: Project) => navigate({ to: '/projects/$projectId', params: { projectId: row.id } })),
        deleteAction(async (rows: readonly Project[]) => {
          await confirmFlow({
            title: rows.length === 1 ? `Delete "${rows[0]?.name}"?` : `Delete ${rows.length} projects?`,
            critical: true,
            run: async () => {
              projects.splice(0, projects.length, ...projects.filter((project) => !rows.includes(project)));
              tableCtrl.reload();
            },
            success: 'Deleted.',
          });
        }),
      ]}
      defaultSort={{ key: 'name', direction: 'asc' }}
    />
  );
}

const rootRoute = createRootRoute({
  component: () => (
    <>
      <MicroAppFrame
        icon="P"
        title="Projects"
        modules={[
          { to: '/', label: 'Overview', exact: true },
          { to: '/projects', label: 'Projects' },
        ]}
      />
      <main className="mantine-kit-docs-example__page">
        <Outlet />
      </main>
    </>
  ),
});

const overviewRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: () => (
    <Stack>
      <PageHeader title="Overview" subtitle="The start page of a made-up micro-app." />
      <Text>The header comes from the router: the modules, the breadcrumb, Back and Forward.</Text>
    </Stack>
  ),
});

const projectsRoute = createRoute({ getParentRoute: () => rootRoute, path: '/projects' });

const projectListRoute = createRoute({
  getParentRoute: () => projectsRoute,
  path: '/',
  component: () => (
    <Stack>
      <PageHeader title="Projects" />
      <ProjectTable />
    </Stack>
  ),
});

const projectRoute = createRoute({
  getParentRoute: () => projectsRoute,
  path: '$projectId',
  staticData: { crumb: (params) => projects.find((project) => project.id === params['projectId'])?.name },
  component: function ProjectPage() {
    const { projectId } = projectRoute.useParams();
    const navigate = useNavigate();

    return (
      <RecordPage
        record={projects.find((project) => project.id === projectId)}
        isPending={false}
        notFound={<StatusView kind="not-found" />}
        title={(project) => project.name}
        subtitle={(project) => `Led by ${project.lead}`}
        badges={(project) => <Badge variant="light">{project.status}</Badge>}
        fields={(project) => [['Lead', project.lead], ['Status', project.status]]}
        onEdit={() => undefined}
        onDelete={(project) => {
          projects.splice(projects.indexOf(project), 1);
          void navigate({ to: '/projects' });
        }}
      />
    );
  },
});

const routeTree = rootRoute.addChildren([overviewRoute, projectsRoute.addChildren([projectListRoute, projectRoute])]);

// A made-up micro-app: the frame, a page header, a table with flows, a record's page.
function MicroAppExample() {
  return <ExampleApp routeTree={routeTree} />;
}
