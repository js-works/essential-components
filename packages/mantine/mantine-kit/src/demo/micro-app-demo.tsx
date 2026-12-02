import { Badge, Stack, Table, Text } from '@mantine/core';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  useNavigate,
} from '@tanstack/react-router';
import { useState } from 'react';

import {
  AnchorLink,
  createLook,
  MicroApp,
  MicroAppHeader,
  PageHeader,
  RecordPage,
  StatusView,
  useFormat,
} from '../main/index.js';
import { i18n } from './i18n.js';

export { MicroAppDemo };

const PROJECTS = [
  {
    id: 'p1',
    name: 'Website relaunch',
    lead: 'Helena Brandt',
    status: 'Running',
    team: ['Anna', 'Ben'],
    budget: 0,
    start: '2026-03-01',
  },
  {
    id: 'p2',
    name: 'New ERP',
    lead: 'Jonas Weber',
    status: 'Planned',
    team: ['Clara'],
    budget: 250_000,
    start: '2027-01-15',
  },
  {
    id: 'p3',
    name: 'Office move',
    lead: 'Maria Keller',
    status: 'Running',
    team: [],
    budget: 40_000,
    start: '2026-11-02',
  },
];

const rootRoute = createRootRoute({
  component: () => (
    <>
      <MicroAppHeader
        icon="P"
        title="Projects"
        modules={[
          { to: '/', label: 'Overview', exact: true },
          { to: '/projects', label: 'Projects' },
          { to: '/people', label: 'People' },
        ]}
      />
      <main className="mantine-kit-demo__panel">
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
      <PageHeader title="Overview" subtitle="A page header: the title, a subtitle, badges and actions." />
      <Text>
        A micro-app with the kit's header: the modules, the breadcrumb, Back and Forward. A project's page is a
        `RecordPage`.
      </Text>
    </Stack>
  ),
});

// No crumb of their own: the header shows the current module's label as the first crumb.
const projectsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/projects',
});

const projectListRoute = createRoute({
  getParentRoute: () => projectsRoute,
  path: '/',
  component: () => (
    <Table>
      <Table.Tbody>
        {PROJECTS.map((project) => (
          <Table.Tr key={project.id}>
            <Table.Td>
              <AnchorLink to="/projects/$projectId" params={{ projectId: project.id }}>{project.name}</AnchorLink>
            </Table.Td>
            <Table.Td>{project.lead}</Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  ),
});

const projectRoute = createRoute({
  getParentRoute: () => projectsRoute,
  path: '$projectId',
  staticData: { crumb: (params) => PROJECTS.find((project) => project.id === params['projectId'])?.name },
  component: function ProjectPage() {
    const { projectId } = projectRoute.useParams();
    const navigate = useNavigate();
    const format = useFormat();
    const [note, setNote] = useState('');

    return (
      <Stack>
        <RecordPage
          record={PROJECTS.find((candidate) => candidate.id === projectId)}
          isPending={false}
          notFound={
            <StatusView
              kind="not-found"
              message="There is no such project (any more)."
              actionLabel="All projects"
              onAction={() => void navigate({ to: '/projects' })}
            />
          }
          title={(project) => project.name}
          subtitle={(project) => `Led by ${project.lead}`}
          badges={(project) => <Badge variant="light">{project.status}</Badge>}
          fields={(project) => [
            ['Lead', project.lead],
            ['Status', project.status],
            ['Start', format.day(project.start)],
            [
              'Budget',
              project.budget === 0
                ? ''
                : format.number(project.budget, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }),
            ],
          ]}
          onEdit={() => setNote('Edit: here the app opens its form.')}
          onDelete={() => void navigate({ to: '/projects' })}
          tabs={[{
            key: 'team',
            label: 'Team',
            render: (project) => <Text>{project.team.join(', ') || 'Nobody yet.'}</Text>,
          }]}
        />
        {note !== '' && <Text size="sm" c="dimmed">{note}</Text>}
      </Stack>
    );
  },
});

const peopleRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/people',
  component: () => <StatusView kind="empty" message="Nobody has joined a project yet." />,
});

const routeTree = rootRoute.addChildren([
  overviewRoute,
  projectsRoute.addChildren([projectListRoute, projectRoute]),
  peopleRoute,
]);

// One router per demo element (a memory history: the demo shares the page's URL with others).
const createDemoRouter = () => createRouter({ routeTree, history: createMemoryHistory({ initialEntries: ['/'] }) });

// The micro-app's look: Mantine's theme and the dialogs' in the kit's look, on its own scope (made once).
const LOOK = createLook({ scope: 'mantine-kit-demo-app' });

// A small micro-app on its own memory router (`MicroApp`: Mantine, the dialogs, the scope, the router): the header with
// its modules, the breadcrumb, Back and Forward.
function MicroAppDemo() {
  const [router] = useState(createDemoRouter);

  return <MicroApp look={LOOK} i18n={i18n} router={router} />;
}
