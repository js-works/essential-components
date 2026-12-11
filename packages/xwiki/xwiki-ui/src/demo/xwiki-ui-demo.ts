import { createXWikiAttachmentManagerClass } from '../main/index.js';
import type { ServerBehavior } from './fake-service.js';
import { createFakeService, isServerBehavior } from './fake-service.js';
import { i18n } from './i18n.js';
import './demo.css';

export { XWikiUiDemo };

const TAG = 'xwiki-attachment-manager';

class AttachmentManager extends createXWikiAttachmentManagerClass({ i18n }) {}

// The component under test, registered once (the demo may be on a page twice).
function defineComponents(): void {
  if (customElements.get(TAG) === undefined) {
    customElements.define(TAG, AttachmentManager);
  }
}

// The whole demo of the XWiki UI, as a light DOM custom element without attributes, so a page can show it alone
// (index.html) or together with the demos of other components. Exported and not registered: the page registers it
// under a tag name of its choice. The global switches (language, color scheme) belong to the page.
//
// XWiki's attachment manager with a made-up service (`fake-service.ts`, set as its `service`): on an XWiki page it
// talks to XWiki's REST API by itself (no `service`, the attribute `page`).
class XWikiUiDemo extends HTMLElement {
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
    <h2 class="ui-heading">Attachment manager</h2>
    <form class="ui-toolbar" data-switches>
      <label class="ui-field">Server
        <select class="ui-select" name="server">
          <option value="works">works</option>
          <option value="slow">slow</option>
          <option value="fails">fails</option>
        </select>
      </label>
    </form>
    <p class="ui-note">
      XWiki's attachment manager (the upload manager of <code>@local/upload-manager</code>), here with a made-up
      service (120 files) instead of XWiki's REST API: drop files on the dropzone below the table.
    </p>
    <${TAG} class="xwiki-ui-demo__manager"></${TAG}>
  </div>
    `;

    const switches = this.querySelector<HTMLFormElement>('[data-switches]');
    const manager = this.querySelector<AttachmentManager>(TAG);

    if (switches === null || manager === null) {
      return;
    }

    let behavior: ServerBehavior = 'works';

    switches.addEventListener('change', () => {
      const value = String(new FormData(switches).get('server') ?? '');

      behavior = isServerBehavior(value) ? value : 'works';
      manager.reload();
    });
    manager.service = createFakeService(() => behavior);
  }
}
