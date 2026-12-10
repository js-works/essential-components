import { describe, expect, it } from 'vitest';

import { attachmentsUrlOf, splitReference } from '../../main/core/rest.js';

const PAGE = { xwikiRestUrl: '/xwiki/rest/wikis/xwiki/spaces/Sandbox/pages/WebHome', xwikiWiki: 'xwiki' };

describe('XWiki references', () => {
  it('splits nested spaces, with escaped dots', () => {
    expect(splitReference('A.B\\.C.Page')).toEqual(['A', 'B.C', 'Page']);
    expect(splitReference('Page')).toEqual(['Page']);
  });

  it('the REST URL of the attachments: the current page, another page, another wiki', () => {
    expect(attachmentsUrlOf('', PAGE)).toBe('/xwiki/rest/wikis/xwiki/spaces/Sandbox/pages/WebHome/attachments');
    expect(attachmentsUrlOf('Main.Docs.Guide', PAGE)).toBe(
      '/xwiki/rest/wikis/xwiki/spaces/Main/spaces/Docs/pages/Guide/attachments',
    );
    expect(attachmentsUrlOf('sub:Team.My Page', PAGE)).toBe(
      '/xwiki/rest/wikis/sub/spaces/Team/pages/My%20Page/attachments',
    );
  });
});
