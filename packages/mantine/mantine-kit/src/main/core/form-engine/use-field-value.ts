import { useCallback, useSyncExternalStore } from 'react';

import type { FormField } from './api/index.js';
import { coreOf } from './form-core.js';

export { useFieldValue };

/**
 * The current value of one field, for what depends on it (a live hint, another field shown or not); the component
 * renders again only when that field changes.
 */
function useFieldValue<T>(field: FormField<T>): T | undefined {
  const { core, path } = coreOf(field as FormField<unknown>);
  const subscribe = useCallback((listener: () => void) => core.subscribe(path, listener), [core, path]);
  const version = () => core.version(path);

  useSyncExternalStore(subscribe, version, version);

  return core.store.values[path] as T | undefined;
}
