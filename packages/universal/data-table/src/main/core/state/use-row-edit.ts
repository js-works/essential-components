import { useEffect, useMemo, useRef, useState } from 'react';

import type { DataTableProps, EditField } from '../../api/react/index.js';
import type { Layout } from '../layout.js';
import type { Texts } from '../texts.js';

export type { RowEdit };
export { useRowEdit };

// The row in edit mode (the controller's `editRow`, saved with `saveRow`), or a new row (`addRow`, saved with
// `createRow`, `isNew`): its row object (the template of a new one) and its draft, whether the draft is being saved,
// and the message of a failed save. `id` tells one edit from the next. A new row has a key of its own until it is
// saved.
type RowEdit<Row> = {
  id: number;
  key: string;
  isNew: boolean;
  row: Row;
  draft: Row;
  saving: boolean;
  error: string | undefined;
};

type RowEditParams<Row> = {
  props: Pick<DataTableProps<Row>, 'saveRow' | 'createRow' | 'editFields'>;
  // All columns, also the hidden ones: their editors are the form's fields.
  allLayout: Layout<Row>;
  rows: readonly Row[];
  keyOf: (row: Row) => string;
  // No edit starts meanwhile (a load, the open filter view).
  blocked: boolean;
  texts: Texts;
  // The saved row takes the place of the row on the page; a created one comes first on it.
  replaceRow: (key: string, row: Row) => void;
  insertRow: (row: Row) => void;
};

// Editing a row in a form inside the table, and adding one. One row at a time; meanwhile the rest of the table is
// blocked. Editing needs `saveRow`, a new row `createRow`, and both at least one field.
function useRowEdit<Row>(params: RowEditParams<Row>) {
  const { props, allLayout, rows, keyOf, blocked, texts, replaceRow, insertRow } = params;
  const { editFields } = props;

  // The fields of the edit form: the columns with an editor (also the hidden ones, in their order), then the extra
  // fields (`editFields`, values that are no column).
  const formFields = useMemo(
    (): readonly EditField<Row>[] => [
      ...allLayout.leaves.flatMap(({ column: { key, header, edit } }) =>
        edit === undefined ? [] : [{ key, label: header, edit }]
      ),
      ...(editFields ?? []),
    ],
    [allLayout, editFields],
  );

  const editable = props.saveRow !== undefined && formFields.length > 0;
  const creatable = props.createRow !== undefined && formFields.length > 0;
  const [edit, setEdit] = useState<RowEdit<Row> | undefined>(undefined);
  const editIdRef = useRef(0);
  // The id of the edit that is shown (a save that ends after its edit was dropped changes nothing).
  const shownEditRef = useRef<number | undefined>(undefined);
  const saveRowRef = useRef(props.saveRow);
  const createRowRef = useRef(props.createRow);

  useEffect(() => {
    shownEditRef.current = edit?.id;
    saveRowRef.current = props.saveRow;
    createRowRef.current = props.createRow;
  });

  const canStartEdit = !blocked && edit === undefined;

  // Puts a row of the page into edit mode: its draft starts as the row.
  const editRow = (row: Row) => {
    const key = keyOf(row);
    const shown = rows.find((candidate) => keyOf(candidate) === key);

    if (!editable || !canStartEdit || shown === undefined) {
      return;
    }

    editIdRef.current += 1;
    setEdit({ id: editIdRef.current, key, isNew: false, row: shown, draft: shown, saving: false, error: undefined });
  };

  // A new row at the top of the page, with its form open: its draft starts as the template.
  const addRow = (template: Row) => {
    if (!creatable || !canStartEdit) {
      return;
    }

    editIdRef.current += 1;

    const id = editIdRef.current;

    setEdit({ id, key: `new-row-${id}`, isNew: true, row: template, draft: template, saving: false, error: undefined });
  };

  // An editor changes the draft (not while it is saved). A change takes the message of a failed save away.
  const changeDraft = (patch: Partial<Row>) =>
    setEdit((current) =>
      current === undefined || current.saving
        ? current
        : { ...current, draft: { ...current.draft, ...patch }, error: undefined }
    );

  const cancelEdit = () => setEdit((current) => (current?.saving === true ? current : undefined));

  // Saves the draft ("Save", Enter): `saveRow` gets the row and the draft; for a new row, `createRow` the draft. Without
  // a change, an edited row just leaves edit mode (a new one is always created). A rejection keeps the form open, with
  // the message of the error (an `Error`'s message, else `Texts.saveFailed`).
  const saveEdit = () => {
    const current = edit;

    if (current === undefined || current.saving) {
      return;
    }

    const save = saveRowRef.current;
    const create = createRowRef.current;
    const draftKeys = Object.keys(current.draft as object) as (keyof Row)[];
    const unchanged = draftKeys.every((key) => Object.is(current.draft[key], current.row[key]));

    if (current.isNew ? create === undefined : save === undefined || unchanged) {
      setEdit(undefined);

      return;
    }

    const { id } = current;

    setEdit({ ...current, saving: true, error: undefined });

    Promise.resolve()
      .then(() => (current.isNew ? create?.(current.draft) : save?.(current.row, current.draft)))
      .then(
        (saved) => {
          if (shownEditRef.current !== id) {
            return;
          }

          if (current.isNew) {
            insertRow(saved ?? current.draft);
          } else {
            replaceRow(current.key, saved ?? current.draft);
          }

          setEdit(undefined);
        },
        (error: unknown) => {
          const message = error instanceof Error && error.message !== '' ? error.message : texts.saveFailed;

          setEdit((shown) => (shown?.id === id ? { ...shown, saving: false, error: message } : shown));
        },
      );
  };

  // The keys of the edit form: Enter in a text input saves, Escape cancels. Not in a popup of an editor (a select's
  // list is in the layer, and its keys bubble up to here through the portal: they belong to it).
  // `cancel`: what Escape does (the view folds the form up first, then cancels).
  // A native event (see edit-form.tsx: a native listener on the form, so a dialog around the table sees it handled).
  const keyDownEdit = (event: globalThis.KeyboardEvent, layer: HTMLElement | null, cancel = cancelEdit) => {
    const target = event.target;

    // Not a key a control took already (a select's Enter and Escape, which open and close its list).
    if (
      edit === undefined || event.isComposing || event.defaultPrevented
      || (target instanceof Node && layer?.contains(target) === true)
    ) {
      return;
    }

    if (event.key === 'Escape') {
      // It belongs to the form: the selection stays (the root would clear it), and a dialog around the table (e.g. a
      // drawer) stays open.
      event.preventDefault();
      event.stopPropagation();
      cancel();
    } else if (
      event.key === 'Enter' && target instanceof HTMLInputElement
      && !['checkbox', 'radio', 'button', 'submit', 'reset'].includes(target.type)
    ) {
      event.preventDefault();
      saveEdit();
    }
  };

  return {
    edit,
    formFields,
    // A new load brings other rows: a row in edit mode leaves it, its draft is dropped.
    dropEdit: () => setEdit(undefined),
    editRow,
    addRow,
    changeDraft,
    cancelEdit,
    saveEdit,
    keyDownEdit,
  };
}
