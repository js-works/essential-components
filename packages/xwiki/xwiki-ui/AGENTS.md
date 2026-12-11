# xwiki-ui

UI for XWiki pages, built from the repository's components: XWiki's attachment manager
(`<xwiki-attachment-manager>`), the upload manager of `@local/upload-manager` bound to XWiki's REST API.

## Conventions

The general rules (`packages/ai`, always copied along with this package). Read them before changing anything
here; they apply to this package:

@../../ai/instructions/common/general.md
@../../ai/instructions/common/typescript.md
@../../ai/instructions/frontend/general.md
@../../ai/instructions/frontend/css.md
@../../ai/instructions/frontend/i18n.md
@../../ai/instructions/frontend/custom-elements.md

This repository's rules for it (see the root's `AGENTS.md`):

- Tier 2, for XWiki pages: custom elements without a framework (XWiki's pages have none), built from the tier-1
  package `upload-manager` (a dependency; a copy needs it too, with its own dependencies). No UI library, no i18n
  library (an `I18nAdapter`).
- The look: the upload manager's (the components' default themes). No theme of its own yet.

## Decisions

- Only the binding to XWiki: the REST service, the references, and a thin element with the attribute `page`. The
  manager itself (the table, the dropzone, the actions, its texts) is `@local/upload-manager`'s; see its `AGENTS.md`.
- Names: XWiki's word, attachments: `<xwiki-attachment-manager>`, `createXWikiAttachmentManagerClass()`,
  `XWikiAttachmentManager…`, `createRestAttachmentService()`; no texts of its own (the namespace `'uploadManager'` of
  the upload manager).
- The element (`createXWikiAttachmentManagerClass()`): a subclass of `createUploadManagerClass()` with the attribute
  `page` (an XWiki reference, `Space.Page`, `A.B.Page`, `wiki:Space.Page`; `''` the current page), reflected and
  observed; without a `service` of the app's, XWiki's REST API for `page` (the class config's `defaultService`:
  `createRestAttachmentService(reference)`, also exported). Its config is the upload manager's without
  `defaultService`.
  - Its requests go to the page's own server with the session cookie, writing ones with the page's CSRF token
    (`<html data-xwiki-form-token>`); the current page and wiki from `<html data-xwiki-rest-url data-xwiki-wiki>`.
  - An upload is a `PUT` with XMLHttpRequest (fetch cannot report the progress of an upload); a file with the name of
    an attachment becomes its next version.
  - The author: the name of the user's page (`XWiki.Admin` is "Admin", `authorNameOf`).
- The build: one ES module with everything in it (the upload manager, its components and React; minified,
  `process.env.NODE_ENV` set), so an XWiki page loads a single file, e.g. an attachment of a code page.

## Layout

- `src/main/index.ts`: the one entry.
- `src/main/api/xwiki-attachment-manager.ts`, `src/main/core/rest.ts` (the REST service, references, the author's
  name), `src/main/element/create-xwiki-attachment-manager-class.ts`.
- `src/test/`: the REST URLs and authors, the element (`page`, its REST request); `setup.ts`: jsdom polyfills.
- `src/demo/` + `index.html`: the demo (`npm run dev`): `xwiki-ui-demo.ts` (a light DOM custom element, registered by
  the page as `xwiki-ui-demo`; the root page shows it under Internals, "XWiki"), `<xwiki-attachment-manager>` with a
  made-up service set as its `service` (`fake-service.ts` and `utils.ts`, copies of the upload manager's demo), `i18n.ts`
  (i18next with MessageFormat 2 and the translations of all five namespaces; i18next only in the demo, a dev
  dependency), `ui/` (the design language), `demo.css` (the manager's height limited to `15rem`, about five rows, so its
  rows scroll).
- Commands: `npm run dev`, `npm run build`, `npm run typecheck`, `npm test`, `npm run format`.

## Todo

- What XWiki's own attachment manager has besides, not now (later on request): the versions of an attachment (its
  history), renaming or moving one, a large preview of images.
- Installing it in XWiki: a XAR with the built module as an attachment and a page that shows the manager (the old
  `xwiki/xwiki-attachment-manager` of the repository had one with Maven).
- XWiki's look (its Bootstrap based skin) as themes of the components inside, once the upload manager has its option
  `themes`.
- The language of an XWiki page as an `I18nAdapter` (XWiki's own translations, `<html lang>`).
