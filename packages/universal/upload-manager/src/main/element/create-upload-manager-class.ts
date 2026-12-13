import type { ThemeValue } from '@local/data-table';
import { setupDataTable } from '@local/data-table';
import { createDataTableTheme } from '@local/data-table/themes';
import { createDialogsController } from '@local/dialogs';
import { domDialogAdapter } from '@local/dialogs/dom';
import { createToastsController } from '@local/toasts';
import { domToastAdapter } from '@local/toasts/dom';
import type { FileUploadElement } from '@local/ui-elements/file-upload';
import { createFileUploadClass } from '@local/ui-elements/file-upload';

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
// with the same i18n adapter, each with its theme of `themes`.
function createParts({ i18n, themes = {}, defaultService }: UploadManagerClassConfig): UploadManagerParts {
  const withI18n = i18n === undefined ? {} : { i18n };
  const themeOf = <T>(theme: T | undefined) => (theme === undefined ? {} : { theme });
  const [TableBase, createTableController] = setupDataTable({ ...withI18n, ...themeOf(themes.dataTable) });
  // Its lifecycle callbacks, which its public type leaves out (a custom element has them).
  const UploadBase = createFileUploadClass({ ...withI18n, ...themeOf(themes.fileUpload) }) as unknown as new() =>
    & FileUploadElement
    & { disconnectedCallback(): void; formResetCallback(): void };

  return {
    i18n,
    defaultService,
    buttonStyles: buttonStylesOf(createDataTableTheme(themes.dataTable)),
    tableTag: defineInternal('upload-manager-table', class extends TableBase {}),
    createTableController,
    uploadTag: defineInternal(
      'upload-manager-upload',
      class extends UploadBase implements ManagedUpload {
        goHome: (() => void) | null = null;

        // Empties the list, aborting what still uploads (like a form's reset).
        clearFiles(): void {
          this.formResetCallback();
        }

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
      ...withI18n,
      ...themeOf(themes.dialogs),
    }),
    toasts: createToastsController({
      adapter: domToastAdapter,
      placement: 'bottom-end',
      ...withI18n,
      ...themeOf(themes.toasts),
    }),
  };
}

const cssOf = (value: ThemeValue): string =>
  typeof value === 'string' ? value : `light-dark(${value.light}, ${value.dark})`;

// The buttons of the staged files below the dropzone ("Add files", "Discard"), in the data table's look (its theme of
// `themes`, the default without one): they belong to its toolbar's family.
function buttonStylesOf(theme: ReturnType<typeof createDataTableTheme>): string {
  return `
    .upload-manager__staged { display: flex; justify-content: flex-end; gap: 0.5rem; }
    .upload-manager__staged[hidden] { display: none; }
    .upload-manager__button {
      padding: 0.3125rem 0.875rem;
      border: 1px solid ${cssOf(theme.colorBorder)};
      border-radius: ${theme.buttonRadius};
      background: ${cssOf(theme.colorSurface)};
      color: ${cssOf(theme.colorText)};
      font: 500 ${theme.fontSize} ${theme.fontFamily};
      cursor: pointer;
    }
    .upload-manager__button:hover { background: ${cssOf(theme.colorHover)}; }
    .upload-manager__button:focus-visible {
      outline: ${theme.focusRingWidth} solid ${cssOf(theme.colorFocus)};
      outline-offset: ${theme.focusRingOffset};
    }
    .upload-manager__button[data-variant="primary"] {
      border-color: ${cssOf(theme.colorPrimary)};
      background: ${cssOf(theme.colorPrimary)};
      color: ${cssOf(theme.colorOnPrimary)};
    }
    .upload-manager__button[data-variant="primary"]:hover { background: ${cssOf(theme.colorPrimaryHover)}; }
  `;
}
