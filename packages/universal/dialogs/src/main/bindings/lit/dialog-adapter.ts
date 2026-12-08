// -------------------------------------------------------------------
// Lit rendering adapter for the dialogs core.
// -------------------------------------------------------------------
//
// The core is framework-free: it describes a dialog (see dialogs/adapter.ts) and this
// renders it. Pass it as `adapter`; the controller then infers its content type `C` as
// TemplateResult, so every `content:`/`title:`/override return is type-checked against
// Lit content:
//
//   import { litDialogAdapter } from "@local/dialogs/lit";
//   const dialogs = createDialogsController({ adapter: litDialogAdapter, render: { … } });
//
// Re-rendering the same template into the same container is a diff, not a rebuild, which
// is what makes an open dialog updatable: change the title and the `content` slot — and
// anything the user has typed into it — is left strictly alone. The coupling to Lit lives
// only in this file.

import { render as litRender, nothing, type TemplateResult } from "lit-html";
import { html, unsafeStatic } from "lit-html/static.js";

import type { DialogAdapterFactory } from "../../api/dialogs/adapter.js";
import { noteContent, slottedOverrides } from "../overrides.js";

export { litDialogAdapter };

const litDialogAdapter: DialogAdapterFactory<TemplateResult> = ({
  container,
  tag,
}) => {
  const t = unsafeStatic(tag);

  return {
    render({ props, slots }) {
      // The <form> stays in light DOM, wrapping the slotted content: form association
      // does not cross a shadow boundary, so a <form> in the shadow root would leave
      // FormData and reportValidity() unable to see the caller's fields.
      const content = props.hasForm
        ? html`<form
            slot="content"
            class="content"
            ?novalidate=${!props.nativeValidation}
            @submit=${preventSubmit}
          >
            ${slots.content}
          </form>`
        : html`<div slot="content" class="content">${slots.content}</div>`;

      litRender(
        html`
          <${t} .props=${props}>
            <span slot="icon">${slots.icon}</span>
            <span slot="title">${slots.title}</span>
            <span slot="subtitle">${slots.subtitle}</span>
            <div slot="intro">${slots.intro}</div>
            ${content}
            <div slot="outro">${slots.outro}</div>
            <div slot="details">${slots.details}</div>
            <span slot="note">${noteContent(props, slots)}</span>
            ${slottedOverrides(props).map(
              ({ slot, content, index }) =>
                html`<span slot=${slot} data-action-index=${index ?? nothing}>${content}</span>`,
            )}
          </${t}>
        `,
        container,
      );
    },
  };
};

function preventSubmit(event: Event): void {
  event.preventDefault();
}
