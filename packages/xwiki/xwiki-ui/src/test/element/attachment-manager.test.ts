import { describe, expect, it, vi } from 'vitest';

import type { XWikiAttachment, XWikiAttachmentManagerElement, XWikiAttachmentService } from '../../main/index.js';
import { createXWikiAttachmentManagerClass } from '../../main/index.js';

const TAG = 'test-attachment-manager';

customElements.define(TAG, class extends createXWikiAttachmentManagerClass() {});

const attachment = (name: string): XWikiAttachment => ({
  name,
  size: 2048,
  mimeType: 'application/pdf',
  author: 'XWiki.Admin',
  date: new Date(2026, 0, 2, 12),
  version: '1.1',
  url: `https://example.com/${name}`,
});

function service(names: readonly string[]): XWikiAttachmentService {
  return {
    list: vi.fn(() => Promise.resolve(names.map(attachment))),
    upload: vi.fn(() => Promise.resolve()),
    delete: vi.fn(() => Promise.resolve()),
  };
}

// Everything inside the manager's shadow root and its table's.
const textOf = (manager: XWikiAttachmentManagerElement) => {
  // The data table adds a stylesheet of its own next to it.
  const table = manager.shadowRoot?.querySelector(':not(style)');

  return `${table?.shadowRoot?.textContent ?? ''}${table?.textContent ?? ''}`;
};

describe('the attachment manager', () => {
  it('lists the attachments of its service, with their size and author', async () => {
    const manager = document.createElement(TAG) as XWikiAttachmentManagerElement;
    const files = service(['b.pdf', 'a.pdf']);

    manager.service = files;
    document.body.append(manager);

    await vi.waitFor(() => expect(textOf(manager)).toContain('a.pdf'));
    expect(textOf(manager)).toContain('b.pdf');
    expect(textOf(manager)).toContain('2 kB');
    expect(textOf(manager)).toContain('Admin');
  });

  it('a property set before the element is defined is taken over', async () => {
    const manager = document.createElement('test-late-manager') as XWikiAttachmentManagerElement;
    const files = service(['early.pdf']);

    manager.service = files;
    document.body.append(manager);
    customElements.define('test-late-manager', class extends createXWikiAttachmentManagerClass() {});

    await vi.waitFor(() => expect(textOf(manager)).toContain('early.pdf'));
  });
});
