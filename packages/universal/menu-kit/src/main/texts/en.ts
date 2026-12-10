export { EN };

// The English (en-US) texts as functions of their values and the locale: the library's default when the adapter has no
// translation, and the master of the MessageFormat 2 messages in `locales/` (`src/test/texts/texts.test.ts` checks that
// they match).

const EN = {
  // A child sheet's first entry, back to its parent: `menu` is the label of the item that opened it.
  backTo: ({ menu }: { menu: string }) => `Back to ${menu}`,
};
