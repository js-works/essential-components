import { createMemoryHistory, createRootRoute, createRouter } from '@tanstack/react-router';
import { render, screen, waitFor } from '@testing-library/react';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';
import { describe, expect, it } from 'vitest';

import { createLook, MicroApp, useFormat } from '../../main/index.js';

const LOOK = createLook({ scope: 'my-app' });

function Page() {
  return <p>Today: {useFormat().day('2026-09-15')}</p>;
}

function renderApp(scheme?: 'light' | 'dark') {
  const i18n = createInstance();
  void i18n.use(initReactI18next).init({ lng: 'de', resources: {}, initAsync: false });
  const router = createRouter({
    routeTree: createRootRoute({ component: Page }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  });

  return render(<MicroApp look={LOOK} i18n={i18n} router={router} scheme={scheme} />);
}

describe('MicroApp', () => {
  it('renders the router\'s page in the app\'s scope, with the app\'s i18next', async () => {
    const { container } = renderApp();

    await waitFor(() => expect(screen.getByText('Today: 15.09.2026')).toBeTruthy());
    expect(container.querySelector('.my-app')?.contains(screen.getByText(/Today/))).toBe(true);
  });

  it('gives the scope the app\'s color scheme, else the page\'s', async () => {
    const { container } = renderApp('dark');

    await waitFor(() => expect(container.querySelector('.my-app')).toBeTruthy());
    expect(container.querySelector('.my-app')?.getAttribute('data-mantine-color-scheme')).toBe('dark');
  });
});
