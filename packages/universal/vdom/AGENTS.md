# vdom

A small virtual DOM without any dependency: `h()` describes a tree, `render(tree, container)` creates it in the
container and patches it on every further call, `renderToString(tree)` gives it as HTML without a DOM (server-side
rendering).

## Conventions

The general rules (`packages/ai`, always copied along with this package). Read them before changing anything
here; they apply to this package:

@../../ai/instructions/common/general.md
@../../ai/instructions/common/typescript.md
@../../ai/instructions/frontend/general.md

This repository's rules for it (see the root's `AGENTS.md`):

- Tier 1 (for any stack): no UI library, no runtime dependency. A tier-2 package may depend on it, never the other way
  round.

## Working rules

- Always add behavior details we decide (also small ones) to this file, in the same step as the code.
- `src/main/api/base.ts`: the API types only (`VElement`, `VNode`, `VProps`, `VEventHandler`).
- No demo for users: the tests are its documentation (`src/test/`), and every behavior below has one.
- The license: MIT (`LICENSE`).

## Stack

- TypeScript (strict), Vite (library mode, no dev server), npm. No runtime dependencies.
- Tests: Vitest with jsdom (`src/test/`); `renderToString` in Node, without a DOM.
- `.npmrc`, `.editorconfig`, dprint (`dprint.json`, line width 120, single quotes) as in the other packages.
- `npm run loc`: the lines of code per part (`scripts/loc.ts`, with `sloc`); `npm run loc:files`: per file.
- Its speed: measured against Preact with the operations of js-framework-benchmark (1,000 keyed rows, headless
  Chromium): on par or faster in each. No benchmark in the package (it would need Preact and Playwright).

## Layout

- `src/main/index.ts`: the entry (`h`, `render`, `renderToString` and the types).
- `src/main/vdom.ts`: the implementation; `src/main/core/utils.ts`: `constant`.

## Behavior (decided)

- `h(tagName, props?, ...children)`: children flattened (arrays allowed); a child is an element, a text, a number (as
  its text), or `null`/`undefined`/a boolean (nothing: `isOpen && h(…)`).
- Props:
  - A prop the element has as a property that can be set is set as one (`value`, `checked`), else as an attribute
    (`class`, `role`, `aria-*`, `data-*`, a read-only property like `form` or `list`); in an SVG always an attribute
    (the children of its `<foreignObject>` are HTML again). `style` is the attribute.
  - No event system of its own: `on…` are the DOM's handler properties, by their names (`onclick`, `oninput`; not
    `onClick`, which would only be an unused field), set like any other property (one handler per event, the bubble
    phase). Always a property, also in an SVG (as an attribute, the function would become its source text); `null`
    on a patch removes it. No check of the names, as for any other prop. Custom events: the host's
    `addEventListener`. Typed by `VEventHandler`, so a handler of a more specific event fits
    (`(event: MouseEvent) => void`).
  - `null`, `undefined` and `false` leave a prop out (remove it on a patch: the attribute, and a property is reset,
    `false` or `''`, since once set it shows, not the attribute: an unchecked checkbox, an emptied input); `true` is an
    empty attribute, and `true` itself for a boolean property (`hidden`, `disabled`).
  - `key`: the child's identity among its siblings; never set on the element.
  - No refs: the host finds an element after `render()` (`container.querySelector(…)`).
  - A function in a prop other than `on…` (e.g. a `ref`) throws a `TypeError`, in `render` and `renderToString`: it
    would become an attribute of its source text.
  - A patch sets only the props that changed: a property the user changed (an input's `value`) stays while its prop
    stays the same.
- `render(tree, container)`: the first call (or when the container is empty) replaces the container's content; later
  calls diff against the tree last rendered there (one per container) and patch the DOM.
  - Children: matched by `key` where they have one (a moved child keeps its DOM node, and a focused input its focus),
    else by position; keys and positions never clash. New ones are inserted, the ones nobody takes removed. Of old
    children with the same key only the first can be taken; the others are removed.
  - The children that stay at their places, at the start and at the end, are patched in place first; only the middle
    between them is matched by a map of keys (none when nothing moved, e.g. children without keys of the same number).
    The DOM is walked by siblings, not by indexes.
  - Only the children outside the longest run that kept its order (the longest increasing subsequence of their old
    indexes) are moved: a swap is two moves, moving one child to the end one. Not only for speed: a move resets a
    node's state in the browser (a focused input, a playing video, an iframe, a running animation).
  - A changed tag name replaces the element; `null`, `undefined` and boolean children are empty texts (they keep their
    places).
  - A changed text keeps its node (`nodeValue`), also from and to nothing.
  - A node that is the same object as in the last tree is skipped with its whole subtree (a host may keep a subtree
    that did not change, like a memo); what was changed in its DOM from outside stays.
  - Diffing and patching in one pass, without a closure per node.
- `renderToString(tree)`: HTML; texts and attribute values escaped (`&`, `<`, `>`, `"`), no handlers, no keys,
  `null`/`undefined`/`false` props and `null`/`undefined`/boolean children left out, `true` an attribute without a
  value, void elements (`input`, `br`, `img`, …) without an end tag, an `<svg>` with its `xmlns`.

## Todo (later)

- The type names `VElement`, `VNode`, `VProps`, `VEventHandler`: one word with a letter; the convention asks for two
  words where reasonable (`VirtualElement`, …). Open.
- `moveBefore()` for the moves of children, with `insertBefore()` as the fallback: a moved node keeps its state
  (focus, animations, an iframe's page, a video's playback), which `insertBefore()` resets. Not yet in every target
  browser (Safari); with the fallback it could come before that.
