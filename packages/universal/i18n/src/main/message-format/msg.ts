import type { TranslationFn } from "../core/index.js";
import { formatMessage } from "./format.js";

export { msg };

function msg<P extends Record<string, unknown>>(
  strings: TemplateStringsArray,
  ...expr: never[] // MF2 syntax lives IN the string, not in ${}-interpolations
): TranslationFn<P> {
  // The type signature already blocks this for TypeScript callers; this is the runtime
  // twin (mirroring `checkTexts`) for plain-JS callers, who would otherwise see their
  // interpolated value silently dropped - `strings.raw.join("")` ignores it entirely.
  if (expr.length > 0) {
    throw new TypeError(
      "msg: interpolated values (${...}) are not supported - write the MF2 placeholder " +
        "directly in the string, e.g. msg`Hello {$name}` instead of msg`Hello ${name}`.",
    );
  }
  const pattern = strings.raw.join(""); // a single static string
  return (params, i18n) => formatMessage(pattern, i18n.locale(), params);
}
