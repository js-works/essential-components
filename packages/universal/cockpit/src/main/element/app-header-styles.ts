import type { CockpitTheme } from '../index.js';
import { accentOf, DEFAULT_COCKPIT_THEME, withoutUndefined } from '../themes/default-cockpit-theme.js';
import { TIP_ANCHOR } from './anchors.js';
import { menuStyles } from './menu-styles.js';
import { MENU_PLACEMENT_STYLES } from './placement-styles.js';

export { appHeaderStyles };

// The header's CSS, in its shadow root, built from the theme (its values put straight in: no custom properties). Every
// `font-size` is a multiple of the theme's `fontSize` (`calc(${v.fontSize} * N / 14)`, N the size in px at 14); no rem:
// a page's root font size must not change it. Narrow (its own width, a container query): the tabs become a menu
// (below 896px), Back and Forward hide (below 640px), one row with "‹ <parent>" and the current page (below 600px).
function appHeaderStyles(theme: CockpitTheme): string {
  const v = headerValues(theme);
  const size = (px: number) => `calc(${v.fontSize} * ${px} / 14)`;

  return /* css */ `
:host {
  display: block;
  position: sticky;
  top: 0;
  z-index: 100;
  -webkit-user-select: none;
  user-select: none;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

[hidden] {
  display: none !important;
}

button {
  margin: 0;
  border: 0;
  font: inherit;
  color: inherit;
  background: none;
  cursor: pointer;
}

a {
  color: inherit;
  text-decoration: none;
}

:focus-visible {
  outline: 2px solid ${v.focusRingColor};
  outline-offset: 1px;
}

.header {
  container: app-header / inline-size;
  padding-inline: 16px;
  background: ${v.backgroundColor};
  color: ${v.textColor};
  font-family: ${v.fontFamily};
  font-size: ${v.fontSize};
}

.line {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 52px;
  border-bottom: 1px solid ${v.dividerColor};
}

.icon {
  flex: none;
  font-size: ${size(18)};
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* The cockpit's navigation (its phone layout with a top bar: the header and the cockpit's ☰ in one bar). */
.navigation-button {
  display: grid;
  flex: none;
  place-items: center;
  width: 40px;
  height: 40px;
  margin-inline-start: -10px;
  padding: 0;
  border-radius: ${v.borderRadius};

  &:hover {
    background: ${v.tabHoverBackgroundColor};
  }

  .icon {
    font-size: ${size(22)};
  }
}

/* The app's icon on its tile (hidden without one). */
.app-icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: ${v.iconBorderRadius};
  background: ${v.iconBackgroundColor};
  color: ${v.iconColor};
  font-size: ${size(22)};

  svg {
    width: 1em;
    height: 1em;
  }

  ::slotted(svg) {
    width: 1em;
    height: 1em;
  }
}

.title {
  flex: none;
  padding: 0;
  font-size: ${size(16)};
  font-weight: 700;
  white-space: nowrap;
}

/* The title as the switcher: a button with a chevron. */
.title--switcher {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 6px;
  margin-inline: -6px;
  border-radius: ${v.borderRadius};

  &:hover,
  &[data-state='open'] {
    background: ${v.tabHoverBackgroundColor};
  }

  .icon {
    font-size: ${size(16)};
  }
}

/* The modules as tabs; the current one in the accent's light ground. */
.modules {
  display: flex;
  gap: 2px;
  min-width: 0;
  margin-inline-start: 12px;
}

.tab,
.modules-trigger {
  padding: 6px 10px;
  border-radius: ${v.borderRadius};
  font-size: ${v.fontSize};
  white-space: nowrap;
}

.tab {
  &:hover {
    background: ${v.tabHoverBackgroundColor};
  }

  &[data-active] {
    background: ${v.tabActiveBackgroundColor};
    color: ${v.tabActiveTextColor};
  }
}

.modules-trigger {
  display: none;
  align-items: center;
  gap: 4px;
  background: ${v.tabActiveBackgroundColor};
  color: ${v.tabActiveTextColor};

  .icon {
    font-size: ${size(14)};
  }
}

.end {
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
  margin-inline-start: auto;
}

.history {
  display: flex;
  flex: none;
  gap: 2px;
}

.history-button {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border-radius: ${v.borderRadius};
  color: ${v.separatorColor};

  &:hover:not(:disabled) {
    background: ${v.tabHoverBackgroundColor};
  }

  &:disabled {
    opacity: 0.45;
    cursor: default;
  }
}

/* Pressed, the push buttons take the theme's \`buttonActiveTransform\` (\`none\` by default); the tabs do not. */
.title--switcher,
.history-button {
  &:active:not(:disabled) {
    transform: ${v.buttonActiveTransform};
  }
}

/* The breadcrumb: its crumbs end with an ellipsis when it is too short; "Home" keeps its size. */
.crumbs {
  display: flex;
  align-items: center;
  min-height: 36px;
  overflow: hidden;
}

.crumb-list {
  display: flex;
  align-items: center;
  min-width: 0;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: ${v.fontSize};
}

.crumb {
  display: flex;
  align-items: center;
  min-width: 0;
  white-space: nowrap;
}

.crumb--home {
  flex: none;
}

.crumb-separator {
  margin-inline: 6px;
  color: ${v.separatorColor};
}

.crumb-link,
.crumb-current {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;

  .icon {
    font-size: ${size(16)};
  }
}

.crumb-link {
  color: ${v.linkTextColor};

  &:hover {
    text-decoration: underline;
  }
}

/* The menus: the switcher's and the narrow modules menu. Popovers (the top layer), placed by MENU_PLACEMENT_STYLES;
   4px between them and their trigger. */
${MENU_PLACEMENT_STYLES}

${
    menuStyles({
      background: v.menuBackgroundColor,
      text: v.textColor,
      muted: v.menuDescriptionTextColor,
      divider: v.dividerColor,
      hover: v.tabHoverBackgroundColor,
      shadow: v.menuBoxShadow,
      accent: v.tabActiveTextColor,
      focusRing: v.focusRingColor,
      fontSize: v.fontSize,
      iconSize: size(16),
      labelSize: size(11),
      fontFamily: v.fontFamily,
      ease: 'cubic-bezier(0.2, 0, 0, 1)',
    })
  }

.menu-positioner {
  padding: 4px 0;
}

/* The switcher's icons: the accent. */
.menu-icon {
  color: ${v.tabActiveTextColor};
}

/* An entry with a description: the label and below it the description (two lines at most, muted); the icon and the
   check at the label's line. */
.menu-item:has(.menu-description) {
  align-items: flex-start;
  padding-block: 6px;

  .menu-icon,
  .menu-check {
    height: 1lh;
  }
}

.menu-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.menu-description {
  display: -webkit-box;
  max-width: 280px;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  color: ${v.menuDescriptionTextColor};
  font-size: ${size(12)};
  line-height: 1.35;
  white-space: normal;
}


/* Below its target, else above it; moved into the window at its edges. */
.tooltip {
  position: fixed;
  inset: auto;
  margin: 6px 0 0;
  position-anchor: ${TIP_ANCHOR};
  position-area: bottom;
  position-try-fallbacks: flip-block;
  border: 0;
  padding: 5px 8px;
  border-radius: ${v.tooltipBorderRadius};
  background: ${v.tooltipBackgroundColor};
  color: ${v.tooltipTextColor};
  font-family: ${v.fontFamily};
  font-size: ${size(12)};
  font-weight: 500;
  pointer-events: none;
}

@container app-header (width < 896px) {
  .modules {
    display: none;
  }

  .modules-trigger {
    display: inline-flex;
  }
}

@container app-header (width < 640px) {
  .history {
    display: none;
  }
}

/* A phone (below 600px): one row of 48px. Below the app's start page (\`data-crumbs\`): "‹ <parent>" (the crumb before
   the current one, a link one level up; "Home" below a module's start) and the current page in place of the icon and
   the title (the bottom bar names the app), then the modules' menu and the slot \`end\`. On the start page: the icon
   and the title as before, no breadcrumb (it would only say "Home"). The crumbs are the breadcrumb's own elements
   (their slots \`crumb-<index>\` too), shown in the line by \`display: contents\`. */
@container app-header (width < 600px) {
  .bar:not([data-crumbs]) .crumbs {
    display: none;
  }

  .bar[data-crumbs] {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 48px;
    border-bottom: 1px solid ${v.dividerColor};

    .line {
      display: contents;
    }

    .navigation-button {
      order: -2;
    }

    .app-icon,
    .title {
      display: none;
    }

    .crumbs {
      order: -1;
      flex: 1;
      min-width: 0;
      min-height: 0;
    }

    .crumb-list {
      flex: 1;
      gap: 12px;
    }

    .crumb:not(:nth-last-child(-n + 2)),
    .crumb-separator {
      display: none;
    }

    /* The parent: a link up, "‹" before it, at most 40% of the row. */
    .crumb:nth-last-child(2) {
      flex: 0 1 auto;
      max-width: 40%;

      &::before {
        margin-inline-end: 2px;
        color: ${v.linkTextColor};
        font-size: ${size(20)};
        line-height: 1;
        content: '‹';
      }
    }

    /* The current page: the row's title. */
    .crumb:last-child {
      flex: 1 1 auto;
      font-size: ${size(15)};
      font-weight: 600;
    }
  }

  /* In the cockpit's phone top bar (\`data-navigation-scheme\`): the cockpit's navigation's colors (its bars'), dark
     by default (\`color-scheme\`), the page's with \`nav-scheme="page"\` (the accent of the links follows it: lighter on dark,
     \`accentOf()\`). As wide as the header (over its padding). */
  .bar[data-navigation-scheme] {
    margin-inline: -16px;
    padding-inline: 16px;
    background: light-dark(#f4f5f7, #272a2f);
    color: light-dark(#1f2328, #f1f3f5);

    .line,
    &[data-crumbs] {
      border-bottom-color: light-dark(#dee2e6, #424242);
    }

    .modules-trigger {
      background: color-mix(in srgb, currentColor 10%, transparent);
      color: inherit;
    }

    .navigation-button:hover {
      background: color-mix(in srgb, currentColor 10%, transparent);
    }

    /* The ☰ stands at the start; the title names the app. */
    .app-icon {
      display: none;
    }
  }

  .bar[data-navigation-scheme='dark'] {
    color-scheme: dark;
  }
}
`;
}

// The theme's values for the header (its `header…` keys and the font), over the defaults; the keys without a default
// follow the accent.
function headerValues(theme: CockpitTheme) {
  const t = { ...DEFAULT_COCKPIT_THEME, ...withoutUndefined(theme) };
  const accent = accentOf(theme);

  return {
    fontFamily: t.fontFamily,
    fontSize: t.fontSize,
    buttonActiveTransform: t.buttonActiveTransform,
    backgroundColor: t.headerBackgroundColor,
    textColor: t.headerTextColor,
    dividerColor: t.headerDividerColor,
    iconBackgroundColor: t.headerIconBackgroundColor ?? accent,
    iconColor: t.headerIconColor,
    iconBorderRadius: t.headerIconBorderRadius,
    tabHoverBackgroundColor: t.headerTabHoverBackgroundColor,
    tabActiveBackgroundColor: t.headerTabActiveBackgroundColor ?? `color-mix(in srgb, ${accent} 11%, transparent)`,
    tabActiveTextColor: t.headerTabActiveTextColor ?? accent,
    linkTextColor: t.headerLinkTextColor ?? accent,
    separatorColor: t.headerSeparatorColor,
    menuBackgroundColor: t.headerMenuBackgroundColor,
    menuBoxShadow: t.headerMenuBoxShadow,
    menuDescriptionTextColor: t.headerMenuDescriptionTextColor,
    tooltipBackgroundColor: t.headerTooltipBackgroundColor,
    tooltipTextColor: t.headerTooltipTextColor,
    tooltipBorderRadius: t.headerTooltipBorderRadius,
    borderRadius: t.headerBorderRadius,
    focusRingColor: t.headerFocusRingColor ?? accent,
  };
}
