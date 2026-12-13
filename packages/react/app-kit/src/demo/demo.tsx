import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
  useNavigate,
} from '@tanstack/react-router';
import { useRef, useState } from 'react';
import { z } from 'zod';

import { useFlows, useToasts } from '../main/dialogs/index.js';
import {
  Button,
  Checkbox,
  DateField,
  EmailField,
  NumberField,
  SelectField,
  TextareaField,
  TextField,
  useForm,
} from '../main/form/index.js';
import {
  AnchorLink,
  AppFrame,
  AppRoot,
  createTheme,
  PageHeader,
  RecordPage,
  StatusView,
  useFormat,
} from '../main/index.js';
import type { TableColumns } from '../main/table/index.js';
import { DataTable, localSource, useTableActions } from '../main/table/index.js';
import type { UploadedFile, UploadService } from '../main/upload/index.js';
import { UploadManager } from '../main/upload/index.js';
import { i18n } from './i18n.js';

export { Demo };

type Project = {
  id: string;
  name: string;
  lead: string;
  status: string;
  team: string[];
  budget: number;
  start: string;
};

const PROJECTS: readonly Project[] = [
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

// The accents to try, set as the design language's `--ui-color-accent`.
const ACCENTS = ['light-dark(#1a1a1a, #f0f0f0)', '#4c6ef5', '#0ca678', '#e8590c', '#c2255c'];

const kebabCase = (key: string) => key.replaceAll(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

// The theme on the design language's tokens, each with the default's value as its fallback: set once, and a change
// of a token (the accent picker below, the root page's settings) is CSS only.
const THEME = createTheme(
  Object.fromEntries(
    Object.entries(createTheme()).map(([key, value]) => [key, `var(--ui-${kebabCase(key)}, ${value})`]),
  ),
);

const LANGUAGES = [
  { value: 'de', label: 'German' },
  { value: 'en', label: 'English' },
  { value: 'fr', label: 'French' },
];

const SIGNUP = z.object({
  name: z.string().min(2),
  email: z.email(),
  age: z.number().min(18).optional(),
  languages: z.array(z.string()).min(1),
  start: z.string().optional(),
  about: z.string().max(200).optional(),
  newsletter: z.boolean().optional(),
});

function Frame() {
  return (
    <AppFrame
      icon="P"
      title="Projects"
      modules={[
        { to: '/', label: 'Overview', exact: true },
        { to: '/projects', label: 'Projects' },
        { to: '/signup', label: 'Sign-up' },
        { to: '/people', label: 'People' },
      ]}
    >
      <main className="ui-demo__page">
        <Outlet />
      </main>
    </AppFrame>
  );
}

function Overview() {
  const toasts = useToasts();

  return (
    <>
      <PageHeader
        title="Overview"
        subtitle="One theme for every package, on the design language's tokens: the accent is one of them."
        badges={<span className="ui-demo__badge">Demo</span>}
        actions={<Button type="button" variant="primary" onClick={() => toasts.success('Saved.')}>Show a toast</Button>}
      />
      <AccentPicker />
    </>
  );
}

function AccentPicker() {
  const ref = useRef<HTMLDivElement>(null);

  const choose = (accent: string) => {
    ref.current?.closest<HTMLElement>('.app-kit-demo')?.style.setProperty('--ui-color-accent', accent);
  };

  return (
    <div ref={ref} className="ui-demo__row" role="group" aria-label="Accent">
      {ACCENTS.map((accent) => (
        <button
          key={accent}
          type="button"
          className="ui-demo__swatch"
          style={{ background: accent }}
          aria-label={`Accent ${accent}`}
          onClick={() => choose(accent)}
        />
      ))}
    </div>
  );
}

function useColumns(): TableColumns<Project> {
  return [
    {
      key: 'name',
      header: 'Name',
      sortable: true,
      render: (row) => <AnchorLink to="/projects/$projectId" params={{ projectId: row.id }}>{row.name}</AnchorLink>,
    },
    { key: 'lead', header: 'Lead', sortable: true },
    { key: 'status', header: 'Status' },
  ];
}

function ProjectTable() {
  const columns = useColumns();
  const navigate = useNavigate();
  const { openAction } = useTableActions();

  return (
    <DataTable
      title="Projects"
      source={localSource(PROJECTS, { search: ['name', 'lead'] })}
      columns={columns}
      actions={[openAction((row: Project) => navigate({ to: '/projects/$projectId', params: { projectId: row.id } }))]}
    />
  );
}

// A made-up server of a project's files, in memory: an upload takes a second, its file a link to nothing.
function filesService(): UploadService {
  let files: UploadedFile[] = [
    { name: 'Kickoff.pdf', size: 184_320, author: 'Ada', date: new Date(2026, 9, 2, 10), url: '#kickoff' },
    { name: 'Budget.xlsx', size: 42_496, author: 'Grace', date: new Date(2026, 10, 14, 16), url: '#budget' },
  ];

  return {
    list: () => Promise.resolve(files),
    upload: async ({ file, signal, onProgress }) => {
      for (let step = 1; step <= 10; step++) {
        await new Promise((resolve) => setTimeout(resolve, 100));
        signal.throwIfAborted();
        onProgress(step / 10);
      }

      files = [
        ...files.filter((other) => other.name !== file.name),
        { name: file.name, size: file.size, author: 'You', date: new Date(), url: `#${file.name}` },
      ];
    },
    rename: (name, newName) => {
      if (files.some((other) => other.name === newName)) {
        return Promise.reject(new Error(`A file "${newName}" exists already.`));
      }

      files = files.map((other) => (other.name === name ? { ...other, name: newName } : other));

      return Promise.resolve();
    },
    delete: (name) => {
      files = files.filter((other) => other.name !== name);

      return Promise.resolve();
    },
  };
}

const FILES = new Map<string, UploadService>();

function ProjectFiles({ projectId }: { projectId: string }) {
  let service = FILES.get(projectId);

  if (service === undefined) {
    service = filesService();
    FILES.set(projectId, service);
  }

  return <UploadManager service={service} uploadPosition="drawer" />;
}

function ProjectPage({ projectId }: { projectId: string }) {
  const navigate = useNavigate();
  const format = useFormat();
  const { confirmFlow } = useFlows();

  return (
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
      badges={(project) => <span className="ui-demo__badge">{project.status}</span>}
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
      onEdit={() => {}}
      onDelete={(project) =>
        confirmFlow({
          title: 'Delete the project?',
          content: `"${project.name}" is deleted (not really: a demo).`,
          critical: true,
          run: () => navigate({ to: '/projects' }),
          success: 'Deleted.',
        })}
      tabs={[
        { key: 'team', label: 'Team', render: (project) => <p>{project.team.join(', ') || 'Nobody yet.'}</p> },
        { key: 'files', label: 'Files', render: (project) => <ProjectFiles projectId={project.id} /> },
      ]}
    />
  );
}

function SignUp() {
  const [result, setResult] = useState('');

  const { form, field, submitting } = useForm(SIGNUP, {
    labels: 'signup',
    initial: { languages: ['en'] },
    submit: (data) => setResult(JSON.stringify(data, null, 2)),
  });

  return (
    <>
      <PageHeader title="Sign-up" subtitle="The fields of @local/ui-elements, bound to a Zod schema." />
      <form {...form}>
        <div className="ui-demo__form">
          <TextField bind={field.name} />
          <EmailField bind={field.email} />
          <NumberField bind={field.age} />
          <SelectField bind={field.languages} options={LANGUAGES} multiple />
          <DateField bind={field.start} />
          <TextareaField bind={field.about} />
          <Checkbox bind={field.newsletter} />
        </div>
        <p>
          <Button variant="primary" disabled={submitting}>Sign up</Button>
        </p>
      </form>
      {result !== '' && <pre className="ui-demo__result">{result}</pre>}
    </>
  );
}

const rootRoute = createRootRoute({ component: Frame });

const overviewRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: Overview });

const projectsRoute = createRoute({ getParentRoute: () => rootRoute, path: '/projects' });

const projectListRoute = createRoute({ getParentRoute: () => projectsRoute, path: '/', component: ProjectTable });

const projectRoute = createRoute({
  getParentRoute: () => projectsRoute,
  path: '$projectId',
  staticData: { crumb: (params) => PROJECTS.find((project) => project.id === params['projectId'])?.name },
  component: function ProjectRoute() {
    return <ProjectPage projectId={projectRoute.useParams().projectId} />;
  },
});

const signupRoute = createRoute({ getParentRoute: () => rootRoute, path: '/signup', component: SignUp });

const peopleRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/people',
  component: () => <StatusView kind="empty" message="Nobody has joined a project yet." />,
});

const routeTree = rootRoute.addChildren([
  overviewRoute,
  projectsRoute.addChildren([projectListRoute, projectRoute]),
  signupRoute,
  peopleRoute,
]);

// One router per demo element (a memory history: the demo shares the page's URL with others).
const createDemoRouter = () => createRouter({ routeTree, history: createMemoryHistory({ initialEntries: ['/'] }) });

/** A small app on the app-kit package: the root with its theme, the frame, a table, a record's page, a form. */
function Demo() {
  const [router] = useState(createDemoRouter);

  return (
    <div className="app-kit-demo">
      <AppRoot theme={THEME} i18n={i18n} name="app-kit-demo">
        <RouterProvider router={router} />
      </AppRoot>
    </div>
  );
}
