# xwiki-ui

UI for XWiki pages, built from the repository's components: the attachment manager (`<xwiki-attachment-manager>`).

## Conventions

The general rules (`packages/ai`, always copied along with this package):

@../../ai/instructions/common/general.md
@../../ai/instructions/common/typescript.md
@../../ai/instructions/frontend/general.md
@../../ai/instructions/frontend/css.md
@../../ai/instructions/frontend/i18n.md
@../../ai/instructions/frontend/custom-elements.md

This repository's rules for it (see the root's `CLAUDE.md`):

- Tier 2, for XWiki pages: custom elements without a framework (XWiki's pages have none), built from the tier-1
  packages `data-table`, `file-upload`, `dialogs` and `toasts` (dependencies; a copy needs them too, with their
  `date-picker`). No UI library, no i18n library (an `I18nAdapter`, the same one for every component inside).
- The look: the tier-1 packages' default themes (the design language). No theme of its own yet.

## Decisions

- A package for XWiki, not a component of `file-upload`: the paging, sorting and filtering are the data table's, and
  what is XWiki's (its REST API, the columns of an attachment) has no place in a universal package.
- One name per component (`frontend/general.md`): the attachment manager is `xwiki-attachment-manager` in every form:
  the tag `<xwiki-attachment-manager>`, `createXWikiAttachmentManagerClass()`, the types
  `XWikiAttachmentManager…`, the i18n namespace `'xwikiAttachmentManager'`, the translations in
  `locales/xwiki-attachment-manager/<language>.json` (a folder per component: the package will have more).
- The data: `XWikiAttachmentService` (`list`, `upload`, `delete`), so the element does not depend on where the data
  comes from. The default is XWiki's REST API for the attribute `page` (`createRestAttachmentService(reference)`,
  also exported); a demo or a test sets the property `service`.
  - The REST API gives all attachments of a page at once: the search, the filters, the sort and the paging are in
    memory (`localPage` of the data table), every load asks XWiki again (the list may have changed).
  - Its requests go to the page's own server with the session cookie, writing ones with the page's CSRF token
    (`<html data-xwiki-form-token>`); the current page and wiki from `<html data-xwiki-rest-url data-xwiki-wiki>`.
  - An upload is a `PUT` with XMLHttpRequest (fetch cannot report the progress of an upload); a file with the name of
    an attachment becomes its next version.
- The element: attributes `page` (an XWiki reference, `Space.Page`, `A.B.Page`, `wiki:Space.Page`; `''` the current
  page) and `heading` (the table's title; `''` none), reflected to properties; the property `service`; `reload()`.
  A change of any of them sets the table up again (its first page). It loads only while on the page.
- Inside its shadow root: the data table, registered as an internal element (`internal-xwiki-attachment-manager-table-<n>`),
  searchable, reloadable, with the total. The file upload likewise (`internal-xwiki-attachment-manager-upload-<n>`).
  Both, and the dialogs and toasts controllers (the DOM adapters; toasts bottom right), once per class, when its first
  element is created; all with the class config's `i18n`.
- The table: Name (a download link), Type (the extension in capitals), Size, Date, Posted by (the user's page name:
  `XWiki.Admin` is "Admin"), Version; sorted by name. The search: name, type and author. Filters: name and author
  (text), size (small < 100 kB, medium < 1 MB, large; several at once), date (a range). The size classes' labels are
  in the language the table was set up in.
- The actions: "Upload" (primary) opens a drawer with the file upload (several files, previews): each file goes to the
  service at once, the table loads again after each; "Done" closes it (running uploads are canceled), then a toast
  with the number uploaded. Per row download and delete (icons in the row); "Delete" for the selected rows. Delete asks
  first (critical, the names listed when several), in a scope (the dialog stays until the files are deleted), then a
  toast: deleted, or the error's message.
- The build: one ES module with everything in it (React and the components; minified, `process.env.NODE_ENV` set), so
  an XWiki page loads a single file, e.g. an attachment of a code page.

## Layout

- `src/main/api/`: the types (`attachment-manager.ts`, `texts.ts`, `i18n.ts` a verbatim copy of `frontend/i18n.md`).
- `src/main/core/`: `rest.ts` (the REST service, references), `attachments.ts` (the rows, the size classes, the page of
  a query), `texts.ts` (the localizer), `utils.ts` (`constant`).
- `src/main/element/`: the factory, the element (`attachment-manager-element-base.ts`), the icons (Tabler), the internal
  tags.
- `src/main/texts/attachment-manager-en.ts`: the English texts, the master of `locales/xwiki-attachment-manager/`.
- `src/test/`: the REST URLs, the rows and queries, the texts against the master, the element in jsdom (with a made-up
  service).
- `src/demo/` + `index.html`: the demo (`npm run dev`): `xwiki-ui-demo.ts` (a light DOM custom element, registered by
  the page as `xwiki-ui-demo`; the root page shows it under Internals, "XWiki"), `fake-service.ts` (120 made-up
  attachments, the server's behavior switchable: works, slow, fails), `i18n.ts` (i18next with MessageFormat 2 and the
  translations of all five namespaces; i18next only in the demo, a dev dependency), `ui/` (the design language).
- Commands: `npm run dev`, `npm run build`, `npm run typecheck`, `npm test`, `npm run format`.

## Todo

- Installing it in XWiki: a XAR with the built module as an attachment and a page that shows the manager (the old
  `xwiki/xwiki-attachment-manager` of the repository had one with Maven).
- XWiki's look (its Bootstrap based skin) as themes of the components inside.
- The language of an XWiki page as an `I18nAdapter` (XWiki's own translations, `<html lang>`).
