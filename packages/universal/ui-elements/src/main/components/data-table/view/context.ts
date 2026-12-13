import type { TableModel, TableView } from '../state/table-model.js';
import type { RowDrag } from './row-drag.js';

export type { ViewContext };

// What every part of the view gets: what to render (`view`, computed once per render), the model its events call, and
// the helpers of the element.
type ViewContext<Row> = {
  view: TableView<Row>;
  model: TableModel<Row>;
  drag: RowDrag;
  // Puts a node of the app (a cell's content, a filter's control) into the tree: the id of its place
  // (`data-content`), which the element fills after the render.
  place: (node: Node) => string;
};
