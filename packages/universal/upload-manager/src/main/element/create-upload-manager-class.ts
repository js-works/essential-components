import { setupDataTable } from '@local/data-table';
import { createDialogsController } from '@local/dialogs';
import { domDialogAdapter } from '@local/dialogs/dom';
import type { FileUploadElement } from '@local/file-upload';
import { createFileUploadClass } from '@local/file-upload';
import { createToastsController } from '@local/toasts';
import { domToastAdapter } from '@local/toasts/dom';

import type { UploadManagerClass, UploadManagerClassConfig } from '../api/upload-manager.js';
import { defineInternal } from './internal-tags.js';
import type { ManagedUpload, UploadManagerParts } from './upload-manager-element-base.js';
import { UploadManagerElementBase } from './upload-manager-element-base.js';

export { createUploadManagerClass };

/**
 * A new upload manager class with the given config. The app registers it itself, under a tag name of its choice:
 * `class UploadManager extends createUploadManagerClass({ i18n }) {}`, then
 * `customElements.define('upload-manager', UploadManager)`. Every call creates a new class, because a
 * registry accepts each class only once.
 */
function createUploadManagerClass(config: UploadManagerClassConfig = {}): UploadManagerClass {
  // Set up when the first element is created, and shared by all elements of the class.
  let parts: UploadManagerParts | undefined;

  return class extends UploadManagerElementBase {
    constructor() {
      super(parts ??= createParts(config));
    }
  };
}

// The data table and the file upload as internal elements (`internal-<name>-<n>`), the dialogs and the toasts, all
// with the same i18n adapter.
function createParts({ i18n, defaultService }: UploadManagerClassConfig): UploadManagerParts {
  const [TableBase, createTableController] = setupDataTable({ ...(i18n === undefined ? {} : { i18n }) });
  // Its lifecycle callbacks, which its public type leaves out (a custom element has them).
  const UploadBase = createFileUploadClass({ ...(i18n === undefined ? {} : { i18n }) }) as unknown as new() =>
    & FileUploadElement
    & { disconnectedCallback(): void };

  return {
    i18n,
    defaultService,
    tableTag: defineInternal('upload-manager-table', class extends TableBase {}),
    createTableController,
    uploadTag: defineInternal(
      'upload-manager-upload',
      class extends UploadBase implements ManagedUpload {
        goHome: (() => void) | null = null;

        // Taken off the page with the drawer it is in (after the drawer's slide-out): it goes back to its manager
        // before its own `disconnectedCallback` sees it gone, which would abort its running uploads.
        override disconnectedCallback(): void {
          if (!this.isConnected) {
            this.goHome?.();
          }

          super.disconnectedCallback();
        }
      },
    ),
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
