import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';

import type {
  BuiltInColumnEditor,
  ColumnEditor,
  DateColumnEditorSettings,
  EditorProps,
  SelectColumnEditorSettings,
  TextColumnEditorSettings,
} from '../api/index.js';
import type { ColumnEditor as ReactColumnEditor } from '../api/react/index.js';
import * as reactEditors from '../core/view/column-editors.js';
import type { ContentRenderer } from './content.js';

export { dateColumnEditor, editorOf, selectColumnEditor, textColumnEditor };

// The built-in editors of the element: opaque values for the app, and each one stands for an editor of the React
// component, which renders it (like the built-in filters, see filters.ts).
const builtIns = new WeakMap<object, ReactColumnEditor<unknown>>();

function builtIn(editor: ReactColumnEditor<unknown>): BuiltInColumnEditor {
  const marker = Object.freeze({});

  builtIns.set(marker, editor);

  // The type brand exists only for the compiler: the marker is the key of the editor it stands for.
  return marker as BuiltInColumnEditor;
}

function textColumnEditor(settings: TextColumnEditorSettings = {}): BuiltInColumnEditor {
  return builtIn(reactEditors.textColumnEditor(settings));
}

function selectColumnEditor(settings: SelectColumnEditorSettings): BuiltInColumnEditor {
  return builtIn(reactEditors.selectColumnEditor(settings));
}

function dateColumnEditor(settings: DateColumnEditorSettings = {}): BuiltInColumnEditor {
  return builtIn(reactEditors.dateColumnEditor(settings));
}

// A built-in editor becomes its React editor. An app's own editor function is called once, when the row goes into
// edit mode: its content (e.g. an input of the DOM) keeps its own state while the user types, and reports changes
// with `change`. A new render would replace it, and the input would lose its focus.
function editorOf<Row, C>(
  editor: ColumnEditor<Row, C> | undefined,
  content: ContentRenderer,
): ReactColumnEditor<Row> | undefined {
  if (editor === undefined) {
    return undefined;
  }

  if (typeof editor !== 'function') {
    // The built-in editors edit a value of any row type.
    return builtIns.get(editor) as ReactColumnEditor<Row> | undefined;
  }

  return (props) => <OwnEditor props={props} editor={editor} content={content} />;
}

type OwnEditorProps<Row, C> = {
  props: EditorProps<Row>;
  editor: (props: EditorProps<Row>) => string | C;
  content: ContentRenderer;
};

function OwnEditor<Row, C>({ props, editor, content }: OwnEditorProps<Row, C>) {
  // The latest props: `change` and `draft` of the first call must stay current for the content made then.
  const latest = useRef(props);

  useEffect(() => {
    latest.current = props;
  });

  const [made] = useState((): ReactNode => {
    const first = editor({
      ...props,
      change: (patch) => latest.current.change(patch),
    });

    return content(first);
  });

  return <>{made}</>;
}
