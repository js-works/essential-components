import '@mantine/core/styles.layer.css';
import '@mantine/dates/styles.layer.css';
import '../main/app/styles.css';
import '../main/rich-text/styles.css';

import { MantineProvider, Tabs } from '@mantine/core';
import { useEffect, useState } from 'react';

import { MicroAppProvider } from '../main/index.js';
import { createMantineTheme } from '../main/themes/index.js';
import { FormDemo } from './form-demo.js';
import { i18n } from './i18n.js';
import { MicroAppDemo } from './micro-app-demo.js';
import { RichTextDemo } from './rich-text-demo.js';
import { ThemesDemo } from './themes-demo.js';

export { Demo };

// The class of the demo's Mantine scope: Mantine's variables and color scheme are set on it, not on `:root` (the demo
// shares its page with others).
const SCOPE_CLASS = 'mantine-kit-demo';

const KIT = createMantineTheme();

// The page's color scheme (`<html>`: its computed `color-scheme`), followed while it changes.
function useScheme(): 'light' | 'dark' {
  const read = (): 'light' | 'dark' => {
    const scheme = getComputedStyle(document.documentElement).colorScheme;

    return scheme.includes('dark') && !scheme.includes('light') ? 'dark' : 'light';
  };
  const [scheme, setScheme] = useState(read);

  useEffect(() => {
    const observer = new MutationObserver(() => setScheme(read()));

    observer.observe(document.documentElement, { attributes: true });

    return () => observer.disconnect();
  }, []);

  return scheme;
}

// The demo: one tab per area of the kit, in the kit's theme and the page's scheme.
function Demo() {
  const scheme = useScheme();

  return (
    <MicroAppProvider i18n={i18n}>
      <MantineProvider
        theme={KIT.theme}
        cssVariablesResolver={KIT.cssVariablesResolver}
        forceColorScheme={scheme}
        cssVariablesSelector={`.${SCOPE_CLASS}`}
        deduplicateCssVariables={false}
        getRootElement={() => undefined}
      >
        <div className={SCOPE_CLASS} data-mantine-color-scheme={scheme}>
          <Tabs defaultValue="micro-app" keepMounted={false}>
            <Tabs.List>
              <Tabs.Tab value="micro-app">Micro-app</Tabs.Tab>
              <Tabs.Tab value="forms">Forms</Tabs.Tab>
              <Tabs.Tab value="rich-text">Rich text</Tabs.Tab>
              <Tabs.Tab value="themes">Themes</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panel value="micro-app">
              <MicroAppDemo />
            </Tabs.Panel>
            <Tabs.Panel value="forms" className="mantine-kit-demo__panel">
              <FormDemo />
            </Tabs.Panel>
            <Tabs.Panel value="rich-text" className="mantine-kit-demo__panel">
              <RichTextDemo />
            </Tabs.Panel>
            <Tabs.Panel value="themes" className="mantine-kit-demo__panel">
              <ThemesDemo scheme={scheme} />
            </Tabs.Panel>
          </Tabs>
        </div>
      </MantineProvider>
    </MicroAppProvider>
  );
}
