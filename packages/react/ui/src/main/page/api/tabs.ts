import type { ReactNode } from 'react';

export type { TabItem, TabsProps };

/** A tab: its key (the value of `Tabs`), its label, an icon before the label. */
type TabItem = { key: string; label: ReactNode; icon?: ReactNode };

/** The props of `Tabs`. */
type TabsProps = {
  items: readonly TabItem[];
  /** The selected tab's key. */
  value: string;
  onChange: (value: string) => void;
  /** The name of the tab list for a screen reader, e.g. `'Project'`. */
  label?: string;
  /** The selected tab's content: only it is mounted. */
  children?: ReactNode;
};
