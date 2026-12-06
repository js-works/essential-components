export type { Severity };

/**
 * The four severity levels shared across the library. Toasts extend this with an
 * extra `"loading"` state and use it for their default icons and accents.
 */
type Severity = "info" | "success" | "warn" | "error";
