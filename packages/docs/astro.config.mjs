import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import { defaultClientConditions, defaultServerConditions } from 'vite';

import config from './docs.config.mjs';
import { packages } from './scripts/packages.mjs';

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));

// The documentation site of the packages next to it: their pages (`<packages>/<kind>/<name>/docs/`, see
// `src/content.config.ts`) and API tables, combined. The settings in `docs.config.mjs`.
export default defineConfig({
  site: config.site,
  base: config.base,
  outDir: config.outDir,
  integrations: [
    starlight({ title: config.title, sidebar: sidebar() }),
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

// One group per kind of package (`universal` as "Universal"), in the order of the config's `kinds`, then the others
// by name; a kind without a package with pages has none.
function sidebar() {
  const documented = packages().filter((pkg) => existsSync(`${pkg.dir}/docs/index.mdx`));
  const rank = (kind) => (config.kinds.includes(kind) ? config.kinds.indexOf(kind) : config.kinds.length);
  const kinds = [...new Set(documented.map((pkg) => pkg.kind))].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));

  return kinds.map((kind) => ({
    label: kind[0].toUpperCase() + kind.slice(1),
    items: documented.filter((pkg) => pkg.kind === kind).map(packagePages),
  }));
}

// The pages of a package: its slug (`universal/date-picker`); with more pages (`docs/form.mdx`, …) a group of its
// own: its `index.mdx` first, then the others by their titles. Not Starlight's `autogenerate`: it goes by the file's
// path below `src/content/docs/`, and these pages are files of the packages.
function packagePages({ kind, name, dir }) {
  const docs = `${dir}/docs`;
  const others = readdirSync(docs).filter((file) => file.endsWith('.mdx') && file !== 'index.mdx');

  if (others.length === 0) {
    return `${kind}/${name}`;
  }

  const index = frontmatterOf(`${docs}/index.mdx`);
  const pages = others
    .map((file) => ({ label: frontmatterOf(`${docs}/${file}`).label, slug: `${kind}/${name}/${file.slice(0, -4)}` }))
    .sort((a, b) => a.label.localeCompare(b.label));

  return { label: index.title, items: [{ label: index.label, slug: `${kind}/${name}` }, ...pages] };
}

// A page's `title` and its label in the sidebar (`sidebar.label`, else the title), from its frontmatter.
function frontmatterOf(file) {
  const text = readFileSync(file, 'utf8');
  const title = text.match(/^title: (.+)$/m)?.[1] ?? '';

  return { title, label: text.match(/^ {2}label: (.+)$/m)?.[1] ?? title };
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
