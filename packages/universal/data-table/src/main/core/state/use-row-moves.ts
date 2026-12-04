import type { Dispatch, SetStateAction } from 'react';
import { useEffect, useRef, useState } from 'react';

import type { DataTableProps } from '../../api/react/index.js';
import type { Segment, SegmentMove } from '../grouping.js';
import { flatRows } from '../grouping.js';
import type { Texts } from '../texts.js';
import { withKey } from './keys.js';

export type { RowMoves };
export { useRowMoves };

// The runs of the page (see grouping.ts) as the user moved its rows, with the changes of the groups' totals, until the
// next load (then the source's order counts again).
type RowMoves<Row> = { segments: readonly Segment<Row>[]; deltas: ReadonlyMap<string, number> };

type RowMovesParams<Row> = {
  reorder: DataTableProps<Row>['reorder'];
  texts: Texts;
  // A failed save: the page is loaded again (the source's order is the truth).
  onSaveFailed: () => void;
};

// Moving rows (`reorder`): at once on the screen, then `reorder` saves the move. The saves run one after the other (a
// move never overtakes the one before it); a failed one is logged.
function useRowMoves<Row>({ reorder, texts, onSaveFailed }: RowMovesParams<Row>) {
  const [moved, setMoved] = useState<RowMoves<Row> | undefined>(undefined);
  // What a screen reader hears after a move ("Moved to position 3").
  const [announcement, setAnnouncement] = useState('');
  const savingRef = useRef<Promise<void>>(Promise.resolve());
  const reorderRef = useRef(reorder);
  const onSaveFailedRef = useRef(onSaveFailed);

  useEffect(() => {
    reorderRef.current = reorder;
    onSaveFailedRef.current = onSaveFailed;
  });

  // Applies a move (`plan`, from `segments`). `grouped`: the table has `groupBy`, so a row may change its group.
  const move = (
    plan: SegmentMove<Row>,
    segments: readonly Segment<Row>[],
    grouped: boolean,
    setCollapsedGroups: Dispatch<SetStateAction<ReadonlySet<string>>>,
  ) => {
    const next = flatRows(plan.segments);
    const origin = grouped ? segments.find((segment) => segment.rows.includes(plan.row))?.key : undefined;
    const deltas = new Map(moved?.deltas);

    if (origin !== plan.group) {
      if (origin !== undefined) {
        deltas.set(origin, (deltas.get(origin) ?? 0) - 1);
      }

      if (plan.group !== undefined) {
        deltas.set(plan.group, (deltas.get(plan.group) ?? 0) + 1);
      }
    }

    setMoved({ segments: plan.segments, deltas });

    // The group a row leaves empty collapses (nothing left to show), and a collapsed empty group the row lands in
    // expands (the row is its only content). A group that has rows keeps its state, also a collapsed one the row lands
    // in: opening a long list would push everything down; its count changes.
    const rowsIn = (key: string) =>
      segments.filter((segment) => segment.key === key).reduce((sum, segment) => sum + segment.rows.length, 0);

    if (origin !== plan.group) {
      const collapse = origin !== undefined && rowsIn(origin) === 1 ? origin : undefined;
      const expand = plan.group !== undefined && rowsIn(plan.group) === 0 ? plan.group : undefined;

      if (collapse !== undefined || expand !== undefined) {
        setCollapsedGroups((current) => {
          const collapsed = collapse === undefined ? current : withKey(current, collapse, true);

          return expand === undefined ? collapsed : withKey(collapsed, expand, false);
        });
      }
    }

    setAnnouncement(texts.movedTo({ position: plan.index + 1 }));

    // The neighbors on the page (in the order of the source, rows of collapsed groups included).
    const saved = { row: plan.row, group: plan.group, after: next[plan.index - 1], before: next[plan.index + 1] };

    savingRef.current = savingRef.current
      .then(() => reorderRef.current?.(saved))
      .catch((error: unknown) => {
        console.error(error);
        onSaveFailedRef.current();
      });
  };

  return {
    moved,
    announcement,
    move,
    // A new load brings the order of the source (moved rows included, once saved).
    reset: () => setMoved(undefined),
    // The saved row of an edit in place of the old one.
    replaceRow: (swap: (rows: readonly Row[]) => readonly Row[]) =>
      setMoved((current) =>
        current === undefined
          ? current
          : { ...current, segments: current.segments.map((segment) => ({ ...segment, rows: swap(segment.rows) })) }
      ),
    // A created row first on the page.
    insertRow: (created: Row) =>
      setMoved((current) => {
        const [first, ...others] = current?.segments ?? [];

        return current === undefined || first === undefined
          ? current
          : { ...current, segments: [{ ...first, rows: [created, ...first.rows] }, ...others] };
      }),
  };
}
