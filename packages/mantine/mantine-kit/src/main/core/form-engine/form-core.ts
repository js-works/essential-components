import type { z } from 'zod';

import type { FormField, I18nAdapter, ValidateOn } from './api/index.js';
import { createTranslator, type ErrorData } from './i18n.js';
import { DEFAULT_MESSAGE, issueToError } from './issues.js';
import { collectFields, type FieldInfo, getPath, setPath } from './schema.js';

export type { FieldHandle, FormCore };
export { coreOf, createFormCore, isChanged, isValid, sameValue };

// The state of a form and who listens to it: each field component to its own field (a keystroke re-renders only it),
// the form's hook to the form-wide state (valid, the form's error, submitting). After every change the state of each
// field and of the form is compared with the last one, and only those that changed are told.

interface Store {
  schema: z.ZodObject<any>;
  fields: FieldInfo[];
  byPath: Map<string, FieldInfo>;
  initial: Record<string, unknown>;
  values: Record<string, unknown>;
  output: unknown;
  dirty: Set<string>;
  shown: Set<string>;
  /** Shown fields that turned invalid while being edited: red only, the message follows on blur or submit. */
  quiet: Set<string>;
  errors: Map<string, ErrorData>;
  rootError?: ErrorData | undefined;
  serverErrors: Map<string, ErrorData>;
  serverFormError?: ErrorData | undefined;
  submitAttempted: boolean;
  submitting: boolean;
  elements: Map<string, Element>;
  formEl: HTMLFormElement | null;
}

type Listener = () => void;

interface FormCore {
  readonly store: Store;
  readonly t: ReturnType<typeof createTranslator>;
  /** The latest render's: the adapter, the prefix of the label keys. */
  adapter: I18nAdapter | undefined;
  labels: string | undefined;
  idBase: string;
  /** The handles, nested like the schema; made once. */
  readonly field: Record<string, unknown>;
  subscribe(path: string, listener: Listener): () => void;
  version(path: string): number;
  subscribeForm(listener: Listener): () => void;
  formVersion(): number;
  /** Runs a change of the state, then tells the fields and the form whose state changed. */
  commit(mutate: () => void): void;
  /** Tells everyone (e.g. the language changed). */
  touchAll(): void;
  change(path: string, value: unknown, validateOn: ValidateOn): void;
  blur(path: string): void;
  refFor(path: string): (element: Element | null) => void;
  idOf(path: string): string;
  /** The error the user currently sees ("user-invalid"). */
  displayed(path: string): ErrorData | undefined;
  /** Whether the message of a displayed error is visible too (otherwise the field is only marked as invalid). */
  messageVisible(path: string): boolean;
}

type FieldHandle = { readonly core: FormCore; readonly path: string };

const FIELD = Symbol('field');

function coreOf(field: FormField<unknown>): FieldHandle {
  const handle = (field as unknown as { [FIELD]?: FieldHandle })[FIELD];

  if (handle === undefined) {
    throw new Error('A field component needs a field of a form (`bind={form.field.name}`).');
  }

  return handle;
}

function createFormCore(schema: z.ZodObject<any>, initialValues: unknown, t: ReturnType<typeof createTranslator>) {
  const fields = collectFields(schema);
  const initial: Record<string, unknown> = {};
  for (const f of fields) {
    const given = getPath(initialValues, f.path);
    initial[f.path] = given !== undefined ? given : (f.defaultValue ?? (f.kind === 'boolean' ? false : undefined));
  }
  const store: Store = {
    schema,
    fields,
    byPath: new Map(fields.map((f) => [f.path, f])),
    initial,
    values: { ...initial },
    output: undefined,
    dirty: new Set(),
    shown: new Set(),
    quiet: new Set(),
    errors: new Map(),
    serverErrors: new Map(),
    submitAttempted: false,
    submitting: false,
    elements: new Map(),
    formEl: null,
  };
  validate(store);

  const listeners = new Map<string, Set<Listener>>();
  const formListeners = new Set<Listener>();
  const versions = new Map<string, number>(fields.map((f) => [f.path, 0]));
  let formVersion = 0;
  const refs = new Map<string, (element: Element | null) => void>();

  const displayed = (path: string) =>
    store.serverErrors.get(path) ?? (store.shown.has(path) ? store.errors.get(path) : undefined);
  const messageVisible = (path: string) => store.serverErrors.has(path) || !store.quiet.has(path);

  // What a field component shows; the same string, the same rendering.
  const fieldState = (path: string) => {
    const err = displayed(path);
    const value = store.values[path];
    const shownValue = value instanceof Date
      ? value.getTime()
      : typeof value === 'object' && value !== null
      ? JSON.stringify(value)
      : value;
    const error = err === undefined ? '' : `${err.key}:${JSON.stringify(err.params ?? null)}:${messageVisible(path)}`;
    return [typeof value, String(shownValue), error, store.errors.has(path) || store.serverErrors.has(path)].join('|');
  };
  const formState = () =>
    [
      isValid(store),
      store.submitting,
      store.submitAttempted,
      store.serverFormError?.key ?? '',
      store.rootError?.key ?? '',
    ].join('|');

  const last = new Map<string, string>(fields.map((f) => [f.path, fieldState(f.path)]));
  let lastForm = formState();

  const notify = (set: Set<Listener> | undefined) => {
    for (const listener of [...(set ?? [])]) listener();
  };

  const core: FormCore = {
    store,
    t,
    adapter: undefined,
    labels: undefined,
    idBase: '',
    field: {},
    subscribe(path, listener) {
      let set = listeners.get(path);
      if (set === undefined) {
        set = new Set();
        listeners.set(path, set);
      }
      set.add(listener);
      return () => set.delete(listener);
    },
    version: (path) => versions.get(path) ?? 0,
    subscribeForm(listener) {
      formListeners.add(listener);
      return () => formListeners.delete(listener);
    },
    formVersion: () => formVersion,
    commit(mutate) {
      mutate();
      const changed: string[] = [];
      for (const f of fields) {
        const state = fieldState(f.path);
        if (state !== last.get(f.path)) {
          last.set(f.path, state);
          versions.set(f.path, (versions.get(f.path) ?? 0) + 1);
          changed.push(f.path);
        }
      }
      const form = formState();
      const formChanged = form !== lastForm;
      if (formChanged) {
        lastForm = form;
        formVersion++;
      }
      for (const path of changed) notify(listeners.get(path));
      if (formChanged) notify(formListeners);
    },
    touchAll() {
      for (const f of fields) versions.set(f.path, (versions.get(f.path) ?? 0) + 1);
      formVersion++;
      for (const f of fields) notify(listeners.get(f.path));
      notify(formListeners);
    },
    // Like the browser's :user-invalid: a field the user has left (or a submitted one) is marked as invalid at once,
    // while typing too. But a field that turns invalid while being edited gets its message only on blur (or submit),
    // like the native bubble, which never appears while typing. A message that was visible stays and follows the
    // value.
    change(path, value, validateOn) {
      core.commit(() => {
        const before = displayed(path);
        store.values[path] = value;
        store.dirty.add(path);
        if (validateOn === 'change') store.shown.add(path);
        store.serverErrors.delete(path);
        validate(store);
        if (!displayed(path)) store.quiet.delete(path);
        else if (!before && validateOn !== 'change') store.quiet.add(path);
      });
    },
    blur(path) {
      if (!store.dirty.has(path)) return;
      core.commit(() => {
        store.shown.add(path);
        store.quiet.delete(path);
      });
    },
    refFor(path) {
      let ref = refs.get(path);
      if (ref === undefined) {
        ref = (element) => {
          if (element) store.elements.set(path, element);
          else store.elements.delete(path);
        };
        refs.set(path, ref);
      }
      return ref;
    },
    idOf: (path) => `${core.idBase}${path.replace(/\./g, '-')}`,
    displayed,
    messageVisible,
  };

  for (const f of fields) {
    const handle: FieldHandle = { core, path: f.path };
    setPath(core.field, f.path, Object.freeze({ [FIELD]: handle }));
  }

  return core;
}

function validate(store: Store): void {
  const data: Record<string, any> = {};
  for (const f of store.fields) setPath(data, f.path, store.values[f.path]);
  const result = store.schema.safeParse(data, { error: () => DEFAULT_MESSAGE });
  store.errors.clear();
  store.rootError = undefined;
  if (result.success) {
    store.output = result.data;
    return;
  }
  for (const iss of result.error.issues) {
    const path = iss.path.map(String).join('.');
    const info = store.byPath.get(path);
    if (info) {
      if (!store.errors.has(path)) store.errors.set(path, issueToError(iss, info, store.values[path]));
    } else {
      store.rootError ??= issueToError(iss, undefined, data);
    }
  }
}

const isValid = (s: Store) => s.errors.size === 0 && !s.rootError;

/** Whether two values of a field are the same: empty ones (undefined, null, '', []) alike, dates by time, the rest by JSON. */
function sameValue(a: unknown, b: unknown): boolean {
  const empty = (v: unknown) => v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);
  if (empty(a) && empty(b)) return true;
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  if (typeof a === 'object' && a !== null && typeof b === 'object' && b !== null) {
    return JSON.stringify(a) === JSON.stringify(b);
  }
  return Object.is(a, b);
}

/** Whether a value differs from the initial one (a value changed and changed back does not count). */
const isChanged = (s: Store) => s.fields.some((f) => !sameValue(s.values[f.path], s.initial[f.path]));
