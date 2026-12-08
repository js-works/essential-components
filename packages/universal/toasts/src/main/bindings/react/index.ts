// -------------------------------------------------------------------
// "@local/toasts/react" — the toasts as React.
// -------------------------------------------------------------------
//
// Wrap your app in <ToastsProvider> and reach for `useToasts()`. The toasts render through
// the provider, so content is ordinary JSX with your context available to it.
//
// `react` and `react-dom` are peer dependencies here (and only here — the main entry
// stays framework-free).

// The types, with all of the main entry's.
export type * from "../../api/react/index.js";
export { ToastsProvider, useToasts } from "./provider.js";
