// The main entry, `@local/app-kit`: the root of an app (`AppRoot`, its theme `createTheme()`), the building blocks of a
// micro-app (the frame, the hash history, the texts, the formatting) and the parts of its pages (the page header, a
// record's page, the tabs, the status view, the link). The other areas have entries of their own: `/form`, `/table`,
// `/dialogs`, `/upload`.

export type { StatusViewKind, StatusViewLayout, StatusViewProps } from '@local/cockpit/react';

export { AnchorLink } from './app/anchor-link.js';
export type * from './app/api/frame.js';
export type * from './app/api/root.js';
export { AppFrame } from './app/app-frame.js';
export { AppRoot } from './app/app-root.js';
export { mirrorInHash, pathFromHash } from './app/hash-history.js';
export type * from './core/micro-app/api/format.js';
export type * from './core/micro-app/api/i18n.js';
export type { MicroAppTableDefaults } from './core/micro-app/api/provider.js';
export { createMicroAppI18n } from './core/micro-app/create-i18n.js';
export { i18nAdapterOf, useI18nAdapter } from './core/micro-app/i18n-adapter.js';
export { appKitResources } from './core/micro-app/texts.js';
export { useFormat } from './core/micro-app/use-format.js';
export type * from './page/api/page.js';
export type * from './page/api/tabs.js';
export { PageHeader } from './page/page-header.js';
export { RecordPage } from './page/record-page.js';
export { StatusView } from './page/status-view.js';
export { Tabs } from './page/tabs.js';
export type * from './themes/api/theme.js';
export { createTheme } from './themes/create-theme.js';
