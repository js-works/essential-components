import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';

import { uiResources } from './texts.js';

export type { MicroAppTextKey };
export { useTexts };

type MicroAppTextKey = keyof (typeof uiResources)['en']['ui'];

// The texts of the namespace `ui`, from the app's i18next instance, following its language. Typed by the
// package's own keys, whatever types the app declares for its resources (`CustomTypeOptions`). Without an i18next
// instance (no `I18nextProvider`, e.g. a form outside a micro-app), the English texts.
function useTexts(): { text: (key: MicroAppTextKey) => string; t: TFunction } {
  const { i18n } = useTranslation();

  if (typeof i18n.getFixedT !== 'function') {
    const english = ((key: string) => uiResources.en.ui[key as MicroAppTextKey] ?? key) as TFunction;

    return { text: (key) => uiResources.en.ui[key], t: english };
  }

  const t = i18n.getFixedT(null, 'ui' as never) as unknown as TFunction;

  return { text: (key) => t(key as never) as unknown as string, t };
}
