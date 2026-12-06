import { textsOf } from '../core/texts.js';
import type {
  MenuItem,
  NavDensity,
  SettingsMenu,
  SettingsMenuOptions,
  SettingsMenuScheme,
  SettingsMenuValue,
} from '../index.js';

export { createSettingsMenu };

const SCHEMES = Object.freeze(['light', 'system', 'dark'] as const);
const DENSITIES = Object.freeze(['compact', 'normal', 'comfortable'] as const);

const icon = (paths: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;

// Tabler's (MIT): `sun`, `device-desktop`, `moon`.
const SCHEME_ICONS = Object.freeze(
  {
    light: icon(
      '<path d="M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0"/><path d="M3 12h1m8-9v1m8 8h1m-9 8v1M5.6 5.6l.7 .7m12.1-.7l-.7 .7m0 11.4l.7 .7m-12.1-.7l-.7 .7"/>',
    ),
    system: icon(
      '<path d="M3 5a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5z"/><path d="M7 20h10"/><path d="M9 16v4"/><path d="M15 16v4"/>',
    ),
    dark: icon('<path d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1-8.313-12.454z"/>'),
  } as const satisfies Record<SettingsMenuScheme, string>,
);

// Tabler's (MIT): `baseline-density-medium` (the density), `language`.
const DENSITY_ICON = icon('<path d="M4 20h16"/><path d="M4 12h16"/><path d="M4 4h16"/>');
const LANGUAGE_ICON = icon(
  '<path d="M4 5h7"/><path d="M9 3v2c0 4.418-2.239 8-5 8"/><path d="M5 9c0 2.144 2.952 3.908 6.7 4"/><path d="M12 20l4-9l4 9"/><path d="M19.1 18h-6.2"/>',
);

// The button's icon: Tabler's `settings` (MIT).
const SETTINGS_ICON = icon(
  '<path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543-.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 0 0-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 0 0-2.573-1.066c-1.543 .94-3.31-.826-2.37-2.37a1.724 1.724 0 0 0-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 0 0 1.066-2.573c-.94-1.543 .826-3.31 2.37-2.37c1 .608 2.296 .07 2.572-1.065z"/><path d="M9 12a3 3 0 1 0 6 0a3 3 0 0 0-6 0"/>',
);

// An accent's icon: a filled circle in its color (escaped: it goes into SVG markup), with a thin ring, so a light
// color shows on a light menu.
const swatchIcon = (color: string) => {
  const fill = color.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`);

  return `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="${fill}" stroke="currentColor" stroke-opacity="0.25"/></svg>`;
};

const SCHEME_TEXTS = Object.freeze(
  { light: 'settingsMenuLight', system: 'settingsMenuSystem', dark: 'settingsMenuDark' } as const,
);
const DENSITY_TEXTS = Object.freeze(
  { compact: 'settingsMenuCompact', normal: 'settingsMenuNormal', comfortable: 'settingsMenuComfortable' } as const,
);

/**
 * A menu of the user's settings, ready for the cockpit: the color scheme, the accent color (with `accents`), the
 * density (with `densities`) and the language (with `languages`), each one item with its current choice (`detail`)
 * and a submenu of radio items, so the menu stays short however many choices there are. The choice kept (not
 * remembered across visits: a host that wants it saves it in `onChange` and gives it back as `initial`) and given to
 * the host (`onChange`), which applies it. The labels, details and icons are getters, read whenever the menu renders,
 * so a change of the language or a choice shows at once.
 */
function createSettingsMenu(options: SettingsMenuOptions): SettingsMenu {
  const accents = options.accents ?? [];
  const languages = options.languages ?? [];
  const t = () => textsOf(options.i18n);
  // A value that is not offered (e.g. one the host kept, then taken out): the default.
  const offered = {
    scheme: (scheme: unknown): scheme is SettingsMenuScheme => SCHEMES.includes(scheme as SettingsMenuScheme),
    accent: (accent: unknown): accent is string => accents.some((each) => each.id === accent),
    density: (density: unknown): density is NavDensity =>
      options.densities === true && DENSITIES.includes(density as NavDensity),
    language: (language: unknown): language is string => languages.some((each) => each.id === language),
  };
  const valid = (value: Partial<SettingsMenuValue>): SettingsMenuValue => ({
    scheme: offered.scheme(value.scheme) ? value.scheme : 'system',
    accent: offered.accent(value.accent) ? value.accent : accents[0]?.id ?? '',
    density: offered.density(value.density) ? value.density : 'normal',
    language: offered.language(value.language) ? value.language : languages[0]?.id ?? '',
  });
  let value = valid(options.initial ?? {});

  const set = (change: Partial<SettingsMenuValue>) => {
    value = valid({ ...value, ...change });

    options.onChange({ ...value });
  };

  // A radio item of a submenu (the cockpit shows the check, then the icon): its label read whenever the menu renders.
  const choice = (
    id: string,
    label: () => string,
    checked: () => boolean,
    choose: () => void,
    itemIcon?: string,
  ): MenuItem => ({
    id,
    get label() {
      return label();
    },
    checked,
    onSelect: choose,
    ...(itemIcon === undefined ? {} : { icon: itemIcon }),
  });

  // A setting: its name, its current choice and icon (`detail`, `icon`), its choices in a submenu.
  const setting = (
    id: string,
    label: () => string,
    detail: () => string,
    settingIcon: () => string,
    choices: readonly MenuItem[],
  ): MenuItem => ({
    id,
    get label() {
      return label();
    },
    get detail() {
      return detail();
    },
    get icon() {
      return settingIcon();
    },
    menu: [choices],
  });

  const currentAccent = () => accents.find((accent) => accent.id === value.accent);
  const currentLanguage = () => languages.find((language) => language.id === value.language);

  const items: MenuItem[] = [
    setting(
      'settings-scheme',
      () => t().settingsMenuScheme,
      () => t()[SCHEME_TEXTS[value.scheme]],
      () => SCHEME_ICONS[value.scheme],
      SCHEMES.map((scheme) =>
        choice(
          `settings-scheme:${scheme}`,
          () => t()[SCHEME_TEXTS[scheme]],
          () => value.scheme === scheme,
          () => set({ scheme }),
          SCHEME_ICONS[scheme],
        )
      ),
    ),
    ...(accents.length === 0 ? [] : [setting(
      'settings-accent',
      () => t().settingsMenuAccent,
      () => currentAccent()?.label ?? '',
      () => swatchIcon(currentAccent()?.color ?? 'transparent'),
      accents.map((accent) =>
        choice(
          `settings-accent:${accent.id}`,
          () => accent.label,
          () => value.accent === accent.id,
          () => set({ accent: accent.id }),
          swatchIcon(accent.color),
        )
      ),
    )]),
    ...(options.densities !== true ? [] : [setting(
      'settings-density',
      () => t().settingsMenuDensity,
      () => t()[DENSITY_TEXTS[value.density]],
      () => DENSITY_ICON,
      DENSITIES.map((density) =>
        choice(
          `settings-density:${density}`,
          () => t()[DENSITY_TEXTS[density]],
          () => value.density === density,
          () => set({ density }),
        )
      ),
    )]),
    ...(languages.length === 0 ? [] : [setting(
      'settings-language',
      () => t().settingsMenuLanguage,
      () => currentLanguage()?.label ?? '',
      () => LANGUAGE_ICON,
      languages.map((language) =>
        choice(
          `settings-language:${language.id}`,
          () => language.label,
          () => value.language === language.id,
          () => set({ language: language.id }),
        )
      ),
    )]),
  ];
  const sections = [items];

  // The start: after the module's code, so the host's elements are defined.
  queueMicrotask(() => options.onChange({ ...value }));

  return {
    action: {
      id: 'settings',
      get label() {
        return t().settingsMenu;
      },
      icon: options.icon ?? SETTINGS_ICON,
      menu: sections,
    },
    sections,
    value: () => ({ ...value }),
    set,
  };
}
