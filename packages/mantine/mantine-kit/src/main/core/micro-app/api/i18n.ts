import type { i18n as I18nInstance } from 'i18next';

export type { MicroAppI18n, MicroAppI18nOptions, MicroAppTranslate };

/** The app's text of a key (typed by the app's English texts), with the message's values. */
type MicroAppTranslate<K extends string> = (key: K, params?: Readonly<Record<string, unknown>>) => string;

/** The options of `createMicroAppI18n`. */
type MicroAppI18nOptions<T extends Readonly<Record<string, string>>> = {
  /**
   * The app's own texts per language (the namespace `app`, flat keys, MessageFormat 2 messages): `en` the master and
   * the fallback, every other language with the same keys (`{ en, de }`).
   */
  texts?: { en: T } & Readonly<Record<string, Readonly<Record<keyof T, string>>>>;
  /** A fixed language (an app in one language); none: the page's (`<html lang>`), followed. */
  language?: string;
};

/** What `createMicroAppI18n` gives. */
type MicroAppI18n<K extends string> = {
  /** The instance: for `MicroApp`, and for a library that takes i18next. */
  i18n: I18nInstance;
  /** Outside a component (flows, toasts). */
  translate: MicroAppTranslate<K>;
  /** A key only known at run time (an error's key and values), unchecked. */
  translateKey: (key: string, params?: object) => string;
  /** In a component: renders again on a switch of the language; a new function per language. */
  useTranslate: () => MicroAppTranslate<K>;
  /** The current language (`en`, `de`), e.g. for Mantine's dates. */
  useLanguage: () => string;
};
