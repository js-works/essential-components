import { relative } from 'node:path';
import { docsSchema } from '@astrojs/starlight/schema';
import { glob } from 'astro/loaders';

import { home, packagesDir } from '../scripts/packages.mjs';
import { defineCollection } from 'astro:content';

// This site's own pages, relative to the folder of the packages (`docs/src/content/docs`).
const own = `${relative(packagesDir, home)}/src/content/docs`;

// The pages: the site's own (`src/content/docs/`) and every package's (`<packages>/<kind>/<name>/docs/`, so they travel
// with a copy), a package's `index.mdx` at `<kind>/<name>/`, its other pages (`form.mdx`) at `<kind>/<name>/form/`.
const docs = defineCollection({
  loader: glob({
    base: packagesDir,
    pattern: [`${own}/**/*.{md,mdx}`, '*/*/docs/**/*.{md,mdx}'],
    generateId: ({ entry }) =>
      (entry.startsWith(`${own}/`)
        ? entry.slice(own.length + 1)
        : entry.replace(/^([^/]+)\/([^/]+)\/docs\//, '$1/$2/'))
        .replace(/\.mdx?$/, '')
        .replace(/(^|\/)index$/, '') || 'index',
  }),
  schema: docsSchema(),
});

export const collections = { docs };
