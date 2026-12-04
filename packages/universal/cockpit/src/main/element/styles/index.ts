import type { CockpitTheme } from '../../index.js';
import { accentOf, DEFAULT_COCKPIT_THEME, withoutUndefined } from '../../themes/default-cockpit-theme.js';
import { appSwitcherStyles } from './app-switcher.js';
import { baseStyles } from './base.js';
import { bottomBarStyles } from './bottom-bar.js';
import { contentStyles } from './content.js';
import { densityStyles } from './density.js';
import { menusStyles } from './menus.js';
import { railStyles } from './rail.js';
import { searchStyles } from './search.js';
import { sidebarStyles } from './sidebar.js';
import { startPageStyles } from './start-page.js';
import { tooltipsStyles } from './tooltips.js';
import { topLineStyles } from './top-line.js';
import { topbarStyles } from './topbar.js';

export type { ThemeValues };
export { layoutStyles, styles, themeValues };

type ThemeValues = ReturnType<typeof themeValues>;

// The cockpit's CSS, in its shadow root: one stylesheet per theme, its values put straight in (`v`), so the cockpit
// defines no custom properties (they would inherit into the mini-apps, its light DOM children). Every `font-size` is a
// multiple of the theme's `fontSize` (`calc(${v.fontSize} * N / 14)`, N the size in px at 14). No rem anywhere: a
// page's root font size must not change the cockpit. One file per area, joined in this order: the order counts (a later
// rule of the same weight wins), so a rule goes into the file of its area, and an area's file keeps its place here.
function styles(theme: CockpitTheme): string {
  const v = themeValues(theme);

  return [
    baseStyles(v),
    sidebarStyles(v),
    menusStyles(v),
    appSwitcherStyles(v),
    railStyles(v),
    contentStyles(v),
    startPageStyles(v),
    tooltipsStyles(v),
    searchStyles(v),
    topbarStyles(v),
    bottomBarStyles(v),
    topLineStyles(v),
    densityStyles(v),
  ].join('\n');
}

// The values only known at run time: the width the user resized the sidebar to, and the left edge of the app switcher's
// panel (at its button). A stylesheet of its own after the theme's, rewritten when they change: copies of the rules of
// styles() that use them (the same selectors, so being later wins), as some of them cannot be inline styles
// (@starting-style).
function layoutStyles(sidebarWidth: number | undefined, switcherLeft: number | undefined): string {
  const width = sidebarWidth === undefined ? '' : /* css */ `
.frame {
  grid-template-columns: ${sidebarWidth}px minmax(0, 1fr);
}

.mount[data-layout='sidebar'][data-palette-from-expanded] {
  .palette-layer,
  .backdrop {
    @starting-style {
      left: ${sidebarWidth}px;
    }
  }
}

.mount[data-layout='sidebar'][data-palette-closing] {
  &:has(.frame:not([data-rail])) {
    .palette-layer,
    .backdrop {
      left: ${sidebarWidth}px;
    }
  }
}
`;
  const switcher = switcherLeft === undefined ? '' : /* css */ `
.mount[data-layout='topbar'][data-nav-style='switcher'] .palette {
  left: ${switcherLeft}px;
  width: min(416px, 100% - ${switcherLeft}px);
}
`;

  return width + switcher;
}

// The values of the stylesheets (the cockpit's and the taskbar's): the theme's, over the defaults, and the fixed ones
// of the design language.
function themeValues(theme: CockpitTheme) {
  const t = { ...DEFAULT_COCKPIT_THEME, ...withoutUndefined(theme) };
  // The accent: one color, lighter in a dark scheme (e.g. the sidebar).
  const accent = accentOf(theme);

  return {
    accent,
    fontSize: t.fontSize,
    fontFamily: t.fontFamily,
    buttonActiveTransform: t.buttonActiveTransform,
    buttonBorderRadius: t.buttonBorderRadius,
    sidebarWidth: t.sidebarWidth,
    railWidth: t.railWidth,
    contentPadding: t.contentPadding,
    // The topbar's top line (nav="top").
    topbarHeight: '52px',
    background: 'Canvas',
    text: 'CanvasText',
    muted: 'light-dark(#666, #bbb)',
    field: 'light-dark(#fff, #111)',
    border: 'light-dark(#b2b8be, #696a6c)',
    divider: 'light-dark(#dee2e6, #424242)',
    hover: 'light-dark(#f5f5f5, #1d1d1d)',
    subtle: 'light-dark(#f7f7f7, #1a1a1a)',
    shadow: '0 4px 12px light-dark(rgb(0 0 0 / 15%), rgb(0 0 0 / 60%))',
    radius: '2px',
    buttonRadius: '5px',
    // The popups' text.
    small: t.fontSize,
    // The sidebar's text: a bit smaller than the page's small text (the popups keep theirs).
    sidebarFontSize: `calc(${t.fontSize} * 13 / 14)`,
    sidebarFontSizeTiny: `calc(${t.fontSize} * 10 / 14)`,
    // The icons in the sidebar (and its popups): white strokes on the dark sidebar.
    sidebarIcon: 'light-dark(#1f2328, #fff)',
    sidebar: 'light-dark(#f4f5f7, #272a2f)',
    selected: `color-mix(in srgb, ${accent} 11%, transparent)`,
    ease: 'cubic-bezier(0.2, 0, 0, 1)',
    // The footer. The dark side: the dark navigation (the default); the light side: a light one (nav-scheme="page"), a
    // light gray.
    footerBackground: 'light-dark(#e6e8eb, #31353b)',
    footerText: 'light-dark(#40454c, #c4c7cc)',
    footerHover: 'light-dark(rgb(0 0 0 / 6%), rgb(255 255 255 / 7%))',
    footerDivider: 'light-dark(rgb(0 0 0 / 9%), rgb(255 255 255 / 10%))',
  };
}
