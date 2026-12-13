import { render, screen } from '@testing-library/react';
import i18next from 'i18next';
import { describe, expect, it, vi } from 'vitest';

import { AppRoot, createTheme } from '../../main/index.js';

const i18n = i18next.createInstance();
void i18n.init({ lng: 'en', initAsync: false, resources: { en: {} } });

describe('AppRoot', () => {
  it('renders its children in its look: the root\'s theme id, the color scheme, the package\'s stylesheet', () => {
    const { container } = render(
      <AppRoot i18n={i18n} theme={createTheme({ colorAccent: 'rebeccapurple' })} scheme="dark">
        <p>Content</p>
      </AppRoot>,
    );

    const root = container.querySelector<HTMLElement>('[data-app-kit-theme]')!;
    const id = root.dataset['appKitTheme'];
    const styles = [...document.querySelectorAll('style')].map((style) => style.textContent).join('\n');

    expect(root.contains(screen.getByText('Content'))).toBe(true);
    expect(root.dataset['scheme']).toBe('dark');
    expect(styles).toContain(`@scope ([data-app-kit-theme="${id}"])`);
    expect(styles).toContain('rebeccapurple');
  });

  it('shares one look between roots of the same theme\'s values', () => {
    const { container } = render(
      <>
        <AppRoot i18n={i18n} theme={createTheme({ radiusMd: '9px' })}>a</AppRoot>
        <AppRoot i18n={i18n} theme={createTheme({ radiusMd: '9px' })}>b</AppRoot>
      </>,
    );

    const [first, second] = container.querySelectorAll<HTMLElement>('[data-app-kit-theme]');

    expect(first!.dataset['appKitTheme']).toBe(second!.dataset['appKitTheme']);
  });

  it('takes its theme once: a new object with the same values is no change, other values throw', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const { rerender } = render(<AppRoot i18n={i18n} theme={createTheme({ radiusLg: '8px' })}>a</AppRoot>);

    expect(() => rerender(<AppRoot i18n={i18n} theme={createTheme({ radiusLg: '8px' })}>a</AppRoot>)).not.toThrow();
    expect(() => rerender(<AppRoot i18n={i18n} theme={createTheme({ radiusLg: '12px' })}>a</AppRoot>)).toThrow(
      /set once/,
    );
  });
});
