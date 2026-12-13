import { describe, expect, it, vi } from 'vitest';

import { createFileUploadTheme } from '@local/ui-elements/file-upload/themes';

import type { UploadedFile, UploadManagerElement, UploadService } from '../../main/index.js';
import { createUploadManagerClass } from '../../main/index.js';

const TAG = 'test-upload-manager';

customElements.define(TAG, class extends createUploadManagerClass() {});

const file = (name: string): UploadedFile => ({
  name,
  size: 2048,
  author: 'Admin',
  date: new Date(2026, 0, 2, 12),
  url: `https://example.com/${name}`,
});

function service(names: readonly string[]): UploadService {
  return {
    list: vi.fn(() => Promise.resolve(names.map(file))),
    upload: vi.fn(() => Promise.resolve()),
    delete: vi.fn(() => Promise.resolve()),
  };
}

// Everything inside the manager's shadow root and its table's.
const textOf = (manager: UploadManagerElement) => {
  const table = manager.shadowRoot?.querySelector('[data-data-table-host]');

  return `${table?.shadowRoot?.textContent ?? ''}${table?.textContent ?? ''}`;
};

describe('the upload manager', () => {
  it('lists the files of its service, with their size and author', async () => {
    const manager = document.createElement(TAG) as UploadManagerElement;
    const files = service(['b.pdf', 'a.pdf']);

    manager.service = files;
    document.body.append(manager);

    await vi.waitFor(() => expect(textOf(manager)).toContain('a.pdf'));
    expect(textOf(manager)).toContain('b.pdf');
    expect(textOf(manager)).toContain('2 kB');
    expect(textOf(manager)).toContain('Admin');
  });

  it('is compact: 25 rows a page, the pager in the toolbar', async () => {
    const manager = document.createElement(TAG) as UploadManagerElement;

    manager.service = service(Array.from({ length: 30 }, (_, index) => `file-${String(index).padStart(2, '0')}.pdf`));
    document.body.append(manager);

    await vi.waitFor(() => expect(textOf(manager)).toContain('1-25 of 30'));
    expect(textOf(manager)).toContain('file-24.pdf');
    expect(textOf(manager)).not.toContain('file-25.pdf');
    expect(manager.shadowRoot?.querySelector('.data-table__toolbar-pager')).not.toBeNull();
    expect(manager.shadowRoot?.querySelector('.data-table__footer')).toBeNull();
    manager.remove();
  });

  it('asks the class config\'s defaultService while the app sets no service, again on an observed attribute', async () => {
    const files = service(['default.pdf']);
    const defaultService = vi.fn((_element: UploadManagerElement) => files);
    const tag = 'test-upload-manager-default';

    customElements.define(
      tag,
      class extends createUploadManagerClass({ defaultService }) {
        static readonly observedAttributes = ['heading', 'place'];
      },
    );

    const manager = document.createElement(tag) as UploadManagerElement;

    document.body.append(manager);
    await vi.waitFor(() => expect(textOf(manager)).toContain('default.pdf'));
    expect(defaultService).toHaveBeenCalledWith(manager);

    manager.setAttribute('place', 'other');
    expect(defaultService).toHaveBeenCalledTimes(2);

    manager.service = service(['own.pdf']);
    await vi.waitFor(() => expect(textOf(manager)).toContain('own.pdf'));
    expect(defaultService).toHaveBeenCalledTimes(2);
    manager.remove();
  });

  it('downloads the selected files as one ZIP, each fetched from its URL', async () => {
    const { manager, saved, zips, fetch, restore } = await mountForDownload(['a.pdf', 'b.pdf']);
    const table = manager.shadowRoot?.querySelector<HTMLElement>('[data-data-table-host]');

    table?.querySelector<HTMLInputElement>('input[aria-label="Select all rows"]')?.click();
    await chooseDownload(manager, 'Selected files as ZIP');

    await vi.waitFor(() => expect(saved).toEqual(['download.zip']));
    expect(fetch.mock.calls.map(([url]) => url)).toEqual(['https://example.com/a.pdf', 'https://example.com/b.pdf']);
    expect(zips[0]?.type).toBe('application/zip');
    expect(await zips[0]?.text()).toContain('content of https://example.com/b.pdf');
    restore();
    manager.remove();
  });

  it('downloads all files of the service as one ZIP from the menu of the bar', async () => {
    const { manager, saved, fetch, restore } = await mountForDownload(['a.pdf', 'b.pdf', 'c.pdf']);

    await chooseDownload(manager, 'All files as ZIP');

    await vi.waitFor(() => expect(saved).toEqual(['download.zip']));
    expect(fetch).toHaveBeenCalledTimes(3);
    restore();
    manager.remove();
  });

  it('downloads a single selected file as it is from the menu, the archives too', async () => {
    const { manager, saved, fetch, restore } = await mountForDownload(['a.pdf', 'b.pdf']);
    const table = manager.shadowRoot?.querySelector<HTMLElement>('[data-data-table-host]');

    table?.querySelector<HTMLInputElement>('input[aria-label="Select all rows"]')?.click();
    await chooseDownload(manager, 'Selected files as ZIP');
    await vi.waitFor(() => expect(saved).toEqual(['download.zip']));

    // Two selected: no "Selected file"; one selected: it is there.
    [...(table?.querySelectorAll('button') ?? [])].find((each) => each.textContent === 'Download')?.click();
    await vi.waitFor(() => expect(menuLabels(manager)).toContain('Selected files as ZIP'));
    expect(menuLabels(manager)).not.toContain('Selected file');
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    // The rows sorted by name: b.pdf's box is the second.
    table?.querySelectorAll<HTMLInputElement>('input[aria-label="Deselect row"]')[1]?.click();
    await chooseDownload(manager, 'Selected file');

    await vi.waitFor(() => expect(saved).toEqual(['download.zip', 'a.pdf']));
    [...(table?.querySelectorAll('button') ?? [])].find((each) => each.textContent === 'Download')?.click();
    await vi.waitFor(() => expect(menuLabels(manager)).toContain('Selected file as ZIP'));
    expect(menuLabels(manager)).not.toContain('Selected files as ZIP');
    expect(fetch).toHaveBeenCalledTimes(2);
    restore();
    manager.remove();
  });

  it('downloads a single selected file gzipped', async () => {
    const { manager, saved, zips, restore } = await mountForDownload(['a.pdf']);
    const table = manager.shadowRoot?.querySelector<HTMLElement>('[data-data-table-host]');

    table?.querySelector<HTMLInputElement>('input[aria-label="Select all rows"]')?.click();
    await chooseDownload(manager, 'Selected file as GZ');

    await vi.waitFor(() => expect(saved).toEqual(['a.pdf.gz']));
    [...(table?.querySelectorAll('button') ?? [])].find((each) => each.textContent === 'Download')?.click();
    await vi.waitFor(() =>
      expect(menuEntries(manager)).toEqual([
        'Selected file',
        'Selected file as GZ',
        '—',
        'Selected file as ZIP',
        'Selected file as TAR.GZ',
        '—',
        'All files as ZIP',
        'All files as TAR.GZ',
      ])
    );

    // jsdom's `Blob` has no `stream()`: a `Response` makes it.
    const unpacked = new Response(
      new Response(await zips[0]?.arrayBuffer()).body?.pipeThrough(new DecompressionStream('gzip')),
    );

    expect(await unpacked.text()).toBe('content of https://example.com/a.pdf');
    restore();
    manager.remove();
  });

  it('has the formats in the download submenu of the context menu of a row', async () => {
    const { manager, saved, restore } = await mountForDownload(['a.pdf', 'b.pdf']);
    const table = manager.shadowRoot?.querySelector<HTMLElement>('[data-data-table-host]');
    const cell = [...(table?.querySelectorAll('a') ?? [])].find((link) => link.textContent === 'a.pdf')?.parentElement;

    cell?.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(menuLabels(manager)).toContain('Download'));

    const submenu = [...(table?.querySelectorAll('[role="menuitem"][aria-haspopup]') ?? [])].find((item) =>
      item.textContent?.includes('Download')
    );

    submenu?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await vi.waitFor(() => expect(menuLabels(manager)).toContain('Selected file as GZ'));
    expect(menuLabels(manager)).toContain('Selected file as ZIP');
    expect(menuLabels(manager)).toContain('All files as ZIP');
    // The row's own "Download" is there: no "Selected file" in the submenu.
    expect(menuLabels(manager)).not.toContain('Selected file');

    [...(table?.querySelectorAll('[role="menuitem"]') ?? [])]
      .find((item) => item.textContent === 'Selected file as GZ')
      ?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await vi.waitFor(() => expect(saved).toEqual(['a.pdf.gz']));
    restore();
    manager.remove();
  });

  it('downloads the files as a gzipped TAR, also a single selected one', async () => {
    const { manager, saved, zips, restore } = await mountForDownload(['a.pdf']);
    const table = manager.shadowRoot?.querySelector<HTMLElement>('[data-data-table-host]');

    table?.querySelector<HTMLInputElement>('input[aria-label="Select all rows"]')?.click();
    await chooseDownload(manager, 'Selected file as TAR.GZ');

    await vi.waitFor(() => expect(saved).toEqual(['download.tar.gz']));
    expect(zips[0]?.type).toBe('application/gzip');
    restore();
    manager.remove();
  });

  it('downloads all files of the service also from the selection bar, whatever is selected', async () => {
    const { manager, saved, fetch, restore } = await mountForDownload(['a.pdf', 'b.pdf', 'c.pdf']);
    const table = manager.shadowRoot?.querySelector<HTMLElement>('[data-data-table-host]');

    table?.querySelector<HTMLInputElement>('input[aria-label="Select row"]')?.click();
    await chooseDownload(manager, 'All files as TAR.GZ');

    await vi.waitFor(() => expect(saved).toEqual(['download.tar.gz']));
    expect(fetch).toHaveBeenCalledTimes(3);
    restore();
    manager.remove();
  });

  it('tells when a file of the ZIP cannot be fetched, and saves nothing', async () => {
    const { manager, saved, restore } = await mountForDownload(['a.pdf', 'missing.pdf']);

    await chooseDownload(manager, 'All files as ZIP');

    await vi.waitFor(() => expect(document.body.textContent).toContain('Could not download: missing.pdf: 404'));
    expect(saved).toEqual([]);
    restore();
    manager.remove();
  });

  it('uploads a file dropped on its dropzone to the service, and loads the table again', async () => {
    const manager = document.createElement(TAG) as UploadManagerElement;
    const files = service(['a.pdf']);

    manager.service = files;
    document.body.append(manager);
    await vi.waitFor(() => expect(textOf(manager)).toContain('a.pdf'));

    // The file upload: the child with a shadow root of its own (the table is light DOM).
    const upload = [...(manager.shadowRoot?.children ?? [])].find((child) => child.shadowRoot !== null);
    const dropzone = upload?.shadowRoot?.querySelector<HTMLElement>('[part="dropzone"]');
    const drop = new Event('drop', { bubbles: true, cancelable: true });

    Object.defineProperty(drop, 'dataTransfer', { value: { files: [new File(['x'], 'new.txt')] } });
    dropzone?.dispatchEvent(drop);

    await vi.waitFor(() =>
      expect(files.upload).toHaveBeenCalledWith(expect.objectContaining({ file: expect.any(File) }))
    );
    await vi.waitFor(() => expect(files.list).toHaveBeenCalledTimes(2));
    manager.remove();
  });

  it('staged inline: keeps the uploaded files until "Add files" commits them, or "Discard" discards them', async () => {
    const files = stagedService(['a.pdf']);
    const manager = document.createElement(TAG) as UploadManagerElement;

    manager.uploadMode = 'staged';
    manager.service = files;
    document.body.append(manager);
    await vi.waitFor(() => expect(textOf(manager)).toContain('a.pdf'));

    const staged = manager.shadowRoot?.querySelector<HTMLElement>('.upload-manager__staged');

    expect(staged?.hidden).toBe(true);
    dropFile(manager, 'new.txt');
    await vi.waitFor(() => expect(staged?.textContent).toContain('Add one file'));
    expect(staged?.hidden).toBe(false);
    expect(files.list).toHaveBeenCalledTimes(1);

    buttonOf(manager, 'Add one file')?.click();
    await vi.waitFor(() => expect(files.commit).toHaveBeenCalledWith(['staged-new.txt']));
    await vi.waitFor(() => expect(files.list).toHaveBeenCalledTimes(2));
    await vi.waitFor(() => expect(staged?.hidden).toBe(true));

    dropFile(manager, 'other.txt');
    await vi.waitFor(() => expect(staged?.textContent).toContain('Add one file'));
    buttonOf(manager, 'Discard')?.click();
    expect(files.discard).toHaveBeenCalledWith(['staged-other.txt']);
    await vi.waitFor(() => expect(staged?.hidden).toBe(true));
    manager.remove();
  });

  it('staged: discards what is staged when it leaves the page; needs the service\'s commit', async () => {
    const files = stagedService(['a.pdf']);
    const manager = document.createElement(TAG) as UploadManagerElement;

    manager.uploadMode = 'staged';
    manager.service = files;
    document.body.append(manager);
    await vi.waitFor(() => expect(textOf(manager)).toContain('a.pdf'));
    dropFile(manager, 'new.txt');
    await vi.waitFor(() => expect(buttonOf(manager, 'Add one file')).toBeDefined());
    manager.remove();
    await vi.waitFor(() => expect(files.discard).toHaveBeenCalledWith(['staged-new.txt']));

    expect(manager.uploadMode).toBe('staged');
    expect(() => {
      manager.uploadMode = 'later' as 'direct';
    }).toThrow(RangeError);
    document.body.append(manager);
    expect(() => {
      manager.service = service(['b.pdf']);
    }).toThrow(TypeError);
    manager.remove();
  });

  it('staged in the drawer: Apply commits the uploaded files', async () => {
    const files = stagedService(['a.pdf']);
    const manager = document.createElement(TAG) as UploadManagerElement;

    manager.uploadPosition = 'drawer';
    manager.uploadMode = 'staged';
    manager.service = files;
    document.body.append(manager);
    await vi.waitFor(() => expect(textOf(manager)).toContain('a.pdf'));

    const upload = uploadOf(manager) as (HTMLElement & { items: readonly { status: string }[] }) | undefined;

    await vi.waitFor(() => {
      const open = buttonOf(manager, 'Upload');

      expect(open).toBeDefined();
      open?.click();
    });
    await vi.waitFor(() => expect(upload?.parentNode).not.toBe(manager.shadowRoot));
    dropOn(upload, 'new.txt');
    await vi.waitFor(() => expect(upload?.items[0]?.status).toBe('done'));
    expect(files.list).toHaveBeenCalledTimes(1);

    dialogButton('Apply')?.click();
    await vi.waitFor(() => expect(files.commit).toHaveBeenCalledWith(['staged-new.txt']));
    await vi.waitFor(() => expect(files.list).toHaveBeenCalledTimes(2));
    manager.remove();
  });

  it('renames a file in a form dialog, the service\'s refusal its note; no Rename without the service\'s rename', async () => {
    const files = { ...service(['report.pdf']), rename: vi.fn((_name: string, _newName: string) => Promise.resolve()) };
    const manager = document.createElement(TAG) as UploadManagerElement;

    manager.service = files;
    document.body.append(manager);
    await vi.waitFor(() => expect(textOf(manager)).toContain('report.pdf'));

    const table = manager.shadowRoot?.querySelector<HTMLElement>('[data-data-table-host]');
    const renameButton = () =>
      [...(table?.querySelectorAll('button') ?? [])].find((each) =>
        each.getAttribute('aria-label') === 'Rename file' || each.title === 'Rename file'
      );

    await vi.waitFor(() => expect(renameButton()).toBeDefined());
    renameButton()?.click();

    const input = await vi.waitFor(() => {
      const found = renameInput();

      expect(found).toBeDefined();

      return found!;
    });

    expect(input.value).toBe('report.pdf');
    input.dispatchEvent(new FocusEvent('focus'));
    expect([input.selectionStart, input.selectionEnd]).toEqual([0, 6]);

    files.rename.mockRejectedValueOnce(new Error('The name is taken.'));
    input.value = 'minutes.pdf';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }));
    await vi.waitFor(() => expect(files.rename).toHaveBeenCalledTimes(1));
    await vi.waitFor(() => expect(document.body.innerHTML + noteText()).toContain('The name is taken.'));
    expect(renameInput()).toBe(input);

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }));
    await vi.waitFor(() => expect(files.rename).toHaveBeenCalledTimes(2));
    expect(files.rename).toHaveBeenLastCalledWith('report.pdf', 'minutes.pdf');
    await vi.waitFor(() => expect(files.list).toHaveBeenCalledTimes(2));
    manager.remove();

    const plain = document.createElement(TAG) as UploadManagerElement;

    plain.service = service(['a.pdf']);
    document.body.append(plain);
    await vi.waitFor(() => expect(textOf(plain)).toContain('a.pdf'));
    expect(textOf(plain)).not.toContain('Rename');
    plain.remove();
  });

  it('has the usual file types as the type filter\'s options by default, the app\'s own in capitals', async () => {
    const manager = document.createElement(TAG) as UploadManagerElement;

    expect(manager.fileTypes).toContain('PDF');
    expect(manager.fileTypes).toContain('PNG');
    manager.fileTypes = ['pdf', 'Docx'];
    expect(manager.fileTypes).toEqual(['PDF', 'DOCX']);
    manager.service = service(['a.pdf']);
    document.body.append(manager);
    await vi.waitFor(() => expect(textOf(manager)).toContain('a.pdf'));
    manager.fileTypes = [];
    await vi.waitFor(() => expect(textOf(manager)).toContain('a.pdf'));
    manager.remove();
  });

  it('has its upload inline by default; an invalid attribute is inline, an invalid property throws', () => {
    const manager = document.createElement(TAG) as UploadManagerElement;

    expect(manager.uploadPosition).toBe('inline');
    manager.setAttribute('upload-position', 'aside');
    expect(manager.uploadPosition).toBe('inline');
    manager.uploadPosition = 'drawer';
    expect(manager.getAttribute('upload-position')).toBe('drawer');
    expect(() => {
      manager.uploadPosition = 'aside' as 'inline';
    }).toThrow(RangeError);
  });

  it('with the upload in a drawer: no dropzone, an Upload action that opens the drawer with it', async () => {
    const manager = document.createElement(TAG) as UploadManagerElement;

    manager.uploadPosition = 'drawer';
    manager.service = service(['a.pdf']);
    document.body.append(manager);
    await vi.waitFor(() => expect(textOf(manager)).toContain('a.pdf'));

    const upload = uploadOf(manager);

    expect(upload?.hidden).toBe(true);

    const table = manager.shadowRoot?.querySelector<HTMLElement>('[data-data-table-host]');

    await vi.waitFor(() => {
      const button = [...(table?.querySelectorAll('button') ?? [])].find((each) => each.textContent === 'Upload');

      expect(button).toBeDefined();
      button?.click();
    });
    await vi.waitFor(() => expect(upload?.isConnected && upload.parentNode !== manager.shadowRoot).toBe(true));
    expect(upload?.hidden).toBe(false);
    manager.remove();
  });

  it('takes its upload back when the drawer leaves the page, so the running uploads go on', async () => {
    const manager = document.createElement(TAG) as UploadManagerElement;

    manager.uploadPosition = 'drawer';
    manager.service = service([]);
    document.body.append(manager);

    // As the drawer has it: somewhere else on the page, then taken off with its container.
    const upload = uploadOf(manager)!;
    const drawer = document.createElement('div');

    document.body.append(drawer);
    drawer.append(upload);
    drawer.remove();

    expect(upload.parentNode).toBe(manager.shadowRoot);
    expect(upload.isConnected).toBe(true);
    expect(upload.hidden).toBe(true);
  });

  it('has no Upload action with its upload inline', async () => {
    const manager = document.createElement(TAG) as UploadManagerElement;

    manager.service = service(['a.pdf']);
    document.body.append(manager);
    await vi.waitFor(() => expect(textOf(manager)).toContain('a.pdf'));

    const table = manager.shadowRoot?.querySelector<HTMLElement>('[data-data-table-host]');

    expect([...(table?.querySelectorAll('button') ?? [])].some((each) => each.textContent === 'Upload')).toBe(false);
    expect(uploadOf(manager)?.hidden).toBe(false);
  });

  it('a property set before the element is defined is taken over', async () => {
    const manager = document.createElement('test-late-manager') as UploadManagerElement;
    const files = service(['early.pdf']);

    manager.service = files;
    document.body.append(manager);
    customElements.define('test-late-manager', class extends createUploadManagerClass() {});

    await vi.waitFor(() => expect(textOf(manager)).toContain('early.pdf'));
  });
});

// The file upload: the child with a shadow root of its own (the table is light DOM), wherever it is.
const uploadOf = (manager: UploadManagerElement): HTMLElement | undefined =>
  [...(manager.shadowRoot?.children ?? [])].find((child): child is HTMLElement => child.shadowRoot !== null);

// A manager with these files, whose URLs answer with a text (`missing…` with a 404); the saved downloads' names and
// the ZIPs made.
async function mountForDownload(names: readonly string[]) {
  const manager = document.createElement(TAG) as UploadManagerElement;
  const saved: string[] = [];
  const zips: Blob[] = [];

  const fetch = vi.fn((url: string) =>
    Promise.resolve(
      url.includes('missing') ? new Response('', { status: 404 }) : new Response(`content of ${url}`),
    )
  );

  vi.stubGlobal('fetch', fetch);

  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function(this: HTMLAnchorElement) {
    saved.push(this.download);
  });

  const createObjectURL = vi.spyOn(URL, 'createObjectURL').mockImplementation((blob) => {
    zips.push(blob as Blob);

    return 'blob:zip';
  });

  manager.service = service(names);
  document.body.append(manager);
  await vi.waitFor(() => expect(textOf(manager)).toContain(names.at(-1)));

  const restore = () => {
    click.mockRestore();
    createObjectURL.mockRestore();
    vi.unstubAllGlobals();
  };

  return { manager, saved, zips, fetch, restore };
}

// A service that stages: `upload` resolves `staged-<name>`.
function stagedService(names: readonly string[]) {
  return {
    ...service(names),
    upload: vi.fn(({ file }: { file: File }) => Promise.resolve(`staged-${file.name}`)),
    commit: vi.fn((_ids: readonly string[]) => Promise.resolve()),
    discard: vi.fn((_ids: readonly string[]) => Promise.resolve()),
  };
}

// Drops a file on the manager's file upload, wherever it is (below the table, in the drawer).
function dropFile(manager: UploadManagerElement, name: string): void {
  dropOn(uploadOf(manager), name);
}

function dropOn(upload: HTMLElement | undefined, name: string): void {
  const dropzone = upload?.shadowRoot?.querySelector<HTMLElement>('[part="dropzone"]');
  const drop = new Event('drop', { bubbles: true, cancelable: true });

  Object.defineProperty(drop, 'dataTransfer', { value: { files: [new File(['x'], name)] } });
  dropzone?.dispatchEvent(drop);
}

// A button of the manager (its own, or one of its table's) by its text.
function buttonOf(manager: UploadManagerElement, label: string): HTMLButtonElement | undefined {
  const table = manager.shadowRoot?.querySelector<HTMLElement>('[data-data-table-host]');

  return [...(manager.shadowRoot?.querySelectorAll('button') ?? []), ...(table?.querySelectorAll('button') ?? [])]
    .find((each) => each.textContent === label);
}

// A button of the open dialog (in its shadow root, or slotted) by its text.
function dialogButton(label: string): HTMLButtonElement | undefined {
  return [...document.querySelectorAll('*')]
    .flatMap((element) => [...(element.shadowRoot?.querySelectorAll('button') ?? [])])
    .concat([...document.querySelectorAll('button')])
    .find((each) => each.textContent?.trim() === label);
}

// The rename dialog's input, in its field's shadow root.
function renameInput(): HTMLInputElement | undefined {
  return [...document.querySelectorAll('*')]
    .map((element) => element.shadowRoot?.querySelector<HTMLInputElement>('label > input:not([type])'))
    .find((input) => input !== null && input !== undefined);
}

// Every text of the open dialogs, their shadow roots too.
function noteText(): string {
  return [...document.querySelectorAll('*')].map((element) => element.shadowRoot?.textContent ?? '').join(' ');
}

// Opens the menu "Download" of the table's bar (or its selection bar) and chooses an item.
async function chooseDownload(manager: UploadManagerElement, label: string): Promise<void> {
  const table = manager.shadowRoot?.querySelector<HTMLElement>('[data-data-table-host]');

  await vi.waitFor(() => {
    const button = [...(table?.querySelectorAll('button') ?? [])].find((each) => each.textContent === 'Download');

    expect(button).toBeDefined();
    button?.click();
  });
  await vi.waitFor(() => {
    const item = [...(table?.querySelectorAll('[role="menuitem"]') ?? [])].find((each) => each.textContent === label);

    expect(item).toBeDefined();
    item?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
}

// The items of the open menu.
function menuLabels(manager: UploadManagerElement): string[] {
  const table = manager.shadowRoot?.querySelector<HTMLElement>('[data-data-table-host]');

  return [...(table?.querySelectorAll('[role="menuitem"]') ?? [])].map((item) => item.textContent ?? '');
}

// The entries of the open menu, a separator as '—'.
function menuEntries(manager: UploadManagerElement): string[] {
  const table = manager.shadowRoot?.querySelector<HTMLElement>('[data-data-table-host]');

  return [...(table?.querySelectorAll('[role="menuitem"], [role="menu"] [role="separator"]') ?? [])].map((entry) =>
    entry.getAttribute('role') === 'separator' ? '—' : (entry.textContent ?? '')
  );
}

describe('the themes of the class config', () => {
  it('reach the components inside', () => {
    const tag = 'test-upload-manager-themed';

    customElements.define(
      tag,
      class extends createUploadManagerClass({
        themes: { fileUpload: createFileUploadTheme({ textColor: 'rgb(1, 2, 3)' }) },
      }) {},
    );

    const manager = document.createElement(tag) as UploadManagerElement;

    manager.service = service(['a.pdf']);
    document.body.append(manager);

    const css = [...(manager.shadowRoot?.querySelectorAll('*') ?? [])]
      .flatMap((element) => [
        ...(element.shadowRoot?.adoptedStyleSheets ?? []).flatMap((sheet) =>
          [...sheet.cssRules].map((rule) => rule.cssText)
        ),
        ...[...(element.shadowRoot?.querySelectorAll('style') ?? [])].map((style) => style.textContent ?? ''),
      ])
      .join(' ');

    expect(css).toContain('rgb(1, 2, 3)');
    manager.remove();
  });
});
