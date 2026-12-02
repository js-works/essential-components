import type { ReactNode } from 'react';

export type { PageHeaderProps, RecordField, RecordPageProps, RecordTab };

type PageHeaderProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  /** After the title, e.g. a status. */
  badges?: ReactNode;
  /** At the end of the line, e.g. the buttons that change a status. */
  actions?: ReactNode;
};

/** A label and its value on a record's overview; an empty string shows as "–". */
type RecordField = readonly [label: string, value: ReactNode];

/** A tab of a record's page after its "Overview", e.g. a table of what belongs to it. */
type RecordTab<R> = { key: string; label: string; icon?: ReactNode; render: (record: R) => ReactNode };

type RecordPageProps<R> = {
  /** `undefined` while it loads the first time, or when there is no such record. */
  record: R | undefined;
  isPending: boolean;
  /** What shows when there is no such record. */
  notFound: ReactNode;
  title: (record: R) => ReactNode;
  subtitle?: (record: R) => ReactNode;
  badges?: (record: R) => ReactNode;
  actions?: (record: R) => ReactNode;
  /** The overview's labels and values. */
  fields: (record: R) => readonly RecordField[];
  onEdit: (record: R) => unknown;
  onDelete: (record: R) => unknown;
  tabs?: readonly RecordTab<R>[];
};
