import type { I18nRuntime } from "../core/index.js";
import type { I18nAdapter } from "./i18n-adapter.js";

export { toI18nAdapter };

/**
 * The runtime as an `I18nAdapter`, for libraries that take one instead of this library:
 * their texts are looked up by their namespace's key (`messageSource` of
 * `./message-format` holds such texts), a miss is `null` and the library uses its own
 * text. `null` as the namespace (an app's default namespace) has no counterpart here, so
 * it is always a miss.
 */
function toI18nAdapter(runtime: I18nRuntime): I18nAdapter {
  return Object.freeze({
    currentLocale: () => runtime.currentLocale(),
    translate: (namespace: string | null, key: string, params: unknown, locale: string) =>
      namespace === null
        ? null
        : runtime.resolveText({ key: namespace, defaults: {} }, key, params, locale),
    onChange: (listener: () => void) => runtime.onChange(listener),
  });
}
