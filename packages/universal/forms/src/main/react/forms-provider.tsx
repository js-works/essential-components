import type { ReactNode } from 'react';
import { createContext, createElement, useContext, useLayoutEffect, useMemo, useRef } from 'react';

import type { FormsContextValue } from '../core/forms-context.js';
import { askFormsConfig, ContextRequestEvent, formsContext } from '../core/forms-context.js';
import type { FormsTheme } from '../index.js';
import { FormsProviderElement } from '../index.js';
import type { FormsProviderProps } from './api.js';
import { createRegistry } from './registry.js';

export { FormsProvider, useProvidedConfig };

// The provider's values in the React tree: they reach a field across a portal, which the DOM's request does not.
const FormsReactContext = createContext<FormsContextValue | null>(null);

const tagOf = createRegistry('forms-provider', () => class extends FormsProviderElement {});

/**
 * The i18n adapter and the theme of the fields inside: an internal provider element (`FormsProviderElement`), so the
 * fields follow a change in place, and React's context, so they get them across a portal too. A prop left out is the
 * outer provider's; without any provider, English texts and the default theme. On the server only its children.
 */
function FormsProvider({ i18n, theme, children }: FormsProviderProps): ReactNode {
  const outer = useContext(FormsReactContext);
  const look = useSameTheme(theme);
  const adapter = i18n ?? outer?.i18n;
  const inherited = look ?? outer?.theme;
  const value = useMemo(() => ({ i18n: adapter, theme: inherited }), [adapter, inherited]);
  const provided = createElement(FormsReactContext.Provider, { value }, children);

  if (typeof customElements === 'undefined') {
    return provided;
  }

  // React sets them as the element's properties, before it is connected (so the fields get them at once).
  return createElement(tagOf(), { i18n: i18n ?? null, theme: look ?? null }, provided);
}

// The theme as last given while its values stay the same (a theme made in a render is no change).
function useSameTheme(theme: FormsTheme | undefined): FormsTheme | undefined {
  const last = useRef(theme);

  if (theme !== last.current && JSON.stringify(theme) !== JSON.stringify(last.current)) {
    last.current = theme;
  }

  return last.current;
}

// A field component's element answers its own request from React's provider (when there is one), and asks again
// once mounted and after every change: across a portal the first request, on connect, reached no provider.
function useProvidedConfig(element: HTMLElement | null): void {
  const value = useContext(FormsReactContext);

  useLayoutEffect(() => {
    if (element === null || value === null) {
      return;
    }

    const answer = (event: Event) => {
      if (event instanceof ContextRequestEvent && event.context === formsContext && event.contextTarget === element) {
        event.stopPropagation();
        event.callback(value, () => {});
      }
    };

    element.addEventListener('context-request', answer);
    (element as HTMLElement & { [askFormsConfig]: () => void })[askFormsConfig]();

    return () => element.removeEventListener('context-request', answer);
  }, [element, value]);
}
