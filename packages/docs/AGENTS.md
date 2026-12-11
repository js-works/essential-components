# docs

`@local/docs`: the documentation site of the packages next to it (Starlight: Astro with its React and MDX
integrations). It finds the packages itself and combines their pages and API tables into one site, so a copy documents
exactly the packages it has. Optional: copied along only when a project wants the site; the pages stay in each
package's `docs/` either way. The rules of the root's `AGENTS.md` apply.

## Conventions

Read these general rules before changing anything here; they apply to this package:

@../ai/instructions/common/general.md
@../ai/instructions/common/typescript.md

## Layout

- A project of its own (its `package.json`, lock and `node_modules`), outside the workspaces (Astro brings its own
  Vite; `packages/*/*` does not match this folder, nor `tools/typedoc`).
- `docs.config.mjs`: the settings, the one file to change in a copy: `title`, `site`, `base`, `outDir`, `packages`
  (the folder of the packages, `<packages>/<kind>/<name>`), `kinds` (the order of the kinds in the sidebar).
- `scripts/packages.mjs`: the packages (`<packages>/<kind>/<name>` with a `package.json`, this folder left out), for
  the API script, the sidebar and the pages.
- `src/content/docs/index.mdx`: the home page, its list of packages generated (`src/components/PackageList.astro`:
  per kind a card per package, its page's title and description).
- `tools/typedoc/`: TypeDoc (its own `package.json`, lock and `node_modules`; installed by `npm run api`). TypeDoc 0.28
  needs TypeScript's JavaScript API, which TypeScript 7 does not have, and a peer dependency cannot differ from the
  workspace's TypeScript, so it gets its own TypeScript 6 there. The code is still checked by TypeScript 7.

## The pages

- Each package's in its `docs/` (`index.mdx` and what it imports, e.g. a live example as an Astro component), so they
  travel with a copy. The content loader (`src/content.config.ts`) takes this site's own pages and the packages': a
  package's `index.mdx` at `<kind>/<name>/`, its other pages (`form.mdx`) at `<kind>/<name>/form/`.
- The sidebar (`astro.config.mjs`): a group per kind (`universal` as "Universal", in the order of `kinds`), its entries
  the packages with a `docs/index.mdx`; a package with more pages a group of its own (its `index.mdx` first, labeled
  by its `sidebar.label`, then the others by their titles). Not Starlight's `autogenerate`: it only sees files below
  `src/content/docs/`.
- A page imports the site's components by `@docs/…` and the packages from their sources (`@local/<name>` by their
  `source` condition, like the demo page, set for every Vite environment by a plugin: Astro builds the pages in an
  environment of its own, which `resolve` and `ssr.resolve` do not reach, and would take a package's `dist/`). One
  React for the islands and the packages (`dedupe`).
- A React example that touches the DOM on load is an island with `client:only="react"`; one with its own styles
  (Mantine's) sits in a `not-content` element, out of reach of Starlight's content styles.
- Links between pages are absolute, with the base (`/essential-components/docs/universal/cockpit/`).
- A package's `README.md`: short (what it is, a quick start, what it needs), with a link to its page on the site.

## The API tables

`<ApiReference package="file-upload" elements={['FileUploadElement']} />` (`src/components/ApiReference.astro`,
`src/lib/api.ts`); `entries` for some of the entries, in that order, by their subpaths (`entries={['./form',
'./form/dates']}`). From two sources that `npm run api` (`scripts/api.mjs`) writes before `dev` and `build`:

- TypeDoc's JSON of the package's entries (every package with a `typedoc.json`, into `.generated/api/`): per entry
  (the package itself first, then `/react`, `/themes`, …; re-exports left out, also `export *` of another package:
  `externalPattern` marks those as external) its functions (the signature, what they throw), then its types (their
  properties as a table, with the TSDoc comments) and constants (with their type; an object's literal type only as
  `{ … }`), the references between them as links.
- The Custom Elements Manifest of a package with an element (`@custom-elements-manifest/analyzer`, a dev dependency
  of this site with its own TypeScript 5; the package's `custom-elements-manifest.config.mjs`): written into the
  package's own `.generated/custom-elements.json` (its `package.json`'s `customElements`, for the editors; the
  analyzer's `--outdir` is relative to the package, also an absolute one), copied to `.generated/cem/<name>/`. From
  the element class's JSDoc tags (`@customElement`, `@slot`, `@csspart`, `@event`) and its `observedAttributes`.
- With `elements` (the elements' types): first each element: its properties from its type, with the attribute of each
  (from the manifest of its class, `<Type>Base` by the packages' naming), its methods, its documented events (the
  class's `@event` tags; the analyzer also finds internal ones), slots and CSS parts. A Lit element's attributes come
  from its `properties` (the analyzer's `litelement`).

## Commands

- `npm run dev` (the API data, then the dev server: http://localhost:4321/essential-components/docs/), `npm run
  build` (into `outDir`), `npm run api`, `npm run preview`. The root's `npm run docs` and `build:pages` call them.
- `npx dprint fmt` (its own `dprint.json`, like the packages').

## Later

- Update TypeDoc as soon as possible: once a TypeDoc version runs with TypeScript 7, install it as a dev dependency of
  the packages and remove `tools/typedoc/` (its TypeScript 6 and the install step of `scripts/api.mjs`).
