import{G as e,U as t,W as n}from"./index-CJrdaQrm.js";var r={buttonOk:()=>`OK`,buttonCancel:()=>`Cancel`,buttonYes:()=>`Yes`,buttonNo:()=>`No`,titleInfo:()=>`Information`,titleSuccess:()=>`Success`,titleWarn:()=>`Warning`,titleError:()=>`Error`,titleConfirm:()=>`Confirmation`,titleDecide:()=>`Please decide`,titleForm:()=>`Form`,titleProgress:()=>`Please wait`,labelClose:()=>`Close`,labelMaximize:()=>`Maximize`,labelRestore:()=>`Restore`,labelDetails:()=>`Details`,labelCopy:()=>`Copy`,labelCopied:()=>`Copied`,labelDontAskAgain:()=>`Don't ask again`,labelDontShowAgain:()=>`Don't show again`,labelCreateAnother:()=>`Create another`,questionDiscard:()=>`Discard your changes?`,buttonDiscard:()=>`Discard`,buttonKeepEditing:()=>`Keep editing`,titleUnsavedChanges:()=>`Unsaved changes`,hintEscapeDiscards:()=>`Press Esc to discard them.`,loading:()=>`Loading`},i=`dialogs`;function a(e,t){return e?.translate(i,t,null,e.currentLocale())??r[t]()}function o(e,t,...n){let r=document.createElement(e);if(t)for(let e in t){let n=t[e];n!=null&&n!==!1&&(e===`class`?r.className=String(n):e.startsWith(`on`)&&typeof n==`function`?r.addEventListener(e.slice(2).toLowerCase(),n):n===!0?r.setAttribute(e,``):r.setAttribute(e,String(n)))}return s(r,n),r}function s(e,t){for(let n of t)n!=null&&n!==!1&&n!==!0&&(Array.isArray(n)?s(e,n):n instanceof Node?e.appendChild(n):e.appendChild(document.createTextNode(String(n))))}function c(e){let t=document.createElement(`template`);return t.innerHTML=e.trim(),t.content.firstElementChild}function l(){let e=document.activeElement;for(;e?.shadowRoot?.activeElement;)e=e.shadowRoot.activeElement;return e}var u=`
  <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16" overflow="visible">
    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16"/>
    <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0"/>
  </svg>
`,d=`
  <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16" overflow="visible">
    <path d="M3 14.5A1.5 1.5 0 0 1 1.5 13V3A1.5 1.5 0 0 1 3 1.5h8a.5.5 0 0 1 0 1H3a.5.5 0 0 0-.5.5v10a.5.5 0 0 0 .5.5h10a.5.5 0 0 0 .5-.5V8a.5.5 0 0 1 1 0v5a1.5 1.5 0 0 1-1.5 1.5z"/>
    <path d="m8.354 10.354 7-7a.5.5 0 0 0-.708-.708L8 9.293 5.354 6.646a.5.5 0 1 0-.708.708l3 3a.5.5 0 0 0 .708 0"/>
  </svg>
`,f=`
  <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16">
    <path fill-rule="evenodd" d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708"/>
  </svg>
`,p=`
  <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16">
    <path fill-rule="evenodd" d="M4 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1zM2 5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-1h1v1a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1v1z"/>
  </svg>
`,m=`
  <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16">
    <path d="M13.854 3.646a.5.5 0 0 1 0 .708l-7 7a.5.5 0 0 1-.708 0l-3.5-3.5a.5.5 0 1 1 .708-.708L6.5 10.293l6.646-6.647a.5.5 0 0 1 .708 0"/>
  </svg>
`,ee=`
  <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16">
    <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z"/>
  </svg>
`,h=`
  <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="currentColor" viewBox="-1 -1 18 18">
    <path fill-rule="evenodd" d="M5.828 10.172a.5.5 0 0 0-.707 0l-4.096 4.096V11.5a.5.5 0 0 0-1 0v3.975a.5.5 0 0 0 .5.5H4.5a.5.5 0 0 0 0-1H1.732l4.096-4.096a.5.5 0 0 0 0-.707m4.344-4.344a.5.5 0 0 0 .707 0l4.096-4.096V4.5a.5.5 0 1 0 1 0V.525a.5.5 0 0 0-.5-.5H11.5a.5.5 0 0 0 0 1h2.768l-4.096 4.096a.5.5 0 0 0 0 .707"/>
  </svg>
`,g=`
  <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="currentColor" viewBox="-1 -1 18 18">
    <path fill-rule="evenodd" d="M.172 15.828a.5.5 0 0 0 .707 0l4.096-4.096V14.5a.5.5 0 1 0 1 0v-3.975a.5.5 0 0 0-.5-.5H1.5a.5.5 0 0 0 0 1h2.768L.172 15.121a.5.5 0 0 0 0 .707M15.828.172a.5.5 0 0 0-.707 0l-4.096 4.096V1.5a.5.5 0 1 0-1 0v3.975a.5.5 0 0 0 .5.5H14.5a.5.5 0 0 0 0-1h-2.768L15.828.879a.5.5 0 0 0 0-.707"/>
  </svg>
`,_=`
  <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16" overflow="visible">
    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16"/>
    <path d="M5.255 5.786a.237.237 0 0 0 .241.247h.825c.138 0 .248-.113.266-.25.09-.656.54-1.134 1.342-1.134.686 0 1.314.343 1.314 1.168 0 .635-.374.927-.965 1.371-.673.489-1.206 1.06-1.168 1.987l.003.217a.25.25 0 0 0 .25.246h.811a.25.25 0 0 0 .25-.25v-.105c0-.718.273-.927 1.01-1.486.609-.463 1.244-.977 1.244-2.056 0-1.511-1.276-2.241-2.673-2.241-1.267 0-2.655.59-2.75 2.286m1.557 5.763c0 .533.425.927 1.01.927.609 0 1.028-.394 1.028-.927 0-.552-.42-.94-1.029-.94-.584 0-1.009.388-1.009.94"/>
  </svg>
`,v=`
  <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16" overflow="visible">
    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16"/>
    <path d="M7.002 11a1 1 0 1 1 2 0 1 1 0 0 1-2 0M7.1 4.995a.905.905 0 1 1 1.8 0l-.35 3.507a.552.552 0 0 1-1.1 0z"/>
  </svg>
`,y=`
  <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16">
    <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0M8 4a.905.905 0 0 0-.9.995l.35 3.507a.552.552 0 0 0 1.1 0l.35-3.507A.905.905 0 0 0 8 4m.002 6a1 1 0 1 0 0 2 1 1 0 0 0 0-2"/>
  </svg>
`;function b(e){switch(e){case`info`:return c(u);case`success`:return c(d);case`warn`:case`error`:return c(v);case`confirm`:case`decide`:return c(_);case`form`:case`progress`:return null}}function x(e,t){let n=1,r=`${e}-${n}`;for(;customElements.get(r);)n+=1,r=`${e}-${n}`;return customElements.define(r,t),{tag:r,index:n}}var S=0,C=``,w=``;function T(){if(S++>0)return;let e=document.documentElement,t=window.innerWidth-e.clientWidth;C=e.style.overflow,w=e.style.paddingRight,e.style.overflow=`hidden`,t>0&&(e.style.paddingRight=`${t}px`)}function E(){if(--S>0)return;S=0;let e=document.documentElement;e.style.overflow=C,e.style.paddingRight=w}function D(e,...t){let n=e[0];for(let r=0;r<t.length;r++)n+=String(t[r])+e[r+1];return n}var te=300,O=2e3,k=e=>D`
  dialog {
    outline: none;
    position: fixed;
    /* Horizontally centered; vertically a bit above the middle (not anchored near the top,
       where a tall dialog ran past the bottom): the top edge at the middle, then up by 40% of the dialog's own height (a percentage
       of translate is the element's own size) plus 10dvh, so the free space is split
       40/60 above and below it. Never closer than 2em to the top (max()), and with the
       max-height below never past the bottom. translate is its own property: the open
       animation's transform (element.ts, #growIn) adds to it. */
    inset-inline: 0;
    inset-block: 50dvh auto;
    translate: 0 max(calc(2em - 50dvh), calc(-40% - 10dvh));
    width: fit-content;
    /* Cap the line length so a long single-line message wraps to a few lines instead of
       stretching the dialog very wide - a calmer width/height ratio. Still shrinks to fit
       the viewport on small screens.
       The cap is what a message *just* over it has to live with: sizing here is computed
       from the unwrapped text and never revisited once it wraps, so such a message pins
       the box to the full cap and then fills only part of it. A tighter cap keeps that
       leftover small. It costs height on genuinely long text, which wraps a line or two
       further, and nothing at all on text that already fits. */
    max-width: min(calc(100dvw - 4em), 26em);
    height: fit-content;
    max-height: calc(100dvh - 4em);
    margin-inline: auto;
    margin-block: 0;
    color: ${e.text};
    background-color: ${e.background};
    border: none;
    border-radius: ${e.radius};
    min-width: 22em;
    box-sizing: border-box;
    padding: 0;
    overflow: auto;
    /* No bounce at the ends of a scroll area (Firefox's elastic overscroll), here and in
       the bodies below. */
    overscroll-behavior: none;
    box-shadow: 0 10px 30px -5px rgba(0,0,0,0.25), 0 4px 10px -4px rgba(0,0,0,0.15);  
  }

  dialog[open].closing {
    animation: dialog-fade-out ${200}ms ease-in-out;
  }

  dialog[open]::backdrop {
    background-color: rgba(0, 0, 0, 0.4);
  }

  dialog[open]:not(.closing)::backdrop {
    animation: backdrop-fade-in ${200}ms ease-in-out;
  }

  dialog[open].closing::backdrop {
    animation: backdrop-fade-out ${200}ms ease-in-out;
  }

  /* Form dialogs get a bit more room so labelled fields aren't cramped. Placed like every
     centered dialog (above); a note added to a form (a failed save) moves it up by 40% of
     the note's height. */
  :host([data-dialog-type="form"]) dialog {
    min-width: 26em;
  }

  /* ---- Drawer surface ------------------------------------------------------
     Same modal <dialog> as the centered surface, for every dialog type — only the geometry changes, so the focus
     trap, inert background, Escape handling and ::backdrop all keep working untouched.
     Undoes the centering above: auto on the start side pushes the panel to the inline-end
     edge (right in LTR, left in RTL) and it fills the block axis. */
  :host([data-surface="drawer"]) dialog {
    inset: 0;
    translate: none;
    margin-inline-start: auto;
    margin-inline-end: 0;
    margin-block: 0;
    /* As wide as the content's narrowest layout (min-content: text still wraps), at least
       the named width (data-width, below; "medium" by default) and never past the viewport:
       content that needs more room (a min-width, a wide table) widens it. The floor also
       replaces the base rule's 22em, which would exceed the panel on a narrow phone. */
    width: min-content;
    min-width: min(calc(100dvw - 2em), ${e.mediumWidth});
    max-width: calc(100dvw - 2em);
    height: 100dvh;
    max-height: none;
    border-radius: 0;
    /* The panel itself doesn't scroll — its body does (below) — so the title and the
       action buttons stay put on a long form. */
    overflow: hidden;
  }

  /* ---- Named widths (data-width) ------------------------------------------
     For both surfaces. "default" keeps each surface's own sizing (a centered dialog sizes
     itself to its text, up to 26em; a drawer is "medium"). The others are the floor of the
     width: the theme's mediumWidth, wideWidth and extraWideWidth, the viewport. */
  :host([data-surface="drawer"][data-width="wide"]) dialog {
    min-width: min(calc(100dvw - 2em), ${e.wideWidth});
  }

  :host([data-surface="drawer"][data-width="extraWide"]) dialog {
    min-width: min(calc(100dvw - 2em), ${e.extraWideWidth});
  }

  :host([data-surface="drawer"][data-width="full"]) dialog {
    min-width: calc(100dvw - 2em);
  }

  /* A centered dialog of a named width: like the drawer, as wide as its content needs, at
     least that width, and never past the viewport (2em of it on each side). After the
     form rule above, whose 26em floor it replaces. Placed vertically like every centered
     dialog (the base rule). */
  :host(:not([data-surface="drawer"]):is([data-width="medium"], [data-width="wide"], [data-width="extraWide"], [data-width="full"])) dialog {
    width: min-content;
    max-width: calc(100dvw - 4em);
  }

  :host(:not([data-surface="drawer"])[data-width="medium"]) dialog {
    min-width: min(calc(100dvw - 4em), ${e.mediumWidth});
  }

  :host(:not([data-surface="drawer"])[data-width="wide"]) dialog {
    min-width: min(calc(100dvw - 4em), ${e.wideWidth});
  }

  :host(:not([data-surface="drawer"])[data-width="extraWide"]) dialog {
    min-width: min(calc(100dvw - 4em), ${e.extraWideWidth});
  }

  :host(:not([data-surface="drawer"])[data-width="full"]) dialog {
    min-width: calc(100dvw - 4em);
  }

  /* A question in place of the content: the dialog is only as
     wide as the question needs, not the form's floor (the attributes are always on the
     host; naming them all outweighs the rules of the form and the named widths above). */
  :host([data-asking][data-dialog-type][data-surface][data-width]:not([data-surface="drawer"])) dialog {
    width: fit-content;
    min-width: 0;
  }

  /* The morph between the form and a question (data-morphing, see #morphQuestion in
     element.ts): no scrollbars while the box changes its size, and nothing outside the box
     (the open dialog does not clip, see below, and the content, kept at its final size
     meanwhile, would stick out of the morphing box).
     ([data-surface] is always on the host, and \`dialog[open]:not(.spinner-dialog)\`
     matches the open dialog's rule: together they outweigh it and the body's rules below,
     which come later.) */
  :host([data-morphing][data-surface]) dialog[open]:not(.spinner-dialog),
  :host([data-morphing][data-surface]) .dialog-content .body {
    overflow: hidden;
  }

  /* ---- Maximized (data-maximized, see DialogConfig.maximizable) --------------------
     The whole viewport, for both surfaces and every width: no margin, no rounding. The
     three attributes are always on the host; naming them all makes this more specific than
     the rules of the named widths above (two conditions in their :host()). */
  :host([data-maximized][data-surface][data-width]) dialog {
    inset: 0;
    translate: none;
    width: 100dvw;
    min-width: 0;
    max-width: none;
    height: 100dvh;
    max-height: none;
    margin: 0;
    border-radius: 0;
  }

  /* Its content fills that height, so the buttons sit at the bottom edge and the body
     takes the rest (the drawer's content does already). */
  :host([data-maximized]:not([data-surface="drawer"])) .dialog-content {
    flex: 1 1 auto;
  }

  :host([data-maximized]:not([data-surface="drawer"])) .dialog-content .body {
    flex: 1 1 auto;
  }

  /* The content part passes that height on (both surfaces), so content can fill the
     maximized dialog: the part is a column at least as high as the body's free room, and
     the slotted content grows with it. The page takes it from there with CSS keyed on
     [data-maximized], which is on the dialog element, an ancestor of the content in the
     light DOM. Not shrinking: longer content still scrolls the body. */
  :host([data-maximized]) .dialog-content .body > .part[data-part="content"] {
    flex: 1 0 auto;
    display: flex;
    flex-direction: column;
  }

  :host([data-maximized]) ::slotted([slot="content"]) {
    flex: 1 0 auto;
  }

  /* Only the body scrolls, also in a centered dialog: the header (title, close button) and
     the footer (note, action buttons) stay in place, like in the drawer below. The open
     dialog is a column whose one child, the content, shrinks to the dialog's max-height
     (not a max-height of its own: the content's em may differ from the dialog's, e.g. with
     a theme's fontSize, and the few pixels between them gave the dialog a second scroll
     bar). Not the spinner placeholder, which centers its spinner itself.
     Not clipping: its body scrolls, the dialog never does. The
     dialog's \`translate\` (its vertical position) makes it the containing block of the
     fixed popups inside it (a date picker's calendar, a select's list: \`floatingStrategy:
     "fixed"\`, meant to escape the scrolling body), so its own overflow clipped them at its
     edges. */
  :host(:not([data-surface="drawer"])) dialog[open]:not(.spinner-dialog) {
    display: flex;
    flex-direction: column;
    overflow: visible;
  }

  :host(:not([data-surface="drawer"])) .dialog-content {
    display: flex;
    flex-direction: column;
    flex: 0 1 auto;
    min-height: 0;
  }

  :host(:not([data-surface="drawer"])) .dialog-content .body {
    flex: 0 1 auto;
    overflow-y: auto;
    overscroll-behavior: none;
  }

  :host(:not([data-surface="drawer"])) .dialog-content > :not(.body) {
    flex: none;
  }

  :host([data-surface="drawer"]) .dialog-content {
    display: flex;
    flex-direction: column;
    height: 100%;
    /* Same reason as min-width above: the base 20em floor is wider than the panel on a
       small screen. */
    min-width: 0;
  }

  :host([data-surface="drawer"]) .dialog-content .body {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: none;
  }

  /* Slides out to the edge rather than fading in place. Transforms have no logical
     equivalent, so right-to-left text has a keyframe of its own (to the left edge). */
  :host([data-surface="drawer"]) dialog[open].closing {
    animation: drawer-slide-out ${200}ms ease-in-out;
  }

  :host([data-surface="drawer"]:dir(rtl)) dialog[open].closing {
    animation-name: drawer-slide-out-rtl;
  }

  /* Hidden rather than absent when the dialog has no icon: the adapter renders a fixed
     set of slot wrappers (that is what lets a framework diff them), so an empty one is
     always assigned and would otherwise claim the header's gap. The id selector beats the
     UA [hidden] rule, hence the explicit pairing. */
  #icon[hidden] {
    display: none;
  }

  #icon {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    /* The slotted glyphs are sized in em (width/height="1em" in the markup), so this
       is the single lever for how large the header icon renders. */
    font-size: 1.6em;
    line-height: 1;
  }

  /* The icon is projected through the "icon" slot (light DOM), so this stylesheet
     can't reach the <svg> inside it: ::slotted() selects only the slotted node itself,
     never its descendants. Sizing and overflow of these glyphs are baked into the SVG
     markup (see icons.ts); this only avoids the inline-element baseline gap on the
     wrapper. */
  ::slotted([slot="icon"]) {
    display: flex;
  }

  :host([data-dialog-type="info"]) #icon,
  :host([data-dialog-type="confirm"]) #icon,
  :host([data-dialog-type="decide"]) #icon,
  :host([data-dialog-type="success"]) #icon {
    color: ${e.primaryBackground};
  }

  :host([data-dialog-type="warn"]) #icon,
  :host([data-dialog-type="error"]) #icon,
  :host([data-critical]) #icon {
    color: ${e.dangerBackground};
  }

  .dialog-content {
    /* Chrome (titles, buttons) stays unselectable; the body and note opt back
       into text selection below so error messages can be copied. */
    user-select: none;
    min-width: 20em;
    font-size: ${e.fontSize};
    font-family: ${e.fontFamily};
  }

  .dialog-content .header {
    display: flex;
    align-items: center;
    gap: 0.6em;
    padding: 1.25em 1.5em 0.75em;
  }

  /* Grows to fill the row so the close button is pushed to the far edge; min-width: 0
     lets long titles wrap/ellipsize instead of overflowing. */
  .dialog-content .header .titles {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }

  .dialog-content .header .titles .title {
    font-size: 1.1em;
    font-weight: 600;
    line-height: 1.25;
  }

  .dialog-content .header .titles .subtitle {
    font-size: 0.95em;
    line-height: 1.25;
    margin-top: -0.1em;
    opacity: 0.8;
  }

  .dialog-content .body {
    display: flex;
    flex-direction: column;
    gap: 0.5em;
    padding: 0 1.5em 1.1em 1.5em;
    min-height: 1.75em;
    line-height: 1.25em;
    user-select: text;
    /* pretty, not balance. The dialog is sized from the *unwrapped* text (see the
       width/max-width above), so a message just past the width cap takes the box to full
       width - and balance would then split it into two short, equal lines and leave the
       rest of that width empty, because balancing never feeds back into sizing. pretty
       keeps the orphan avoidance and lets the lines fill the box.
       Progressively enhanced: browsers without support fall back to normal wrapping. */
    text-wrap: pretty;
  }

  /* One shadow-side part per body slot, so an empty intro/outro can be taken out of the
     flex flow — the row gap above would otherwise show around nothing. It has to be a
     shadow element: styling the slotted wrapper instead is not an option, since any rule
     in the outer tree beats ::slotted() regardless of specificity. */
  .dialog-content .body > .part {
    min-width: 0;
  }
  .dialog-content .body > .part[hidden] {
    display: none;
  }

  /* The details (DialogViewConfig.details): a toggle in the text's color with a chevron
     of our own (turned down while open), the content in a faint box below it, which
     scrolls when it is long. Opening and closing animate the height of .details-clip
     (#toggleDetails in element.ts). */
  .details-toggle {
    display: flex;
    align-items: center;
    gap: 0.35em;
    width: fit-content;
    list-style: none;
    cursor: pointer;
    user-select: none;
    border-radius: 2px;
    color: ${e.text};
  }
  .details-toggle::-webkit-details-marker {
    display: none;
  }
  .details-toggle:focus-visible {
    outline: 2px solid ${e.primaryBackground};
    outline-offset: 2px;
  }
  .details-chevron {
    display: flex;
    font-size: 0.8em;
    transition: rotate ${300}ms linear;
  }
  .details[data-expanded] .details-chevron {
    rotate: 90deg;
  }
  :host(:dir(rtl)) .details-chevron {
    scale: -1 1;
  }
  :host(:dir(rtl)) .details[data-expanded] .details-chevron {
    rotate: -90deg;
  }
  /* border-box: the animated height includes the padding, so it really ends at 0. */
  /* The bar of a progress dialog: a thin track, filled in the primary color up to its value
     (moving smoothly to each new one); indeterminate, a stripe runs through it. */
  .progress {
    position: relative;
    height: 0.4em;
    margin-top: 0.25em;
    overflow: hidden;
    border-radius: 2px;
    background-color: color-mix(in srgb, ${e.text} 10%, transparent);
  }
  .progress-part {
    display: flex;
    flex-direction: column;
    gap: 0.4em;
  }
  .progress-part[hidden],
  .progress-status[hidden] {
    display: none;
  }
  .progress-status {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    font-size: 0.85em;
    color: color-mix(in srgb, ${e.text} 65%, transparent);
  }
  .progress-fill {
    width: 0;
    height: 100%;
    border-radius: 2px;
    background-color: ${e.primaryBackground};
    transition: width ${te}ms ease-out;
  }
  .progress[data-indeterminate] .progress-fill {
    position: absolute;
    inset-block: 0;
    width: 40%;
    transition: none;
    animation: progress-run 1.4s ease-in-out infinite;
  }
  @keyframes progress-run {
    from {
      inset-inline-start: -40%;
    }
    to {
      inset-inline-start: 100%;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .progress-fill {
      transition: none;
    }
    /* No motion: a still, faint fill of the whole track. */
    .progress[data-indeterminate] .progress-fill {
      width: 100%;
      inset-inline-start: 0;
      opacity: 0.4;
      animation: none;
    }
  }

  /* The copy button: on the toggle's line, at the inline end, shown while the details
     are open (a child of the <details>, so hidden with its content). */
  .details {
    position: relative;
  }
  /* Apart from the message: the body's gap and this, 1em in all. */
  .dialog-content .body > .details {
    margin-top: 0.5em;
  }
  .details-copy {
    position: absolute;
    top: 0;
    inset-inline-end: 0;
    display: flex;
    align-items: center;
    gap: 0.35em;
    padding: 0 0.25em;
    border: none;
    border-radius: 2px;
    background: none;
    font: inherit;
    line-height: inherit;
    color: ${e.text};
    cursor: pointer;
    opacity: 0.75;
    transition: opacity ${300}ms linear;
  }
  .details-copy:hover {
    opacity: 1;
  }
  .details-copy:focus-visible {
    outline: 2px solid ${e.primaryBackground};
    outline-offset: 2px;
  }
  .details:not([data-expanded]) .details-copy {
    opacity: 0;
  }
  .details-copy svg {
    font-size: 0.85em;
  }
  .details-clip {
    box-sizing: border-box;
    padding-top: 0.5em;
  }
  .details-body {
    max-height: 12em;
    overflow: auto;
    overscroll-behavior: none;
    padding: 0.5em 0.75em;
    border-radius: 2px;
    background-color: color-mix(in srgb, ${e.text} 5%, transparent);
    overflow-wrap: anywhere;
  }
  @media (prefers-reduced-motion: reduce) {
    .details-chevron {
      transition: none;
    }
  }

  /* Turns "\n" in a caller's plain string into a line break. Set only on slots the
     element has found to hold text and no markup (see #syncSlotPresence) — a Lit or JSX
     template is full of source-formatting newlines that must stay collapsed. */
  .pre-line {
    white-space: pre-line;
  }

  .dialog-content .footer {
    user-select: none;
  }

  /* A question asked in place of the content: the body is
     hidden (still in the DOM, so nothing typed is lost) and the footer, with the question
     and its two buttons, shows alone; */
  /* The header's stand-ins: a question icon, and the question's title if it has one. */
  #ask-icon,
  .ask-title {
    display: none;
  }
  :host([data-asking]) #icon {
    display: none;
  }
  /* No close button (and no maximize button) while a question is asked: its buttons are the
     answers; Escape still gives the one it gives. */
  :host([data-asking]) .header-buttons {
    display: none;
  }
  :host([data-asking]) #ask-icon {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    font-size: 1.6em;
    line-height: 1;
    color: ${e.primaryBackground};
  }
  :host([data-asking]) #ask-icon[data-tone="error"] {
    color: ${e.dangerBackground};
  }
  #ask-icon svg {
    display: block;
    width: 1em;
    height: 1em;
    overflow: visible;
  }
  :host([data-asking][data-ask-title]) .ask-title {
    display: block;
  }
  :host([data-asking][data-ask-title]) .titles > :not(.ask-title) {
    display: none;
  }
  :host([data-asking]) .dialog-content .footer .note-icon {
    display: none;
  }
  :host([data-asking]) .dialog-content .body {
    display: none;
  }
  :host([data-asking]) .dialog-content .footer {
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  :host([data-asking]) .dialog-content .footer .note {
    border: none;
    background: none;
    font-size: 1em;
  }
  /* The question's text left-aligned, the buttons stay centered. */
  :host([data-asking]) .dialog-content .footer .note-inner {
    justify-content: start;
    text-align: start;
  }
  :host([data-asking]) .dialog-content .footer .action-buttons {
    justify-content: center;
  }

  /* The checkbox (the opt-out, "Create another") at the start of the buttons' line, the
     buttons at its end; wrapped onto a line of its own above them when the dialog is
     narrow. */
  .footer-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
  }
  .footer-row .action-buttons {
    flex: 1 0 auto;
  }
  .check-box {
    display: flex;
    padding-inline: 1.5em 0;
  }
  .check-box[hidden] {
    display: none;
  }
  .check {
    display: flex;
    align-items: center;
    gap: 0.4em;
    font-size: 0.9em;
    cursor: pointer;
  }
  .check input {
    margin: 0;
    accent-color: ${e.primaryBackground};
    cursor: pointer;
  }
  .check input:focus-visible {
    outline: 2px solid ${e.primaryBackground};
    outline-offset: 2px;
  }

  .dialog-content .footer .action-buttons[hidden],
  .close-button[hidden] {
    display: none;
  }

  .dialog-content .footer .action-buttons {
    display: flex;
    flex-direction: row-reverse;
    gap: 0.4em;
    /* A little more room above and below the buttons. */
    padding: 0.8em 1.5em;
  }

  .action-button {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    outline: none;
    border: none;
    border-radius: ${e.actionRadius};
    padding: 0.65em 1.5em;
    /* A stack that ships a Medium (500) face, so the weight below is visible (unlike
       Helvetica/Arial, which only have 400 + 700). */
    font-family:
      system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif;
    font-weight: 500;
    /* Pin the line-height so the label box doesn't inherit the host page's line-height
       (which crosses the shadow boundary) — keeps the button snug and centering exact. */
    line-height: 1;
    cursor: pointer;
    transition:
      background-color ${e.buttonTransition},
      border-color ${e.buttonTransition},
      transform ${e.buttonTransition};
  }

  .action-button:active {
    transform: scale(${e.buttonActiveScale});
  }

  /* Answered, while the dialog stays on screen (see DialogActionButtonRender.disabled); or
     the form is not valid yet, only the look (aria-disabled, see
     DialogActionButtonRender.invalid): a click still validates. */
  .action-button:disabled,
  .action-button[aria-disabled="true"] {
    opacity: 0.5;
    cursor: default;
    transform: none;
  }

  /* The focus ring of the keyboard (the buttons have no outline of their own otherwise). */
  .action-button:focus-visible,
  .close-button:focus-visible {
    outline: 2px solid ${e.primaryBackground};
    outline-offset: 2px;
  }

  .action-button .spinner {
    display: none;
  }

  .action-button.loading .spinner {
    display: block;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) rotate(0deg);
    width: 1.5em;
    height: 1.5em;
    border: 3px solid color-mix(in srgb, currentColor 20%, transparent);
    border-top: 3px solid currentColor;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    overflow: hidden;
    box-sizing: border-box;
  }

  .action-button.loading .button-text {
    visibility: hidden;
  }

  .action-button[data-variant="primary"] {
    color: ${e.primaryText};
    background-color: ${e.primaryBackground};
  }
  .action-button[data-variant="primary"]:hover {
    background-color: color-mix(in srgb, ${e.primaryBackground}, black 10%);
  }
  .action-button[data-variant="primary"]:active {
    background-color: color-mix(in srgb, ${e.primaryBackground}, black 20%);
  }

  .action-button[data-variant="secondary"] {
    color: ${e.secondaryText};
    background-color: ${e.secondaryBackground};
    border: 1px solid ${e.secondaryBorder};
  }
  .action-button[data-variant="secondary"]:hover {
    background-color: color-mix(in srgb, ${e.secondaryBackground}, black 5%);
  }
  .action-button[data-variant="secondary"]:active {
    background-color: color-mix(in srgb, ${e.secondaryBackground}, black 10%);
  }

  .action-button[data-variant="danger"] {
    color: ${e.dangerText};
    background-color: ${e.dangerBackground};
  }
  .action-button[data-variant="danger"]:hover {
    background-color: color-mix(in srgb, ${e.dangerBackground}, black 15%);
  }
  .action-button[data-variant="danger"]:active {
    background-color: color-mix(in srgb, ${e.dangerBackground}, black 40%);
  }

  /* A link action: text only, in the primary color. */
  .action-button[data-variant="link"] {
    color: ${e.primaryBackground};
    background-color: transparent;
  }
  .action-button[data-variant="link"]:hover {
    text-decoration: underline;
  }

  /* Maximize/Restore (only with maximizable) and close, at the end of the header, at its
     top. Close together: they are one group, not two items of the header's gap. */
  .header-buttons {
    flex: none;
    display: flex;
    align-self: flex-start;
    gap: 0.15em;
  }

  /* The maximize button has the look of the close button (it carries both classes). */
  .close-button {
    align-self: flex-start;
    border: none;
    border-radius: ${e.closeRadius};
    outline: none;
    margin: 0;
    font-size: 1em;
    line-height: 0;
    background-color: transparent;
    cursor: pointer;
    padding: 0.3em;
  }
  .close-button:hover {
    background-color: light-dark(
      color-mix(in srgb, white, black 7%),
      color-mix(in srgb, black, white 7%)
    );
  }
  .close-button:active {
    background-color: light-dark(
      color-mix(in srgb, #f0f0f0, black 10%),
      color-mix(in srgb, #f0f0f0, white 10%)
    );
  }

  /* Note (see FormAttempt.reject): lives inside the footer (see element.ts
     #buildChrome), as its first child — flush against the footer's top border
     (the divider line) with no gap, and edge-to-edge across the dialog with no rounding.
     Flat fill, normal text color, reddish icon.

     The enter/exit collapse is animated in JS (element.ts #animateNoteHeight)
     via the Web Animations API, using the element's measured height rather than a CSS
     transition: a height transition needs a concrete end value and "auto" isn't one.
     overflow: hidden below clips the content during that animation. */
  /* The animated wrapper. It is the element whose height is driven (see
     #animateNoteHeight), and it stays in the chrome for the dialog's whole life —
     only its slots fill and empty — so the collapse has something stable to run on. */
  .note-region {
    box-sizing: border-box;
    overflow: hidden;
  }
  /* Collapsed rather than display:none so the region stays in the accessibility tree and
     its role="alert" can announce (see #buildChrome). Its own overflow does the hiding,
     and the JS height animation overrides this while it plays. */
  .note-region.collapsed {
    height: 0;
  }

  .note {
    margin: 0;
    /* Border-box so the two 1px borders sit inside the natural height the wrapper
       measures, rather than adding to it. */
    box-sizing: border-box;
    border: none;
    border-top: 1px solid #e8e8e8;
    border-bottom: 1px solid #e8e8e8;
    border-radius: 0;
    color: ${e.text};
    background-color: #f8f8f8;
    font-size: 0.85em;
    line-height: 1.35;
    user-select: text;
    overflow: hidden;
  }

  .note-inner {
    display: flex;
    align-items: center;
    gap: 0.85em;
    padding: 0.85em 1.5em;
  }

  .note .note-icon {
    flex: none;
    display: flex;
    align-items: center;
    font-size: 1.5em;
    line-height: 1;
    color: ${e.dangerBackground};
  }

  /* A question (FormAttempt.ask): not an error, so the primary color on a light ground of
     it, with a question mark. */
  .note[data-tone="question"] {
    background-color: color-mix(in srgb, ${e.primaryBackground} 8%, transparent);
  }
  .note[data-tone="question"] .note-icon {
    color: ${e.primaryBackground};
  }

  .note-body {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 1px;
  }
  .note-title {
    font-weight: 600;
    line-height: 1.15;
  }
  /* A plain string: "\n" breaks the line (e.g. the discard question and its Esc hint). */
  .note-text {
    line-height: 1.25;
    white-space: pre-line;
  }
  .note-icon svg {
    display: block;
    width: 1em;
    height: 1em;
    /* This glyph draws to the edge of its 16×16 viewBox; the SVG viewport would
       otherwise shave that outer edge at this small size. */
    overflow: visible;
  }


  /* Reduced motion: no slide, no scale; a fade stays (it moves nothing). */
  @media (prefers-reduced-motion: reduce) {
    :host([data-surface="drawer"]) dialog[open].closing,
    :host([data-surface="drawer"]:dir(rtl)) dialog[open].closing {
      animation-name: dialog-fade-out;
    }
  }

  @keyframes drawer-slide-out {
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }

  @keyframes drawer-slide-out-rtl {
    to {
      transform: translateX(-100%);
      opacity: 0;
    }
  }

  @keyframes dialog-fade-out {
    from { opacity: 1; }
    to { opacity: 0; }
  }

  @keyframes backdrop-fade-in {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes backdrop-fade-out {
    from { opacity: 1; }
    to { opacity: 0; }
  }

  @keyframes spin {
    from { transform: translate(-50%, -50%) rotate(0deg); }
    to { transform: translate(-50%, -50%) rotate(360deg); }
  }
`,A=e=>D`
  :host {
    display: contents;
  }

  dialog.spinner-dialog {
    min-width: 0;
    width: 3.25em;
    height: 3.25em;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .dialog-spinner {
    width: 2.2em;
    height: 2.2em;
    border: 3px solid color-mix(in srgb, currentColor 20%, transparent);
    border-top: 3px solid ${e.spinner};
    border-radius: 50%;
    animation: spin-plain 1s linear infinite;
    box-sizing: border-box;
  }

  @keyframes spin-plain {
    to { transform: rotate(360deg); }
  }
`,j=new WeakMap;function M(e){let t=j.get(e);return t===void 0&&(t=k(e)+A(e),j.set(e,t)),t}var ne=3;function N(e,t){return e.querySelector(`:scope > [slot="${t}"]`)}function P(e){return e?e.childElementCount>0||(e.textContent??``).trim()!==``:!1}function F(e){return e!=null&&e.childElementCount===0}function re(e,t){e.getAttribute(`aria-label`)!==t&&(e.setAttribute(`aria-label`,t),e.setAttribute(`title`,t))}function I(){return matchMedia(`(prefers-reduced-motion: reduce)`).matches}var L=e([`intro`,`content`,`outro`]),R=e([...L,`details`]),z=0,B=null;function ie(){if(B)return B;let{tag:e,index:t}=x(`internal-dialogs-dialog`,class extends oe{});return z=t,B=e,e}var ae=0,V=typeof HTMLElement<`u`?HTMLElement:class{},oe=class extends V{scopeClass=`__internal-dialog-${z}-${++ae}__`;#e;#t=!1;#n=!1;#r=!1;#i=null;#a=!1;#o=null;#s;#c;#l;#u;#d=new Map;#f=null;#p;#m;#h;#g;#_;#v;#y=null;#b;#x;#S=null;#C={copy:``,copied:``};#w;#T;#E;#D;#O;#k;#A;#j;#M=!1;#N;#P;#F=!1;#I=null;#L=0;#R=null;#z=!1;#B=null;#V=!1;#H;#U=!1;#W=[];#G=[];#K=null;#q=!1;#J=null;#Y=!1;#X=!1;#Z=!1;#Q=!1;#$=null;#ee=null;#te=null;#ne=null;#re=null;#ie=null;#ae=null;#oe=null;#se=null;#ce=!1;#le=!1;#ue=null;#de=null;#fe=t;#pe=o(`style`,null,M(t));constructor(){super();let e=this.attachShadow({mode:`open`});e.appendChild(this.#pe),this.addEventListener(`click`,e=>{e.target?.closest?.(`[slot="action"]`)&&!this.#F&&this.#Je()}),e.addEventListener(`slotchange`,()=>{this.#o&&(this.#He(),this.#Ke())}),this.#e=o(`dialog`,{onkeydown:this.#Ze}),this.#e.addEventListener(`cancel`,e=>{e.preventDefault(),this.#me(`dialog-cancel`)}),e.appendChild(this.#e)}connectedCallback(){this.classList.add(this.scopeClass)}disconnectedCallback(){this.#S&&=(clearTimeout(this.#S),null),this.#r&&(this.#r=!1,E()),this.#de&&=(this.#de.remove(),null)}set props(e){this.#se=e,!this.#ce&&(this.#ce=!0,queueMicrotask(()=>this.#he()))}get props(){return this.#se}beginSwap(){let e=this.#e;return!e.open||this.#n?Promise.resolve():new Promise(t=>{let n=e.animate(I()?[{opacity:1},{opacity:0}]:[{opacity:1,transform:`scale(1)`},{opacity:0,transform:`scale(0.97)`}],{duration:this.#t?300:140,easing:`ease-in`,fill:`forwards`});this.#i=n,this.#a=!0,this.#qe(),this.#J=null;let r=()=>{this.#Ve(),t()};n.onfinish=r,n.oncancel=r})}getForm(){return this.querySelector(`form`)}async closeDialog(){let e=this.#e;this.#n||(this.#n=!0,e.classList.add(`closing`),await Promise.race([new Promise(t=>e.addEventListener(`animationend`,()=>t(),{once:!0})),new Promise(e=>setTimeout(e,300))]),e.close())}#me(e){this.dispatchEvent(new CustomEvent(e,{bubbles:!0,composed:!0}))}#he(){this.#ce=!1;let e=this.#se;if(e){if(e.spinnerOnly)this.#Se(e.theme),this.#ge(e.loadingLabel);else{let t=this.#e.open&&e.asking!==this.#F;this.#xe(e),this.#Te(e),this.#e.firstChild!==this.#o&&this.#e.replaceChildren(this.#o),t&&this.#be(),this.#De()}this.#e.open?this.#a&&(this.#a=!1,this.#ve(),this.#Ye()):this.#_e()}}#ge(e){this.#t=!0,this.removeAttribute(`data-maximized`),this.#e.classList.add(`spinner-dialog`),this.#e.setAttribute(`aria-label`,e),this.#e.removeAttribute(`aria-labelledby`),this.#e.removeAttribute(`aria-describedby`),this.#e.replaceChildren(o(`div`,{class:`dialog-spinner`,role:`status`,"aria-label":e}))}#_e(){this.#e.open||(this.#a=!1,this.#e.showModal(),this.#r=!0,T(),this.#ve(),this.#Ye())}#ve(){let e=this.#e,t=`100%`;this.#Y&&(t=getComputedStyle(this).direction===`rtl`?`-100%`:`100%`);let n=this.#ye(t);e.animate(n,{duration:this.#t?500:200,easing:`cubic-bezier(0.2, 0, 0, 1)`}),this.#i?.cancel(),this.#i=null}#ye(e){return I()?[{opacity:0},{opacity:1}]:this.#Y?[{transform:`translateX(${e})`},{transform:`translateX(0)`}]:this.#t?[{transform:`translateY(-3em)`,opacity:0},{transform:`translateY(0)`,opacity:1}]:[{transform:`scale(0)`,opacity:0},{transform:`scale(1)`,opacity:1}]}#be(){if(this.#oe?.cancel(),this.#oe=null,this.removeAttribute(`data-morphing`),I())return;let e=this.#o.animate([{opacity:0},{opacity:0,offset:.3},{opacity:1}],{duration:300,easing:`ease-out`});this.#oe=e,this.setAttribute(`data-morphing`,``),e.onfinish=()=>{this.#oe===e&&this.removeAttribute(`data-morphing`)}}#xe(e){this.#t=!1,this.#Se(e.theme),this.#e.classList.remove(`spinner-dialog`),this.#e.setAttribute(`aria-labelledby`,`dialog-title`),this.#e.setAttribute(`aria-describedby`,`dialog-body`),this.#e.removeAttribute(`aria-label`),this.setAttribute(`data-dialog-type`,e.dialogType),this.toggleAttribute(`data-critical`,e.critical),this.#K=e.defaultButtonIndex,this.#q=e.hasForm,this.setAttribute(`data-surface`,e.surface),this.setAttribute(`data-width`,e.width),this.toggleAttribute(`data-maximized`,e.maximizable&&e.maximized),this.#Y=e.surface===`drawer`,this.#G=e.buttons,this.#Ce(e.styles)}#Se(e){e!==this.#fe&&(this.#fe=e,this.#pe.textContent=M(e))}#Ce(e){if(!e)this.#de&&=(this.#de.remove(),null);else{if(!this.#de){this.#de=document.createElement(`style`);let e=this.getRootNode();(e instanceof ShadowRoot?e:document.head).append(this.#de)}this.#de.textContent=`.${this.scopeClass} { ${e} }`}}#we(){this.#c=o(`div`,{id:`icon`,hidden:!0},o(`slot`,{name:`icon`})),this.#l=o(`span`,{class:`title`,id:`dialog-title`},o(`slot`,{name:`title`})),this.#u=o(`span`,{class:`subtitle`},o(`slot`,{name:`subtitle`})),this.#N=o(`div`,{id:`ask-icon`}),this.#P=o(`span`,{class:`title ask-title`}),this.#H=o(`div`,{class:`header-buttons`}),this.#s=o(`div`,{class:`header`},this.#c,this.#N,o(`div`,{class:`titles`},this.#l,this.#u,this.#P),this.#H);let e=e=>{let t=o(`div`,{class:`part`,"data-part":e},o(`slot`,{name:e}));return this.#d.set(e,t),t};this.#_=o(`span`,null),this.#v=o(`div`,{class:`details-clip`},o(`div`,{class:`details-body`},o(`slot`,{name:`details`}))),this.#f=o(`details`,{class:`part details`,"data-part":`details`,ontoggle:()=>{this.#y||this.#f.toggleAttribute(`data-expanded`,this.#f.open)}},o(`summary`,{class:`details-toggle`,onclick:this.#Le},o(`span`,{class:`details-chevron`,"aria-hidden":`true`},c(f)),this.#_),this.#Re(),this.#v),this.#d.set(`details`,this.#f),this.#h=o(`div`,{class:`progress-fill`}),this.#m=o(`div`,{class:`progress`,role:`progressbar`,"aria-labelledby":`dialog-title`,"aria-valuemin":`0`,"aria-valuemax":`100`},this.#h),this.#g=o(`div`,{class:`progress-status`}),this.#p=o(`div`,{class:`progress-part`},this.#m,this.#g);let t=o(`div`,{class:`body`,id:`dialog-body`,oninput:()=>{this.#Je(),this.#De()},onchange:()=>this.#De()},L.map(e),this.#p,this.#f);this.#A=o(`div`,{class:`note-region collapsed`,role:`alert`}),this.#w=o(`div`,{class:`action-buttons`}),this.#j=t,this.#D=o(`input`,{type:`checkbox`,onchange:()=>this.dispatchEvent(new CustomEvent(`dialog-check-change`,{detail:this.#D.checked,bubbles:!0,composed:!0}))}),this.#O=o(`span`,null),this.#E=o(`label`,{class:`check`},this.#D,this.#O),this.#k=o(`slot`,{name:`check`}),this.#T=o(`div`,{class:`check-box`},this.#E);let n=o(`div`,{class:`footer`},this.#A,o(`div`,{class:`footer-row`},this.#T,this.#w));this.#o=o(`div`,{class:`dialog-content`},this.#s,t,n)}#Te(e){this.#o||this.#we(),this.#M=e.asking||this.hasAttribute(`data-asking`),this.#Ne(e),this.#Ae(e),this.#Pe(e),this.#ke(e),this.#Oe(e),this.#Ie(e),this.#_.textContent=e.detailsLabel,this.#C={copy:e.copyLabel,copied:e.copiedLabel},this.#x.textContent=this.#S?e.copiedLabel:e.copyLabel,this.#He(),this.#Ke(),this.#Ue(e),this.#Ee(e)}#Ee(e){let t=e.asking;if(t&&!this.#F&&(this.#L=this.#j.scrollTop),this.#j.inert=t,t&&(this.#N.replaceChildren(c(e.note?.tone===`error`?v:_)),this.#N.dataset.tone=e.note?.tone??`question`,this.#P.textContent=e.askTitle??``,this.toggleAttribute(`data-ask-title`,!!e.askTitle)),this.toggleAttribute(`data-asking`,t),t&&!this.#F)this.#I=l(),requestAnimationFrame(()=>this.#Xe()?.focus());else if(!t&&this.#F){let e=this.#I,t=this.#L;this.#I=null,this.#j.scrollTop=t,requestAnimationFrame(()=>{this.#j.scrollTop=t,e?.isConnected&&e.focus({preventScroll:!0})})}this.#F=t}#De(){if(!this.#q)return;let e=this.getForm(),t=e===null||[...e.elements].every(e=>!(`validity`in e)||e.validity.valid);t!==this.#J&&(this.#J=t,this.dispatchEvent(new CustomEvent(`dialog-validity-change`,{detail:t,bubbles:!0,composed:!0})))}#Oe(e){let t=e.optOut??e.createAnother;this.#T.hidden=t===null;let n=(e.optOut?e.render?.optOutCheckbox:e.render?.createAnotherCheckbox)!=null,r=n?this.#k:this.#E;this.#T.firstChild!==r&&this.#T.replaceChildren(r),t&&!n&&(this.#O.textContent=t.label,this.#D.checked=t.checked)}#ke(e){let t=e.progress;this.#p.hidden=t===null;let n=t?.status??``;this.#g.textContent=n,this.#g.hidden=n===``,this.#g.title=n,n?this.#m.setAttribute(`aria-valuetext`,n):this.#m.removeAttribute(`aria-valuetext`);let r=t?.value??null;this.#m.toggleAttribute(`data-indeterminate`,t!==null&&r===null),r===null?(this.#m.removeAttribute(`aria-valuenow`),this.#h.style.removeProperty(`width`)):(this.#m.setAttribute(`aria-valuenow`,String(Math.round(r*100))),this.#h.style.width=`${r*100}%`)}#Ae(e){let t=e.render?.closeButton!=null;if(this.#R&&t===this.#z){this.#R.hidden=!e.closable,this.#je(e);return}let n=t?o(`slot`,{name:`close`}):o(`button`,{class:`close-button`,type:`button`,onclick:()=>this.#me(`dialog-close`)},c(ee));this.#Me(this.#R,n,`append`),this.#R=n,this.#z=t,this.#R.hidden=!e.closable,this.#je(e)}#je(e){!this.#z&&this.#R&&re(this.#R,e.closeLabel)}#Me(e,t,n){e?e.replaceWith(t):this.#H[n](t)}#Ne(e){if(!e.maximizable){this.#B?.remove(),this.#B=null;return}let t=e.render?.maximizeButton!=null;if(!this.#B||t!==this.#V){let e=t?o(`slot`,{name:`maximize`}):o(`button`,{class:`close-button maximize-button`,type:`button`,onclick:()=>this.#me(`dialog-toggle-maximize`)});this.#Me(this.#B,e,`prepend`),this.#B=e,this.#V=t}if(!t){let t=this.#B,n=e.maximized?`restore`:`maximize`;re(t,e.maximizeLabel),t.dataset.state!==n&&(t.dataset.state=n,t.replaceChildren(c(e.maximized?g:h)))}}#Pe(e){if(e.render?.actionButton!=null)this.#U||=(this.#W=[],this.#w.replaceChildren(o(`slot`,{name:`action`})),!0);else{for(this.#U&&=(this.#w.replaceChildren(),!1),this.#w.hidden=e.buttons.length===0;this.#W.length>e.buttons.length;)this.#W.pop()?.remove();e.buttons.forEach((e,t)=>{let n=this.#W[t];n||(n=this.#Fe(t),this.#W[t]=n,this.#w.append(n)),n.classList.toggle(`loading`,e.loading),n.disabled=e.disabled,e.invalid?n.setAttribute(`aria-disabled`,`true`):n.removeAttribute(`aria-disabled`),n.getAttribute(`data-variant`)!==e.variant&&n.setAttribute(`data-variant`,e.variant);let r=n.querySelector(`.button-text`);r.textContent!==e.text&&(r.textContent=e.text)})}}#Fe(e){return o(`button`,{class:`action-button`,type:`button`,onclick:()=>{this.#F||this.#Je(),this.#G[e]?.onClick()}},o(`span`,{class:`spinner`}),o(`span`,{class:`button-text`}))}#Ie(e){let t=e.render?.note!=null;if((this.#A.childElementCount===0||t!==this.#Q)&&(this.#Q=t,this.#$=null,this.#ee=null,t?this.#A.replaceChildren(o(`slot`,{name:`note`})):(this.#$=o(`div`,{class:`note-title`}),this.#ee=o(`div`,{class:`note-text`}),this.#ne=o(`span`,{class:`note-icon`}),this.#te=o(`div`,{class:`note`},o(`div`,{class:`note-inner`},this.#ne,o(`div`,{class:`note-body`},this.#$,this.#ee))),this.#re=null,this.#A.replaceChildren(this.#te))),this.#ie=t?null:e.note??null,e.note&&this.#$&&this.#ee){let t=e.note.title??``;this.#$.textContent=t,this.#$.hidden=t===``,this.#ee.textContent=e.note.message,e.note.tone!==this.#re&&(this.#re=e.note.tone,this.#te.dataset.tone=e.note.tone,this.#ne.replaceChildren(c(e.note.tone===`question`?_:y)))}}#Le=e=>{e.preventDefault();let t=this.#f,n=this.#v,r=!t.hasAttribute(`data-expanded`),i=t.open?n.getBoundingClientRect().height:0;if(this.#y?.cancel(),this.#y=null,t.toggleAttribute(`data-expanded`,r),t.open=!0,I()){t.open=r;return}let a=r?n.getBoundingClientRect().height:0,o=n.animate([{height:`${i}px`,opacity:i===0?0:1,overflow:`hidden`},{height:`${a}px`,opacity:+!!r,overflow:`hidden`}],{duration:300,easing:`linear`});this.#y=o,o.onfinish=()=>{this.#y=null,t.open=r}};#Re(){return this.#b=o(`span`,{"aria-hidden":`true`},c(p)),this.#x=o(`span`,{"aria-live":`polite`}),o(`button`,{type:`button`,class:`details-copy`,onclick:()=>void this.#ze()},this.#b,this.#x)}async#ze(){let e=N(this,`details`);if(!e)return;let t=e.innerText;try{F(e)?await navigator.clipboard.writeText(t):await navigator.clipboard.write([new ClipboardItem({"text/plain":new Blob([t],{type:`text/plain`}),"text/html":new Blob([e.innerHTML],{type:`text/html`})})])}catch{return}this.#Be(!0),this.#S=setTimeout(()=>this.#Be(!1),O)}#Be(e){this.#S&&=(clearTimeout(this.#S),null),this.#b.replaceChildren(c(e?m:p)),this.#x.textContent=e?this.#C.copied:this.#C.copy}#Ve(){this.#y?.cancel(),this.#y=null,this.#f&&(this.#Be(!1),this.#f.open=!1,this.#f.removeAttribute(`data-expanded`))}#He(){let e=N(this,`icon`);this.#c.hidden=!P(e);let t=N(this,`title`);this.#l.classList.toggle(`pre-line`,F(t));let n=N(this,`subtitle`);this.#u.classList.toggle(`pre-line`,F(n));for(let e of R){let t=N(this,e),n=this.#d.get(e);n.hidden=!P(t),n.classList.toggle(`pre-line`,F(t))}}#Ue(e){let t=e.buttons.some(e=>e.loading);if(!this.#le&&t)this.#ue=l();else if(this.#le&&!t){let e=this.#ue;this.#ue=null,requestAnimationFrame(()=>{e?.isConnected&&e.focus()})}this.#le=t,this.#o.inert=t,this.#We(e,t)}#We(e,t){this.#U||this.#W.forEach((n,r)=>{let i=e.buttons[r];n.inert=t&&i!=null&&(i.role!==`cancel`||i.loading)})}#Ge(e,t){let n=this.#A;if(this.#ae?.cancel(),this.#M){this.#ae=null,t?.();return}let r=[{height:`0px`,opacity:0},{height:`${n.getBoundingClientRect().height}px`,opacity:1}],i=n.animate(e===`in`?r:[...r].reverse(),{duration:450,easing:`ease`});this.#ae=i,i.onfinish=()=>{this.#ae===i&&(this.#ae=null),t?.()}}#Ke(){let e=this.#Q?P(N(this,`note`)):this.#ie!=null;e&&!this.#X?(this.#X=!0,this.#Z=!1,this.#A.classList.remove(`collapsed`),this.#Ge(`in`)):!e&&this.#X&&!this.#Z&&(this.#re===`question`?this.#Je():this.#qe())}#qe(){this.#ae?.cancel(),this.#ae=null,this.#X=!1,this.#Z=!1,this.#A?.classList.add(`collapsed`)}#Je=()=>{!this.#X||this.#Z||(this.#Z=!0,this.#Ge(`out`,()=>{this.#X=!1,this.#Z=!1,this.#A.classList.add(`collapsed`),this.#me(`dialog-note-dismiss`)}))};focusFirstInvalid(){let e=this.getForm();if(!e)return;this.#ue=null;let t=ne,n=()=>{--t>0?requestAnimationFrame(n):(e.querySelector(`[aria-invalid="true"]`)??e.querySelector(`[autofocus]`))?.focus()};requestAnimationFrame(n)}focusStart(){this.#Ye()}#Ye(){let e=this.querySelector(`[autofocus]`);if(e){requestAnimationFrame(()=>e.focus());return}if(this.#q){let e=this.querySelector(`input:not([type="hidden"]), select, textarea, [name]`);if(e){requestAnimationFrame(()=>e.focus());return}}let t=this.#Xe();t&&requestAnimationFrame(()=>{try{t.focus()}catch{}})}#Xe(){let e=this.#G,t=e.findIndex(e=>e.role===`cancel`),n=this.#K??(t>=0?t:e.length-1);if(!this.#U)return this.#W[n]??null;let r=this.querySelector(`:scope > [data-action-index="${n}"]`);return r?.querySelector(`button, [tabindex]`)??r?.firstElementChild??r??null}#Ze=e=>{if(e.key===`Escape`&&!e.defaultPrevented&&!e.isComposing){e.preventDefault(),this.#me(`dialog-cancel`);return}if(e.key!==`Enter`||e.defaultPrevented||e.isComposing||e.shiftKey||e.ctrlKey||e.metaKey||e.altKey)return;let t=e.composedPath()[0]?.tagName??``,n=e.target;if(!(t===`INPUT`||t===`SELECT`||n!=null&&n.tagName.includes(`-`)&&this.getForm()?.contains(n)===!0))return;let r=this.#K;if(r==null)return;let i=this.#G[r];i&&(e.preventDefault(),this.#Je(),i.onClick())}};function H(e,t){return e.querySelector(t)}function se(e,t,n,r){let i=document.createElement(`div`);i.id=e,i.style.display=`contents`,r.append(i);let a=ie(),o=t({container:i,tag:a,requestRender:n}),s=null,c=!1,l=!1,u=()=>{s&&!l&&o.render(s)};return i.addEventListener(`dialog-close`,()=>s?.props.onClose()),i.addEventListener(`dialog-cancel`,()=>s?.props.onCancel()),i.addEventListener(`dialog-toggle-maximize`,()=>s?.props.onToggleMaximize()),i.addEventListener(`dialog-note-dismiss`,()=>s?.props.onNoteDismiss()),i.addEventListener(`dialog-check-change`,e=>{let t=e.detail;s?.props.optOut?s.props.onOptOutChange(t):s?.props.onCreateAnotherChange(t)}),i.addEventListener(`dialog-validity-change`,e=>s?.props.onValidityChange(e.detail)),{show(e){if(s=e,l)return;let t=H(i,a);t?c||(c=!0,t.beginSwap().then(()=>{c=!1,u()})):u()},update(e){s=e,c||u()},async close(){l=!0,await H(i,a)?.closeDialog(),o.destroy?.(),i.remove()},getForm:()=>H(i,a)?.getForm()??null,getConfirm:()=>o.getConfirm?.(),isDirty:()=>o.isDirty?.()??!1,isValid:()=>o.isValid?.()??!0,focusFirstInvalid:()=>H(i,a)?.focusFirstInvalid(),focusStart:()=>H(i,a)?.focusStart()}}var ce=e([``,`0`,`false`,`off`,`no`]);function U(e){return typeof File<`u`&&e instanceof File}var le=class extends FormData{string(e,t=null){let n=this.get(e);return typeof n==`string`?n:t}strings(e){return this.getAll(e).filter(e=>typeof e==`string`)}number(e,t=null){let n=this.get(e);if(typeof n!=`string`||n.trim()===``)return t;let r=Number(n);return Number.isNaN(r)?t:r}numbers(e){let t=[];for(let n of this.strings(e)){if(n.trim()===``)continue;let e=Number(n);Number.isNaN(e)||t.push(e)}return t}boolean(e){let t=this.get(e);return t==null?!1:typeof t!=`string`||!ce.includes(t.trim().toLowerCase())}integer(e,t=null){let n=this.number(e);return n!==null&&Number.isInteger(n)?n:t}date(e,t=null){let n=this.string(e);if(n===null||n.trim()===``)return t;let r=new Date(n);return Number.isNaN(r.getTime())?t:r}file(e){let t=this.get(e);return U(t)?t:null}files(e){return this.getAll(e).filter(U)}fieldNames(){return[...new Set(this.keys())]}toRecord(){let e={};for(let[t,n]of this){let r=e[t];r===void 0?e[t]=n:Array.isArray(r)?r.push(n):e[t]=[r,n]}return e}};function ue(...e){let t=e.filter(e=>e!=null);if(t.length!==0)return t.length===1?t[0]:AbortSignal.any(t)}function W(e){return typeof e==`object`&&!!e&&typeof e.then==`function`}function G(e,t,n){W(e)?Promise.resolve(e).then(t,e=>{n(),queueMicrotask(()=>{throw e})}):t(e)}function de(){let e=[],t=null,n=!1,r=e=>{if(!t)return!1;let n=t;return t=null,n(e),!0};return{push(t){n||r({value:t,done:!1})||e.push(t)},end(){n=!0,r({value:void 0,done:!0})},iterator(){return{next(){let r=e.shift();return r?Promise.resolve({value:r,done:!1}):n?Promise.resolve({value:void 0,done:!0}):new Promise(e=>{t=e})}}}}}var fe=e([`ok`,`confirm`,`decline`,`cancel`]);function K(e,t,n){return{role:e,variant:t,defaultTextKey:n,validate:t!==`secondary`}}var q=K(`ok`,`primary`,`buttonOk`),J=K(`ok`,`danger`,`buttonOk`),pe=K(`confirm`,`primary`,`buttonOk`),me=K(`confirm`,`danger`,`buttonOk`),Y=K(`cancel`,`secondary`,`buttonCancel`),he=K(`confirm`,`primary`,`buttonYes`),ge=K(`confirm`,`danger`,`buttonYes`),_e=K(`decline`,`secondary`,`buttonNo`);function ve(e,t){switch(e){case`info`:case`success`:return[q];case`warn`:case`error`:return[J];case`confirm`:case`form`:return[t?me:pe,Y];case`decide`:return[t?ge:he,_e,Y];case`progress`:return[Y]}}function ye(e,t){let n=Object.entries(t??{}).filter(([e,t])=>!fe.includes(e)&&t!==void 0).map(([e,t])=>{let n=typeof t==`string`?{text:t}:t;return{role:null,variant:n.variant??`secondary`,text:n.text,defaultTextKey:`buttonOk`,validate:n.validate??!0,action:e}}),r=e.filter(e=>e.role!==`cancel`),i=e.filter(e=>e.role===`cancel`);return[...r,...n.reverse(),...i]}function be({guardClose:e,queue:t,isIterating:n,settle:r,askDiscard:i}){let a=!1,o=()=>r({canceled:!0,aborted:!1});return{submit(e,a,o,s,c,l,u){n()?t.push({kind:`submit`,action:s,data:e,another:l,ask:c,askDiscard:()=>i(c),accept(t){l?(o(),u()):r({canceled:!1,action:s,data:t??e})},reject(e){o();let{message:t,title:n}=typeof e==`string`?{message:e,title:void 0}:e;a({title:n,message:t,tone:`error`})}}):r({canceled:!1,action:s,data:e})},cancel(r,s,c){let l=e&&n();!l&&!c()?o():(r(),!a&&(a=!0,l?t.push({kind:`close`,accept:o,reject(){a=!1},ask:s,askDiscard:()=>i(s)}):i(s).then(e=>{a=!1,e&&o()})))},abort(){r({canceled:!0,aborted:!0})}}}function xe(e){let t=new Set,n=n=>{let r=je(e,n,()=>t.delete(r));return t.add(r),r},r=e=>{let t=n(),r=e(t),i=()=>t.dispose();return Promise.resolve(r).then(i,i),r};return{scope:n,abortAll:()=>{for(let e of[...t])e.dispose()},info:e=>r(t=>t.info(e)),success:e=>r(t=>t.success(e)),warn:e=>r(t=>t.warn(e)),error:e=>r(t=>t.error(e)),confirm:e=>r(t=>t.confirm(e)),decide:e=>r(t=>t.decide(e)),form:e=>r(t=>t.form(e)),optIn:async t=>{await ke(e).remove(t)},progress:e=>{let t=n(),r=t.progress(e),i=()=>{r.dispose(),t.dispose()};return{signal:r.signal,update:r.update,dispose:i,[Symbol.dispose]:i}}}}var X=e({canceled:!0,aborted:!1}),Z=e({canceled:!0,aborted:!0}),Se=e({info:`titleInfo`,success:`titleSuccess`,warn:`titleWarn`,error:`titleError`,confirm:`titleConfirm`,decide:`titleDecide`,form:`titleForm`,progress:`titleProgress`});function Q(){}function Ce(e){let t=e.action??e.role;return t===null||t===`cancel`?X:{canceled:!1,action:t,data:void 0}}function $(e){return e.config}function we(e,t){return!e.allowsForm||($(e).nativeValidation??t)!==!1}function Te(e,t,n){return{role:e.role??`action`,action:e.action,variant:e.variant,loading:!1,disabled:!1,invalid:!1,text:t,onClick:n}}function Ee(e,t,n){return{props:{dialogType:`info`,critical:!1,surface:`dialog`,width:`default`,maximizable:!1,maximized:!1,maximizeLabel:``,closeLabel:n(`labelClose`),loadingLabel:n(`loading`),closable:!0,progress:null,optOut:null,onOptOutChange:Q,createAnother:null,onCreateAnotherChange:Q,onValidityChange:Q,detailsLabel:n(`labelDetails`),copyLabel:n(`labelCopy`),copiedLabel:n(`labelCopied`),onToggleMaximize:Q,theme:e,styles:null,hasForm:!1,nativeValidation:!0,buttons:[],defaultButtonIndex:null,spinnerOnly:!0,render:t,onClose:Q,onCancel:Q,note:null,asking:!1,onNoteDismiss:Q},slots:{icon:null,title:null,subtitle:null,intro:null,content:null,outro:null,details:null,note:null}}}function De(e){let t=new AbortController,{promise:n,resolve:r}=Promise.withResolvers(),i=!1;return{result:n,cleanup:t.signal,abort:new AbortController,get settled(){return i},settle(n){i||(i=!0,t.abort(),r(n),e?.())}}}function Oe(e,t){return{get pending(){return!e.settled},abort:()=>e.abort.abort(),update:n=>{e.settled||t(n)},then:(t,n)=>e.result.then(t,n)}}function ke(e){if(!e.optOutStore)throw TypeError(`An optOutKey needs an optOutStore in the config of the dialogs controller.`);return e.optOutStore}var Ae=0;function je(e,t,r){let i=`internal-dialog-${++Ae}`,o=n(e.theme),s=null,c=null,l=null,u,d=null,f=t=>a(e.i18n,t),p=()=>{if(s)return s;let t=se(i,e.adapter,()=>c?.(),e.mountTarget?.()??document.body);return s=t,u=e.i18n?.onChange?.(()=>c?.()),t},m=new AbortController,ee=setTimeout(()=>{p().show(Ee(o,e.render,f))},300),h=()=>{clearTimeout(ee),d?.(),d=null,c=null,u?.(),u=void 0;let e=s;s=null,e?.close()};t&&!t.aborted&&t.addEventListener(`abort`,h,{once:!0,signal:m.signal});function g(e,t){return t===!0?b(e):t===!1?null:t}function _(t){let{dialogType:n}=t,r=g(n,t.config.icon);if(r!==void 0)return r;let i=e.icons;return g(n,typeof i==`function`?i(n,t.critical):i)??null}function v(e,t){let n=t?.[e.role??e.action??``];return(typeof n==`string`?n:n?.text)||(e.text??f(e.defaultTextKey))}function y(n,r,i){clearTimeout(ee);let a=r.cleanup,u=`formFlow`in i?i.formFlow:null,g=n.optOutKey,y=`resolve`in i?t=>{g!==void 0&&T&&!t.canceled&&G(ke(e).set(g,t.action),Q,Q),i.resolve(t)}:null,b=ue(m.signal,t,n.config.abortSignal,r.abort.signal),x=()=>{h(),u?.abort(),y?.(Z)};if(b?.aborted)return x(),()=>{};d?.(),d=null;let S=!1,C=null,w=!1,T=!1,E=!1,D=!0,te=n.allowsForm&&($(n).disableInvalidConfirm??e.disableInvalidConfirm)===!0,O=null,k=!1,A={};l=A;let j=()=>{l===A&&s?.update(q())},M=e=>{C=e,j()},ne=()=>{C&&(C=null,j())},N=()=>{w=!w,j()},P=()=>s?.isDirty()??!1,F=e=>new Promise(t=>{O?.dismiss();let n=e=>{O===o&&(O=null,t(e),setTimeout(()=>{a.aborted||j()}))},r=e.buttons,i=ye([e.critical?me:pe,Y],r),o={note:{message:e.content,tone:e.critical?`error`:`question`},title:e.title,dismiss:()=>n(X),abort:()=>n(Z),escape:()=>n(e.escapeConfirms?{canceled:!1,action:`confirm`,data:void 0}:X),views:i.map(e=>Te(e,v(e,r),()=>n(Ce(e))))};a.aborted?t(Z):(C=null,O=o,j())}),re=()=>{a.aborted||(C=null,s?.getForm()?.reset(),j(),s?.focusStart())},I=(e,t,n)=>{if(y)y(Ce(e));else if(e.role===`confirm`||e.action!==void 0){let r=n??s?.getForm()??null,i=r?new le(r):new le;u?.submit(i,M,t,e.action??`confirm`,F,E,re)}else u?.cancel(t,F,P)},L=(t,r)=>{let i=s?.getForm()??null,o=()=>{r(),a.aborted||s?.focusFirstInvalid()},c=t.role===`confirm`?s?.getConfirm():void 0;if(c){G(c(),e=>{a.aborted||(e.ok?I(t,r,i):e.error===void 0?o():(r(),M({message:e.error,tone:`error`})))},r);return}if(i?.requestSubmit(),we(n,e.nativeValidation)&&!(i?.reportValidity()??!0)){r();return}let l=$(n).validate;l?G(l(i),e=>e&&!a.aborted?I(t,r,i):o(),r):I(t,r,i)},R=(e,t)=>{let n=B[e];n.loading!==t&&(n.loading=t,j())},z=(e,t)=>{let r=n.allowsForm&&(e.validate||e.action!==void 0);if(r&&S)return;let i=setTimeout(()=>R(t,!0),150),a=r;S||=r;let o=()=>{clearTimeout(i),R(t,!1),a&&(a=!1,S=!1)};d=()=>clearTimeout(i),n.allowsForm&&e.validate?L(e,o):I(e,o,null)},B=n.buttons.map((e,t)=>Te(e,v(e,n.config.buttons),()=>z(e,t))),ie=n.buttons.findIndex(e=>e.role===`cancel`),ae=()=>{O?O.dismiss():ie>=0?B[ie].onClick():u?u.cancel(()=>{},F,P):y?.({canceled:!1,action:`ok`,data:void 0})};a.addEventListener(`abort`,()=>{O?.abort(),k=!0,j()},{once:!0});let V=null,oe=()=>{let e=n.config.icon;return(!V||V.key!==e)&&(V={key:e,value:_(n)}),V.value},H=null,se=()=>{let t=n.config.content;return t==null||!e.wrapContent?t:((!H||H.key!==t)&&(H={key:t,value:e.wrapContent(t,{dialogType:n.dialogType,critical:n.critical,hasForm:n.allowsForm,surface:n.config.surface??`dialog`})}),H.value)},ce=()=>{if(n.optOutKey===void 0)return null;let e=n.dialogType===`confirm`||n.dialogType===`decide`;return{label:f(e?`labelDontAskAgain`:`labelDontShowAgain`),checked:T}},U=()=>n.allowsForm&&$(n).createAnother===!0?{label:f(`labelCreateAnother`),checked:E}:null,W=n.dialogType!==`progress`||n.config.cancelable===!0,de=()=>{if(n.dialogType!==`progress`)return null;let e=n.config.value;return{value:typeof e==`number`?Math.min(1,Math.max(0,e)):null,status:n.config.status??``}},fe=()=>te?!(!we(n,e.nativeValidation)||D)||!(s?.isValid()??!0):!1,K=()=>O?O.views:k?B.map(e=>({...e,disabled:!e.loading})):fe()?B.map((e,t)=>n.buttons[t].validate?{...e,invalid:!0}:e):B,q=()=>({props:{dialogType:n.dialogType,critical:n.critical,surface:n.config.surface??`dialog`,width:n.config.width??`default`,maximizable:n.config.maximizable??!1,maximized:w,maximizeLabel:f(w?`labelRestore`:`labelMaximize`),closeLabel:f(`labelClose`),loadingLabel:f(`loading`),closable:W,progress:de(),optOut:ce(),onOptOutChange:e=>{T=e,j()},createAnother:U(),onCreateAnotherChange:e=>{E=e,j()},onValidityChange:e=>{D=e,te&&j()},detailsLabel:f(`labelDetails`),copyLabel:f(`labelCopy`),copiedLabel:f(`labelCopied`),onToggleMaximize:N,theme:o,styles:n.config.styles??null,hasForm:n.allowsForm,nativeValidation:we(n,e.nativeValidation),buttons:K(),defaultButtonIndex:k||O||n.critical||n.dialogType===`progress`?null:0,spinnerOnly:!1,note:O?.note??C,asking:O!==null,askTitle:O?.title,render:e.render,onClose:k||!W?()=>{}:ae,onCancel:k||!W?()=>{}:()=>O?O.escape():ae(),onNoteDismiss:ne},slots:{icon:oe(),title:n.config.title??f(Se[n.dialogType]),subtitle:n.config.subtitle,intro:n.config.intro,content:se(),outro:n.config.outro,details:n.allowsForm?null:n.config.details,note:null}});b&&b.addEventListener(`abort`,x,{once:!0,signal:a});let J=()=>{n.buttons.forEach((e,t)=>{B[t].text=v(e,n.config.buttons)}),j()};return c=J,p().show(q()),e=>{let t=e.buttons?{...n.config.buttons,...e.buttons}:n.config.buttons;Object.assign(n.config,e,{buttons:t}),J()}}function x(n){let r=De(),i=n.optOutKey;if(i===void 0)return Oe(r,y(n,r,{resolve:e=>r.settle(e)}));let a=ke(e),o={resolve:e=>r.settle(e)},s=null,c=[];ue(m.signal,t,n.config.abortSignal,r.abort.signal)?.addEventListener(`abort`,()=>{s===null&&o.resolve(Z)},{once:!0,signal:r.cleanup});let l=()=>{if(!r.settled){s=y(n,r,o);for(let e of c)s(e)}};return G(a.get(i),e=>{let t=n.buttons.filter(e=>e.role!==`cancel`).find(t=>(t.action??t.role)===e);t&&!r.settled?r.settle(Ce(t)):l()},l),Oe(r,e=>s?s(e):c.push(e))}let S=e=>e({content:matchMedia(`(hover: hover)`).matches?`${f(`questionDiscard`)}\n${f(`hintEscapeDiscards`)}`:f(`questionDiscard`),buttons:{confirm:f(`buttonDiscard`),cancel:f(`buttonKeepEditing`)},critical:!0,title:f(`titleUnsavedChanges`),escapeConfirms:!0}).then(e=>!e.canceled);function C(e){let t=de(),n=De(()=>t.end()),r=!1,i=y(e,n,{formFlow:be({guardClose:$(e).guardClose===!0,queue:t,isIterating:()=>r,settle:e=>n.settle(e),askDiscard:S})});return Object.assign(Oe(n,i),{[Symbol.asyncIterator]:()=>(r=!0,t.iterator())})}function w(e){let t=De(),n=new AbortController,r=y(e,t,{resolve:e=>{n.abort(),t.settle(e)}}),i=()=>t.settle(X);return{signal:n.signal,update:e=>{t.settled||r(e)},dispose:i,[Symbol.dispose]:i}}let T=(e,t)=>{let n=t.critical===!0,r=e===`progress`&&!t.cancelable?[]:ve(e,n),i=!n&&e!==`form`&&e!==`progress`;return{dialogType:e,critical:n,config:t,buttons:ye(r,t.buttons),optOutKey:i?t.optOutKey:void 0,allowsForm:e===`form`}},E={info:e=>x(T(`info`,e)),success:e=>x(T(`success`,e)),warn:e=>x(T(`warn`,e)),error:e=>x(T(`error`,e)),confirm:e=>x(T(`confirm`,e)),decide:e=>x(T(`decide`,e)),form:e=>C(T(`form`,e)),progress:e=>w(T(`progress`,e)),dispose(){m.abort(),h(),r?.()},[Symbol.dispose](){E.dispose()}};return E}export{o as n,xe as t};