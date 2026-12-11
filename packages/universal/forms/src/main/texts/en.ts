export { EN };

// The English (en-US) texts as functions of their values and the locale: the library's default when the adapter has no
// translation, and the master of the MessageFormat 2 messages in `locales/` (`src/test/texts/texts.test.ts` checks that
// they match). A field's messages of its validity, a key named after the `ValidityState` flag it explains; the labels
// of the choice fields' buttons (`clear…`, `chip…`).

const number = (value: number, locale: string) => new Intl.NumberFormat(locale).format(value);

const EN = {
  valueMissing: (_params: null) => 'Please fill in this field.',
  valueMissingCheckbox: (_params: null) => 'Please check this box.',
  valueMissingOption: (_params: null) => 'Please choose an option.',
  tooShort: ({ count }: { count: number }, locale: string) =>
    `Please enter at least ${number(count, locale)} ${count === 1 ? 'character' : 'characters'}.`,
  tooLong: ({ count }: { count: number }, locale: string) =>
    `Please enter at most ${number(count, locale)} ${count === 1 ? 'character' : 'characters'}.`,
  clearValue: (_params: null) => 'Clear',
  chipRemove: ({ label }: { label: string }) => `Remove ${label}`,
};
