import { describe, expect, it } from 'vitest';

import { ITEMS, mount, rootOf } from './fixture.js';

const ICON = '<svg viewBox="0 0 24 24"></svg>';

describe('the footer and the user row', () => {
  it('an action calls its onSelect; one with choices opens them, the current one checked, a choice calls onChange', async () => {
    const calls: string[] = [];
    let theme = 'light';
    const cockpit = await mount((element) => {
      element.items = ITEMS;
      element.actions = [
        { id: 'help', label: 'Help', icon: ICON, onSelect: () => calls.push('help') },
        {
          id: 'theme',
          label: 'Theme',
          icon: ICON,
          choices: {
            options: [{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }],
            value: () => theme,
            onChange: (value) => {
              theme = value;
            },
          },
        },
      ];
    });
    const root = rootOf(cockpit);
    const button = (label: string) =>
      [...root.querySelectorAll<HTMLButtonElement>('.footer-actions .footer-button')].find((each) =>
        each.getAttribute('aria-label')?.startsWith(label)
      )!;

    button('Help').click();
    expect(calls).toEqual(['help']);

    expect(button('Theme').getAttribute('aria-label')).toBe('Theme: Light');
    button('Theme').click();
    await cockpit.updateComplete;
    expect(root.querySelector('.menu-item[data-checked]')!.textContent).toContain('Light');
    root.querySelector<HTMLElement>('.menu-item[data-value="dark"]')!.click();
    await cockpit.updateComplete;
    expect(theme).toBe('dark');
    expect(button('Theme').getAttribute('aria-label')).toBe('Theme: Dark');
  });

  it('the kebab menu and the user\'s menu call their items\' onSelect', async () => {
    const calls: string[] = [];
    const cockpit = await mount((element) => {
      element.items = ITEMS;
      element.menu = [[{ id: 'about', label: 'About', onSelect: () => calls.push('about') }]];
      element.user = { name: 'Pat Doe', detail: 'pat@example.com' };
      element.userMenu = [[{ id: 'out', label: 'Sign out', onSelect: () => calls.push('out') }]];
    });
    const root = rootOf(cockpit);

    root.querySelector<HTMLButtonElement>('.footer-more')!.click();
    await cockpit.updateComplete;
    root.querySelector<HTMLElement>('.menu-item[data-value="about"]')!.click();
    await cockpit.updateComplete;

    const user = root.querySelector<HTMLButtonElement>('.user-button')!;

    expect(user.textContent).toContain('pat@example.com');
    user.click();
    await cockpit.updateComplete;
    root.querySelector<HTMLElement>('.menu-item[data-value="out"]')!.click();
    expect(calls).toEqual(['about', 'out']);
  });
});
