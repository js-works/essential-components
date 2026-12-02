// The main entry, `@local/mantine-kit`: the building blocks of a micro-app: its frame (`MicroApp`, the provider, the header, the
// look, the scope, the hash history, the texts, the formatting) and the parts of its pages (the page header, a
// record's page, the status view). The other areas have entries of their own: `/form`, `/table`, `/dialogs`, `/upload`,
// `/themes`, `/rich-text`.

export type { StatusViewKind, StatusViewLayout, StatusViewProps } from '@local/cockpit/react';

export { AnchorLink } from './app/anchor-link.js';
export type * from './app/api/header.js';
export type * from './app/api/look.js';
export type * from './app/api/micro-app.js';
export { mirrorInHash, pathFromHash } from './app/hash-history.js';
export { createLook } from './app/look.js';
export { MicroApp } from './app/micro-app.js';
export { MicroAppHeader } from './app/micro-app-header.js';
export { MantineScope, usePageScheme } from './app/scope.js';
export type * from './core/micro-app/api/format.js';
export type * from './core/micro-app/api/i18n.js';
export type * from './core/micro-app/api/provider.js';
export { createMicroAppI18n } from './core/micro-app/create-i18n.js';
export { i18nAdapterOf, useI18nAdapter } from './core/micro-app/i18n-adapter.js';
export { MicroAppProvider } from './core/micro-app/provider.js';
export { mantineKitResources } from './core/micro-app/texts.js';
export { useFormat } from './core/micro-app/use-format.js';
export type * from './page/api/page.js';
export { PageHeader } from './page/page-header.js';
export { RecordPage } from './page/record-page.js';
export { StatusView } from './page/status-view.js';
