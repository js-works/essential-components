import type { ThemeValues } from './index.js';

export { contentStyles };

// The cockpit's CSS: the main area: the open app.
function contentStyles(v: ThemeValues): string {
  return /* css */ `
/* Main: the open app, nothing else. */

.main {
  position: relative;
  min-width: 0;
  min-height: 0;
  padding: ${v.contentPadding};
  overflow: auto;
  overscroll-behavior: none;

  /* Less in the topbars and beside the rail: the app has more room there. A plain value
     (not the theme's): the theme's contentPadding counts only beside the expanded sidebar. */
  .mount[data-layout='topbar'] &,
  .frame[data-rail] & {
    padding: 12px 16px;
  }

  /* A phone's layout: \`PHONE_PADDING\` all round; in the phone's top bar none on top when the app's header is the
     bar (it reaches over the sides itself). */
  .mount:is([data-layout='bottom'], [data-layout='phone-top']) & {
    padding: 12px;
  }

  .mount[data-layout='phone-top'] &[data-app-header] {
    padding-top: 0;
  }
}

/* An app that is not open is hidden, even if its own CSS sets a display (an outer rule would win over a normal one). */
::slotted([hidden]) {
  display: none !important;
}
`;
}
