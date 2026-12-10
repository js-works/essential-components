import { describe, expect, it } from 'vitest';

import type { RowQuery } from '@local/data-table';

import { authorNameOf, pageOfAttachments, rowsOf, sizeClassOf, typeOf } from '../../main/core/attachments.js';
import type { XWikiAttachment } from '../../main/index.js';

const attachment = (name: string, size: number, author: string, day: number): XWikiAttachment => ({
  name,
  size,
  mimeType: 'application/octet-stream',
  author,
  date: new Date(2026, 0, day, 12),
  version: '1.1',
  url: `https://example.com/${name}`,
});

const ROWS = rowsOf([
  attachment('b.pdf', 50_000, 'XWiki.Anna', 3),
  attachment('a.png', 2_000_000, 'XWiki.Jonas', 1),
  attachment('c.pdf', 500_000, 'XWiki.Anna', 2),
]);

const query = (change: Partial<RowQuery> = {}): RowQuery => ({
  page: 1,
  pageSize: 25,
  search: '',
  filters: {},
  ...change,
});

const names = (change: Partial<RowQuery>) => pageOfAttachments(ROWS, query(change)).rows.map((row) => row.name);

describe('the attachments as rows', () => {
  it('their type, author and size class', () => {
    expect(typeOf('report.final.pdf')).toBe('PDF');
    expect(typeOf('README')).toBe('');
    expect(authorNameOf('XWiki.Admin')).toBe('Admin');
    expect([50_000, 500_000, 2_000_000].map(sizeClassOf)).toEqual(['small', 'medium', 'large']);
  });

  it('sorts by name, size and date', () => {
    expect(names({ sort: { key: 'name', direction: 'asc' } })).toEqual(['a.png', 'b.pdf', 'c.pdf']);
    expect(names({ sort: { key: 'size', direction: 'desc' } })).toEqual(['a.png', 'c.pdf', 'b.pdf']);
    expect(names({ sort: { key: 'date', direction: 'asc' } })).toEqual(['a.png', 'c.pdf', 'b.pdf']);
  });

  it('searches the name, the type and the author', () => {
    expect(names({ search: 'png' })).toEqual(['a.png']);
    expect(names({ search: 'anna' })).toEqual(['b.pdf', 'c.pdf']);
  });

  it('filters by name, author, size class and date', () => {
    expect(names({ filters: { name: { text: 'c', match: 'startsWith' } } })).toEqual(['c.pdf']);
    expect(names({ filters: { author: { text: 'jon', match: 'contains' } } })).toEqual(['a.png']);
    expect(names({ filters: { size: ['small', 'large'] } })).toEqual(['b.pdf', 'a.png']);
    expect(names({ filters: { date: { from: '2026-01-02', to: '2026-01-03' } } })).toEqual(['b.pdf', 'c.pdf']);
  });

  it('pages', () => {
    const page = pageOfAttachments(ROWS, query({ page: 2, pageSize: 2, sort: { key: 'name', direction: 'asc' } }));

    expect(page).toMatchObject({ total: 3 });
    expect(page.rows.map((row) => row.name)).toEqual(['c.pdf']);
  });
});
