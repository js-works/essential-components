import { cleanup, render, waitFor } from '@testing-library/react';
import { createInstance } from 'i18next';
import MF2 from 'i18next-mf2';
import { initReactI18next } from 'react-i18next';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { UploadManagerElement, UploadService } from '@local/upload-manager';

import { appKitResources } from '../../main/core/micro-app/texts.js';
import { AppRoot } from '../../main/index.js';
import { UploadManager } from '../../main/upload/index.js';

afterEach(cleanup);

// The manager's element: its tag is the first `internal-upload-manager-<n>` not registered yet.
const manager = () =>
  [...document.body.querySelectorAll('*')].find((element) => /^internal-upload-manager-\d+$/.test(element.localName)) as
    | UploadManagerElement
    | undefined;

const SERVICE: UploadService = {
  commit: vi.fn(() => Promise.resolve()),
  list: vi.fn(() => Promise.resolve([{ name: 'minutes.pdf', size: 2048, date: new Date(2026, 0, 2), url: '/m.pdf' }])),
  upload: vi.fn(() => Promise.resolve()),
  delete: vi.fn(() => Promise.resolve()),
};

function i18nIn(language: string) {
  const i18n = createInstance();

  void i18n.use(new MF2({ bidiIsolation: 'none' })).use(initReactI18next).init({
    lng: language,
    resources: appKitResources,
    initAsync: false,
  });

  return i18n;
}

describe('UploadManager', () => {
  it('is the upload manager with its props, in the root\'s look and texts', async () => {
    const i18n = i18nIn('de');
    const { rerender } = render(
      <AppRoot i18n={i18n}>
        <UploadManager
          service={SERVICE}
          heading="Dokumente"
          uploadPosition="drawer"
          uploadMode="staged"
          fileTypes={['pdf']}
        />
      </AppRoot>,
    );

    await waitFor(() => expect(manager()?.service).toBe(SERVICE));
    expect(manager()?.heading).toBe('Dokumente');
    expect(manager()?.uploadPosition).toBe('drawer');
    expect(manager()?.uploadMode).toBe('staged');
    expect(manager()?.fileTypes).toEqual(['PDF']);

    rerender(
      <AppRoot i18n={i18n}>
        <UploadManager service={SERVICE} heading="Dateien" />
      </AppRoot>,
    );

    expect(manager()?.heading).toBe('Dateien');
    expect(manager()?.uploadPosition).toBe('inline');
  });

  it('one class per look and i18n: the same tag again, another for another i18next', () => {
    const i18n = i18nIn('en');
    const { unmount } = render(
      <AppRoot i18n={i18n}>
        <UploadManager service={null} />
      </AppRoot>,
    );
    const first = manager()?.localName;

    unmount();
    render(
      <AppRoot i18n={i18n}>
        <UploadManager service={null} />
      </AppRoot>,
    );
    expect(manager()?.localName).toBe(first);

    cleanup();
    render(
      <AppRoot i18n={i18nIn('en')}>
        <UploadManager service={null} />
      </AppRoot>,
    );
    expect(manager()?.localName).not.toBe(first);
  });
});
