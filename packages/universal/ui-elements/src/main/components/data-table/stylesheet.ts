import type { UiElementsTheme } from '../../index.js';
import { themedStyleSheet } from '../shared/stylesheet.js';
import { ICON_CSS } from './icons.js';
import { BASE_CSS } from './styles/base.js';
import { GRID_CSS } from './styles/grid.js';
import { PANELS_CSS } from './styles/panels.js';

export { adoptTableStyleSheet, themeIdOf };

// The keyframes, the same for every theme (their names carry the block).
const KEYFRAMES_CSS = /* css */ `
  @keyframes data-table-spin {
    to {
      rotate: 360deg;
    }
  }

  @keyframes data-table-fade-in {
    from {
      opacity: 0;
    }
  }

  @keyframes data-table-loading {
    from {
      translate: -100% 0;
    }

    to {
      translate: 250% 0;
    }
  }
`;

// A number per theme: the table's root carries it (`data-theme`), and the theme's stylesheet is scoped to it.
const themeIds = new WeakMap<UiElementsTheme, number>();

let lastThemeId = 0;

function themeIdOf(theme: UiElementsTheme): number {
  let id = themeIds.get(theme);

  if (id === undefined) {
    id = ++lastThemeId;
    themeIds.set(theme, id);
  }

  return id;
}

// The table renders into the light DOM (the app's CSS reaches what it puts into cells), so its stylesheet is adopted
// where the table is (the document, or the shadow root around it), once per theme: every rule nested in the root of
// that theme (`.data-table[data-theme='3']`), so tables of several themes live side by side. The host shows as a
// block (at no specificity: the app's CSS wins).
function adoptTableStyleSheet(host: Element, theme: UiElementsTheme): void {
  const root = host.getRootNode();

  if (!(root instanceof Document || root instanceof ShadowRoot)) {
    return;
  }

  const scope = `.data-table[data-theme='${themeIdOf(theme)}']`;
  const css = `${KEYFRAMES_CSS}
    :where(:has(> ${scope})) { display: block; min-height: 0; }
    ${scope} { ${BASE_CSS} ${ICON_CSS} ${GRID_CSS} ${PANELS_CSS} }`;
  const sheet = themedStyleSheet(css, theme);

  if (!root.adoptedStyleSheets.includes(sheet)) {
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
  }
}
