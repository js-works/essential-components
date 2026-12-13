import { createFileUploadComponent } from '@local/ui-elements/file-upload/react';

import { useI18nAdapter } from '../core/micro-app/i18n-adapter.js';
import { createMantineFileUploadTheme } from '../themes/file-upload.js';

export { FileUpload };

/**
 * The file upload of a micro-app: Mantine's look, its texts from the app's i18next (`mantineKitResources` has them).
 */
const FileUpload = /* @__PURE__ */ createFileUploadComponent({
  theme: createMantineFileUploadTheme(),
  useI18n: useI18nAdapter,
});
