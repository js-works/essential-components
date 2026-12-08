import { html, render } from "lit";

// The lit adapter lives behind its own entry point (published as "@local/toasts/lit") so the
// main entry stays framework-free.
import { litToastAdapter } from "../main/bindings/lit/index.js";
import type { ToastAppearance, ToastPlacement, ToastSize, ToastType } from "../main/index.js";
import { createToastsController } from "../main/index.js";

// The result log next to the panel. Filled in by mountLitDemo() (bottom of this file).
const logEls = new Set<HTMLPreElement>();

function log(label: string, value?: unknown): void {
  const time = new Date().toLocaleTimeString();
  const body = value === undefined ? "" : " " + JSON.stringify(value, null, 2);
  for (const logEl of logEls) {
    logEl.textContent = `[${time}] ${label}${body}\n\n` + logEl.textContent;
  }
}

// `appearance` and `placement` are both read once, when the controller is built, so the
// pickers below can't just reassign them — each change has to tear the controller down
// and build a fresh one. Hence mutable module state plus a factory.
const INITIAL_APPEARANCE: ToastAppearance = "light";
const INITIAL_PLACEMENT: ToastPlacement = "top-end";
const INITIAL_SIZE: ToastSize = "medium";
const INITIAL_STACKED: StackedChoice = "no";

// Annotated, not inferred: TypeScript narrows the consts above to their literal types,
// so `let appearance = INITIAL_APPEARANCE` would be typed `"light"` and reject any other
// appearance.
let appearance: ToastAppearance = INITIAL_APPEARANCE;
let placement: ToastPlacement = INITIAL_PLACEMENT;
let size: ToastSize = INITIAL_SIZE;
let stacked: StackedChoice = INITIAL_STACKED;

function toastOptions() {
  return {
    maxVisible: 4,
    autoTitles: false,
    autoIcons: true,
    appearance,
    placement,
    size,
    stacked: stacked === "yes",
    overflow: "evict",
  } as const;
}

const toasts = createToastsController({
  adapter: litToastAdapter,
  ...toastOptions(),
});

// The pickers below change options the controller was created with. configure() replaces
// them on the live controller, so the stack currently on screen moves to the new corner /
// appearance instead of being destroyed and rebuilt with it.
function reconfigureToasts(): void {
  toasts.configure(toastOptions());
}

// "top-start" -> "Top start" for the demo labels.
function humanize(type: string): string {
  const spaced = type.replace(/-/g, " ").replace(/([A-Z])/g, " $1").toLowerCase();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

// A demo trigger button; uniform grayish look, clicks wired in the template below.
const notifier = (type: Exclude<ToastType, "loading">) => html`
  <button
    class="ui-button"
    @click=${() =>
      void toasts[type]({
        message: "Toast sent at " + new Date().toLocaleTimeString(),
        actions: [
          {
            label: "Click me",
            onClick: () => alert("Woohoo"),
          },
        ],
      })}
  >
    ${humanize(type)}
  </button>
`;

// Loading -> success/error the declarative way, via promise(): hand it the promise plus
// content for the three phases and it owns the transition, including the failure path.
// The toast is sticky while in flight (loading toasts have no countdown) and the same
// toast is swapped in place when the promise settles. The 3s timeout stands in for a
// request; `success` is written as a function to show it receiving the resolved value.
async function runLoadingToast(): Promise<void> {
  const work = new Promise<string>((resolve) =>
    setTimeout(() => resolve("Report ready"), 3000),
  );

  const result = toasts.promise(work, {
    loading: "Generating report…",
    success: (value) => value,
    error: "Could not generate the report",
  });

  // Rejects whenever the input promise does; this one always resolves, so there's
  // nothing to catch here.
  log("Toast promise settled", await result);
}

// The same transition driven by hand, via the loading() primitive that promise() is built
// on. Worth showing separately because the imperative form can do something promise()
// structurally cannot: keep updating the toast while the work is still in flight.
//
// The try/catch is not optional here — nothing reaps a loading toast, so a throw between
// loading() and the settle would strand it on screen. (This particular loop can't throw,
// but the shape is the point.)
async function runLoadingWithProgress(): Promise<void> {
  const toast = toasts.loading({
    message: "Uploading 0%",
    // Unclosable while in flight, so the upload can't be dismissed halfway.
    dismissible: false,
  });

  try {
    // 10% steps at 300ms each — 10 updates across the same 3s the promise() demo takes.
    // set() always replaces the whole toast, so `dismissible: false` has to be repeated
    // on every progress update or it would fall back to its default (true).
    for (let percent = 10; percent <= 100; percent += 10) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      toast.set({
        type: "loading",
        message: `Uploading ${percent}%`,
        dismissible: false,
      });
    }
    // dismissible isn't repeated here: set() defaults it to `true`, so the settled toast
    // is closable without having to say so explicitly.
    toast.set({ type: "success", message: "Upload complete" });
    log("Toast loading settled", "success");
  } catch (error) {
    toast.set({ type: "error", message: `Upload failed: ${String(error)}` });
    log("Toast loading settled", "error");
  }
}

const APPEARANCES: readonly ToastAppearance[] = ["light", "solid", "dark"];
const SIZES: readonly ToastSize[] = ["small", "medium", "large"];

// radioGroup labels its options from their values, so the choice is spelled yes/no rather
// than kept as a boolean and translated at the last moment.
type StackedChoice = "no" | "yes";
const STACKED_CHOICES: readonly StackedChoice[] = ["no", "yes"];

const PLACEMENTS: readonly ToastPlacement[] = [
  "top-start",
  "top-center",
  "top-end",
  "bottom-start",
  "bottom-center",
  "bottom-end",
];

// Shared by the appearance and size rows, which are structurally identical.
//
// Radios rather than checkboxes: the values in each group are mutually exclusive, and a
// native radio group also gets arrow-key navigation and "1 of 3" announcements for free.
// The browser owns the checked state, so a pick only has to update module state and
// rebuild — the page itself is rendered once and never re-rendered.
//
// The label above the options, like every field of the design language (ui-field--stacked).
// role="group" on a plain div, not <fieldset>/<legend>: a styled <legend> is laid out
// out-of-flow by the UA and won't sit as a flex item in the column. Named by aria-label rather
// than aria-labelledby, so the demo needs no ids (it may be on a page twice).
function radioGroup<T extends string>(
  name: string,
  label: string,
  options: readonly T[],
  initial: T,
  pick: (value: T) => void,
) {
  return html`
    <div class="ui-field ui-field--stacked" role="group" aria-label=${label}>
      <span aria-hidden="true">${label}</span>
      <div class="choice-options">
        ${options.map(
          (option) => html`
            <label class="choice-option">
              <input
                class="ui-radio"
                type="radio"
                name=${name}
                value=${option}
                ?checked=${option === initial}
                autocomplete="off"
                @change=${() => {
                  pick(option);
                  reconfigureToasts();
                  log(`Toast ${label.toLowerCase()}`, option);
                }}
              />
              ${humanize(option)}
            </label>
          `,
        )}
      </div>
    </div>
  `;
}

const appearancePicker = () =>
  radioGroup(
    "toast-appearance",
    "Appearance",
    APPEARANCES,
    INITIAL_APPEARANCE,
    (value) => {
      appearance = value;
    },
  );

const sizePicker = () =>
  radioGroup("toast-size", "Size", SIZES, INITIAL_SIZE, (value) => {
    size = value;
  });

// Worth raising several toasts before switching this on: a single one has nothing to
// stack behind it, so the difference only shows from the second one onward.
const stackedPicker = () =>
  radioGroup(
    "toast-stacked",
    "Stacked",
    STACKED_CHOICES,
    INITIAL_STACKED,
    (value) => {
      stacked = value;
    },
  );

// A <select> here rather than a radio row like the two groups above: six options with
// two-word labels would wrap across several lines in this column, where a select stays
// one compact control. Same one-of-many semantics either way.
const placementPicker = () => html`
  <label class="ui-field ui-field--stacked">
    ToastPlacement
    <select
      class="ui-select"
      autocomplete="off"
      @change=${(event: Event) => {
        placement = (event.target as HTMLSelectElement).value as ToastPlacement;
        reconfigureToasts();
        log("Toast placement", placement);
      }}
    >
      ${PLACEMENTS.map(
        (option) => html`
          <option value=${option} ?selected=${option === INITIAL_PLACEMENT}>
            ${humanize(option)}
          </option>
        `,
      )}
    </select>
  </label>
`;

// -------------------------------------------------------------------
// The Lit panel, next to the result log. The demo element (toasts-demo.ts) renders it
// into its container.
// -------------------------------------------------------------------

const resultLog = html`
  <section class="ui-stack ui-stack--tight toasts-demo-results">
    <h2 class="ui-heading">Result log</h2>
    <pre class="toasts-demo-log" aria-live="polite"></pre>
  </section>
`;

const toastsPanel = html`
  <div class="ui-columns">
    <div class="ui-stack">
      <section class="ui-stack ui-stack--tight">
        <h2 class="ui-heading">Toasts</h2>
        <div class="toasts-demo-row">
          ${notifier("info")} ${notifier("success")} ${notifier("warn")}
          ${notifier("error")}
          <button class="ui-button" @click=${() => void runLoadingToast()}>
            Loading → Success
          </button>
          <button class="ui-button" @click=${() => void runLoadingWithProgress()}>
            Loading with progress
          </button>
          <button
            class="ui-button"
            @click=${() => void toasts.info({ message: "This one stays until it is closed.", duration: Infinity })}
          >
            Stays
          </button>
          <button class="ui-button" @click=${() => toasts.dismissAll()}>Dismiss all</button>
        </div>
        <div class="toasts-demo-row">${appearancePicker()}</div>
        <div class="toasts-demo-row">${sizePicker()}</div>
        <div class="toasts-demo-row">${stackedPicker()}</div>
        <div class="toasts-demo-row">${placementPicker()}</div>
      </section>
    </div>
    ${resultLog}
  </div>
`;

// Renders the panel into its container (once: the controller is module-level, so its
// toasts outlive a move of the element) and registers its result log.
export function mountLitDemo(container: HTMLElement): void {
  render(toastsPanel, container);

  const logEl = container.querySelector<HTMLPreElement>(".toasts-demo-log");

  if (logEl) {
    logEls.add(logEl);
  }
}
