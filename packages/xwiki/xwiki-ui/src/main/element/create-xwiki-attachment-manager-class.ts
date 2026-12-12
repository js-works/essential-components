import { createUploadManagerClass } from '@local/upload-manager';

import type {
  XWikiAttachmentManagerClass,
  XWikiAttachmentManagerClassConfig,
  XWikiAttachmentManagerElement,
} from '../api/xwiki-attachment-manager.js';
import { createRestAttachmentService } from '../core/rest.js';

export { createXWikiAttachmentManagerClass };

/**
 * A new class of the upload manager for XWiki pages: the attribute `page` (reflected), and XWiki's REST API for it
 * while the app sets no `service`. The app registers it itself: `class AttachmentManager extends
 * createXWikiAttachmentManagerClass({ i18n }) {}`, then `customElements.define('xwiki-attachment-manager',
 * AttachmentManager)`. Every call creates a new class, because a registry accepts each class only once.
 */
function createXWikiAttachmentManagerClass(
  config: XWikiAttachmentManagerClassConfig = {},
): XWikiAttachmentManagerClass {
  const UploadManager = createUploadManagerClass({
    ...config,
    defaultService: (element) => createRestAttachmentService((element as XWikiAttachmentManagerElement).page),
  });

  return class extends UploadManager implements XWikiAttachmentManagerElement {
    // A new `page` sets the table up again, with the service for it.
    static readonly observedAttributes: readonly string[] = ['heading', 'upload-position', 'page'];

    constructor() {
      super();

      // A `page` set before the element was upgraded is an own property that hides our accessor.
      if (Object.hasOwn(this, 'page')) {
        const page: unknown = Reflect.get(this, 'page');

        Reflect.deleteProperty(this, 'page');
        this.page = String(page);
      }
    }

    get page(): string {
      return this.getAttribute('page') ?? '';
    }

    set page(value: string) {
      this.setAttribute('page', value);
    }
  };
}
