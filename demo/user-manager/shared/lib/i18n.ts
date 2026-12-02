import { createMicroAppI18n } from '@local/mantine-kit';

export { i18n };

// The app's i18next instance (the kit's `createMicroAppI18n`), for the building blocks' texts. The app is English only:
// its own texts are in its code, and the instance stays English whatever `<html lang>` says.
const { i18n } = createMicroAppI18n({ language: 'en' });
