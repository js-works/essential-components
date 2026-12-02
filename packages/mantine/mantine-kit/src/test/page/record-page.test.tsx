import { MantineProvider } from '@mantine/core';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { PageHeader, RecordPage } from '../../main/index.js';

type Project = { name: string; lead: string; budget: string };

const PROJECT: Project = { name: 'New ERP', lead: 'Jonas Weber', budget: '' };

function renderPage(props: { record?: Project; isPending?: boolean; onEdit?: () => void; onDelete?: () => void }) {
  return render(
    <MantineProvider>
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
      />
    </MantineProvider>,
  );
}

describe('PageHeader', () => {
  it('shows the title, the subtitle, the badges and the actions', () => {
    render(
      <MantineProvider>
        <PageHeader title="Boards" subtitle="All boards" badges={<span>3</span>} actions={<button>New</button>} />
      </MantineProvider>,
    );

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
    expect(screen.getByRole('tab', { name: 'Team' })).toBeTruthy();
  });

  it('calls `onEdit` and `onDelete` with the record', () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    renderPage({ record: PROJECT, onEdit, onDelete });

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

    expect(onEdit).toHaveBeenCalledWith(PROJECT);
    expect(onDelete).toHaveBeenCalledWith(PROJECT);
  });
});
