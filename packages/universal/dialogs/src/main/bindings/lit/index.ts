// -------------------------------------------------------------------
// "@local/dialogs/lit" — the lit-html adapter.
// -------------------------------------------------------------------
//
// The only entry point that imports lit-html. Keeping it separate is what lets the main
// entry stay free of it for vanilla and React consumers.

// The types, with all of the main entry's.
export type * from "../../api/lit/index.js";
export { litDialogAdapter } from "./dialog-adapter.js";
