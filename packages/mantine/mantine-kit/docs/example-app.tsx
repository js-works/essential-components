import '@mantine/core/styles.layer.css';
import '@local/mantine-kit/styles.css';
import './example.css';

import type { AnyRoute } from '@tanstack/react-router';
import { createMemoryHistory, createRootRoute, createRouter } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { useState } from 'react';

import { createLook, createMicroAppI18n, MicroApp } from '@local/mantine-kit';

export { ExampleApp, i18n, pageExample };

// The examples' texts: the labels of their forms (`labels: 'project'` gives `project.name`).
const TEXTS = {
  en: {
    'project.name': 'Name',
    'project.lead': 'Lead',
    'project.status': 'Status',
    'signup.name': 'Name',
    'signup.email': 'Email',
    'signup.country': 'Country',
    'signup.mentor': 'Mentor',
    'signup.start': 'First day',
    'signup.documents': 'Documents',
    'signup.terms': 'I accept the terms',
  },
};

// One i18next for the examples, in English (the site's language).
const { i18n } = createMicroAppI18n({ texts: TEXTS, language: 'en' });

// The examples' look: the kit's, on a scope of their own (made once).
const LOOK = createLook({ scope: 'mantine-kit-docs' });

type ExampleAppProps = {
  routeTree: AnyRoute;
};

// A micro-app of the documentation site (`docs/index.mdx`) on a memory router (the site keeps its URL), in a frame
// that Starlight's content styles leave alone (`not-content`).
function ExampleApp({ routeTree }: ExampleAppProps) {
  const [router] = useState(() => createRouter({ routeTree, history: createMemoryHistory({ initialEntries: ['/'] }) }));

  return (
    <div className="not-content mantine-kit-docs-example">
      <MicroApp look={LOOK} i18n={i18n} router={router} />
    </div>
  );
}

// An example of one page: a micro-app with one route.
function pageExample(page: () => ReactNode) {
  const routeTree = createRootRoute({ component: page });

  return () => <ExampleApp routeTree={routeTree} />;
}
