// The settings of the documentation site: the one file to change in a copy.
export default {
  /** The site's title, in the header and the browser's tab. */
  title: 'Essential Components',
  /** The address where the site is published, and its path there. */
  site: 'https://js-works.github.io',
  base: '/essential-components/docs',
  /** Where `npm run build` writes the site, relative to this folder. */
  outDir: '../../dist/docs',
  /**
   * The folder of the packages, relative to this folder: `<packages>/<kind>/<name>`, each package with a
   * `docs/index.mdx` a page of the site.
   */
  packages: '..',
  /** The order of the kinds in the sidebar (`universal`, …); the others after them, by name. */
  kinds: ['universal', 'mantine'],
};
