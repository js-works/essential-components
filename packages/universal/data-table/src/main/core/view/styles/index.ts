import buttons from './buttons.css?inline';
import cards from './cards.css?inline';
import editForm from './edit-form.css?inline';
import fields from './fields.css?inline';
import filterDrawer from './filter-drawer.css?inline';
import filterView from './filter-view.css?inline';
import footer from './footer.css?inline';
import grid from './grid.css?inline';
import popups from './popups.css?inline';
import reducedMotion from './reduced-motion.css?inline';
import root from './root.css?inline';
import tableArea from './table-area.css?inline';
import toolbar from './toolbar.css?inline';

export { STYLE_SOURCE };

// The stylesheet's source, one file per part of the table, joined in this order: the order counts (a later rule of
// the same weight wins), so a rule goes into the file of its part, and a part's file keeps its place here.
const STYLE_SOURCE = [
  root,
  filterDrawer,
  tableArea,
  toolbar,
  filterView,
  footer,
  buttons,
  fields,
  popups,
  grid,
  editForm,
  cards,
  reducedMotion,
].join('\n');
