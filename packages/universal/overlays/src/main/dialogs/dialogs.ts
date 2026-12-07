// Public entry point for the dialogs feature: its values (the types are in ../api/dialogs/,
// exported flat by the package's entries). The implementation
// is split across the sibling modules (form-data, theme and texts with the runtime
// defaults, buttons, icons, styles, view, element, controller); this file just re-exports
// the public values, kept stable for ../index.ts and the package's `exports` map.

export { createDialogsController } from "./controller/controller.js";
export { FormDialogData } from "./form-data.js";
export { createDialogTheme } from "./theme.js";
