import { constant } from '../main/core/utils.js';
import type { XWikiAttachment, XWikiAttachmentService } from '../main/index.js';

export type { ServerBehavior };
export { createFakeService, isServerBehavior };

const BEHAVIORS = constant(['works', 'slow', 'fails']);

type ServerBehavior = (typeof BEHAVIORS)[number];

const AUTHORS = constant(['XWiki.Admin', 'XWiki.AnnaBecker', 'XWiki.JonasWeber', 'XWiki.MiaSchulz']);

const FILES = constant(
  [
    ['Meeting minutes', 'pdf', 'application/pdf'],
    ['Budget', 'xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
    ['Contract', 'docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    ['Architecture', 'png', 'image/png'],
    ['Team photo', 'jpg', 'image/jpeg'],
    ['Notes', 'txt', 'text/plain'],
  ] as const,
);

const DAY = 24 * 60 * 60 * 1000;

const TICK = 100;

function isServerBehavior(value: string): value is ServerBehavior {
  return BEHAVIORS.some((behavior) => behavior === value);
}

// A made-up XWiki page with 120 attachments (the same on every load of the page), behind the manager's service: it
// answers after a delay, stops when the signal is aborted, and keeps uploads (as a new version of a file with the same
// name) and deletes until the page is loaded again.
function createFakeService(behavior: () => ServerBehavior): XWikiAttachmentService {
  const attachments = new Map(Array.from({ length: 120 }, (_, index) => fakeAttachment(index)).map((a) => [a.name, a]));

  return {
    list: async (signal) => {
      await sleep(behavior() === 'slow' ? 2000 : 300, signal);

      if (behavior() === 'fails') {
        throw new Error('XWiki answered 500 Internal Server Error');
      }

      return [...attachments.values()];
    },
    upload: async ({ file, signal, onProgress }) => {
      const steps = Math.max(5, Math.min(40, Math.round(file.size / 50_000)));

      for (let step = 1; step <= steps; step++) {
        await sleep(TICK, signal);
        onProgress(step / steps);
      }

      const previous = attachments.get(file.name);

      attachments.set(file.name, {
        name: file.name,
        size: file.size,
        mimeType: file.type || 'application/octet-stream',
        author: 'XWiki.Admin',
        date: new Date(),
        version: previous === undefined ? '1.1' : nextVersion(previous.version),
        url: URL.createObjectURL(file),
      });
    },
    delete: async (name) => {
      await sleep(400);
      attachments.delete(name);
    },
  };
}

// The same made-up attachment for the same index.
function fakeAttachment(index: number): XWikiAttachment {
  const [title, extension, mimeType] = FILES[index % FILES.length] ?? FILES[0];
  const name = `${title} ${String(index + 1).padStart(3, '0')}.${extension}`;

  return {
    name,
    size: ((index * 7919) % 3_000_000) + 1200,
    mimeType,
    author: AUTHORS[index % AUTHORS.length] ?? 'XWiki.Admin',
    date: new Date(Date.UTC(2026, 11, 1) - ((index * 37) % 500) * DAY - (index % 24) * 3_600_000),
    version: `1.${(index % 4) + 1}`,
    url: `data:text/plain,${encodeURIComponent(`A made-up attachment: ${name}`)}`,
  };
}

// "1.3" → "1.4".
function nextVersion(version: string): string {
  const [major = '1', minor = '0'] = version.split('.');

  return `${major}.${Number(minor) + 1}`;
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);

    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    }, { once: true });
  });
}
