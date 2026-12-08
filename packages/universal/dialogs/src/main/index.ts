// Framework-free public entry point. Nothing reachable from here imports a UI framework;
// the lit adapter lives behind the "@local/dialogs/lit" subpath.

// # Types
// All of them, flat: `import type { DialogTheme } from "@local/dialogs"`. The bindings' entries export them too,
// with their own types added.
export type * from "./api/index.js";
export { createDialogsController } from "./dialogs/controller/controller.js";
export { FormDialogData } from "./dialogs/form-data.js";
export { createDialogTheme } from "./dialogs/theme.js";
