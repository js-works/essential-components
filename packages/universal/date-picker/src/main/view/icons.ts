import { constant } from '../core/utils.js';
import { h } from './vdom.js';

export { ARROW_LEFT_ICON, ARROW_RIGHT_ICON, TIME_ICON };

const icon = (...paths: string[]) =>
  constant(
    h(
      'svg',
      { width: 16, height: 16, fill: 'currentColor', viewBox: '0 0 16 16', 'aria-hidden': 'true' },
      paths.map((d) => h('path', { 'fill-rule': 'evenodd', d })),
    ),
  );

const ARROW_LEFT_ICON = icon(
  'M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8z',
);

const ARROW_RIGHT_ICON = icon(
  'M1 8a.5.5 0 0 1 .5-.5h11.793l-3.147-3.146a.5.5 0 0 1 .708-.708l4 4a.5.5 0 0 1 0 .708l-4 4a.5.5 0 0 1-.708-.708L13.293 8.5H1.5A.5.5 0 0 1 1 8z',
);

const TIME_ICON = icon(
  'M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71V3.5z',
  'M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0z',
);
