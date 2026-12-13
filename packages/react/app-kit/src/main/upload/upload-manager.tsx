import type { ReactNode, Ref } from 'react';
import { createElement, useLayoutEffect, useRef } from 'react';

import type { UploadManagerElement, UploadMode, UploadPosition, UploadService } from '@local/upload-manager';
import { createUploadManagerClass } from '@local/upload-manager';

import type { AppLook } from '../app/look.js';
import { useLook } from '../app/look.js';
import type { I18nAdapter } from '../core/form-engine/api/index.js';
import { useI18nAdapter } from '../core/micro-app/i18n-adapter.js';

export type { UploadManagerProps };
export { UploadManager };

/** The props of `UploadManager`: the element's properties, set whenever they change. */
type UploadManagerProps = {
  /** Where the files come from; none: the manager is empty. */
  service: UploadService | null;
  /** The title above the table; none: no title. */
  heading?: string;
  /** `inline` (the default): a dropzone below the table; `drawer`: an "Upload" action that opens a drawer with it. */
  uploadPosition?: UploadPosition;
  /** `direct` (the default): each file added when it is uploaded; `staged`: on "Add files" or Apply (needs `commit`). */
  uploadMode?: UploadMode;
  /** The options of the filter "Type" (`['PDF', 'PNG']`); by default the usual documents and images; `[]`: none. */
  fileTypes?: readonly string[];
  className?: string;
  ref?: Ref<UploadManagerElement>;
};

// The tags registered so far: one class per look and i18n adapter (both are the class config's, fixed when made).
const tags = new Map<AppLook, Map<I18nAdapter, string>>();

function tagOf(look: AppLook, i18n: I18nAdapter): string {
  let byAdapter = tags.get(look);

  if (byAdapter === undefined) {
    byAdapter = new Map();
    tags.set(look, byAdapter);
  }

  let tag = byAdapter.get(i18n);

  if (tag === undefined) {
    let n = 1;

    while (customElements.get(`internal-upload-manager-${n}`) !== undefined) {
      n++;
    }

    tag = `internal-upload-manager-${n}`;
    customElements.define(tag, class extends createUploadManagerClass({ i18n, themes: look.themes }) {});
    byAdapter.set(i18n, tag);
  }

  return tag;
}

/**
 * The upload manager (`@local/upload-manager`) of an app: the files of one place, a data table of them with download
 * and delete, and the upload, below it or in a drawer; in the root's look, its texts from the app's i18next
 * (`appKitResources` has them). Its dialogs and toasts are the manager's own.
 */
function UploadManager(
  { service, heading = '', uploadPosition = 'inline', uploadMode = 'direct', fileTypes, className, ref }:
    UploadManagerProps,
): ReactNode {
  const element = useRef<UploadManagerElement | null>(null);
  const look = useLook();
  const i18n = useI18nAdapter();
  // On the server nothing: no custom elements to register.
  const tag = typeof customElements === 'undefined' ? undefined : tagOf(look, i18n);

  useLayoutEffect(() => {
    const manager = element.current;

    if (manager === null) {
      return;
    }

    if (manager.service !== service) {
      manager.service = service;
    }

    if (manager.heading !== heading) {
      manager.heading = heading;
    }

    if (manager.uploadPosition !== uploadPosition) {
      manager.uploadPosition = uploadPosition;
    }

    if (manager.uploadMode !== uploadMode) {
      manager.uploadMode = uploadMode;
    }

    // Set only when given, and when its entries changed (a new array of the same types sets nothing up again).
    if (fileTypes !== undefined && fileTypes.join().toUpperCase() !== manager.fileTypes.join()) {
      manager.fileTypes = fileTypes;
    }
  });

  if (tag === undefined) {
    return null;
  }

  return createElement(tag, {
    class: className,
    ref: (manager: UploadManagerElement | null) => {
      element.current = manager;

      if (typeof ref === 'function') {
        return ref(manager);
      }

      if (ref !== null && ref !== undefined) {
        ref.current = manager;
      }
    },
  });
}
