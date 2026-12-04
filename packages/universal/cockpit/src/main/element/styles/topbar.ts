import type { ThemeValues } from './index.js';

export { topbarStyles };

// The cockpit's CSS: the topbar (nav="top").
function topbarStyles(v: ThemeValues): string {
  return /* css */ `
/* The topbar (nav="top"): a dark top line (logo, title, groups, search, actions, user), and a light line with
   the apps of the chosen group. Entries that do not fit wrap into a hidden second row (counted, and shown in "More"). */

.mount[data-layout='topbar'] {
  .frame {
    display: flex;
    flex-direction: column;
  }

  .main {
    flex: 1;
  }

  /* The search: a panel below the top line, centered, only as high as its content. */
  .backdrop {
    top: ${v.topbarHeight};
    left: 0;
  }

  .palette {
    top: ${v.topbarHeight};
    right: 0;
    bottom: auto;
    left: 0;
    width: min(576px, 100% - 32px);
    max-height: min(544px, 100% - ${v.topbarHeight} - 32px);
    margin-inline: auto;
    border: 1px solid ${v.divider};
    border-top: 0;
    border-radius: 0 0 8px 8px;
    box-shadow: 0 12px 32px rgb(0 0 0 / 28%);

    @starting-style {
      opacity: 0;
      translate: 0 -8px;
    }
  }
}

.topbar {
  flex: none;
  -webkit-user-select: none;
  user-select: none;
}
`;
}
