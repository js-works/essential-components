// -------------------------------------------------------------------
// The React i18n demo: switching the language while a dialog is open.
// -------------------------------------------------------------------
//
// One dialog, one paragraph in it, one button that changes the language. Nothing else, so
// that the two halves of the answer are visible on their own.
//
// # Your content follows because it subscribes
//
//   The JSX handed to `content` is a snapshot, not a live binding. React re-renders it
//   when a context it reads changes, which is exactly what `useTranslation()` gives you in
//   a real app. Read the language from a prop instead of from context and the content
//   stays in the language it opened with, no matter what else you do.
//
// # The library's own chrome follows because of the adapter
//
//   Button labels and the default title come from the i18n adapter (`config.i18n`), which
//   the core reads while building a spec. A new adapter (here: one per language, built in
//   the component, as with an i18n that only exists inside React) makes the provider
//   rebuild the dialog on screen; an adapter that reports its changes (`onChange`) needs no
//   new identity.
//
// # The button is inside the dialog on purpose
//
//   A modal <dialog> is in the top layer, so nothing behind the backdrop can be clicked
//   while it is open. Switching the language from outside would mean closing the dialog
//   first, which is the one thing this page is not about. The page has its own copy of the
//   switch for when no dialog is up.

import { createContext, use, useState } from "react";
import { createRoot } from "react-dom/client";

import { OverlaysProvider, useDialogs } from "../main/bindings/react/index.js";
import type { I18nAdapter, OverlaysTextKey } from "../main/index.js";

type Lang = "en" | "de";

/** What the library asks for (the demo has no MessageFormat: plain texts). Missing keys fall back to the built-in English. */
const CHROME: Record<Lang, Partial<Record<OverlaysTextKey, string>>> = {
  en: {},
  de: {
    buttonOk: "Ok",
    buttonCancel: "Abbrechen",
    titleConfirmCritical: "Bestätigung",
  },
};

/** What this page says for itself. The library never sees these. */
const UI = {
  en: {
    heading: "React i18n demo",
    open: "Delete customer",
    question: "Delete Jane Doe? This cannot be undone.",
    switch: "Auf Deutsch umschalten",
    hint: "Open the dialog, then switch the language from inside it. The paragraph, the title and the buttons all change.",
    confirmed: "deleted",
    canceled: "canceled",
  },
  // Umlauts are content, not decoration: this is what the page says to a German reader.
  de: {
    heading: "React-i18n-Demo",
    open: "Kunde löschen",
    question:
      "Jane Doe wirklich löschen? Das kann nicht rückgängig gemacht werden.",
    switch: "Switch to English",
    hint: "Dialog öffnen, dann von innen die Sprache umschalten. Absatz, Titel und Buttons wechseln mit.",
    confirmed: "gelöscht",
    canceled: "abgebrochen",
  },
} as const;

// Stands in for i18next's provider. What matters is that dialog content reads the language
// from *here* rather than from a prop captured when the dialog opened.
const LangContext = createContext<{ lang: Lang; toggle: () => void }>({
  lang: "en",
  toggle: () => {},
});

const useLang = () => use(LangContext);

function Question() {
  const { lang, toggle } = useLang();
  return (
    <>
      <p>{UI[lang].question}</p>
      <p>
        <button className="ui-button" type="button" onClick={toggle}>
          {UI[lang].switch}
        </button>
      </p>
    </>
  );
}

function Page() {
  const dialogs = useDialogs();
  const { lang, toggle } = useLang();
  const [log, setLog] = useState<string[]>([]);

  // The log stores what happened, not a sentence about it. `lang` in this closure is
  // pinned to whatever it was when the dialog opened, so translating here would write a
  // stale line; resolving on render instead means the log re-translates with everything
  // else. That is the same rule the dialog content follows.
  async function remove() {
    const result = await dialogs.confirmCritical({ content: <Question /> });
    setLog((prev) =>
      [result.canceled ? "canceled" : "confirmed", ...prev].slice(0, 6),
    );
  }

  return (
    <div className="ui-stack">
      <h2 className="ui-heading">{UI[lang].heading}</h2>
      <div className="ui-toolbar">
        <button className="ui-button" onClick={remove}>
          {UI[lang].open}
        </button>
        <button className="ui-button" onClick={toggle}>
          {UI[lang].switch}
        </button>
      </div>
      <p className="ui-note">{UI[lang].hint}</p>
      <ul className="overlays-list">
        {log.map((key, i) => (
          <li key={i}>
            {key === "confirmed" ? UI[lang].confirmed : UI[lang].canceled}
          </li>
        ))}
      </ul>
    </div>
  );
}

// One adapter per language, the same object while the language stays (a new one on a switch).
const ADAPTERS: Record<Lang, I18nAdapter> = {
  en: adapterFor("en"),
  de: adapterFor("de"),
};
const adapterOf = (lang: Lang): I18nAdapter => ADAPTERS[lang];

function adapterFor(lang: Lang): I18nAdapter {
  return {
    currentLocale: () => lang,
    translate: (namespace, key) =>
      namespace === "overlays" ? (CHROME[lang][key as OverlaysTextKey] ?? null) : null,
  };
}

function App() {
  const [lang, setLang] = useState<Lang>("en");
  const toggle = () => setLang(lang === "en" ? "de" : "en");

  return (
    <LangContext value={{ lang, toggle }}>
      <OverlaysProvider config={{ i18n: adapterOf(lang), dialogs: { icons: true } }}>
        <Page />
      </OverlaysProvider>
    </LangContext>
  );
}

// Renders the demo into the container (a tab panel of overlays-demo.ts). Returns the unmount.
export function mountReactI18nDemo(container: Element): () => void {
  const root = createRoot(container);
  root.render(<App />);
  return () => root.unmount();
}
