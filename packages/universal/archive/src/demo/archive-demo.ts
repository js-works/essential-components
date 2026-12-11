import type { ArchiveData, ArchiveEntry } from '../main/index.js';
import { createGzip, createTar, createZip } from '../main/index.js';

export { ArchiveDemo };

// The formats of the demo: the file's extension and how it is made.
const FORMATS = constant(
  {
    zip: { label: 'ZIP', extension: 'zip', create: (entries: readonly ArchiveEntry[]) => createZip(entries) },
    'zip-store': {
      label: 'ZIP, stored (no compression)',
      extension: 'zip',
      create: (entries: readonly ArchiveEntry[]) => createZip(entries, { compression: 'store' }),
    },
    tgz: {
      label: 'TAR.GZ',
      extension: 'tar.gz',
      create: (entries: readonly ArchiveEntry[]) => createTar(entries, { gzip: true }),
    },
    tar: { label: 'TAR', extension: 'tar', create: (entries: readonly ArchiveEntry[]) => createTar(entries) },
    // gzip holds one file: the first one.
    gz: {
      label: 'GZ (the first file only)',
      extension: 'gz',
      create: (entries: readonly ArchiveEntry[]) => createGzip(entries[0]?.data ?? ''),
    },
  } as const,
);

type Format = keyof typeof FORMATS;

// The whole demo of the archives, as a light DOM custom element without attributes, so a page can show it alone
// (index.html) or together with the demos of other components. Exported and not registered: the page registers it
// under a tag name of its choice. The global switches (color scheme) belong to the page.
class ArchiveDemo extends HTMLElement {
  #rendered = false;

  connectedCallback(): void {
    if (!this.#rendered) {
      this.#rendered = true;
      this.#render();
    }
  }

  #render(): void {
    this.innerHTML = `
  <div class="ui-stack">
    <h2 class="ui-heading">Archive</h2>
    <p class="ui-note">
      A ZIP, a TAR (also gzipped) or a gzipped file, made in the browser without dependencies: choose files (or take the
      sample files), the archive downloads.
    </p>
    <form class="ui-toolbar" data-form>
      <label class="ui-field">Format
        <select class="ui-select" name="format">
          ${Object.entries(FORMATS).map(([value, { label }]) => `<option value="${value}">${label}</option>`).join('')}
        </select>
      </label>
      <label class="ui-field">Files
        <input type="file" name="files" multiple>
      </label>
      <button class="ui-button ui-button--primary" type="submit" name="chosen" disabled>Download</button>
      <button class="ui-button" type="submit" name="sample">Download the sample files</button>
    </form>
    <p class="ui-note" data-result role="status"></p>
  </div>
    `;

    const form = this.querySelector<HTMLFormElement>('[data-form]');
    const result = this.querySelector<HTMLElement>('[data-result]');
    const files = form?.querySelector<HTMLInputElement>('input[name="files"]');
    const chosen = form?.querySelector<HTMLButtonElement>('button[name="chosen"]');

    if (
      form === null || result === null || files === null || files === undefined || chosen === null
      || chosen === undefined
    ) {
      return;
    }

    files.addEventListener('change', () => {
      chosen.disabled = (files.files?.length ?? 0) === 0;
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const value = new FormData(form).get('format');
      const format = (Object.keys(FORMATS) as Format[]).find((key) => key === value) ?? 'zip';
      const sample = event.submitter instanceof HTMLButtonElement && event.submitter.name === 'sample';
      const entries = sample
        ? sampleEntries()
        : [...(files.files ?? [])].map((file) => ({ name: file.name, data: file }));

      void download(entries, format, sample ? 'sample' : 'files', result);
    });
  }
}

async function download(
  entries: readonly ArchiveEntry[],
  format: Format,
  base: string,
  result: HTMLElement,
): Promise<void> {
  const started = performance.now();
  const { create, extension } = FORMATS[format];
  const name = `${base}.${extension}`;

  try {
    const archive = await create(entries);
    const size = (format === 'gz' ? entries.slice(0, 1) : entries).reduce((sum, entry) => sum + sizeOf(entry.data), 0);
    const link = document.createElement('a');

    link.href = URL.createObjectURL(archive);
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    result.textContent = `${format === 'gz' ? 1 : entries.length} files, ${formatSize(size)} → ${
      formatSize(archive.size)
    } (${name}, ${Math.round(performance.now() - started)} ms)`;
  } catch (error) {
    result.textContent = `Failed: ${error instanceof Error ? error.message : String(error)}`;
  }
}

// A text that compresses well, a folder, a name with umlauts, and bytes that do not compress.
function sampleEntries(): ArchiveEntry[] {
  return [
    { name: 'readme.txt', data: 'An archive made in the browser.\n'.repeat(100) },
    { name: 'notes/Übersicht.md', data: '# Übersicht\n\nGrüße aus dem Browser.\n' },
    { name: 'random.bin', data: crypto.getRandomValues(new Uint8Array(2048)) },
  ];
}

function sizeOf(data: ArchiveData): number {
  if (typeof data === 'string') {
    return new TextEncoder().encode(data).length;
  }

  return data instanceof Blob ? data.size : data.byteLength;
}

function formatSize(bytes: number): string {
  return `${new Intl.NumberFormat('en-US').format(bytes)} bytes`;
}

// Freezes a constant of the demo deeply (the `constant` of the conventions; the library has no constant of its own).
function constant<T>(value: T): T {
  if (typeof value === 'object' && value !== null) {
    Object.values(value).forEach(constant);
    Object.freeze(value);
  }

  return value;
}
