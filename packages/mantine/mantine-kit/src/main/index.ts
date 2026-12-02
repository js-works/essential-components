// The main entry, `@local/mantine-kit`: the building blocks of a micro-app (the provider, the header, the look, the
// scope, the hash history, the texts, the formatting, the page header and a record's page). The other areas have entries of their own:
// `/form`, `/table`, `/dialogs`, `/upload`, `/themes`, `/rich-text`.

export { AnchorLink } from './app/anchor-link.js';
export type * from './app/api/header.js';
export type * from './app/api/look.js';
export type * from './app/api/page.js';
export { mirrorInHash, pathFromHash } from './app/hash-history.js';
export { createLook } from './app/look.js';
export { MicroAppHeader } from './app/micro-app-header.js';
export { PageHeader } from './app/page-header.js';
export { RecordPage } from './app/record-page.js';
export { MantineScope, usePageScheme } from './app/scope.js';
export type * from './core/micro-app/api/format.js';
export type * from './core/micro-app/api/provider.js';
export { i18nAdapterOf, useI18nAdapter } from './core/micro-app/i18n-adapter.js';
export { MicroAppProvider } from './core/micro-app/provider.js';
export { mantineKitResources } from './core/micro-app/texts.js';
export { useFormat } from './core/micro-app/use-format.js';
