import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useLayoutEffect, useReducer, useRef } from 'react';

import type { ContentAdapter } from '../api/index.js';
import * as classes from '../core/view/classes.js';

export type { ContentRenderer };
export { ContentRefreshContext, contentRendererOf, nodeContent };

// Turns the content of the element's API (a string, content of the adapter's type, or a function that returns one of
// them) into React nodes. Strings are rendered by us, as text; everything else by the content adapter.
type ContentRenderer = (value: unknown) => ReactNode;

// Reports when the content functions are to be called again though nothing above them rendered (the converted
// content is made once, and React skips an element that did not change): a change of the table's selection, so a
// label may follow it ("Selected file", "Selected files"). Set by the element's render.
const ContentRefreshContext = createContext<((listener: () => void) => () => void) | null>(null);

// The default adapter, for DOM nodes.
const nodeContent: ContentAdapter<Node> = {
  render: (content, container) => container.replaceChildren(content),
};

function contentRendererOf(adapter: ContentAdapter<unknown>): ContentRenderer {
  // An empty container that React creates and never touches again: the adapter fills it after every render.
  function AdapterContent({ content }: { content: unknown }) {
    const ref = useRef<HTMLSpanElement>(null);

    useLayoutEffect(() => {
      if (ref.current !== null) {
        adapter.render(content, ref.current);
      }
    }, [content]);

    useLayoutEffect(() => {
      const container = ref.current;

      return () => {
        if (container !== null) {
          adapter.clear?.(container);
        }
      };
    }, []);

    return <span ref={ref} className={classes.adapterContent} />;
  }

  // A function is called while rendering, so each place gets its own content (a DOM node can be in one place only),
  // and it is called again on every render (e.g. after a change of the language).
  function Content({ value }: { value: unknown }): ReactNode {
    const subscribe = useContext(ContentRefreshContext);
    const [, refresh] = useReducer((count: number) => count + 1, 0);

    useEffect(() => (typeof value === 'function' ? subscribe?.(refresh) : undefined), [subscribe, value]);

    const content: unknown = typeof value === 'function' ? value() : value;

    return typeof content === 'string' ? content : <AdapterContent content={content} />;
  }

  return (value) => (value === undefined ? undefined : <Content value={value} />);
}
