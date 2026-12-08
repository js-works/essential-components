// Framework-free public entry point. Nothing reachable from here imports a UI framework;
// the lit adapter lives behind the "@local/toasts/lit" subpath.

// # Types
// All of them, flat: `import type { ToastTheme } from "@local/toasts"`. The bindings' entries export them too,
// with their own types added.
export type * from "./api/index.js";
export * from "./toasts/toasts.js";
