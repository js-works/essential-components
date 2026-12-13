import type { ReactNode } from 'react';

import type { FileUploadProps } from '@local/ui-elements/file-upload/react';

import { useLook } from '../app/look.js';

export { FileUpload };

/** The file upload of an app: in the root's look, its texts from the app's i18next (`appKitResources` has them). */
function FileUpload(props: FileUploadProps): ReactNode {
  const BaseUpload = useLook().fileUpload();

  return <BaseUpload {...props} />;
}
