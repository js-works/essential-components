# archive

Archives made in the browser, without dependencies: `createZip()`, `createTar()` (also gzipped) and `createGzip()`, each
giving a `Blob`. The browser compresses (`CompressionStream`); the ZIP's records and CRC-32 and the TAR's headers are
ours.

## Conventions

The general rules (`packages/ai`, always copied along with this package). Read them before changing anything
here; they apply to this package:

@../../ai/instructions/common/general.md
@../../ai/instructions/common/typescript.md
@../../ai/instructions/frontend/general.md

This repository's rules for it (see the root's `AGENTS.md`):

- Tier 1 (for any stack), vanilla, no UI and no texts (so no theme and no i18n). A helper package: named after what it
  makes (archives), its functions after the formats (`createZip()`).
- No runtime dependencies.

## Decisions

- One package for the three formats: they are small, used together (the upload manager offers each), and share their
  entries and the handling of the data. Not "compress": a TAR and a stored ZIP compress nothing.
- The API: `createZip(entries, options?)`, `createTar(entries, options?)`, `createGzip(data)`, each a
  `Promise<Blob>`, and the types (`src/main/api/archive.ts`): `ArchiveEntry` (`name`, `data`, `date?`; the same for
  both archives), `ArchiveData` (`Blob` (a `File` too), `ArrayBuffer`, `Uint8Array`, `string` as UTF-8), `ZipOptions`
  (`compression?`), `ZipCompression` (`'auto'` by default: deflate only what gets smaller, a PDF or a JPEG is stored;
  `'deflate'`; `'store'`), `TarOptions` (`gzip?`, `false` by default).
  - The entries of an archive may be an `AsyncIterable`: each file is loaded only when it is packed (e.g. fetched from
    its URL).
  - No reader: no app needs one. The tests have their own (`src/test/read-zip.ts`, `read-tar.ts`).
- The data (`core/data.ts`): a `Blob` is recognized as what is not an `ArrayBuffer`, a view or a string, so one of
  another realm (an iframe, a worker; `fetch` in jsdom) works too: it is read by `arrayBuffer()` (a `Blob` or a
  `Response` of this realm would take it for a text, "[object Blob]"); one of this realm goes into a TAR as it
  is. The compression gets the bytes (a `Response` of them makes the stream: jsdom's `Blob` has no `stream()`, and a
  `Response` may take a `Blob` of another realm for a text).
- ZIP (`application/zip`; PKWARE's APPNOTE): a local header per file, the central directory, its end record; version
  2.0; the names in UTF-8 (flag bit 11); the date and time of MS-DOS (local time, 1980 to 2107, clamped; seconds in
  steps of two); no extra fields, comments, encryption or data descriptors (the sizes are known before the data). No
  ZIP64: past 65,535 files or 4 GB a `RangeError`. CRC-32 by a table of the 256 byte values (`core/crc32.ts`): a
  `Uint32Array`, not `constant(…)` (a typed array with elements cannot be frozen); never written after it is built.
- TAR (`application/x-tar`, gzipped `application/gzip`): POSIX ustar, a header of 512 bytes per file (the mode `0644`,
  owner and group `0`, the date in seconds), the content filled up to the next block, two empty blocks at the end;
  only files (a tar tool makes the folders from the paths). A name longer than 100 bytes or not in printable ASCII
  gets a pax extended header before it (`path=`, UTF-8, any length); the ustar header then has the name with `_` for
  the other characters. A file of 8 GB or more: a `RangeError`. The files' `Blob`s are put in as they are (not read).
- GZ (`application/gzip`): one file, by the browser (`CompressionStream('gzip')`); no name in it (the `.gz`'s name
  tells it). `createTar()` with `gzip` uses it.
- An empty name: a `RangeError`. Everything stays in memory until the `Blob` is made.
- Checked with `unzip -t` (deflated and stored files, a UTF-8 name in a folder, the date), GNU tar and bsdtar (`-tvf`,
  `-tzvf`, an extract: a UTF-8 name, a name of 168 bytes, the date).

## Layout

- `src/main/index.ts`: the one entry (`createZip`, `createTar`, `createGzip` and the types, flat).
- `src/main/api/archive.ts`: the types. `src/main/core/`: `create-zip.ts`, `crc32.ts`, `dos-date-time.ts`,
  `create-tar.ts`, `create-gzip.ts`, `data.ts` (the data's bytes or `Blob`, the compression stream).
- `src/test/`: `core/` (the CRC's check value, the DOS date, `createZip`: every kind of data, UTF-8 names, the
  compression modes, the date, an async iterable, an empty ZIP, an empty name; `createTar`: the same with pax names and
  gzip; `createGzip`), `read-zip.ts` and `read-tar.ts` (read an archive back like the tools: the signatures or the
  magic, the headers, the sizes, the CRC or the checksum, a pax path; unpack with `DecompressionStream`). In Node (no
  DOM needed).
- `src/demo/` + `index.html`: the demo (`npm run dev`): `archive-demo.ts` (a light DOM custom element, registered by
  the page as `archive-demo`; the root page shows it under Internals, "Data"): the format (ZIP, ZIP stored, TAR.GZ,
  TAR, GZ of the first file), chosen files or sample files, the archive downloaded, its size and time; `ui/` (the
  design language).
- `docs/`: its page of the documentation site (`index.mdx`, see `packages/docs/AGENTS.md`), with a live example
  (`archive-example.astro`: the sample files in each format) and the API table (`typedoc.json`). `README.md`: short, a
  link to the page.
- Commands: `npm run dev`, `npm run build`, `npm run typecheck`, `npm test`, `npm run format`.
- `npm run loc`: the lines of code per part (`scripts/loc.ts`, with `sloc`; checked by `tsconfig.scripts.json`);
  `npm run loc:files`: per file.
