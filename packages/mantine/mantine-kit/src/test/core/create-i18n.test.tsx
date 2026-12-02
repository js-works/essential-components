import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { createMicroAppI18n } from '../../main/index.js';

const en = {
  'home.title': 'Overview',
  'home.items': '.input {$count :number} .match $count one {{one item}} * {{{$count} items}}',
};
const de = {
  'home.title': 'Übersicht',
  'home.items': '.input {$count :number} .match $count one {{ein Eintrag}} * {{{$count} Einträge}}',
};

afterEach(() => {
  document.documentElement.lang = '';
});

describe('createMicroAppI18n', () => {
  it('translates the app\'s texts (MessageFormat 2) and has the kit\'s', () => {
    const { i18n, translate } = createMicroAppI18n({ texts: { en, de }, language: 'de' });

    expect(translate('home.title')).toBe('Übersicht');
    expect(translate('home.items', { count: 3 })).toBe('3 Einträge');
    expect(i18n.t('recordEdit', { ns: 'mantineKit' })).toBe('Bearbeiten');
  });

  it('follows the page\'s language when none is fixed', async () => {
    document.documentElement.lang = 'en-US';
    const { useTranslate } = createMicroAppI18n({ texts: { en, de } });

    function Title() {
      return <h1>{useTranslate()('home.title')}</h1>;
    }

    render(<Title />);
    expect(screen.getByRole('heading').textContent).toBe('Overview');

    await act(async () => {
      document.documentElement.lang = 'de-DE';
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(screen.getByRole('heading').textContent).toBe('Übersicht');
  });

  it('has only the kit\'s texts without the app\'s, in a fixed language', () => {
    const { i18n } = createMicroAppI18n({ language: 'en' });

    expect(i18n.t('recordEdit', { ns: 'mantineKit' })).toBe('Edit');
  });
});
