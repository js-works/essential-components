import type { UploadedFile, UploadService, UploadServiceParams } from '@local/upload-manager';

export { attachmentsUrlOf, authorNameOf, createRestAttachmentService, splitReference };

// XWiki's REST API for the attachments of one page (XWiki 17.10). The requests go to the same server as the page and
// carry the session cookie of the signed-in user, so XWiki checks that user's rights. Writing requests also carry the
// CSRF token of the page (`<html data-xwiki-form-token>`).

// What the REST API answers for one attachment (only the fields we use).
type RestAttachment = {
  name: string;
  longSize: number;
  author: string;
  date: number;
  xwikiAbsoluteUrl: string;
};

/**
 * The attachments of a page through XWiki's REST API. `reference`: the page as XWiki writes it (`Space.Page`,
 * `A.B.Page`, `wiki:Space.Page`); without it, the current page (`<html data-xwiki-rest-url>`).
 */
function createRestAttachmentService(reference = ''): UploadService {
  const url = attachmentsUrlOf(reference, document.documentElement.dataset);

  return {
    list: (signal) => listAttachments(url, signal),
    upload: (params) => uploadAttachment(url, params),
    delete: (name) => deleteAttachment(url, name),
  };
}

// The REST URL of the attachments of a page. Nested spaces `A.B.Page`, dots in names escaped as `\.`, an optional
// wiki prefix `wiki:` (without it: the current wiki). The REST base and the current wiki come from the page's
// `<html data-xwiki-rest-url data-xwiki-wiki>`.
function attachmentsUrlOf(reference: string, page: DOMStringMap): string {
  const current = page['xwikiRestUrl'] ?? '';

  if (reference === '') {
    return `${current}/attachments`;
  }

  const base = current.slice(0, Math.max(0, current.indexOf('/wikis/')));
  const colon = reference.indexOf(':');
  const wiki = colon >= 0 ? reference.slice(0, colon) : page['xwikiWiki'] ?? 'xwiki';
  const names = splitReference(colon >= 0 ? reference.slice(colon + 1) : reference);
  const name = names.pop() ?? 'WebHome';
  const spaces = names.map((space) => `/spaces/${encodeURIComponent(space)}`).join('');

  return `${base}/wikis/${encodeURIComponent(wiki)}${spaces}/pages/${encodeURIComponent(name)}/attachments`;
}

// "A.B\.C.Page" → ["A", "B.C", "Page"].
function splitReference(reference: string): string[] {
  const names: string[] = [];
  let name = '';

  for (let index = 0; index < reference.length; index++) {
    const char = reference[index];

    if (char === '\\' && index + 1 < reference.length) {
      name += reference[++index];
    } else if (char === '.') {
      names.push(name);
      name = '';
    } else {
      name += char;
    }
  }

  names.push(name);

  return names;
}

// "XWiki.Admin" → "Admin" (the name of the user's page).
function authorNameOf(author: string): string {
  return author.slice(author.lastIndexOf('.') + 1);
}

const formToken = () => document.documentElement.dataset['xwikiFormToken'] ?? '';

function check(response: Response): Response {
  if (!response.ok) {
    throw new Error(`XWiki answered ${response.status} ${response.statusText}`);
  }

  return response;
}

async function listAttachments(url: string, signal: AbortSignal): Promise<readonly UploadedFile[]> {
  const response = check(
    await fetch(url, { headers: { Accept: 'application/json' }, credentials: 'same-origin', signal }),
  );
  const json = (await response.json()) as { attachments?: readonly RestAttachment[] };

  return (json.attachments ?? []).map((attachment) => ({
    name: attachment.name,
    size: attachment.longSize,
    author: authorNameOf(attachment.author),
    date: new Date(attachment.date),
    url: attachment.xwikiAbsoluteUrl,
  }));
}

// Adds a file, or a new version of an attachment with the same name. With XMLHttpRequest, not fetch: fetch cannot
// report the progress of an upload.
function uploadAttachment(url: string, { file, signal, onProgress }: UploadServiceParams): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();

    request.open('PUT', `${url}/${encodeURIComponent(file.name)}`);
    request.withCredentials = true;
    request.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
    request.setRequestHeader('XWiki-Form-Token', formToken());
    request.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable) {
        onProgress(event.loaded / event.total);
      }
    });
    request.addEventListener('load', () => {
      if (request.status >= 200 && request.status < 300) {
        resolve();
      } else {
        reject(new Error(`XWiki answered ${request.status} ${request.statusText}`));
      }
    });
    request.addEventListener('error', () => reject(new Error('The upload failed (network error).')));
    request.addEventListener('abort', () => reject(new DOMException('The upload was canceled.', 'AbortError')));
    signal.addEventListener('abort', () => request.abort(), { once: true });
    request.send(file);
  });
}

async function deleteAttachment(url: string, name: string): Promise<void> {
  check(
    await fetch(`${url}/${encodeURIComponent(name)}`, {
      method: 'DELETE',
      credentials: 'same-origin',
      headers: { 'XWiki-Form-Token': formToken() },
    }),
  );
}
