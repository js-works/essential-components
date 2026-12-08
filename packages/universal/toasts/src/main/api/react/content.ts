import type { ReactNode } from "react";

export type { ReactToastContent };

/**
 * Content a React toast accepts: anything React can render. Toasts take `C` bare (there is
 * no `| string` in their content union), so the whole `ReactNode` is both usable and
 * necessary for a plain-string message to type-check.
 */
type ReactToastContent = ReactNode;
