// The entry `@local/app-kit/dialogs`: the dialogs of `@local/dialogs/react` and the toasts of `@local/toasts/react` as
// they are (their look and texts are `AppRoot`'s), and the flows' two shapes on them (`useFlows`). Both packages export
// the i18n adapter's types (the same copy): named once, from the dialogs.
export type { I18nAdapter, TextParams } from '@local/dialogs/react';
export * from '@local/dialogs/react';
export * from '@local/toasts/react';

export type * from './api/flows.js';
export { useFlows } from './use-flows.js';
