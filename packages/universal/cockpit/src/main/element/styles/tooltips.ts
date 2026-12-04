import { TIP_ANCHOR } from '../anchors.js';
import type { ThemeValues } from './index.js';

export { tooltipsStyles };

// The cockpit's CSS: the tooltips.
function tooltipsStyles(v: ThemeValues): string {
  return /* css */ `
/* Tooltips (the labels of the rail): a popover, in the top layer (also above an open dialog). At its target
   (data-tip-side), else on the other side; moved into the window at its edges. */

.tooltip {
  position: fixed;
  inset: auto;
  z-index: 1100;
  margin: 0;
  position-anchor: ${TIP_ANCHOR};
  overflow: visible;
  border: 0;
  pointer-events: none;
  padding: 5px 8px;
  border-radius: 6px;
  background: light-dark(#1f2328, #e8eaed);
  color: light-dark(#fff, #111);
  font-size: calc(${v.fontSize} * 12 / 14);
  font-weight: 500;
  box-shadow: ${v.shadow};
  transition: opacity 120ms, translate 120ms ${v.ease};

  @starting-style {
    opacity: 0;
    translate: -4px 0;
  }

  &[data-side='right'] {
    position-area: right;
    margin-left: 10px;
    position-try-fallbacks: flip-inline;
  }

  &[data-side='top'] {
    position-area: top;
    margin-bottom: 8px;
    position-try-fallbacks: flip-block;

    @starting-style {
      translate: 0 4px;
    }
  }

  &[data-side='bottom'] {
    position-area: bottom;
    margin-top: 8px;
    position-try-fallbacks: flip-block;
  }
}
`;
}
