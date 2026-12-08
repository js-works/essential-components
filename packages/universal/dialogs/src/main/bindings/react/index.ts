// -------------------------------------------------------------------
// "@local/dialogs/react" — the dialogs as React.
// -------------------------------------------------------------------
//
// Wrap your app in <DialogsProvider> and reach for `useDialogs()`. The dialogs render
// through the provider, so content is ordinary JSX with your context available to it, and
// an open dialog is reconciled rather than rebuilt — what the user has typed into a form
// survives an update.
//
// `react` and `react-dom` are peer dependencies here (and only here — the main entry
// stays framework-free).

// The types, with all of the main entry's.
export type * from "../../api/react/index.js";
export { Form } from "./dialog-adapter.js";
export { DialogsProvider, useDialogs } from "./provider.js";
