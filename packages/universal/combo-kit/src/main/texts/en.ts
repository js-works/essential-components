export { EN };

// The English (en-US) texts as functions of their values and the locale: the library's default when the adapter has no
// translation, and the master of the MessageFormat 2 messages in `locales/` (`src/test/texts/texts.test.ts` checks that
// they match).

const EN = {
  // The status line of the popup.
  loading: () => 'Loading…',
  noMatches: () => 'No matches',
  loadError: () => 'The options could not be loaded.',
};
