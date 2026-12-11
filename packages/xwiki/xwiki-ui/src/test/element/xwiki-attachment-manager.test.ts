import { describe, expect, it, vi } from 'vitest';

import type { XWikiAttachmentManagerElement } from '../../main/index.js';
import { createXWikiAttachmentManagerClass } from '../../main/index.js';

const TAG = 'test-xwiki-attachment-manager';

customElements.define(TAG, class extends createXWikiAttachmentManagerClass() {});

describe('the XWiki attachment manager', () => {
  it('reflects `page`, and loads the attachments of that page from XWiki\'s REST API', async () => {
    const fetch = vi.fn((_url: string) => Promise.resolve(Response.json({ attachments: [] })));

    vi.stubGlobal('fetch', fetch);
    document.documentElement.dataset['xwikiRestUrl'] = '/xwiki/rest/wikis/xwiki/spaces/Sandbox/pages/WebHome';

    const manager = document.createElement(TAG) as XWikiAttachmentManagerElement;

    manager.page = 'Main.Guide';
    expect(manager.getAttribute('page')).toBe('Main.Guide');
    document.body.append(manager);

    await vi.waitFor(() => expect(fetch).toHaveBeenCalled());
    expect(fetch.mock.calls[0]?.[0]).toBe('/xwiki/rest/wikis/xwiki/spaces/Main/pages/Guide/attachments');

    manager.remove();
    vi.unstubAllGlobals();
  });
});
