import { describe, expect, it } from 'vitest';

import { TextFieldElement } from '../../main/index.js';
import '../../main/ui/text-field.js';

describe('@local/ui-elements/text-field', () => {
  it('registers only the text field and the provider', async () => {
    expect(document.createElement('ui-text-field')).toBeInstanceOf(TextFieldElement);
    expect(customElements.get('ui-elements-provider')).toBeDefined();
    expect(customElements.get('ui-date-field')).toBeUndefined();

    // A second import changes nothing.
    await expect(import('../../main/ui/text-field.js')).resolves.toBeDefined();
  });
});
