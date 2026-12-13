import type { ReactNode } from 'react';
import { useContext, useLayoutEffect, useState } from 'react';

import type { UiElementsTheme } from '@local/ui-elements/react';
import { UiElementsProvider } from '@local/ui-elements/react';

import { ConfigContext, useThemed } from '../config.js';
import { LayerContext } from './layer.js';

export { TableUiElements, useLabelText };

type TableUiElementsProps = {
  children: ReactNode;
};

// The built-in filters are fields of `@local/ui-elements`: their look mapped from the table's theme, their texts through the
// table's i18n adapter (the namespace `uiElements`).
function TableUiElements({ children }: TableUiElementsProps) {
  const { i18n } = useContext(ConfigContext);
  const themed = useThemed();
  const value = (name: string) => themed(`var(--param-${name})`);

  const theme: UiElementsTheme = {
    textColor: value('color-text'),
    mutedTextColor: value('color-text-dimmed'),
    backgroundColor: value('color-surface'),
    fieldBackgroundColor: value('color-surface'),
    fieldTextColor: value('color-text'),
    borderColor: value('color-border'),
    dividerColor: value('color-divider'),
    hoverBackgroundColor: value('color-hover'),
    activeBackgroundColor: value('color-surface-strong'),
    highlightBackgroundColor: value('color-surface-strong'),
    accentColor: value('color-primary'),
    accentTextColor: value('color-on-primary'),
    dangerColor: value('color-danger'),
    borderRadius: value('radius'),
    buttonBorderRadius: value('button-radius'),
    popupBorderRadius: value('radius'),
    popupBoxShadow: value('shadow'),
    fontSize: value('font-size'),
    smallFontSize: value('font-size-sm'),
    largeFontSize: themed('calc(1.25 * var(--param-font-size))'),
  };

  return <UiElementsProvider {...(i18n === undefined ? {} : { i18n })} theme={theme}>{children}</UiElementsProvider>;
}

// The text of the filter's label (the element of `labelledBy`, beside the field), for the field's own label: it names
// the field's control in its shadow root, where `aria-labelledby` cannot point out of. Read after every render, so it
// follows the language; found in the table's document or shadow root (the layer's: a `ref` on a field would need
// `forwardRef` with Preact). Our stylesheet hides the field's label (`::part(label)`): the view shows its own.
function useLabelText(labelledBy: string): string {
  const layer = useContext(LayerContext);
  const [text, setText] = useState('');

  useLayoutEffect(() => {
    const root = layer?.getRootNode();
    const label = root instanceof Document || root instanceof ShadowRoot ? root.getElementById(labelledBy) : null;
    const next = label?.textContent?.trim() ?? '';

    if (next !== text) {
      setText(next);
    }
  });

  return text;
}
