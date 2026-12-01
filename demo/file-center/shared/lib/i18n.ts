import { createInstance } from 'i18next';
import MF2 from 'i18next-mf2';

import { i18nAdapterOf, mantineKitResources } from '@local/mantine-kit';

export { i18n, i18nAdapter };

// The app's i18next instance (its own, not the global one), for the building blocks' texts (`@local/mantine-kit`). The app
// is English only: its own texts are in its code, and the instance stays English whatever `<html lang>` says.
const i18n = createInstance();

void i18n.use(new MF2({ bidiIsolation: 'none' })).init({
  initAsync: false,
  lng: 'en',
  fallbackLng: 'en',
  resources: { en: mantineKitResources.en },
  interpolation: { escapeValue: false },
});

// The adapter of the tier-1 packages (the overlays): `@local/mantine-kit`'s, over this instance.
const i18nAdapter = i18nAdapterOf(i18n);
