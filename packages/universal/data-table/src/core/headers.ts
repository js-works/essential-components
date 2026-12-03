import type * as Spec from '../api/react/index.js';
import type { I18nAdapter } from '../api/react/index.js';

export { humanize, withHeaders };

// The columns with a header each: their own, else the app's text of `<labels>.<key>` (the app's default namespace),
// else the key made readable (`firstName`: "First name"). A column group keeps its own header.
function withHeaders<Row>(
  columns: Spec.TableColumns<Row>,
  labels: string | undefined,
  i18n: I18nAdapter | undefined,
): Spec.TableColumns<Row> {
  const headerOf = (key: string) =>
    (labels === undefined ? null : i18n?.translate(null, `${labels}.${key}`, null)) ?? humanize(key);
  const leafOf = (column: Spec.TableColumn<Row>): Spec.TableColumn<Row> =>
    column.header === undefined ? { ...column, header: headerOf(column.key) } : column;

  return columns.map((column) =>
    'columns' in column ? { ...column, columns: column.columns.map(leafOf) } : leafOf(column)
  );
}

// A key as a label: its words (camelCase, snake_case, kebab-case) apart, the first one capitalized.
function humanize(key: string): string {
  const words = key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim()
    .toLowerCase();

  return words.charAt(0).toUpperCase() + words.slice(1);
}
