import type {
  ChangeListener,
  LoadingAware,
  Locale,
  Namespace,
  TextSource,
  Unsubscribe,
} from "../core/index.js";
import { buildLanguageTagChain, normalizeLocale } from "../core/locale-tags.js";
import { formatMessage } from "./format.js";

export type { MessageFile, MessageFiles };
export { messageSource };

/**
 * One language's messages of one namespace: a key -> MF2 pattern record, as a JSON file
 * holds it. A loader may hand over the module of a JSON import (its `default`) as well.
 */
type MessageFile = Readonly<Record<string, string>>;

/**
 * The files of `messageSource`: namespace key -> locale -> loader. The locales are the
 * keys, so there is no second list to drift from the files that exist.
 */
type MessageFiles = Readonly<
  Record<string, Readonly<Record<Locale, () => Promise<MessageFile | { default: MessageFile }>>>>
>;

/**
 * A TextSource over MessageFormat 2 messages in JSON files, one per namespace and
 * language, loaded on demand: the translations a component library ships for a
 * namespace it names by its key alone (no `createNamespace`, no defaults here - the
 * library keeps its own texts of last resort).
 *
 * The locale narrows within its language (`de-CH` finds the `de` file), and a message is
 * formatted in the REQUESTED locale, so one `de` text serves `de-CH` with its numbers
 * formatted for `de-CH`. Reading an untranslated text starts its load and answers `null`;
 * `onChange` fires when the file arrives. A failed load is reported and final.
 */
function messageSource(files: MessageFiles): TextSource & LoadingAware {
  // namespace -> normalized tag -> messages, filled as the files arrive.
  const loaded = new Map<string, Map<string, MessageFile>>();
  const attempts = new Map<string, Promise<void>>();
  const listeners = new Set<ChangeListener>();

  // namespace -> normalized tag -> loader, so a lookup matches the narrowed tags.
  const loaders = new Map(
    Object.entries(files).map(([namespace, byLocale]) => [
      namespace,
      new Map(Object.entries(byLocale).map(([locale, load]) => [normalizeLocale(locale), load])),
    ]),
  );

  const messagesOf = (namespace: string, locale: Locale): MessageFile | undefined => {
    const byTag = loaded.get(namespace);
    for (const tag of buildLanguageTagChain(locale)) {
      const messages = byTag?.get(tag);
      if (messages) return messages;
    }
    return undefined;
  };

  const ensure = (locale: Locale, namespace: Namespace<any>): Promise<void> | undefined => {
    const byTag = loaders.get(namespace.key);
    const tag = buildLanguageTagChain(locale).find((candidate) => byTag?.has(candidate));
    if (!tag || loaded.get(namespace.key)?.has(tag)) return undefined;

    const attemptKey = `${namespace.key}\u0001${tag}`;
    let attempt = attempts.get(attemptKey);
    if (!attempt) {
      attempt = (async () => {
        try {
          const module = await byTag!.get(tag)!();
          const messages =
            "default" in module && typeof module.default === "object"
              ? module.default
              : (module as MessageFile);
          let arrived = loaded.get(namespace.key);
          if (!arrived) loaded.set(namespace.key, (arrived = new Map()));
          arrived.set(tag, messages);
          for (const listener of [...listeners]) listener();
        } catch (reason) {
          console.error("i18n: loading messages failed", reason); // final: never retried
        }
      })();
      attempts.set(attemptKey, attempt);
    }
    return loaded.get(namespace.key)?.has(tag) ? undefined : attempt;
  };

  return Object.freeze({
    resolve: (request) => {
      const pattern = messagesOf(request.namespace.key, request.locale)?.[request.key];
      if (typeof pattern === "string") {
        // No params: a text without values, or an existence check - stay quiet about
        // variables nobody passed.
        return request.params == null
          ? formatMessage(pattern, request.locale, {}, () => {})
          : formatMessage(pattern, request.locale, request.params as Record<string, unknown>);
      }
      if (loaders.has(request.namespace.key)) void ensure(request.locale, request.namespace);
      return null;
    },
    resolveExact: (locale, namespace, key) => {
      const pattern = messagesOf(namespace.key, locale)?.[key];
      return typeof pattern === "string" ? pattern : null;
    },
    ensure,
    onChange: (listener: ChangeListener): Unsubscribe => {
      listeners.add(listener);
      return () => void listeners.delete(listener); // NOSONAR // idempotent
    },
  });
}
