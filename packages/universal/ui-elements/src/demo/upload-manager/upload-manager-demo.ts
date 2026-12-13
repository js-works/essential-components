import type { UiElementsProviderElement, UploadManagerElement } from '../../main/index.js';
import { demoI18nAdapter } from '../i18n.js';
import type { ServerBehavior } from './fake-service.js';
import { createFakeService, isServerBehavior } from './fake-service.js';

export { UploadManagerDemo };

const HTML = /* html */ `
  <p class="ui-note">
    <code>&lt;ui-upload-manager&gt;</code>: the attachments of a made-up place (120 files): search, filters, sorting
    and paging in the table; drop files on the dropzone below it, or in the drawer of the "Upload" action (Upload:
    drawer; a file of the same name replaces it); rename and delete ask in a dialog. Mode staged: the uploaded files
    are added only by "Add files" (inline) or Apply (drawer), or discarded.
  </p>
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
    <label class="ui-field">Mode
      <select class="ui-select" name="uploadMode">
        <option value="direct">direct</option>
        <option value="staged">staged</option>
      </select>
    </label>
  </form>
  <ui-elements-provider>
    <ui-upload-manager class="upload-manager-demo__manager" heading="Attachments"></ui-upload-manager>
  </ui-elements-provider>
`;

// The demo of the upload manager, as a light DOM custom element without attributes, so a page can show it alone or
// together with the demos of other components. Exported and not registered: the page registers it under a tag name
// of its choice. The manager with a made-up service (`fake-service.ts`).
class UploadManagerDemo extends HTMLElement {
  #rendered = false;

  connectedCallback(): void {
    if (this.#rendered) {
      return;
    }

    this.#rendered = true;
    this.classList.add('ui-stack');
    this.innerHTML = HTML;

    const provider = this.querySelector<UiElementsProviderElement>('ui-elements-provider')!;
    const switches = this.querySelector<HTMLFormElement>('[data-switches]')!;
    const manager = this.querySelector<UploadManagerElement>('ui-upload-manager')!;
    let behavior: ServerBehavior = 'works';

    provider.i18n = demoI18nAdapter;

    switches.addEventListener('change', () => {
      const data = new FormData(switches);
      const value = String(data.get('server') ?? '');

      behavior = isServerBehavior(value) ? value : 'works';
      manager.uploadPosition = data.get('uploadPosition') === 'drawer' ? 'drawer' : 'inline';
      manager.uploadMode = data.get('uploadMode') === 'staged' ? 'staged' : 'direct';
      manager.reload();
    });
    manager.service = createFakeService(() => behavior, () => manager.uploadMode === 'staged');
  }
}
