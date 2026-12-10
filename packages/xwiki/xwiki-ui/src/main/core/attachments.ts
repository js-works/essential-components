import type { RowPage, RowQuery } from '@local/data-table';
import { inDateRange, localPage, matchesText, oneOf } from '@local/data-table';

import type { XWikiAttachment } from '../index.js';
import { constant } from './utils.js';

export type { AttachmentRow, SizeClass };
export { authorNameOf, pageOfAttachments, rowsOf, SIZE_CLASSES, sizeClassOf, typeOf };

// An attachment as a row of the table: with its type (the extension in capitals), the author's name and the day
// (yyyy-mm-dd, local time) for the date filter.
type AttachmentRow = XWikiAttachment & {
  type: string;
  authorName: string;
  day: string;
};

type SizeClass = 'small' | 'medium' | 'large';

const KB = 1024;

// The classes of the size filter: from (inclusive) and to (exclusive), in bytes.
const SIZE_CLASSES = constant(
  [
    { value: 'small', from: 0, to: 100 * KB },
    { value: 'medium', from: 100 * KB, to: KB * KB },
    { value: 'large', from: KB * KB, to: Number.POSITIVE_INFINITY },
  ] as const satisfies readonly { value: SizeClass; from: number; to: number }[],
);

// "report.PDF" → "PDF"; no extension → "".
function typeOf(name: string): string {
  const dot = name.lastIndexOf('.');

  return dot > 0 ? name.slice(dot + 1).toUpperCase() : '';
}

// "XWiki.Admin" → "Admin" (the name of the user's page).
function authorNameOf(author: string): string {
  return author.slice(author.lastIndexOf('.') + 1);
}

function sizeClassOf(bytes: number): SizeClass {
  return SIZE_CLASSES.find((entry) => bytes >= entry.from && bytes < entry.to)?.value ?? 'large';
}

function rowsOf(attachments: readonly XWikiAttachment[]): readonly AttachmentRow[] {
  return attachments.map((attachment) => ({
    ...attachment,
    type: typeOf(attachment.name),
    authorName: authorNameOf(attachment.author),
    day: isoDay(attachment.date),
  }));
}

// The search, the filters, the sort and the page, in memory: XWiki's REST API gives all attachments of a page at once.
function pageOfAttachments(rows: readonly AttachmentRow[], query: RowQuery): RowPage<AttachmentRow> {
  return localPage(rows, query, {
    search: ['name', 'type', 'authorName'],
    filters: {
      name: (row, value) => matchesText(row.name, value),
      author: (row, value) => matchesText(row.authorName, value),
      size: (row, value) => oneOf(sizeClassOf(row.size), value),
      date: (row, value) => inDateRange(row.day, value),
    },
    sortValue: {
      date: (row) => row.date.getTime(),
      author: (row) => row.authorName.toLowerCase(),
      name: (row) => row.name.toLowerCase(),
    },
  });
}

function isoDay(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
