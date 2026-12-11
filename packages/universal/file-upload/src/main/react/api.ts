import type { AriaAttributes, CSSProperties, ReactNode, Ref } from 'react';

import type { FileItem, FileUploadDensity, FileUploadElement, UploadFunction } from '../api/base.js';
import type { I18nAdapter } from '../api/i18n.js';
import type { FileUploadTheme } from '../api/theme.js';

export type { FileUploadComponentConfig, FileUploadProps };

/** The config of `createFileUploadComponent()`: the same for every element of the component. */
type FileUploadComponentConfig = {
  /** The look; the design language's by default. */
  theme?: FileUploadTheme;
  /** CSS after the element's own, in its shadow root. */
  styles?: string;
  /** The locale and the texts, called on every render (e.g. from a React context); English without it. */
  useI18n?: () => I18nAdapter;
};

/**
 * The props of the React component: the element's properties (uncontrolled), its slots as `ReactNode`s, `onChange`
 * with the list, and `ref` to the element.
 */
type FileUploadProps = AriaAttributes & {
  [key: `data-${string}`]: string | undefined;
  upload?: UploadFunction;
  accept?: string;
  maxFiles?: number;
  maxFileSize?: number;
  maxParallel?: number;
  multiple?: boolean;
  manualUpload?: boolean;
  previews?: boolean;
  removeDone?: boolean;
  density?: FileUploadDensity;
  disabled?: boolean;
  name?: string;
  required?: boolean;
  lang?: string;
  id?: string;
  className?: string;
  style?: CSSProperties;
  /** The text of the drop area (the slot `prompt`). */
  prompt?: ReactNode;
  /** The icon of the drop area (the slot `icon`). */
  icon?: ReactNode;
  /** The hints in the drop area (the slot `limits`). */
  limits?: ReactNode;
  /** The element's own label (the slot `label`). */
  label?: ReactNode;
  /** An error text below it (the slot `error`). */
  error?: ReactNode;
  /** The list changed: the element's `change`, with its `items`. */
  onChange?: (items: readonly FileItem[]) => void;
  /** The element. */
  ref?: Ref<FileUploadElement>;
};
