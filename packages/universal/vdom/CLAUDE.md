# vdom

A small virtual DOM without any dependency: `h()` describes a tree, `render(tree, container)` creates it in the
container and patches it on every further call, `renderToString(tree)` gives it as HTML without a DOM (server-side
rendering).

## Conventions

The general rules (`packages/ai`, always copied along with this package):

@../../ai/instructions/common/general.md
@../../ai/instructions/common/typescript.md
@../../ai/instructions/frontend/general.md

This repository's rules for it (see the root's `CLAUDE.md`):

- Tier 1 (for any stack): no UI library, no runtime dependency. A tier-2 package may depend on it, never the other way
  round.

## Working rules

- Always add behavior details we decide (also small ones) to this file, in the same step as the code.
- `src/main/api/base.ts`: the API types only (`VElement`, `VNode`, `VProps`).
- No demo for users: the tests are its documentation (`src/test/`), and every behavior below has one.
- The license: MIT (`LICENSE`).

## Stack

- TypeScript (strict), Vite (library mode, no dev server), npm. No runtime dependencies.
- Tests: Vitest with jsdom (`src/test/`); `renderToString` in Node, without a DOM.
- `.npmrc`, `.editorconfig`, dprint (`dprint.json`, line width 120, single quotes) as in the other packages.
- `npm run loc`: the lines of code per part (`scripts/loc.ts`, with `sloc`); `npm run loc:files`: per file.

## Layout

- `src/main/index.ts`: the entry (`h`, `render`, `renderToString` and the types).
- `src/main/vdom.ts`: the implementation; `src/main/core/utils.ts`: `constant`.

## Behavior (decided)

- `h(tagName, props?, ...children)`: children flattened (arrays allowed); a child is an element, a text, a number (as
  its text), or `null`/`undefined` (nothing).
- Props:
  - A prop the element has as a property is set as one (`value`, `className` for `class`), else as an attribute
    (`role`, `aria-*`, `data-*`); in an SVG always an attribute (the children of its `<foreignObject>` are HTML
    again). `style` is the attribute.
  - `on…`: an event handler (the property, e.g. `onclick`), replaced or removed on a patch.
  - `null`, `undefined` and `false` leave a prop out (remove it on a patch); `true` is an empty attribute, and `true`
    itself for a boolean property (`hidden`, `disabled`).
  - `key`: the child's identity among its siblings; never set on the element.
  - A patch sets only the props that changed: a property the user changed (an input's `value`) stays while its prop
    stays the same.
- `render(tree, container)`: the first call (or when the container is empty) replaces the container's content; later
  calls diff against the tree last rendered there (one per container) and patch the DOM.
  - Children: matched by `key` where they have one (a moved child keeps its DOM node, and a focused input its focus),
    else by position; keys and positions never clash. New ones are inserted, the ones nobody takes removed.
  - A changed tag name replaces the element; `null` and `undefined` children are empty texts (they keep their places).
  - A changed text keeps its node (`nodeValue`), also from and to nothing.
  - A node that is the same object as in the last tree is skipped with its whole subtree (a host may keep a subtree
    that did not change, like a memo); what was changed in its DOM from outside stays.
  - Diffing and patching in one pass, without a closure per node.
- `renderToString(tree)`: HTML; texts and attribute values escaped (`&`, `<`, `>`, `"`), no handlers, no keys,
  `null`/`undefined`/`false` left out, `true` an attribute without a value, void elements (`input`, `br`, `img`, …)
  without an end tag, an `<svg>` with its `xmlns`.

## Todo (later)

- The type names `VElement`, `VNode`, `VProps`: one word with a letter; the convention asks for two words where
  reasonable (`VirtualElement`, …). Open.
- The date picker keeps its own copy (`packages/universal/date-picker/src/main/view/vdom.ts`) for now; whether it
  uses this package, a verbatim copy, or no virtual DOM at all is open. Its copy lacks the fix for `true` on a boolean
  property (it sets `''`, which is false); the picker sets none.
