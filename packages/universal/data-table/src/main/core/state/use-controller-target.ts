import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import type { ControllerTarget } from '../controller.js';
import { connectController, notifySelection } from '../controller.js';

export { useControllerTarget };

// The table as the app's controller (optional) reaches it: a target that always uses the latest state. Returned too,
// for the table's own calls (its Reload button, a source's change). One controller serves one table: connecting a
// second mounted table throws (see controller.ts).
function useControllerTarget(
  controller: object | undefined,
  target: ControllerTarget,
  selectedRows: readonly unknown[],
): ControllerTarget {
  const latestRef = useRef(target);

  // A layout effect: a call right after a render (e.g. `editRow` from a click on a row that just came) already gets the
  // state of that render, not the one before.
  useLayoutEffect(() => {
    latestRef.current = target;
  });

  const [stable] = useState<ControllerTarget>(() => ({
    reload: () => latestRef.current.reload(),
    clearRowSelection: () => latestRef.current.clearRowSelection(),
    getSelectedRows: () => latestRef.current.getSelectedRows(),
    editRow: (row) => latestRef.current.editRow(row),
    addRow: (template) => latestRef.current.addRow(template),
    getPageSize: () => latestRef.current.getPageSize(),
    setPageSize: (next) => latestRef.current.setPageSize(next),
  }));

  useEffect(() => {
    if (controller !== undefined) {
      notifySelection(controller);
    }
  }, [controller, selectedRows]);

  useEffect(() => (controller === undefined ? undefined : connectController(controller, stable)), [controller]);

  return stable;
}
