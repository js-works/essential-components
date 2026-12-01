// The main entry, `@local/mantine-kit`: the building blocks of a micro-app (the provider, the header, the look, the
// scope, the hash history, the texts). The other areas have entries of their own: `/form`, `/table`, `/dialogs`,
// `/upload`, `/themes`, `/rich-text`.

export { AnchorLink } from './app/anchor-link.js';
export type * from './app/api/header.js';
export type * from './app/api/look.js';
export { createLook } from './app/look.js';
export { MicroAppHeader } from './app/micro-app-header.js';
export { MantineScope, usePageScheme } from './app/scope.js';
export type * from './core/micro-app/api/provider.js';
export { mirrorInHash, pathFromHash } from './app/hash-history.js';
export { i18nAdapterOf, useI18nAdapter } from './core/micro-app/i18n-adapter.js';
export { MicroAppProvider } from './core/micro-app/provider.js';
export { mantineKitResources } from './core/micro-app/texts.js';
