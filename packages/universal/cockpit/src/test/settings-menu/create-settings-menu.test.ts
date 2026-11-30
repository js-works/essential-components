import { describe, expect, it, vi } from 'vitest';

import type {
  CockpitElement,
  I18nAdapter,
  MenuItem,
  MenuSection,
  SettingsMenuAccent,
  SettingsMenuLanguage,
} from '../../main/index.js';
import { createCockpitClass, createSettingsMenu } from '../../main/index.js';

const ACCENTS: readonly SettingsMenuAccent[] = [
  { id: 'indigo', label: 'Indigo', color: '#4c6ef5' },
  { id: 'teal', label: 'Teal', color: '#12b886' },
];
const LANGUAGES: readonly SettingsMenuLanguage[] = [
  { id: 'en-US', label: 'English' },
  { id: 'de-DE', label: 'Deutsch' },
];

const itemsOf = (section: MenuSection): readonly MenuItem[] => ('items' in section ? section.items : section);
// The settings (the items of the menu's one section).
const settingsOf = (sections: readonly MenuSection[]) => itemsOf(sections[0]!);
// The choices of a setting (its submenu).
const choicesOf = (setting: MenuItem) => itemsOf(setting.menu![0]!);
const checkedOf = (setting: MenuItem) => choicesOf(setting).filter((item) => item.checked?.()).map((item) => item.id);

// The start's `onChange` runs in a microtask.
const settle = () => Promise.resolve();

describe('createSettingsMenu', () => {
  it('the color scheme only, by default; with accents, densities and languages four settings', () => {
    const plain = createSettingsMenu({ onChange: () => {} });

    expect(settingsOf(plain.sections).map((item) => item.label)).toEqual(['Color scheme']);

    const menu = createSettingsMenu({ accents: ACCENTS, densities: true, languages: LANGUAGES, onChange: () => {} });
    const settings = settingsOf(menu.sections);

    expect(settings.map((item) => item.label)).toEqual(['Color scheme', 'Accent color', 'Density', 'Language']);
    expect(choicesOf(settings[0]!).map((item) => item.label)).toEqual(['Light', 'System', 'Dark']);
    expect(choicesOf(settings[3]!).map((item) => item.label)).toEqual(['English', 'Deutsch']);
    expect(menu.action.menu).toBe(menu.sections);
    expect(menu.action.label).toBe('Settings');
  });

  it('the start: the initial choice (else system, the first accent, normal, the first language), given to onChange once', async () => {
    const onChange = vi.fn();
    const menu = createSettingsMenu({
      accents: ACCENTS,
      densities: true,
      languages: LANGUAGES,
      initial: { scheme: 'dark', language: 'de-DE' },
      onChange,
    });

    expect(onChange).not.toHaveBeenCalled();
    await settle();
    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      scheme: 'dark',
      accent: 'indigo',
      density: 'normal',
      language: 'de-DE',
    });
    expect(settingsOf(menu.sections).map(checkedOf)).toEqual([
      ['settings-scheme:dark'],
      ['settings-accent:indigo'],
      ['settings-density:normal'],
      ['settings-language:de-DE'],
    ]);
  });

  it('each setting shows its current choice (detail), read anew', async () => {
    const menu = createSettingsMenu({ accents: ACCENTS, languages: LANGUAGES, onChange: () => {} });
    const [scheme, accent, language] = settingsOf(menu.sections);

    expect([scheme!.detail, accent!.detail, language!.detail]).toEqual(['System', 'Indigo', 'English']);

    choicesOf(language!)[1]!.onSelect!();
    menu.set({ scheme: 'dark' });

    expect([scheme!.detail, language!.detail]).toEqual(['Dark', 'Deutsch']);
    expect(accent!.icon).toContain('#4c6ef5');
  });

  it('a choice: checked, given to onChange; nothing is stored', async () => {
    localStorage.clear();

    const onChange = vi.fn();
    const menu = createSettingsMenu({ accents: ACCENTS, onChange });
    const accent = settingsOf(menu.sections)[1]!;

    await settle();
    choicesOf(accent)[1]!.onSelect!();

    expect(onChange).toHaveBeenLastCalledWith({ scheme: 'system', accent: 'teal', density: 'normal', language: '' });
    expect(checkedOf(accent)).toEqual(['settings-accent:teal']);
    expect(localStorage.length).toBe(0);
  });

  it('a value not offered (e.g. kept by the host, then taken out) is the default; set() by code', () => {
    const onChange = vi.fn();
    const menu = createSettingsMenu({
      accents: ACCENTS,
      languages: LANGUAGES,
      initial: { scheme: 'sepia' as never, accent: 'gone', density: 'compact', language: 'fr-FR' },
      onChange,
    });

    expect(menu.value()).toEqual({ scheme: 'system', accent: 'indigo', density: 'normal', language: 'en-US' });

    menu.set({ scheme: 'light' });
    expect(menu.value().scheme).toBe('light');
    expect(onChange).toHaveBeenLastCalledWith({
      scheme: 'light',
      accent: 'indigo',
      density: 'normal',
      language: 'en-US',
    });
  });

  it('the labels through the adapter, read anew (a change of the language)', () => {
    let german = false;
    const i18n: I18nAdapter = {
      currentLocale: () => (german ? 'de-DE' : 'en-US'),
      translate: (
        _namespace,
        key,
      ) => (german
        ? ({ settingsMenu: 'Einstellungen', settingsMenuDark: 'Dunkel' } as Record<string, string>)[key] ?? null
        : null),
    };
    const menu = createSettingsMenu({ i18n, onChange: () => {} });

    expect(menu.action.label).toBe('Settings');
    german = true;
    expect(menu.action.label).toBe('Einstellungen');
    expect(choicesOf(settingsOf(menu.sections)[0]!)[2]!.label).toBe('Dunkel');
  });

  it('in the cockpit: a setting opens its submenu (a click, Enter, Right), a choice closes the whole menu', async () => {
    const onChange = vi.fn();
    const menu = createSettingsMenu({ accents: ACCENTS, onChange });

    customElements.define('test-settings-menu-cockpit', createCockpitClass());

    const cockpit = document.createElement('test-settings-menu-cockpit') as CockpitElement & {
      updateComplete: Promise<unknown>;
    };

    cockpit.actions = [menu.action];
    document.body.append(cockpit);
    await cockpit.updateComplete;

    const root = cockpit.shadowRoot!;
    const query = <T extends Element = HTMLElement>(selector: string) => root.querySelector<T & HTMLElement>(selector);

    // The setting: its icon, its label, its current choice and the chevron (the submenu's trigger).
    const accent = query('[role="menuitem"][data-value="settings-accent"]')!;

    expect([...accent.children].map((child) => child.className)).toEqual([
      'menu-icon',
      'menu-label',
      'menu-detail',
      'menu-submenu',
    ]);
    expect(accent.getAttribute('aria-haspopup')).toBe('menu');
    expect(query('.menu-detail')?.textContent).toBe('System');

    // Opened with a click: the submenu with the radio items (the check, then the swatch).
    query<HTMLButtonElement>('[aria-label="Settings"]')!.click();
    await cockpit.updateComplete;
    accent.click();
    await cockpit.updateComplete;

    expect(accent.getAttribute('aria-expanded')).toBe('true');

    const teal = query('[role="menuitemradio"][data-value="settings-accent:teal"]')!;

    expect([...teal.children].map((child) => child.className)).toEqual([
      'menu-icon menu-check',
      'menu-icon',
      'menu-label',
    ]);
    expect(teal.querySelector('circle')?.getAttribute('fill')).toBe('#12b886');

    // A choice: given to the host, the whole menu closed.
    teal.click();
    await cockpit.updateComplete;

    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ accent: 'teal' }));
    expect(query('[role="menuitemradio"][data-value="settings-accent:teal"]')).toBeNull();
    expect(query('[aria-label="Settings"]')!.getAttribute('aria-expanded')).toBe('false');
    expect(accent.querySelector('.menu-detail')?.textContent).toBe('Teal');

    // From the keyboard: Down opens the menu at the first setting, Down to the accent, Right opens its submenu at
    // its first choice, Left closes it again.
    const trigger = query('[aria-label="Settings"]')!;
    const key = (target: HTMLElement, name: string) =>
      target.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, composed: true }));

    key(trigger, 'ArrowDown');
    await cockpit.updateComplete;

    const popup = query('.menu-popup[aria-activedescendant]')!;

    key(popup, 'ArrowDown');
    await cockpit.updateComplete;
    key(popup, 'ArrowRight');
    await cockpit.updateComplete;
    await cockpit.updateComplete;

    expect(accent.getAttribute('aria-expanded')).toBe('true');
    expect(query('[data-value="settings-accent:indigo"][data-highlighted]')).not.toBeNull();

    const submenu = query('[data-value="settings-accent:indigo"]')!.closest<HTMLElement>('.menu-popup')!;

    key(submenu, 'ArrowLeft');
    await cockpit.updateComplete;

    expect(accent.getAttribute('aria-expanded')).toBe('false');

    // Enter on a setting opens its submenu too (it is not chosen).
    key(popup, 'Enter');
    await cockpit.updateComplete;

    expect(accent.getAttribute('aria-expanded')).toBe('true');
    cockpit.remove();
  });
});
