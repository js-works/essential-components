import type { TemplateResult } from 'lit';
import { render } from 'lit';

import type { DataTable } from '../../../../../packages/universal/data-table/src/main';
import { setupDataTable } from '../../../../../packages/universal/data-table/src/main';
import { createDataTableTheme } from '../../../../../packages/universal/data-table/src/main/themes';
import { createFileUploadClass } from '../../../../../packages/universal/file-upload/src/main';
import {
  litDialogAdapter,
  litToastAdapter,
} from '../../../../../packages/universal/overlays/src/main/bindings/lit/index';
import {
  createDialogsController,
  createToastsController,
} from '../../../../../packages/universal/overlays/src/main/index';

export { createTableController, dialogs, FileUploadElement, TableElement, toasts };

// The components of this monorepo, set up once: the data table's element with Lit templates as content, the file
// upload's element, and the dialogs and toasts (their Lit binding). The tags are registered in main.ts.

const litContent: DataTable.ContentAdapter<TemplateResult> = {
  render: (content, container) => render(content, container),
};

const [TableBase, createTableController] = setupDataTable({ theme: createDataTableTheme(), content: litContent });

class TableElement extends TableBase {}

class FileUploadElement extends createFileUploadClass() {}

const dialogs = createDialogsController({ adapter: litDialogAdapter, icons: true });

const toasts = createToastsController({
  adapter: litToastAdapter,
  placement: 'bottom-end',
  size: 'medium',
  appearance: 'solid',
  stacked: true,
});
