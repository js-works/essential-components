// The Custom Elements Manifest of the elements (their attributes from Lit's `properties`, and their slots and events
// from their classes' JSDoc tags), into `.generated/custom-elements.json` (`package.json`'s `customElements`), for
// the editors and the documentation site's API tables (`packages/docs`).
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
