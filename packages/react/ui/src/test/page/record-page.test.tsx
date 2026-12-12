import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { PageHeader, RecordPage, Tabs } from '../../main/index.js';

type Project = { name: string; lead: string; budget: string };

const PROJECT: Project = { name: 'New ERP', lead: 'Jonas Weber', budget: '' };

function renderPage(props: { record?: Project; isPending?: boolean; onEdit?: () => void; onDelete?: () => void }) {
  return render(
    <RecordPage
      record={props.record}
      isPending={props.isPending ?? false}
      notFound={<p>No such project</p>}
      title={(project) => project.name}
      subtitle={(project) => `Led by ${project.lead}`}
      fields={(project) => [['Lead', project.lead], ['Budget', project.budget]]}
      onEdit={props.onEdit ?? (() => {})}
      onDelete={props.onDelete ?? (() => {})}
      tabs={[{ key: 'team', label: 'Team', render: () => <p>The team</p> }]}
    />,
  );
}

describe('PageHeader', () => {
  it('shows the title, the subtitle, the badges and the actions', () => {
    render(<PageHeader title="Boards" subtitle="All boards" badges={<span>3</span>} actions={<button>New</button>} />);

    expect(screen.getByRole('heading', { name: 'Boards' })).toBeTruthy();
    expect(screen.getByText('All boards')).toBeTruthy();
    expect(screen.getByText('3')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'New' })).toBeTruthy();
  });
});

describe('RecordPage', () => {
  it('shows nothing while it loads, `notFound` without a record', () => {
    const { unmount } = renderPage({ isPending: true });

    expect(screen.queryByRole('heading')).toBeNull();
    expect(screen.queryByText('No such project')).toBeNull();
    unmount();
    renderPage({});
    expect(screen.getByText('No such project')).toBeTruthy();
  });

  it('shows the header, the fields ("–" for an empty one) and the tabs', () => {
    renderPage({ record: PROJECT });

    expect(screen.getByRole('heading', { name: 'New ERP' })).toBeTruthy();
    expect(screen.getByText('Led by Jonas Weber')).toBeTruthy();
    expect(screen.getByText('Lead').nextElementSibling?.textContent).toBe('Jonas Weber');
    expect(screen.getByText('Budget').nextElementSibling?.textContent).toBe('–');
    expect(screen.getByRole('tab', { name: 'Overview' }).getAttribute('aria-selected')).toBe('true');

    fireEvent.click(screen.getByRole('tab', { name: 'Team' }));

    expect(screen.getByText('The team')).toBeTruthy();
    expect(screen.queryByText('Lead')).toBeNull();
  });

  it('calls `onEdit` and `onDelete` with the record', () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    renderPage({ record: PROJECT, onEdit, onDelete });

    fireEvent.click(screen.getByText('Edit'));
    fireEvent.click(screen.getByText('Delete'));

    expect(onEdit).toHaveBeenCalledWith(PROJECT);
    expect(onDelete).toHaveBeenCalledWith(PROJECT);
  });
});

function ThreeTabs() {
  const [tab, setTab] = useState('a');

  return (
    <Tabs
      label="Letters"
      value={tab}
      onChange={setTab}
      items={[{ key: 'a', label: 'A' }, { key: 'b', label: 'B' }, { key: 'c', label: 'C' }]}
    >
      <p>Panel {tab}</p>
    </Tabs>
  );
}

describe('Tabs', () => {
  it('is a tab list with one tab stop, and its selected panel', () => {
    render(<ThreeTabs />);

    const tabs = screen.getAllByRole('tab');

    expect(screen.getByRole('tablist', { name: 'Letters' })).toBeTruthy();
    expect(tabs.map((tab) => tab.tabIndex)).toEqual([0, -1, -1]);
    expect(screen.getByRole('tabpanel').getAttribute('aria-labelledby')).toBe(tabs[0]!.id);
    expect(screen.getByText('Panel a')).toBeTruthy();
  });

  it('selects by the arrow keys (wrapping), Home and End, and moves the focus', () => {
    render(<ThreeTabs />);

    const list = screen.getByRole('tablist');

    fireEvent.keyDown(list, { key: 'ArrowRight' });
    expect(screen.getByText('Panel b')).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'B' }));

    fireEvent.keyDown(list, { key: 'End' });
    expect(screen.getByText('Panel c')).toBeTruthy();

    fireEvent.keyDown(list, { key: 'ArrowRight' });
    expect(screen.getByText('Panel a')).toBeTruthy();

    fireEvent.keyDown(list, { key: 'ArrowLeft' });
    expect(screen.getByText('Panel c')).toBeTruthy();

    fireEvent.keyDown(list, { key: 'Home' });
    expect(screen.getByText('Panel a')).toBeTruthy();
  });
});
