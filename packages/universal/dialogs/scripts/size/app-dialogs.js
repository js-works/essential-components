// The main entry alone. The package sets `sideEffects: false`, so this measures what a
// caller who imports only these actually pays.
export { createDialogsController, createDialogTheme } from "../../dist/index.js";
