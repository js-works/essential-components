import { MessageFormat } from "messageformat";
import { DraftFunctions } from "messageformat/functions";

import type { Locale } from "../core/index.js";

export { formatMessage };

const cache = new Map<string, MessageFormat<string>>();

// `:date`, `:time`, `:datetime` and `:unit` are still "draft" in the MF2 spec, so the
// library keeps them out of its default function set. Enabling them restores the date
// formatting users expect; the stable defaults (`:number`, `:integer`, `:string`,
// `:currency`, `:percent`, `:offset`) are always available.
const options = {
  functions: DraftFunctions,
  // MF2 wraps placeholders in U+2068/U+2069 isolation marks by default. This library
  // returns plain strings that apps compare, concatenate and put into attributes, so
  // the output stays mark-free - wrap the text in `<bdi>` / `dir="auto"` where needed.
  bidiIsolation: "none",
} as const;

/**
 * Format one MF2 pattern in `locale`. The compiled `MessageFormat` is cached per
 * `(locale, pattern)` pair, shared by `msg` and `messageSource`. `onError` replaces
 * MF2's own reporting (a warning) when given.
 */
function formatMessage(
  pattern: string,
  locale: Locale,
  params: Record<string, unknown>,
  onError?: (error: unknown) => void,
): string {
  const key = `${locale}\u0001${pattern}`;
  let fmt = cache.get(key);

  if (!fmt) {
    fmt = new MessageFormat<string>(locale, pattern, options);
    cache.set(key, fmt);
  }

  return fmt.format(params, onError);
}
