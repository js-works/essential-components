import type { MicroAppTranslate } from '@local/mantine-kit';
import { createMicroAppI18n } from '@local/mantine-kit';

import { de } from './locales/de.js';
import { en } from './locales/en.js';

export type { TextKey, Translate };
export { i18n, translate, translateKey, useLanguage, useTranslate };

// The app's i18next (the kit's `createMicroAppI18n`): English and German, English the default and the fallback, the
// page's language (`<html lang>`). The keys are flat and typed by the English texts (`de.ts` has the same ones), the
// texts MessageFormat 2 messages (`{$name}`; a plural `.input {$count :number} .match $count one {{…}} * {{…}}`).
//
// - In a component: `const t = useTranslate();` (it renders again when the language changes).
// - Outside a component (flows, toasts): `translate('key')`.

type TextKey = keyof typeof en;

type Translate = MicroAppTranslate<TextKey>;

const { i18n, translate, translateKey, useLanguage, useTranslate } = createMicroAppI18n({ texts: { en, de } });
