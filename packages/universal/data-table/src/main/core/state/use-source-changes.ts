import { useEffect, useState } from 'react';

import type { RowSource } from '../../api/react/index.js';

export { useSourceChanges };

// A source that reports its changes (`onChange`) reloads the table: once for all the changes of one task. While the
// table is `busy` (the edit form or the filter view is open), the reload waits until it is not, so neither the draft
// nor the user's place is lost.
function useSourceChanges<Row>(source: RowSource<Row>, busy: boolean, reload: () => void): void {
  const onSourceChange = typeof source === 'function' ? undefined : source.onChange;
  const [sourceChanged, setSourceChanged] = useState(false);

  useEffect(() => {
    if (onSourceChange === undefined) {
      return;
    }

    let active = true;
    let pending = false;

    const unsubscribe = onSourceChange(() => {
      if (pending) {
        return;
      }

      pending = true;
      queueMicrotask(() => {
        pending = false;

        if (active) {
          setSourceChanged(true);
        }
      });
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [onSourceChange]);

  useEffect(() => {
    if (sourceChanged && !busy) {
      setSourceChanged(false);
      reload();
    }
  }, [sourceChanged, busy]);
}
