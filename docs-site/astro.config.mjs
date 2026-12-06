import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import { defaultClientConditions, defaultServerConditions } from 'vite';

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));

// The documentation site of the packages: the pages are the packages' own (`packages/<kind>/<name>/docs/`, see
// `src/content.config.ts`), published with the demo page under `/essential-components/docs/`.
export default defineConfig({
  site: 'https://js-works.github.io',
  base: '/essential-components/docs',
  outDir: '../dist/docs',
  integrations: [
    starlight({
      title: 'Essential Components',
      sidebar: [
        { label: 'Universal', items: packagePages('universal') },
        { label: 'Mantine', items: packagePages('mantine') },
      ],
    }),
    react(),
    mdx(),
  ],
  vite: {
    resolve: {
      // The site's components in the packages' pages.
      alias: { '@docs': path('./src/components') },
      // One React for the site's islands and the packages' React code.
      dedupe: ['react', 'react-dom'],
    },
    plugins: [sourceCondition()],
    build: { target: 'es2024', cssTarget: 'esnext' },
  },
});

// The pages of a folder of packages (`universal`): every package with a `docs/index.mdx`, by its slug
// (`universal/date-picker`). Not Starlight's `autogenerate`: it goes by the file's path below `src/content/docs/`, and
// these pages are files of the packages.
function packagePages(kind) {
  const dir = path(`../packages/${kind}`);

  return readdirSync(dir)
    .filter((name) => existsSync(`${dir}/${name}/docs/index.mdx`))
    .sort()
    .map((name) => `${kind}/${name}`);
}

// The packages (`@local/…`, the workspace's links in the root's `node_modules`) from their sources, like the demo page:
// the `source` condition in every environment of Vite (Astro builds the pages in one of its own, which neither
// `resolve` nor `ssr.resolve` reaches).
function sourceCondition() {
  return {
    name: 'source-condition',
    configEnvironment: (name) => ({
      resolve: {
        conditions: ['source', ...(name === 'client' ? defaultClientConditions : defaultServerConditions)],
        externalConditions: ['source'],
      },
    }),
  };
}
