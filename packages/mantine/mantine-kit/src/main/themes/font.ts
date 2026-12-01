// Inter, self-hosted (the variable font, its stylesheet loads the woff2 files of the scripts a page uses). The
// package's only side effect besides its stylesheets (`package.json`'s `sideEffects`): a file of its own, so a bundler
// keeps it only where `createMantineTheme()` is used.
import '@fontsource-variable/inter';
