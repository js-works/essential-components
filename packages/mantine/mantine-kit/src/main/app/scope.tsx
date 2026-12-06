import type { ReactElement, ReactNode } from 'react';
import { createContext, useContext, useSyncExternalStore } from 'react';

export { MantineScope, SchemeContext, ScopeNameContext, usePageScheme };

// The app's own color scheme (`MicroApp`'s `scheme`), for the scopes inside it (also a dialog's content); none: the
// page's.
const SchemeContext = /* @__PURE__ */ createContext<'light' | 'dark' | undefined>(undefined);

// The class of the app's scope (its look's `scope`, e.g. `human-resources`): a name of the app, e.g. for what it
// remembers in `localStorage`; none outside a `MicroApp`.
const ScopeNameContext = /* @__PURE__ */ createContext<string | undefined>(undefined);

// The color scheme of the page: the computed CSS `color-scheme` of `<html>`. Only `dark` is dark, only `light` is
// light; anything else follows the system.
function currentScheme(): 'light' | 'dark' {
  const words = getComputedStyle(document.documentElement).colorScheme.split(/\s+/);
  const light = words.includes('light');
  const dark = words.includes('dark');

  if (light !== dark) {
    return dark ? 'dark' : 'light';
  }

  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

// No event for a changed computed style: any attribute change of `<html>` or `<body>` reads it again.
function subscribeScheme(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  const media = matchMedia('(prefers-color-scheme: dark)');

  observer.observe(document.documentElement, { attributes: true });
  observer.observe(document.body, { attributes: true });
  media.addEventListener('change', onChange);

  return () => {
    observer.disconnect();
    media.removeEventListener('change', onChange);
  };
}

/** The color scheme of the page (`<html>`'s computed `color-scheme`, else the system's), followed while it changes. */
function usePageScheme(): 'light' | 'dark' {
  return useSyncExternalStore(subscribeScheme, currentScheme);
}

/**
 * A scope of Mantine: its variables and color scheme are set on the app's class (`className`, given to the
 * `MantineProvider` as `cssVariablesSelector`), not on `:root`, as the app shares its page with others. The app is one
 * scope, the content of each dialog another (the dialogs are not inside the app's element). Its color scheme is the
 * page's, unless the app gives one (`scheme`, or `MicroApp`'s around it: e.g. an element's own in a shadow root).
 */
function MantineScope({ className, scheme, children }: {
  className: string;
  scheme?: 'light' | 'dark';
  children: ReactNode;
}): ReactElement {
  const pageScheme = usePageScheme();
  const appScheme = useContext(SchemeContext);

  return (
    <div className={className} data-mantine-color-scheme={scheme ?? appScheme ?? pageScheme}>
      {children}
    </div>
  );
}
