import type { ReactElement } from 'react';

import type { PageHeaderProps } from './api/page.js';

export { PageHeader };

/**
 * The title of a page, with its subtitle below it, its badges after it and its actions at the end of the line; not
 * selectable, like the toolbars of the tables.
 */
function PageHeader({ title, subtitle, badges, actions }: PageHeaderProps): ReactElement {
  return (
    <header className="ui__page-header">
      <div>
        <div className="ui__page-title-line">
          <h2 className="ui__page-title">{title}</h2>
          {badges}
        </div>
        {subtitle !== undefined && <p className="ui__page-subtitle">{subtitle}</p>}
      </div>
      {actions !== undefined && <div className="ui__page-actions">{actions}</div>}
    </header>
  );
}
