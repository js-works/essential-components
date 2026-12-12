import type { UiTheme } from './api/theme.js';

export { stylesheetOf };

// The ui package's own parts (the root, the page header, a record's page, the tabs, the link), under the root's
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

  .ui__table {
    display: contents;
  }

  .ui__page-header {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem;
    user-select: none;
  }

  .ui__page-title-line {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  .ui__page-title {
    margin: 0;
    font-size: 1.375rem;
    font-weight: 600;
    line-height: 1.3;
  }

  .ui__page-subtitle {
    margin: 0.25rem 0 0;
    color: var(--param-color-muted);
  }

  .ui__page-actions,
  .ui__panel-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .ui__record-page,
  .ui__overview {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .ui__overview {
    max-inline-size: 820px;
  }

  .ui__panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    user-select: none;
  }

  .ui__panel-title {
    margin: 0;
    font-size: var(--param-font-size-md);
    font-weight: 700;
  }

  .ui__record-fields {
    display: grid;
    grid-template-columns: max-content 1fr;
    gap: 0.5rem 1.5rem;
    margin: 0;
  }

  .ui__record-label {
    color: var(--param-color-muted);
  }

  .ui__record-value {
    margin: 0;
  }

  .ui__tabs {
    display: flex;
    gap: 0.25rem;
    border-bottom: 1px solid var(--param-color-divider);
  }

  .ui__tab {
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

  .ui__tab-panel {
    padding-top: 1rem;
  }

  .ui__link {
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
function stylesheetOf(theme: UiTheme, scope: string): string {
  const css = SOURCE.replace(/var\(--param-([a-z0-9-]+)\)/g, (_, name: string) => {
    const value = theme[camelOf(name) as keyof UiTheme];

    if (value === undefined) {
      throw new Error(`ui: the stylesheet's placeholder --param-${name} is no key of the theme.`);
    }

    return value;
  });

  return `@scope (${scope}) to ([data-ui-theme]) {${css}}`;
}
