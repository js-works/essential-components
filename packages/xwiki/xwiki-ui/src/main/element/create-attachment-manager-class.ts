import { setupDataTable } from '@local/data-table';
import { createDialogsController } from '@local/dialogs';
import { domDialogAdapter } from '@local/dialogs/dom';
import { createFileUploadClass } from '@local/file-upload';
import { createToastsController } from '@local/toasts';
import { domToastAdapter } from '@local/toasts/dom';

import type { XWikiAttachmentManagerClass, XWikiAttachmentManagerClassConfig } from '../index.js';
import type { AttachmentManagerParts } from './attachment-manager-element-base.js';
import { XWikiAttachmentManagerElementBase } from './attachment-manager-element-base.js';
import { defineInternal } from './internal-tags.js';

export { createXWikiAttachmentManagerClass };

/**
 * A new attachment manager class with the given config. The app registers it itself, under a tag name of its choice:
 * `class AttachmentManager extends createXWikiAttachmentManagerClass({ i18n }) {}`, then
 * `customElements.define('xwiki-attachment-manager', AttachmentManager)`. Every call creates a new class, because a
 * registry accepts each class only once.
 */
function createXWikiAttachmentManagerClass(
  config: XWikiAttachmentManagerClassConfig = {},
): XWikiAttachmentManagerClass {
  // Set up when the first element is created, and shared by all elements of the class.
  let parts: AttachmentManagerParts | undefined;

  return class extends XWikiAttachmentManagerElementBase {
    constructor() {
      super(parts ??= createParts(config));
    }
  };
}

// The data table and the file upload as internal elements (`internal-<name>-<n>`), the dialogs and the toasts, all
// with the same i18n adapter.
function createParts({ i18n }: XWikiAttachmentManagerClassConfig): AttachmentManagerParts {
  const [TableBase, createTableController] = setupDataTable({ ...(i18n === undefined ? {} : { i18n }) });
  const UploadBase = createFileUploadClass({ ...(i18n === undefined ? {} : { i18n }) });

  return {
    i18n,
    tableTag: defineInternal('xwiki-attachment-manager-table', class extends TableBase {}),
    createTableController,
    uploadTag: defineInternal('xwiki-attachment-manager-upload', class extends UploadBase {}),
    dialogs: createDialogsController({
      adapter: domDialogAdapter,
      icons: true,
      ...(i18n === undefined ? {} : { i18n }),
    }),
    toasts: createToastsController({
      adapter: domToastAdapter,
      placement: 'bottom-end',
      ...(i18n === undefined ? {} : { i18n }),
    }),
  };
}
