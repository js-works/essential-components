import type { AppTheme } from './api/theme.js';

export { stylesheetOf };

// The app-kit package's own parts (the root, the page header, a record's page, the tabs, the link), under the root's
// selector (`scope`) up to a nested root: one look per root. `var(--param-…)` are the theme's keys in kebab case,
// replaced by its values: no custom properties at run time.
const SOURCE = /* css */ `
  :scope {
    display: contents;
    color: var(--param-color-text);
    font-family: var(--param-font-sans);
    font-size: var(--param-font-size-sm);
  }

  :scope[data-scheme='light'] {
    color-scheme: light;
  }

  :scope[data-scheme='dark'] {
    color-scheme: dark;
  }

  .app-kit__table {
    display: contents;
  }

  .app-kit__page-header {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem;
    user-select: none;
  }

  .app-kit__page-title-line {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  .app-kit__page-title {
    margin: 0;
    font-size: 1.375rem;
    font-weight: 600;
    line-height: 1.3;
  }

  .app-kit__page-subtitle {
    margin: 0.25rem 0 0;
    color: var(--param-color-muted);
  }

  .app-kit__page-actions,
  .app-kit__panel-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .app-kit__record-page,
  .app-kit__overview {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .app-kit__overview {
    max-inline-size: 820px;
  }

  .app-kit__panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    user-select: none;
  }

  .app-kit__panel-title {
    margin: 0;
    font-size: var(--param-font-size-md);
    font-weight: 700;
  }

  .app-kit__record-fields {
    display: grid;
    grid-template-columns: max-content 1fr;
    gap: 0.5rem 1.5rem;
    margin: 0;
  }

  .app-kit__record-label {
    color: var(--param-color-muted);
  }

  .app-kit__record-value {
    margin: 0;
  }

  .app-kit__tabs {
    display: flex;
    gap: 0.25rem;
    border-bottom: 1px solid var(--param-color-divider);
  }

  .app-kit__tab {
    display: inline-flex;
    align-items: center;
    gap: 0.4em;
    margin-bottom: -1px;
    padding: 0.5rem 0.875rem;
    border: none;
    border-bottom: 2px solid transparent;
    background: none;
    color: var(--param-color-muted);
    font: inherit;
    font-size: var(--param-font-size-sm);
    cursor: pointer;
    user-select: none;

    &:hover {
      color: var(--param-color-text);
    }

    &[aria-selected='true'] {
      border-bottom-color: var(--param-color-accent);
      color: var(--param-color-text);
      font-weight: 600;
    }

    &:focus-visible {
      outline: 2px solid var(--param-color-accent);
      outline-offset: -2px;
    }
  }

  .app-kit__tab-panel {
    padding-top: 1rem;
  }

  .app-kit__link {
    color: var(--param-color-accent);
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }

    &:focus-visible {
      outline: 2px solid var(--param-color-accent);
      outline-offset: 2px;
    }
  }
`;

const camelOf = (kebab: string) => kebab.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());

/**
 * The stylesheet of a root (`scope`: its selector) in the theme's look. A placeholder that is no key of the theme
 * throws: a typo would else be an invalid value the browser drops without a word.
 */
function stylesheetOf(theme: AppTheme, scope: string): string {
  const css = SOURCE.replace(/var\(--param-([a-z0-9-]+)\)/g, (_, name: string) => {
    const value = theme[camelOf(name) as keyof AppTheme];

    if (value === undefined) {
      throw new Error(`app-kit: the stylesheet's placeholder --param-${name} is no key of the theme.`);
    }

    return value;
  });

  return `@scope (${scope}) to ([data-app-kit-theme]) {${css}}`;
}
