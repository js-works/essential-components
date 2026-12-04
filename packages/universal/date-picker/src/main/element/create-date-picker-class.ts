import type { DatePickerClass, DatePickerClassConfig } from '../index.js';
import { createStyleSheet } from '../view/styles.js';
import { DatePickerElementBase } from './date-picker-element-base.js';

export { createDatePickerClass };

// A new element class with the given config. The app registers it itself, under a tag name of its choice:
// `customElements.define('date-picker', createDatePickerClass({ i18n }))`. Every call creates a new class, because a
// registry accepts each class only once.
function createDatePickerClass(config: DatePickerClassConfig = {}): DatePickerClass {
  // Built once per class, when the first element is created, and shared by all its elements.
  let styles: CSSStyleSheet | string | undefined;

  return class extends DatePickerElementBase {
    constructor() {
      super(styles ??= createStyleSheet(config), config.i18n);
    }
  };
}
