import type { ReactNode } from 'react';
import { createContext, useContext, useRef } from 'react';

import type { AppFrameProps, StatusViewProps } from '@local/cockpit/react';
import { createAppFrameComponent, createStatusViewComponent } from '@local/cockpit/react';
import type { DataTableComponent } from '@local/data-table/react';
import { createDataTableComponent } from '@local/data-table/react';
import type { FileUploadProps } from '@local/ui-elements/file-upload/react';
import { createFileUploadComponent } from '@local/ui-elements/file-upload/react';

import { useI18nAdapter } from '../core/micro-app/i18n-adapter.js';
import type { AppTheme } from '../themes/api/theme.js';
import { createTheme } from '../themes/create-theme.js';
import type { PackageThemes } from '../themes/package-themes.js';
import { packageThemesOf } from '../themes/package-themes.js';
import { stylesheetOf } from '../themes/stylesheet.js';

export type { AppLook };
export { LookContext, NameContext, useLook, useRootLook };

/**
 * What a theme makes, once per theme on the page: the packages' themes, the app-kit package's stylesheet (under the root's
 * `data-app-kit-theme`), and the packages' React components in that look, each made when first used (a component
 * registers its own element class).
 */
type AppLook = {
  /** The root's `data-app-kit-theme`. */
  id: string;
  themes: PackageThemes;
  css: string;
  dataTable: () => DataTableComponent;
  fileUpload: () => (props: FileUploadProps) => ReactNode;
  appFrame: () => (props: AppFrameProps) => ReactNode;
  statusView: () => (props: StatusViewProps) => ReactNode;
};

// The looks made so far, by their theme's values: two roots of the same theme share one.
const looks = new Map<string, AppLook>();

function once<T>(make: () => T): () => T {
  let made: { value: T } | undefined;

  return () => {
    made ??= { value: make() };

    return made.value;
  };
}

function lookOf(theme: AppTheme): AppLook {
  const key = JSON.stringify(theme);
  let look = looks.get(key);

  if (look === undefined) {
    const id = String(looks.size + 1);
    const themes = packageThemesOf(theme);

    look = {
      id,
      themes,
      css: stylesheetOf(theme, `[data-app-kit-theme="${id}"]`),
      dataTable: once(() => createDataTableComponent({ useI18n: useI18nAdapter, theme: themes.dataTable })),
      fileUpload: once(() => createFileUploadComponent({ useI18n: useI18nAdapter, theme: themes.fileUpload })),
      appFrame: once(() => createAppFrameComponent({ useI18n: useI18nAdapter, theme: themes.cockpit })),
      statusView: once(() => createStatusViewComponent({ useI18n: useI18nAdapter, theme: themes.cockpit })),
    };
    looks.set(key, look);
  }

  return look;
}

// The look of the nearest root; outside a root, the default theme's.
const LookContext = /* @__PURE__ */ createContext<AppLook | undefined>(undefined);

// The root's `name`: e.g. for what the app remembers in `localStorage`; none without one.
const NameContext = /* @__PURE__ */ createContext<string | undefined>(undefined);

function useLook(): AppLook {
  return useContext(LookContext) ?? lookOf(createTheme());
}

/**
 * The root's look from its theme, which is set once: a theme with other values later throws (what changes at run time
 * is a custom property its values refer to). A new object with the same values is no change.
 */
function useRootLook(theme: AppTheme | undefined): AppLook {
  const values = JSON.stringify(theme ?? createTheme());
  const first = useRef(values);

  if (values !== first.current) {
    throw new Error(
      'AppRoot: its theme is set once. What changes at run time (the accent, the color scheme) is a custom property '
        + 'the theme refers to, not a new theme.',
    );
  }

  return lookOf(theme ?? createTheme());
}
