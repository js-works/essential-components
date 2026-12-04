import type { RefObject } from 'react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import type { RowEdit } from '../state/use-row-edit.js';
import { FILTER_VIEW_CLOSE_TIME, FILTER_VIEW_OPEN_TIME } from './filter-shared.js';
import { reducedMotion } from './motion.js';

export { useEditFormMotion };

// How long the edit form unfolds and its row folds up, and how long they play back: the times and the easings of the
// filter view, the same as `.editFormCell` in the stylesheet.
const EDIT_FORM_OPEN_TIME = FILTER_VIEW_OPEN_TIME;
const EDIT_FORM_CLOSE_TIME = FILTER_VIEW_CLOSE_TIME;

// The folding of the edited row: kept at its end (`fill`) until it is cancelled; and played back.
const FOLD_TIMING: KeyframeAnimationOptions = {
  duration: EDIT_FORM_OPEN_TIME,
  easing: 'cubic-bezier(0.2, 0, 0, 1)',
  fill: 'forwards',
};
const UNFOLD_TIMING: KeyframeAnimationOptions = { duration: EDIT_FORM_CLOSE_TIME, easing: 'ease-in', fill: 'forwards' };

// The motion of the edit form: its row folds up while it unfolds, and back on "Cancel"; and its focus. `cancel` closes
// the form (the table's); the `cancelEdit` returned plays the folding back first. `closing`: the form is folding up.
function useEditFormMotion<Row>(
  rootRef: RefObject<HTMLElement | null>,
  edit: RowEdit<Row> | undefined,
  cancel: () => void,
) {
  const editKey = edit?.key;

  // The rows of the edited row (its data row, and its detail row), not its form.
  const editedRows = (root: HTMLElement, key: string) =>
    [...root.querySelectorAll<HTMLElement>('[role="row"][data-row-key]:not([data-edit-form])')].filter((row) =>
      row.getAttribute('data-row-key') === key
    );

  // The folding of the edited row, per cell (see below): the cell, its keyframes and its animation. And the form being
  // folded up by "Cancel", before it closes.
  const foldRef = useRef<{ cell: HTMLElement; keyframes: readonly Keyframe[]; animation: Animation }[]>([]);
  // By the id of the edit, not the key of its row: the same row may be opened again right after.
  const [closingId, setClosingId] = useState<number | undefined>(undefined);
  const closing = edit !== undefined && closingId === edit.id;
  const closeTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(closeTimerRef.current), []);

  // "Cancel" (and Escape) the other way round: the form folds up while its row unfolds again, in the same time, and the
  // rest of the table fades back; then the form closes. Meanwhile nothing in the form reacts. Not while the draft is
  // saved. With reduced motion at once.
  const cancelEdit = () => {
    if (edit === undefined || edit.saving || closing) {
      return;
    }

    if (reducedMotion()) {
      cancel();

      return;
    }

    setClosingId(edit.id);
    // Its keyframes backwards, as a new animation: `reverse()` would also turn the easing around, and the row would lag
    // behind the form.
    for (const fold of foldRef.current) {
      fold.animation.cancel();
      fold.animation = fold.cell.animate([...fold.keyframes].reverse(), UNFOLD_TIMING);
    }

    closeTimerRef.current = setTimeout(cancel, EDIT_FORM_CLOSE_TIME);
  };

  // The form takes the place of its row: while it unfolds (CSS, `@starting-style`), the row folds up in the same time,
  // from its measured height to none (a Web Animation: CSS cannot animate from `auto`). It stays folded while the form
  // is open (`fill`); "Cancel" plays it back (see above). Before the first paint, so nothing flashes. With reduced
  // motion at once.
  useLayoutEffect(() => {
    const root = rootRef.current;

    if (editKey === undefined || root === null) {
      return;
    }

    const timing = reducedMotion() ? { ...FOLD_TIMING, duration: 0 } : FOLD_TIMING;
    const folds = editedRows(root, editKey).flatMap((row) =>
      [...row.children].flatMap((cell) => {
        if (!(cell instanceof HTMLElement) || typeof cell.animate !== 'function') {
          return [];
        }

        const { paddingTop, paddingBottom, borderBottomWidth } = getComputedStyle(cell);
        const keyframes: readonly Keyframe[] = [
          {
            boxSizing: 'border-box',
            overflow: 'hidden',
            maxHeight: `${cell.getBoundingClientRect().height}px`,
            paddingTop,
            paddingBottom,
            borderBottomWidth,
            opacity: 1,
          },
          {
            boxSizing: 'border-box',
            overflow: 'hidden',
            maxHeight: '0px',
            paddingTop: '0px',
            paddingBottom: '0px',
            borderBottomWidth: '0px',
            opacity: 0,
          },
        ];

        return [{ cell, keyframes, animation: cell.animate([...keyframes], timing) }];
      })
    );

    foldRef.current = folds;

    return () => {
      // Closed another way meanwhile (e.g. by a new load): a pending close of "Cancel" is not for the next form.
      clearTimeout(closeTimerRef.current);
      foldRef.current = [];
      folds.forEach((fold) => fold.animation.cancel());
    };
  }, [editKey]);

  // The edit form gets the focus in its first editor (a text is selected), and comes into view (its buttons too), as
  // far as it fits, once it has unfolded. When it closes, the focus goes back to where it was (e.g. the row's "Edit" or
  // a button of the toolbar), else to the first button of the row's actions.
  useEffect(() => {
    const root = rootRef.current;

    if (editKey === undefined || root === null) {
      return;
    }

    const before = document.activeElement;
    const form = root.querySelector<HTMLElement>('[data-edit-form] [role="cell"]');
    const first = form?.querySelector<HTMLElement>(':is(input, textarea, select, button)');
    const timer = setTimeout(() => form?.scrollIntoView({ block: 'nearest' }), EDIT_FORM_OPEN_TIME);

    first?.focus({ preventScroll: true });

    if (first instanceof HTMLInputElement) {
      first.select();
    }

    return () => {
      clearTimeout(timer);

      if (before instanceof HTMLElement && before.isConnected && root.contains(before) && !before.closest('[inert]')) {
        before.focus();
      } else if (document.activeElement === null || document.activeElement === document.body) {
        editedRows(root, editKey)[0]?.querySelector<HTMLElement>('[data-row-actions] button')?.focus();
      }
    };
  }, [editKey]);

  return { closing, cancelEdit };
}
