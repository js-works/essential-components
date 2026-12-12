import { createUploadManagerClass } from '../main/index.js';
import type { ServerBehavior } from './fake-service.js';
import { createFakeService, isServerBehavior } from './fake-service.js';
import { i18n } from './i18n.js';
import './demo.css';

export { UploadManagerDemo };

const TAG = 'upload-manager';

class UploadManager extends createUploadManagerClass({ i18n }) {}

// The component under test, registered once (the demo may be on a page twice).
function defineComponents(): void {
  if (customElements.get(TAG) === undefined) {
    customElements.define(TAG, UploadManager);
  }
}

// The whole demo of the upload manager, as a light DOM custom element without attributes, so a page can show it alone
// (index.html) or together with the demos of other components. Exported and not registered: the page registers it
// under a tag name of its choice. The global switches (language, color scheme) belong to the page.
//
// The manager with a made-up service (`fake-service.ts`).
class UploadManagerDemo extends HTMLElement {
  #rendered = false;

  connectedCallback(): void {
    if (!this.#rendered) {
      this.#rendered = true;
      this.#render();
    }
  }

  #render(): void {
    defineComponents();

    this.innerHTML = `
  <div class="ui-stack">
    <h2 class="ui-heading">Upload manager</h2>
    <form class="ui-toolbar" data-switches>
      <label class="ui-field">Server
        <select class="ui-select" name="server">
          <option value="works">works</option>
          <option value="slow">slow</option>
          <option value="fails">fails</option>
        </select>
      </label>
      <label class="ui-field">Upload
        <select class="ui-select" name="uploadPosition">
          <option value="inline">inline</option>
          <option value="drawer">drawer</option>
        </select>
      </label>
    </form>
    <p class="ui-note">
      The attachments of a made-up place (120 files): search, filters, sorting and paging in the table; drop files
      on the dropzone below it, or in the drawer of the "Upload" action (Upload: drawer; a file of the same name
      replaces it); delete asks first.
    </p>
    <${TAG} class="upload-manager-demo__manager"></${TAG}>
  </div>
    `;

    const switches = this.querySelector<HTMLFormElement>('[data-switches]');
    const manager = this.querySelector<UploadManager>(TAG);

    if (switches === null || manager === null) {
      return;
    }

    let behavior: ServerBehavior = 'works';

    switches.addEventListener('change', () => {
      const data = new FormData(switches);
      const value = String(data.get('server') ?? '');

      behavior = isServerBehavior(value) ? value : 'works';
      manager.uploadPosition = data.get('uploadPosition') === 'drawer' ? 'drawer' : 'inline';
      manager.reload();
    });
    manager.service = createFakeService(() => behavior);
  }
}
