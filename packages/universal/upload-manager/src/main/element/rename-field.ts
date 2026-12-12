export type { RenameField };
export { createRenameField };

// The name field of the rename dialog. The dialog's content is outside the manager's shadow root, so the field brings
// its own (and its CSS); it is no control of the dialog's form: the manager reads `input.value`.
type RenameField = {
  host: HTMLElement;
  input: HTMLInputElement;
};

const STYLES = `
  :host { display: block; }
  label { display: grid; gap: 0.375rem; font-weight: 600; }
  input {
    box-sizing: border-box;
    width: 100%;
    min-width: 18rem;
    padding: 0.375rem 0.5rem;
    border: 1px solid color-mix(in srgb, currentColor 35%, transparent);
    border-radius: 2px;
    background: transparent;
    color: inherit;
    font: inherit;
    font-weight: normal;
  }
  input:focus-visible { outline: 2px solid color-mix(in srgb, currentColor 60%, transparent); outline-offset: 1px; }
`;

// The name without its extension: what the user changes most (`report.pdf`: `report`).
function stemLength(name: string): number {
  const dot = name.lastIndexOf('.');

  return dot > 0 ? dot : name.length;
}

// Enter confirms: the dialog's default button (its Enter in an input, also in a shadow root).
function createRenameField(name: string, label: string): RenameField {
  const host = document.createElement('div');
  const shadow = host.attachShadow({ mode: 'open', delegatesFocus: true });
  const style = document.createElement('style');
  const labelElement = document.createElement('label');
  const input = document.createElement('input');

  style.textContent = STYLES;
  input.value = name;
  input.autocomplete = 'off';
  input.spellcheck = false;
  labelElement.append(label, input);
  shadow.append(style, labelElement);

  input.addEventListener('focus', () => input.setSelectionRange(0, stemLength(name)));

  return { host, input };
}
