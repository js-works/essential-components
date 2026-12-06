import { docsSchema } from '@astrojs/starlight/schema';
import { glob } from 'astro/loaders';

import { defineCollection } from 'astro:content';

// The pages: the site's own (`src/content/docs/`) and every package's (`packages/<kind>/<name>/docs/`, so they travel
// with a copy), a package's `index.mdx` at `<kind>/<name>/`.
const docs = defineCollection({
  loader: glob({
    base: '..',
    pattern: ['docs-site/src/content/docs/**/*.{md,mdx}', 'packages/*/*/docs/**/*.{md,mdx}'],
    generateId: ({ entry }) =>
      entry
        .replace(/^docs-site\/src\/content\/docs\//, '')
        .replace(/^packages\/([^/]+)\/([^/]+)\/docs\//, '$1/$2/')
        .replace(/\.mdx?$/, '')
        .replace(/(^|\/)index$/, '') || 'index',
  }),
  schema: docsSchema(),
});

export const collections = { docs };
