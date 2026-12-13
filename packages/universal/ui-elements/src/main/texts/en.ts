export { EN };

// The English (en-US) texts as functions of their values and the locale: the library's default when the adapter has no
// translation, and the master of the MessageFormat 2 messages in `locales/` (`src/test/texts/texts.test.ts` checks that
// they match). A field's messages of its validity, a key named after the `ValidityState` flag it explains; the labels
// of the buttons (`clear…`, `chip…`, `step…`).

const number = (value: number, locale: string) => new Intl.NumberFormat(locale).format(value);

const EN = {
  valueMissing: (_params: null) => 'Please fill in this field.',
  valueMissingCheckbox: (_params: null) => 'Please check this box.',
  valueMissingSwitch: (_params: null) => 'Please turn this on.',
  typeMismatchEmail: (_params: null) => 'Please enter an email address.',
  valueMissingOption: (_params: null) => 'Please choose an option.',
  tooShort: ({ count }: { count: number }, locale: string) =>
    `Please enter at least ${number(count, locale)} ${count === 1 ? 'character' : 'characters'}.`,
  tooLong: ({ count }: { count: number }, locale: string) =>
    `Please enter at most ${number(count, locale)} ${count === 1 ? 'character' : 'characters'}.`,
  badInput: (_params: null) => 'Please enter a number.',
  rangeUnderflow: ({ min }: { min: number }, locale: string) => `The value must be at least ${number(min, locale)}.`,
  rangeOverflow: ({ max }: { max: number }, locale: string) => `The value must be at most ${number(max, locale)}.`,
  clearValue: (_params: null) => 'Clear',
  stepDown: (_params: null) => 'Decrease',
  stepUp: (_params: null) => 'Increase',
  showPassword: (_params: null) => 'Show password',
  chipRemove: ({ label }: { label: string }) => `Remove ${label}`,
  chipsMore: ({ count }: { count: number }) => `${count} more`,
  // A child sheet's first entry, back to its parent: `menu` is the label of the item that opened it.
  menuBackTo: ({ menu }: { menu: string }) => `Back to ${menu}`,
  // The status line of a choice field's list.
  comboLoading: (_params: null) => 'Loading…',
  comboNoMatches: (_params: null) => 'No matches',
  comboLoadError: (_params: null) => 'The options could not be loaded.',
};
