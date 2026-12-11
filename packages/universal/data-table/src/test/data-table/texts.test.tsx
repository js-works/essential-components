import { act, render, screen } from '@testing-library/react';
import { createContext, useContext } from 'react';
import { describe, expect, it, vi } from 'vitest';

import type { I18nAdapter, RowQuery, TableColumn } from '../../main/api/react/index.js';
import { textFilter } from '../../main/core/view/column-filters.js';
import { createDataTableComponent } from '../../main/react/create-data-table-component.js';
import type { Person } from './fixture.js';
import { columns, createSource, loaded, openFilters } from './fixture.js';

describe('texts', () => {
  describe('texts', () => {
    // A small adapter: German texts with `{name}` placeholders, `null` (English) for the rest.
    const adapterOf = (texts: Readonly<Record<string, string>>, locale = 'de-DE'): I18nAdapter => ({
      currentLocale: () => locale,
      translate: (_, key, params) =>
        texts[key]?.replace(/\{(\w+)\}/g, (__, name: string) => String(params?.[name])) ?? null,
    });
    // One adapter for every instance.
    const shared = (adapter: I18nAdapter) => () => adapter;

    it('uses the translations of the adapter and falls back to English for missing ones', async () => {
      const German = createDataTableComponent({
        useI18n: shared(adapterOf({ perPage: '{count} pro Seite', pageOf: '{page} von {pages}' })),
      });

      render(<German source={createSource()} rowKey="id" columns={columns} defaultPageSize={10} />);

      expect(await screen.findByRole('button', { name: / pro Seite$/ })).toBeTruthy();
      expect(screen.getByText('1 von 6')).toBeTruthy();
      expect(screen.getByText('1-10 of 60')).toBeTruthy();
    });

    it('asks the adapter with the namespace, the key, the raw params and the locale', async () => {
      const translate = vi.fn((_: string | null, __: string, ___: unknown): string | null => null);
      const Tracked = createDataTableComponent({
        useI18n: shared({ currentLocale: () => 'en-US', translate }),
      });

      render(<Tracked source={createSource()} rowKey="id" columns={columns} defaultPageSize={10} />);
      await loaded();

      expect(translate).toHaveBeenCalledWith('dataTable', 'pageSize', null, 'en-US');
      expect(translate).toHaveBeenCalledWith('dataTable', 'itemRange', { from: 1, to: 10, total: 60 }, 'en-US');
    });

    it('takes a column\'s header from the app\'s texts (`labels`), else its key made readable; `id` the default row key', async () => {
      const German = createDataTableComponent({ useI18n: shared(adapterOf({ 'people.columns.name': 'Nachname' })) });

      render(
        <German
          source={createSource()}
          labels="people.columns"
          columns={[{ key: 'name' }, { key: 'id', header: 'Nr.' }, { key: 'city' }]}
          defaultPageSize={10}
        />,
      );
      await loaded();

      expect(screen.getByRole('columnheader', { name: /Nachname/ })).toBeTruthy();
      expect(screen.getByRole('columnheader', { name: /Nr\./ })).toBeTruthy();
      expect(screen.getByRole('columnheader', { name: /City/ })).toBeTruthy();
    });

    it('translates the default placeholder of a text filter', async () => {
      const German = createDataTableComponent({ useI18n: shared(adapterOf({ filterPlaceholder: 'Filtern' })) });
      const filtered: readonly TableColumn<Person>[] = [
        { key: 'name', header: 'Name' },
      ];
      const filters = { name: textFilter() };

      render(<German source={createSource()} rowKey="id" columns={filtered} filters={filters} defaultPageSize={10} />);
      await loaded();
      await openFilters();

      expect((await screen.findByRole('textbox', { name: 'Name' })).getAttribute('placeholder')).toBe('Filtern');
    });

    it('formats numbers in the locale of the adapter', async () => {
      const German = createDataTableComponent({ useI18n: shared(adapterOf({}, 'de-DE')) });
      const many = async (query: RowQuery) => ({ ...(await createSource()(query)), total: 12345 });

      render(<German source={many} rowKey="id" columns={columns} defaultPageSize={10} />);

      expect(await screen.findByText('1-10 of 12.345')).toBeTruthy();
    });

    it('takes the defaults of its config where a table has no prop of its own', async () => {
      const Small = createDataTableComponent({ defaults: { pageSize: 10, pageSizeOptions: [10, 20] } });
      const source = vi.fn(createSource());

      const { unmount } = render(<Small source={source} rowKey="id" columns={columns} />);

      expect(await screen.findByRole('button', { name: '10 per page' })).toBeTruthy();
      expect(source).toHaveBeenCalledWith(expect.objectContaining({ pageSize: 10 }), expect.anything());
      unmount();

      // its own prop wins
      render(<Small source={source} rowKey="id" columns={columns} defaultPageSize={20} />);
      expect(await screen.findByRole('button', { name: '20 per page' })).toBeTruthy();
    });

    it('formats numbers in en-US without an adapter, whatever the page\'s language', async () => {
      const Plain = createDataTableComponent({});
      const many = async (query: RowQuery) => ({ ...(await createSource()(query)), total: 12345 });

      document.documentElement.lang = 'de-DE';

      try {
        render(<Plain source={many} rowKey="id" columns={columns} defaultPageSize={10} />);

        expect(await screen.findByText('1-10 of 12,345')).toBeTruthy();
      } finally {
        document.documentElement.lang = '';
      }
    });

    it('refreshes its texts when the adapter reports a change of the language', async () => {
      let language = 'en';
      let notify = () => {};
      const Switching = createDataTableComponent({
        useI18n: shared({
          currentLocale: () => language,
          translate: (_, key) => (language === 'de' && key === 'perPage' ? '10 pro Seite' : null),
          onChange: (listener) => {
            notify = listener;

            return () => {};
          },
        }),
      });

      render(<Switching source={createSource()} rowKey="id" columns={columns} defaultPageSize={10} />);

      expect(await screen.findByRole('button', { name: / per page$/ })).toBeTruthy();

      language = 'de';
      act(() => notify());

      expect(await screen.findByRole('button', { name: / pro Seite$/ })).toBeTruthy();
    });

    it('calls an i18n hook in each instance, so each one follows its nearest provider', async () => {
      const Language = createContext<Readonly<Record<string, string>>>({});
      const Localized = createDataTableComponent({
        useI18n: () => adapterOf(useContext(Language)),
      });

      render(
        <>
          <Localized source={createSource()} rowKey="id" columns={columns} defaultPageSize={10} />
          <Language value={{ perPage: '{count} pro Seite' }}>
            <Localized source={createSource()} rowKey="id" columns={columns} defaultPageSize={10} />
          </Language>
        </>,
      );

      expect(await screen.findByRole('button', { name: / pro Seite$/ })).toBeTruthy();
      expect(screen.getByRole('button', { name: / per page$/ })).toBeTruthy();
    });
  });
});
