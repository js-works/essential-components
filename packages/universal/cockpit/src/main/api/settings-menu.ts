import type { NavDensity } from './base.js';
import type { I18nAdapter } from './i18n.js';
import type { CockpitAction, MenuSection } from './menus.js';

export type {
  SettingsMenu,
  SettingsMenuAccent,
  SettingsMenuLanguage,
  SettingsMenuOptions,
  SettingsMenuScheme,
  SettingsMenuValue,
};

/** `system`: the operating system's. */
type SettingsMenuScheme = 'light' | 'system' | 'dark';

/** A choice of accent color (`color`: any CSS color, for the host to apply). */
type SettingsMenuAccent = {
  id: string;
  label: string;
  color: string;
};

/**
 * A choice of language: `id` a locale (`'de-DE'`), `label` its name in its own language (`'Deutsch'`): not translated,
 * so everyone finds their own.
 */
type SettingsMenuLanguage = {
  id: string;
  label: string;
};

/**
 * The user's choice: the color scheme, the accent's `id` (`''` without accents), the density, the language's `id` (`''`
 * without languages).
 */
type SettingsMenuValue = {
  scheme: SettingsMenuScheme;
  accent: string;
  density: NavDensity;
  language: string;
};

type SettingsMenuOptions = {
  /** The setting "Accent color" (none without). */
  accents?: readonly SettingsMenuAccent[];
  /** The setting "Density" (compact, normal, comfortable); only when every part of the app follows it. */
  densities?: boolean;
  /** The setting "Language" (none without). */
  languages?: readonly SettingsMenuLanguage[];
  /**
   * The choice until the user makes one (default: `system`, the first accent, `normal`, the first language): also one
   * the host has kept (it is not remembered here; a value no longer offered is the default).
   */
  initial?: Partial<SettingsMenuValue>;
  /**
   * The labels (the namespace `'cockpit'`, the keys `settingsMenu…`), read whenever the menu renders. Without one:
   * English.
   */
  i18n?: I18nAdapter;
  /** The button's icon (SVG markup; default: a gear). */
  icon?: string;
  /**
   * Applies the choice: called once at the start (in a microtask, after the module's code, so the host's elements are
   * defined) and after every choice.
   */
  onChange: (value: SettingsMenuValue) => void;
};

/**
 * The settings menu of `createSettingsMenu()`: a button of the cockpit with the menu (`action`, for its `actions`), or
 * its sections for another menu (`sections`, e.g. the user menu), the current choice (`value()`), and a choice made by
 * code (`set()`: `onChange` called).
 */
type SettingsMenu = {
  readonly action: CockpitAction;
  readonly sections: readonly MenuSection[];
  value(): SettingsMenuValue;
  set(value: Partial<SettingsMenuValue>): void;
};
