import type { ReactElement } from 'react';

import type { PageHeaderProps } from './api/page.js';

export { PageHeader };

/**
 * The title of a page, with its subtitle below it, its badges after it and its actions at the end of the line; not
 * selectable, like the toolbars of the tables.
 */
function PageHeader({ title, subtitle, badges, actions }: PageHeaderProps): ReactElement {
  return (
    <header className="app-kit__page-header">
      <div>
        <div className="app-kit__page-title-line">
          <h2 className="app-kit__page-title">{title}</h2>
          {badges}
        </div>
        {subtitle !== undefined && <p className="app-kit__page-subtitle">{subtitle}</p>}
      </div>
      {actions !== undefined && <div className="app-kit__page-actions">{actions}</div>}
    </header>
  );
}
