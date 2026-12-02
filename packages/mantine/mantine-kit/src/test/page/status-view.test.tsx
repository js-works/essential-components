import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { createInstance } from 'i18next';
import MF2 from 'i18next-mf2';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { StatusViewElement } from '@local/cockpit';

import { mantineKitResources } from '../../main/core/micro-app/texts.js';
import { StatusView } from '../../main/index.js';

afterEach(cleanup);

// The status view's element: its tag is the first `internal-cockpit-status-view-<n>` not registered yet.
const statusView = () =>
  [...document.body.querySelectorAll('*')].find((element) =>
    element.localName.startsWith('internal-cockpit-status-view-')
  ) as StatusViewElement | undefined;

describe('StatusView', () => {
  it('shows the cockpit\'s status view with its kind, texts and button', async () => {
    const i18n = createInstance();
    void i18n.use(new MF2({ bidiIsolation: 'none' })).use(initReactI18next).init({
      lng: 'de',
      resources: mantineKitResources,
      initAsync: false,
    });
    const onAction = vi.fn();

    render(
      <I18nextProvider i18n={i18n}>
        <StatusView kind="not-found" message="This board does not exist." actionLabel="Home" onAction={onAction} />
      </I18nextProvider>,
    );

    await waitFor(() => expect(statusView()?.kind).toBe('not-found'));
    const element = statusView()!;

    expect(element.message).toBe('This board does not exist.');
    expect(element.actionLabel).toBe('Home');
    // The kind's heading in the app's language (the cockpit's German texts).
    await waitFor(() => expect(element.shadowRoot?.textContent).toContain('Nicht gefunden'));

    fireEvent.click(element.shadowRoot!.querySelector('button')!);
    expect(onAction).toHaveBeenCalled();
  });
});
