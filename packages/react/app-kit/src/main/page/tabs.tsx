import type { KeyboardEvent, ReactElement } from 'react';
import { useId, useRef } from 'react';

import type { TabsProps } from './api/tabs.js';

export { Tabs };

// The keys that move the selection, by their offset in the list (Home and End: the first and the last).
const STEPS: Readonly<Record<string, number>> = { ArrowLeft: -1, ArrowRight: 1 };

/**
 * Tabs in the design language's look, with their selected panel below them: the tab list of ARIA (one tab stop, the
 * selected tab; Left and Right select the previous and the next tab, wrapping; Home and End the first and the last),
 * the selected tab's content in its panel (only it is mounted).
 */
function Tabs({ items, value, onChange, label, children }: TabsProps): ReactElement {
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const index = items.findIndex((item) => item.key === value);
  const tabId = (key: string) => `${id}-tab-${key}`;

  const select = (next: number) => {
    const item = items[(next + items.length) % items.length];

    if (item === undefined) {
      return;
    }

    onChange(item.key);
    list.current?.querySelector<HTMLElement>(`[id="${CSS.escape(tabId(item.key))}"]`)?.focus();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const step = STEPS[event.key];
    const target = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : undefined;

    if (step === undefined && target === undefined) {
      return;
    }

    event.preventDefault();
    select(target ?? index + (step ?? 0));
  };

  return (
    <>
      <div ref={list} className="app-kit__tabs" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {items.map((item) => (
          <button
            key={item.key}
            id={tabId(item.key)}
            className="app-kit__tab"
            type="button"
            role="tab"
            aria-selected={item.key === value}
            aria-controls={`${id}-panel`}
            tabIndex={item.key === value ? 0 : -1}
            onClick={() => onChange(item.key)}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>
      <div
        id={`${id}-panel`}
        className="app-kit__tab-panel"
        role="tabpanel"
        aria-labelledby={index === -1 ? undefined : tabId(value)}
      >
        {children}
      </div>
    </>
  );
}
