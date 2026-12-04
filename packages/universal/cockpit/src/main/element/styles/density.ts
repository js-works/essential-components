import type { ThemeValues } from './index.js';

export { densityStyles };

// The cockpit's CSS: the density, touch screens, pressed buttons, reduced motion.
function densityStyles(v: ThemeValues): string {
  return /* css */ `
/* The density (the attribute 'density'; 'normal' is the rules above): the rows of the sidebar and the gaps between its
   sections and groups, a bit closer or a bit wider; the rows of the popups (menus, the group select's list, the
   flyouts) one step with them. The font sizes, the topbar's lines, the brand, the user row and the footer stay. */
:host([density='compact']) {
  .item {
    min-height: 32px;
    padding-block: 2px;
  }

  .section + .section,
  .section + .group,
  .group + .section,
  .group + .group {
    margin-top: 8px;
  }

  .section-rule {
    margin-bottom: 8px;
  }

  .nav-tree + .nav-tree {
    margin-top: 8px;
  }

  .menu-item,
  .select-item,
  .flyout-item {
    min-height: 30px;
  }
}

:host([density='comfortable']) {
  .item {
    min-height: 40px;
    padding-block: 6px;
  }

  .section + .section,
  .section + .group,
  .group + .section,
  .group + .group {
    margin-top: 16px;
  }

  .section-rule {
    margin-bottom: 16px;
  }

  .nav-tree + .nav-tree {
    margin-top: 16px;
  }

  .menu-item,
  .select-item,
  .flyout-item {
    min-height: 34px;
  }
}

/* A touch screen (a coarse pointer, whatever the width: a tablet in landscape too): the rows at least 44px high, the
   icon buttons bigger (the room kept for them with them); over the density (after it, \`:host([density])\` as specific
   as its rules). The topbar's line, the footer, the bottom bar, the user row and the search's options are big enough
   already. */
@media (pointer: coarse) {
  :host,
  :host([density]) {
    .item,
    .menu-item,
    .select-item,
    .flyout-item,
    .pane-tab {
      min-height: 44px;
    }

    .group-select,
    .retry-button {
      height: 44px;
    }

    .search-button,
    .start-page-search-clear {
      width: 40px;
      height: 40px;
    }

    .start-page-card-menu {
      top: 6px;
      inset-inline-end: 6px;
      width: 36px;
      height: 36px;
    }

    .start-page-cell[data-menu] .start-page-card {
      padding-inline-end: 48px;
    }

    .tab-menu,
    .panel-item-menu,
    .menu-item-menu {
      width: 32px;
      height: 32px;
    }

    .top-line .tab[data-menu] {
      padding-inline-end: 38px;
    }

    .panel-row[data-menu] .panel-item {
      padding-inline-end: 44px;
    }
  }
}

/* Pressed, the push buttons take the theme's \`buttonActiveTransform\` (\`none\` by default). */
.search-button,
.footer-button,
.retry-button {
  &:active:not(:disabled) {
    transform: ${v.buttonActiveTransform};
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    transition-duration: 0s !important;
    animation-duration: 0s !important;
  }
}
`;
}
