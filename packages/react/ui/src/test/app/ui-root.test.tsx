import { render, screen } from '@testing-library/react';
import i18next from 'i18next';
import { describe, expect, it, vi } from 'vitest';

import { createTheme, UiRoot } from '../../main/index.js';

const i18n = i18next.createInstance();
void i18n.init({ lng: 'en', initAsync: false, resources: { en: {} } });

describe('UiRoot', () => {
  it('renders its children in its look: the root\'s theme id, the color scheme, the package\'s stylesheet', () => {
    const { container } = render(
      <UiRoot i18n={i18n} theme={createTheme({ colorAccent: 'rebeccapurple' })} scheme="dark">
        <p>Content</p>
      </UiRoot>,
    );

    const root = container.querySelector<HTMLElement>('[data-ui-theme]')!;
    const id = root.dataset['uiTheme'];
    const styles = [...document.querySelectorAll('style')].map((style) => style.textContent).join('\n');

    expect(root.contains(screen.getByText('Content'))).toBe(true);
    expect(root.dataset['scheme']).toBe('dark');
    expect(styles).toContain(`@scope ([data-ui-theme="${id}"])`);
    expect(styles).toContain('rebeccapurple');
  });

  it('shares one look between roots of the same theme\'s values', () => {
    const { container } = render(
      <>
        <UiRoot i18n={i18n} theme={createTheme({ radiusMd: '9px' })}>a</UiRoot>
        <UiRoot i18n={i18n} theme={createTheme({ radiusMd: '9px' })}>b</UiRoot>
      </>,
    );

    const [first, second] = container.querySelectorAll<HTMLElement>('[data-ui-theme]');

    expect(first!.dataset['uiTheme']).toBe(second!.dataset['uiTheme']);
  });

  it('takes its theme once: a new object with the same values is no change, other values throw', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const { rerender } = render(<UiRoot i18n={i18n} theme={createTheme({ radiusLg: '8px' })}>a</UiRoot>);

    expect(() => rerender(<UiRoot i18n={i18n} theme={createTheme({ radiusLg: '8px' })}>a</UiRoot>)).not.toThrow();
    expect(() => rerender(<UiRoot i18n={i18n} theme={createTheme({ radiusLg: '12px' })}>a</UiRoot>)).toThrow(
      /set once/,
    );
  });
});
