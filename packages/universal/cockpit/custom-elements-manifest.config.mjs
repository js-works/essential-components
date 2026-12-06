// The Custom Elements Manifest of the elements (their attributes from Lit's `properties`, and their slots and events
// from their classes' JSDoc tags), for the documentation site's API tables (`docs-site/scripts/api.mjs`).
export default {
  globs: [
    'src/main/element/cockpit-element-base.ts',
    'src/main/element/app-frame-element-base.ts',
    'src/main/login/login-element-base.ts',
    'src/main/nav-tree/nav-tree-element-base.ts',
    'src/main/status-view/status-view-element-base.ts',
    'src/main/system-banner/system-banner-element-base.ts',
  ],
  litelement: true,
};
