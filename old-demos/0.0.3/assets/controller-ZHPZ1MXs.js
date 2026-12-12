import{H as e,V as t,z as n}from"./index-CJrdaQrm.js";var r={dismiss:()=>`Dismiss notification`,info:()=>`Information`,success:()=>`Success`,warn:()=>`Warning`,error:()=>`Error`,loading:()=>`Loading`},i=`toasts`;function a(e,t){return e?.translate(i,t,null,e.currentLocale())??r[t]()}function o(e,...t){let n=e[0];for(let r=0;r<t.length;r++)n+=String(t[r])+e[r+1];return n}function s(e,t){let n=1,r=`${e}-${n}`;for(;customElements.get(r);)n+=1,r=`${e}-${n}`;return customElements.define(r,t),{tag:r,index:n}}var c=e({info:`
  <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16" overflow="visible">
    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16"/>
    <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0"/>
  </svg>
`,success:`
  <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16" overflow="visible">
    <path d="M3 14.5A1.5 1.5 0 0 1 1.5 13V3A1.5 1.5 0 0 1 3 1.5h8a.5.5 0 0 1 0 1H3a.5.5 0 0 0-.5.5v10a.5.5 0 0 0 .5.5h10a.5.5 0 0 0 .5-.5V8a.5.5 0 0 1 1 0v5a1.5 1.5 0 0 1-1.5 1.5z"/>
    <path d="m8.354 10.354 7-7a.5.5 0 0 0-.708-.708L8 9.293 5.354 6.646a.5.5 0 1 0-.708.708l3 3a.5.5 0 0 0 .708 0"/>
  </svg>
`,warn:`
  <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16" overflow="visible">
    <path d="M6.95.435c.58-.58 1.52-.58 2.1 0l6.515 6.516c.58.58.58 1.519 0 2.098L9.05 15.565c-.58.58-1.519.58-2.098 0L.435 9.05a1.48 1.48 0 0 1 0-2.098zm1.4.7a.495.495 0 0 0-.7 0L1.134 7.65a.495.495 0 0 0 0 .7l6.516 6.516a.495.495 0 0 0 .7 0l6.516-6.516a.495.495 0 0 0 0-.7L8.35 1.134z"/>
    <path d="M7.002 11a1 1 0 1 1 2 0 1 1 0 0 1-2 0M7.1 4.995a.905.905 0 1 1 1.8 0l-.35 3.507a.552.552 0 0 1-1.1 0z"/>
  </svg>
`,error:`
  <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="currentColor" viewBox="0 0 16 16" overflow="visible">
    <path d="M7.938 2.016A.13.13 0 0 1 8.002 2a.13.13 0 0 1 .063.016.15.15 0 0 1 .054.057l6.857 11.667c.036.06.035.124.002.183a.2.2 0 0 1-.054.06.1.1 0 0 1-.066.017H1.146a.1.1 0 0 1-.066-.017.2.2 0 0 1-.054-.06.18.18 0 0 1 .002-.183L7.884 2.073a.15.15 0 0 1 .054-.057m1.044-.45a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767z"/>
    <path d="M7.002 12a1 1 0 1 1 2 0 1 1 0 0 1-2 0M7.1 5.995a.905.905 0 1 1 1.8 0l-.35 3.507a.552.552 0 0 1-1.1 0z"/>
  </svg>
`,loading:`
  <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="none" viewBox="0 0 16 16">
    <circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="2" stroke-opacity="0.25"/>
    <path d="M8 2a6 6 0 0 1 6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  </svg>
`}),ee=`internal-toast:dismiss`,l=`1.9em`,u=500,d=8,f=e=>`color-mix(in oklab, ${e} 65%, white)`,p=(e,t)=>o`
:host {
  position: relative;
  box-sizing: border-box;
  /* The scale (default 1) is the controller's \`size\` multiplier: width, padding,
     font-size and gap all scale by it, so the whole card grows/shrinks together. At the
     default 1 every value below computes to exactly the px/em written here. */
  width: min(calc(360px * ${t}), calc(100vw - 40px));
  padding: calc(14px * ${t}) calc(18px * ${t})
    calc(14px * ${t}) calc(22px * ${t});
  background: ${e.backgroundColor};
  color: ${e.textColor};
  border-radius: ${e.borderRadius};
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: calc(1em * ${t});
  line-height: 1.5;
  box-shadow: ${e.boxShadow};
  overflow: hidden;
  pointer-events: auto;
  transform: translateX(0);
  display: flex;
  align-items: center;
  gap: calc(12px * ${t});
  /* Pin the card's minimum height to the affordance box plus the vertical padding, so a
     collapsed affordance can't shorten the card. Without this, a toast that is both
     sticky and non-dismissible — a loading toast, typically — drops .close-wrap out of
     this flex row entirely and ends up shorter than every other toast. */
  min-height: calc(${l} + 28px * ${t});
  /* Let vertical scroll pass through while we own horizontal swipe. */
  touch-action: pan-y;
}

.accent {
  position: absolute;
  inset-inline-start: 0.25em;
  top: 0.25em;
  bottom: 0.25em;
  width: 4px;
  border-radius: 2em;
  background: ${e.infoAccentColor};
}

:host([type="success"]) .accent {
  background: ${e.successAccentColor};
}

:host([type="warn"]) .accent {
  background: ${e.warnAccentColor};
}

:host([type="error"]) .accent {
  background: ${e.errorAccentColor};
}

:host([type="loading"]) .accent {
  background: ${e.loadingAccentColor};
}

.icon {
  flex: none;
  display: none;
  align-items: center;
  justify-content: center;
  color: ${e.iconColor??e.infoAccentColor};
}

:host([type="success"]) .icon {
  color: ${e.iconColor??e.successAccentColor};
}

:host([type="warn"]) .icon {
  color: ${e.iconColor??e.warnAccentColor};
}

:host([type="error"]) .icon {
  color: ${e.iconColor??e.errorAccentColor};
}

:host([type="loading"]) .icon {
  color: ${e.iconColor??e.loadingAccentColor};
}

/* Built-in severity icon: shown only when the policy opts in and the caller
   didn't provide their own (loading always opts in). */
:host([icon-mode="default"]) .icon {
  display: inline-flex;
}

.icon svg {
  display: block;
  width: 1.4em;
  height: 1.4em;
}

/* The loading spinner rotates; everything else is static. */
:host([type="loading"]) .icon svg {
  animation: toast-spin 0.75s linear infinite;
}

@keyframes toast-spin {
  to {
    transform: rotate(360deg);
  }
}

/* Caller-supplied icon (light-DOM slot): sized to match the built-in, but not
   tinted — a custom icon keeps its own colors. */
.icon-slot {
  flex: none;
  display: none;
  align-items: center;
  justify-content: center;
}

:host([icon-mode="custom"]) .icon-slot {
  display: inline-flex;
}

::slotted([slot="icon"]) {
  display: block;
  width: 1.4em;
  height: 1.4em;
}

slot {
  display: contents;
}

.content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

::slotted([slot="title"]) {
  font-weight: 600;
  color: ${e.titleColor};
}

::slotted([slot="content"]) {
  color: ${e.messageColor};
}

/* Screen-reader-only severity prefix. Absolute so it never affects layout. */
::slotted([slot="severity"]) {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: calc(16px * ${t});
  margin-top: calc(4px * ${t});
}

:host(:not([has-actions])) .actions {
  display: none;
}

/* The action buttons themselves are styled at the document level (see
   containerStyles) — ::slotted() is unreliable for native form controls. This
   element only lays them out via the slot above. */

/* AFFORDANCE_SIZE is the one size lever here: the ring fills this box via
   inset: 0 and scales with it through its viewBox units, .close is sized in percentages
   of it, and :host derives its min-height from it so collapsing this box never changes
   the card's height. */
.close-wrap {
  flex: none;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: ${l};
  height: ${l};
  /* Pulls the affordance toward the card edge. Was -0.4em when the box was 2.4em with a
     2em button inset inside it; -0.2em keeps the same optical gap now the button fills
     the box. */
  margin-inline-end: -0.2em;
}

/* Non-dismissible + nothing to count down: the whole affordance collapses. */
:host([dismissible="false"][duration="Infinity"]) .close-wrap {
  display: none;
}

.progress-ring {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
  pointer-events: none;
  display: block;
}

.progress-ring__value {
  fill: none;
  stroke-width: 2.5;
  stroke-linecap: round;
  /* r is chosen so the circumference is exactly 100 user units, so the dash
     values read as a simple 0..100 "percent remaining". */
  stroke-dasharray: 100;
  stroke-dashoffset: 0;
  stroke: ${e.progressColor??e.infoAccentColor};
  /* The duration is the toast's own, set inline on this element (attribute "duration"). */
  animation: toast-countdown 7000ms linear forwards;
}

/* Paused by the controller while the tab is hidden. */
:host([paused]) .progress-ring__value {
  animation-play-state: paused;
}

:host([type="success"]) .progress-ring__value {
  stroke: ${e.progressColor??e.successAccentColor};
}

:host([type="warn"]) .progress-ring__value {
  stroke: ${e.progressColor??e.warnAccentColor};
}

:host([type="error"]) .progress-ring__value {
  stroke: ${e.progressColor??e.errorAccentColor};
}

/* Freezes together with the JS auto-dismiss timer, which also pauses on hover and while
   the toast has the focus (a keyboard user on its way to an action). */
:host(:hover) .progress-ring__value,
:host(:focus-within) .progress-ring__value {
  animation-play-state: paused;
}

/* Toasts that stay (duration Infinity), incl. loading, have nothing to count down. */
:host([duration="Infinity"]) .progress-ring {
  display: none;
}

/* Hide the button (but keep the ring) when the user can't dismiss. */
:host([dismissible="false"]) .close {
  display: none;
}

@keyframes toast-countdown {
  to {
    stroke-dashoffset: 100;
  }
}

.close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  /* Fills .close-wrap so that box stays the single size lever. */
  width: 100%;
  height: 100%;
  padding: 0;
  border: none;
  background: transparent;
  color: ${e.closeButtonColor};
  cursor: pointer;
  border-radius: 50%;
  transition: color 150ms ease, background 150ms ease;
}

.close:hover {
  color: ${e.closeButtonHoverColor};
  background: ${e.closeButtonHoverBackgroundColor};
}

.close svg {
  display: block;
  width: 0.9em;
  height: 0.9em;
}

/* -------------------------------------------------------------------------
   Appearance variants (see ToastControllerOptions.appearance). Placed after the
   per-type rules above so they win on equal-specificity ties by source order.

   "solid": the whole card takes the severity accent as its background, with a
   light foreground (the theme's solidTextColor, default white). Good for e.g. white-on-red
   errors.
   ------------------------------------------------------------------------- */
:host([appearance="solid"]) {
  background: ${e.infoAccentColor};
  color: ${e.solidTextColor};
}

:host([appearance="solid"][type="success"]) {
  background: ${e.successAccentColor};
}

:host([appearance="solid"][type="warn"]) {
  background: ${e.warnAccentColor};
}

:host([appearance="solid"][type="error"]) {
  background: ${e.errorAccentColor};
}

:host([appearance="solid"][type="loading"]) {
  background: ${e.loadingAccentColor};
}

/* The whole card is the accent now, so the little stripe is redundant. */
:host([appearance="solid"]) .accent {
  display: none;
}

:host([appearance="solid"]) .icon,
:host([appearance="solid"]) ::slotted([slot="title"]),
:host([appearance="solid"]) ::slotted([slot="content"]) {
  color: ${e.solidTextColor};
}

:host([appearance="solid"]) .close {
  color: ${e.solidTextColor};
  opacity: 0.85;
}

:host([appearance="solid"]) .close:hover {
  color: ${e.solidTextColor};
  opacity: 1;
  background: rgba(255, 255, 255, 0.18);
}

:host([appearance="solid"]) .progress-ring__value {
  stroke: ${e.solidTextColor};
  opacity: 0.85;
}

/* "dark": a neutral dark card (--dark-background) with light text
   (--dark-text). Unlike "solid", the severity color is *kept* for the accent
   stripe, icon and countdown ring — so it reads as a dark-mode toast rather
   than a colored one. */
:host([appearance="dark"]) {
  background: ${e.darkBackgroundColor};
  color: ${e.darkTextColor};
}

:host([appearance="dark"]) ::slotted([slot="title"]),
:host([appearance="dark"]) ::slotted([slot="content"]) {
  color: ${e.darkTextColor};
}

:host([appearance="dark"]) .close {
  color: ${e.darkCloseButtonColor};
}

:host([appearance="dark"]) .close:hover {
  color: ${e.darkTextColor};
  background: rgba(255, 255, 255, 0.1);
}

/* The dark appearance's accents (see darkAccent), per type. These tie on specificity with
   the per-type .accent / .icon / .progress-ring__value rules further up (the info ones),
   or beat them, so being below them makes them win. Keep them after those rules. */

:host([appearance="dark"]) .accent {
  background: ${f(e.infoAccentColor)};
}

:host([appearance="dark"]) .icon {
  color: ${e.iconColor??f(e.infoAccentColor)};
}

:host([appearance="dark"]) .progress-ring__value {
  stroke: ${e.progressColor??f(e.infoAccentColor)};
}

:host([appearance="dark"][type="success"]) .accent {
  background: ${f(e.successAccentColor)};
}

:host([appearance="dark"][type="success"]) .icon {
  color: ${e.iconColor??f(e.successAccentColor)};
}

:host([appearance="dark"][type="success"]) .progress-ring__value {
  stroke: ${e.progressColor??f(e.successAccentColor)};
}

:host([appearance="dark"][type="warn"]) .accent {
  background: ${f(e.warnAccentColor)};
}

:host([appearance="dark"][type="warn"]) .icon {
  color: ${e.iconColor??f(e.warnAccentColor)};
}

:host([appearance="dark"][type="warn"]) .progress-ring__value {
  stroke: ${e.progressColor??f(e.warnAccentColor)};
}

:host([appearance="dark"][type="error"]) .accent {
  background: ${f(e.errorAccentColor)};
}

:host([appearance="dark"][type="error"]) .icon {
  color: ${e.iconColor??f(e.errorAccentColor)};
}

:host([appearance="dark"][type="error"]) .progress-ring__value {
  stroke: ${e.progressColor??f(e.errorAccentColor)};
}

:host([appearance="dark"][type="loading"]) .accent {
  background: ${f(e.loadingAccentColor)};
}

:host([appearance="dark"][type="loading"]) .icon {
  color: ${e.iconColor??f(e.loadingAccentColor)};
}

:host([appearance="dark"][type="loading"]) .progress-ring__value {
  stroke: ${e.progressColor??f(e.loadingAccentColor)};
}

@media (prefers-reduced-motion: reduce) {
  :host,
  .close {
    transition: none;
  }

  .progress-ring,
  :host([type="loading"]) .icon svg {
    animation: none;
  }
}
`,m=`
<style></style>
<span class="accent"></span>
<span class="icon" aria-hidden="true"></span>
<span class="icon-slot" aria-hidden="true"><slot name="icon"></slot></span>
<div class="content">
  <slot name="severity"></slot>
  <slot name="title"></slot>
  <slot name="content"></slot>
  <div class="actions"><slot name="action"></slot></div>
</div>
<div class="close-wrap">
  <svg class="progress-ring" viewBox="0 0 36 36" aria-hidden="true" focusable="false">
    <circle class="progress-ring__value" cx="18" cy="18" r="15.9155"></circle>
  </svg>
  <button class="close" type="button">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false">
      <line x1="6" y1="6" x2="18" y2="18"></line>
      <line x1="18" y1="6" x2="6" y2="18"></line>
    </svg>
  </button>
</div>
`,h=null,g=new WeakMap,_=new WeakMap;function v(e,t){let n=_.get(e);n===void 0&&(n=new Map,_.set(e,n));let r=n.get(t);return r===void 0&&(r=p(e,t),n.set(t,r)),r}var y=()=>v(n,`1`);function te(e,t,n){g.set(e,{theme:t,scale:n,text:v(t,n)}),h&&e.querySelectorAll(h).forEach(e=>e.syncTheme())}function b(e,t){e.toggleAttribute(`data-paused`,t),h&&e.querySelectorAll(h).forEach(e=>e.toggleAttribute(`paused`,t))}function ne(){if(h)return h;class e extends HTMLElement{#e=null;#t=null;#n=null;#r=null;#i=null;#a=!1;#o=0;#s=0;#c=null;#l=!1;#u;constructor(){super();let e=this.attachShadow({mode:`open`});e.innerHTML=m,this.#t=e.querySelector(`style`),this.#e=e.querySelector(`button.close`),this.#r=e.querySelector(`.icon`),this.#i=e.querySelector(`.progress-ring__value`),this.#e?.addEventListener(`click`,()=>this.#d()),this.addEventListener(`pointerdown`,this.#f),this.addEventListener(`pointermove`,this.#p),this.addEventListener(`pointerup`,this.#m),this.addEventListener(`pointercancel`,this.#m)}connectedCallback(){this.setAttribute(`role`,`none`),this.syncTheme()}syncTheme(){let e=this.closest(`.toasts-container`),t=(e&&g.get(e)?.text)??y();t!==this.#n&&this.#t&&(this.#n=t,this.#t.textContent=t),this.toggleAttribute(`paused`,e?.hasAttribute(`data-paused`)??!1)}#d(){this.dispatchEvent(new CustomEvent(ee,{bubbles:!0,composed:!0}))}static get observedAttributes(){return[`dismiss-label`,`duration`,`type`]}attributeChangedCallback(e,t,n){if(e===`dismiss-label`)this.#e?.setAttribute(`aria-label`,n??``);else if(e===`duration`){let e=n!==null&&n!==`Infinity`;e&&this.#i&&(this.#i.style.animation=`none`,this.#i.getBoundingClientRect(),this.#i.style.animation=``),this.#i?.style.setProperty(`animation-duration`,`${e?n:`0`}ms`)}else if(e===`type`&&this.#r){let e=n?c[n]:void 0;this.#r.innerHTML=e??``}}#f=e=>{if(e.pointerType===`mouse`||e.composedPath().some(e=>e instanceof HTMLElement&&e.tagName===`BUTTON`)||this.getAttribute(`dismissible`)===`false`)return;let t=this.closest(`.toasts-container`)?.dataset.swipe;(t===`left`||t===`right`)&&(this.#c=t,this.#a=!0,this.#s=0,this.#l=!1,this.#o=e.clientX,window.clearTimeout(this.#u),this.#u=window.setTimeout(()=>{this.#l||(this.#a=!1)},u))};#p=e=>{if(!this.#a)return;let t=e.clientX-this.#o;if(!this.#l){if(Math.abs(t)<d)return;this.#l=!0,window.clearTimeout(this.#u),this.style.transition=`none`}t=this.#c===`right`?Math.max(0,t):Math.min(0,t),this.#s=t;let n=this.offsetWidth||1,r=Math.min(1,Math.abs(t)/n);this.style.transform=`translateX(${t}px)`,this.style.opacity=String(1-r*.6)};#m=()=>{if(window.clearTimeout(this.#u),!this.#a||(this.#a=!1,!this.#l))return;let e=this.offsetWidth||1,t=Math.max(60,e*.3);Math.abs(this.#s)>t?this.#d():(this.style.transition=`transform 200ms ease, opacity 200ms ease`,this.style.transform=``,this.style.opacity=``)}}let{tag:t}=s(`internal-toast`,e);return h=t,t}function x(e){let[t,n]=e.split(`-`);return{vertical:t,horizontal:n}}function re(e,t){let{vertical:n,horizontal:r}=x(t),i=e.style;i.flexDirection=n===`top`?`column-reverse`:`column`,i.top=n===`top`?`20px`:`auto`,i.bottom=n===`bottom`?`20px`:`auto`,r===`center`?(i.insetInlineStart=``,i.insetInlineEnd=``,i.left=`50%`,i.right=`auto`,i.transform=`translateX(-50%)`,i.alignItems=`center`):(i.left=``,i.right=``,i.transform=`none`,i.insetInlineEnd=r===`end`?`20px`:`auto`,i.insetInlineStart=r===`start`?`20px`:`auto`,i.alignItems=r===`end`?`flex-end`:`flex-start`)}var S=o`
.toasts-container {
  position: fixed;
  z-index: 10000;
  display: flex;
  /* TOAST_GAP_PX also drives the offsets an expanding stack animates to (the controller):
     the two have to agree or the layouts disagree on where a card goes. */
  gap: ${8}px;
  pointer-events: none;
}
/* Stacked layout, opt-in via the "stacked" option. Collapsed, every card occupies the
   same grid cell, so they overlap and the container keeps the height of one of them —
   absolute positioning would collapse it to nothing and take the hover target with it.
   Expanded, none of this applies and the ordinary flex column is back.

   Paint order is DOM order, and the newest host is the last child, so the newest card
   lands on top without any z-index. The controller offsets the cards behind it (inline
   translate and scale), away from the anchored edge, so the pile always grows into the
   screen. The offset stops growing after the third card: beyond that they are fully
   covered anyway, and letting them drift on would push the pile across the screen. */
/* Grid in BOTH states, never flex: the cards share one cell throughout and only their
   transform differs, so expanding is an animation rather than a relayout.

   Alignment is NOT set here. applyPlacement writes align-items inline for a flex column,
   which under grid names the other axis entirely, and an inline declaration outranks this
   rule — so the controller corrects both axes inline instead (see applyContainerOptions).
   The height is measured and set inline there too, since a one-cell grid cannot derive it. */
.toasts-container[data-stacked="on"] {
  display: grid;
  gap: 0;
  transition: height ${400}ms ease;
}

/* The offset rides on the independent "translate"/"scale" properties, NOT on transform.
   transform belongs to the controller: the enter slide writes an off-screen transform,
   forces a reflow to commit it, and only then enables its own transition (see playEnter).
   A stylesheet transition on transform would animate that first write too, so the toast
   would creep a few pixels instead of sliding in. Swipe-to-dismiss and the exit slide
   write transform inline for the same reason. The independent properties compose with it
   rather than replacing it, so both effects can run at once and neither has to know about
   the other. */
/* Both offsets are computed by the controller and set inline (translate, scale): it is the
   only place that knows how tall the cards actually are — a card behind a shorter one has
   to sit further back to clear it by the same sliver. Expanded, a card steps back by the
   measured heights of everything in front of it, at full size — exactly where the flat
   list would have put it. transform-origin is the anchored edge (data-stack-from), so
   shrinking a card pulls its trailing edge in without moving the edge it lines up on. */
.toasts-container[data-stacked="on"] > [data-id] {
  grid-area: 1 / 1;
  transform-origin: bottom;
}

.toasts-container[data-stacked="on"][data-stack-from="top"] > [data-id] {
  transform-origin: top;
}

/* The re-stack when a toast arrives or leaves travels with its slide, so the pile settles in
   step with it rather than finishing first; expanding by hand (data-stack-motion="toggle")
   is brisker. Same easing as the slide, for the same reason. */
.toasts-container[data-stacked="on"] > [data-id] {
  transition:
    translate ${400}ms ease-in-out,
    scale ${400}ms ease-in-out;
}

.toasts-container[data-stacked="on"][data-stack-motion="toggle"] {
  transition-duration: ${200}ms;
}

.toasts-container[data-stacked="on"][data-stack-motion="toggle"] > [data-id] {
  transition-duration: ${200}ms;
}

@media (prefers-reduced-motion: reduce) {
  .toasts-container[data-stacked="on"] > [data-id] {
    transition: none;
  }
}

.toasts-liveregion {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

/* Action buttons rendered as inline text links (not filled buttons).

   These are light-DOM buttons, so the host app's own global button styles
   (design-system resets, bare element rules, Tailwind/Bootstrap base layers)
   land on them too. To reliably out-rank that without !important, every rule
   here carries the extra [data-id] (raising specificity to (0,3,1)) and the
   base rule performs a FULL reset of the properties frameworks typically set —
   not just border/background — so a stray app declaration can't re-boxify the
   link. If your app forces button styles with !important, override via the
   theme's actionColor or add your own higher-specificity rule. */
.toasts-container [data-id] button[slot="action"] {
  appearance: none;
  -webkit-appearance: none;
  box-sizing: border-box;
  display: inline;
  width: auto;
  min-width: 0;
  height: auto;
  min-height: 0;
  margin: 0;
  padding: 0;
  border: none;
  border-radius: 2px;
  background: none;
  box-shadow: none;
  font: inherit;
  font-size: 0.9em;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: normal;
  text-transform: none;
  text-align: inherit;
  text-decoration: none;
  vertical-align: baseline;
  cursor: pointer;
  transition: opacity 150ms ease;
}

/* Hover feedback is a subtle dim rather than an underline: these actions sit in
   their own row (not inline in prose), where semibold accent text already reads
   as actionable, so the underline convention isn't needed and reads dated. */
.toasts-container [data-id] button[slot="action"]:hover {
  opacity: 0.75;
  background: none;
}

.toasts-container [data-id] button[slot="action"]:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .toasts-container [data-id] button[slot="action"] {
    transition: none;
  }
}
`,C=new WeakMap;function ie(e){let t=C.get(e);return t===void 0&&(t=w(e),C.set(e,t)),t}var w=e=>o`
@scope {
  :scope [data-id] button[slot="action"] {
    color: ${e.actionColor??e.infoAccentColor};
  }

  :scope [data-id][type="success"] button[slot="action"] {
    color: ${e.actionColor??e.successAccentColor};
  }

  :scope [data-id][type="warn"] button[slot="action"] {
    color: ${e.actionColor??e.warnAccentColor};
  }

  :scope [data-id][type="error"] button[slot="action"] {
    color: ${e.actionColor??e.errorAccentColor};
  }

  :scope [data-id][type="loading"] button[slot="action"] {
    color: ${e.actionColor??e.loadingAccentColor};
  }

  /* Solid appearance: light links on the accent-colored card (same dim-on-hover). */
  :scope [data-id][appearance="solid"] button[slot="action"] {
    color: ${e.solidTextColor};
  }

  /* Dark appearance: the same lightened accent the stripe, icon and countdown ring use
     (darkAccent in element.ts), since the 600-level accents are hard to read on the dark
     card. After the per-type rules above, which they tie with or beat on specificity. */
  :scope [data-id][appearance="dark"] button[slot="action"] {
    color: ${e.actionColor??f(e.infoAccentColor)};
  }

  :scope [data-id][appearance="dark"][type="success"] button[slot="action"] {
    color: ${e.actionColor??f(e.successAccentColor)};
  }

  :scope [data-id][appearance="dark"][type="warn"] button[slot="action"] {
    color: ${e.actionColor??f(e.warnAccentColor)};
  }

  :scope [data-id][appearance="dark"][type="error"] button[slot="action"] {
    color: ${e.actionColor??f(e.errorAccentColor)};
  }

  :scope [data-id][appearance="dark"][type="loading"] button[slot="action"] {
    color: ${e.actionColor??f(e.loadingAccentColor)};
  }
}
`,T=new WeakSet;function ae(e){let t=e.getRootNode(),n=t instanceof ShadowRoot?t:null;if(n?T.has(n):document.getElementById(`toasts-styles`))return;let r=document.createElement(`style`);r.textContent=S,n?(T.add(n),n.append(r)):(r.id=`toasts-styles`,document.head.appendChild(r))}function E(e,t){return Array.isArray(e)?e.includes(t):e===!0}function oe(e){return e===`error`||e===`warn`?`alert`:`status`}var D=400,O=`ease`,se=`transform ${D}ms ${O}, opacity ${D}ms ${O}, translate ${D}ms ${O}, scale ${D}ms ${O}`,ce=`transform 700ms ease-in-out, translate 400ms ease, scale 400ms ease`,le=700,ue=`120vw`,de=`120vh`,fe=10,pe=.05,me=3,he=`opacity 500ms ease`,ge=500,k=5e3,_e={small:`0.875`,medium:`1`,large:`1.125`};function ve(e){return typeof e==`object`&&!!e&&typeof e.then==`function`}function A(e){let t=e.duration??(e.type===`loading`?1/0:k);if(!(t>0))throw RangeError(`A toast's duration must be above 0 (Infinity: it stays), not ${t}.`);return t}function j(e){let{maxVisible:t}=e;if(t!==void 0&&!(t>=1))throw RangeError(`maxVisible must be at least 1 (Infinity: no limit), not ${t}.`)}function M(e){j(e);let{adapter:n}=e,r=e,i=()=>r.autoIcons??!0,o=()=>r.placement??`bottom-end`,s=()=>r.overflow??`evict`,c=()=>r.size??`medium`,l=()=>r.autoTitles,u=()=>r.maxVisible??1/0,d=()=>r.stacked??!1;function f(e){let t=r.appearance??`light`;return typeof t==`string`?t:t[e]??`light`}let p=ne();function m(e){return a(r.i18n,e)}let h,g;function _(){r.i18n!==h&&(g?.(),h=r.i18n,g=h?.onChange?.(()=>q()))}let v=typeof window<`u`&&window.matchMedia?window.matchMedia(`(prefers-reduced-motion: reduce)`):null;function y(){return v?.matches??!1}let S=document.createElement(`div`);S.className=`toasts-container`;let C=new WeakMap,w={collapsed:0,expanded:0},T=document.createElement(`style`);S.append(T);let k=null,M=null;function N(e,t){let n=document.createElement(`div`);return n.className=`toasts-liveregion`,n.setAttribute(`aria-live`,e),n.setAttribute(`role`,t),n}function P(){re(S,o());let e=t(r.theme);te(S,e,_e[c()]),T.textContent=ie(e);let{horizontal:n}=x(o());if(n===`center`)S.dataset.swipe=`off`;else{let e=getComputedStyle(S).direction===`rtl`;S.dataset.swipe=n===`end`===e?`left`:`right`}if(d()){S.dataset.stacked=`on`;let{vertical:e,horizontal:t}=x(o());S.style.alignItems=e===`top`?`start`:`end`,S.style.justifyItems=t,S.dataset.stackFrom=e===`top`?`top`:`bottom`}else delete S.dataset.stacked,delete S.dataset.expanded,delete S.dataset.stackFrom,delete S.dataset.stackMotion,S.style.removeProperty(`height`),S.querySelectorAll(`:scope > [data-id]`).forEach(e=>{C.delete(e),e.style.removeProperty(`translate`),e.style.removeProperty(`scale`)}),S.style.removeProperty(`justify-items`);k||(k=N(`polite`,`status`),M=N(`assertive`,`alert`),S.append(k,M))}P();function ye(){if(S.isConnected)return;let e=r.mountTarget?.()??document.body;ae(e),e.appendChild(S),P()}let F=n({container:S,tag:p}),I=[],be=0;S.addEventListener(ee,e=>{let t=e.target;if(!t)return;let n=Number(t.dataset.id);Number.isNaN(n)||Y(n)}),S.addEventListener(`click`,e=>{let t=e.target?.closest(`[data-action-index]`);if(!t)return;let n=t.closest(`[data-id]`);if(!n)return;let r=Number(n.dataset.id),i=Number(t.dataset.actionIndex),a=I.find(e=>e.id===r)?.actions[i];if(!a)return;let o=a.onClick?.();ve(o)?Promise.resolve(o).then(e=>{e!==!1&&Y(r)},e=>{queueMicrotask(()=>{throw e})}):o!==!1&&Y(r)}),S.addEventListener(`mouseover`,e=>{let t=e.target?.closest(`[data-id]`);t&&(W(Number(t.dataset.id)),z(!0))}),S.addEventListener(`mouseout`,e=>{let t=e.target?.closest(`[data-id]`);t&&!t.matches(`:focus-within`)&&G(Number(t.dataset.id))}),S.addEventListener(`focusin`,e=>{let t=e.target?.closest(`[data-id]`);t&&W(Number(t.dataset.id))}),S.addEventListener(`focusout`,e=>{let t=e.target?.closest(`[data-id]`),n=e.relatedTarget;t&&!(n&&t.contains(n))&&!t.matches(`:hover`)&&G(Number(t.dataset.id))});let L=e=>{e.pointerType===`mouse`&&(xe(e)?window.clearTimeout(R):B())};function xe(e){let t=S.getBoundingClientRect();return e.clientX>=t.left&&e.clientX<=t.right&&e.clientY>=t.top&&e.clientY<=t.bottom}let R;function z(e){window.clearTimeout(R),d()&&(S.dataset.stackMotion=`toggle`,e?(S.dataset.expanded=`on`,document.addEventListener(`pointermove`,L)):(delete S.dataset.expanded,document.removeEventListener(`pointermove`,L)),Ae())}function B(){window.clearTimeout(R),R=window.setTimeout(()=>z(!1),120)}S.addEventListener(`click`,e=>{e.target?.closest(`[data-id]`)&&z(!0)}),S.addEventListener(`focusin`,()=>z(!0)),S.addEventListener(`focusout`,e=>{let t=e.relatedTarget;(!t||!S.contains(t))&&B()});let Se=e=>{e.composedPath().includes(S)||z(!1)};document.addEventListener(`pointerdown`,Se);function V(e){if(!(e.key!==`Escape`||e.defaultPrevented||e.isComposing))for(let e=I.length-1;e>=0;e--){let t=I[e];if(!t.removing&&!t.queued&&t.dismissible){Y(t.id);break}}}document.addEventListener(`keydown`,V);function H(){document.hidden?(Te(),b(S,!0)):(b(S,!1),Ee())}document.addEventListener(`visibilitychange`,H);function Ce(){let{vertical:e}=x(o());return`translateY(${e===`top`?`-`:``}100%)`}function we(){let{vertical:e,horizontal:t}=x(o());if(t===`center`)return`translateY(${e===`top`?`-`:``}${de})`;let n=getComputedStyle(S).direction===`rtl`;return`translateX(${t===`end`===n?`-`:``}${ue})`}function U(e){e.duration===1/0||e.remaining<=0||(e.startedAt=Date.now(),e.timer=window.setTimeout(()=>{e.timer=null,Y(e.id)},e.remaining))}function W(e){let t=I.find(t=>t.id===e);t&&t.timer!==null&&(window.clearTimeout(t.timer),t.timer=null,t.remaining=Math.max(0,t.remaining-(Date.now()-t.startedAt)))}function G(e){let t=I.find(t=>t.id===e);!t||t.removing||t.queued||t.timer!==null||t.duration===1/0||U(t)}function Te(){for(let e of I)W(e.id)}function Ee(){for(let e of I)G(e.id)}function K(){let e=new Map;return S.querySelectorAll(`[data-id]`).forEach(t=>{e.set(Number(t.dataset.id),t.getBoundingClientRect())}),e}function De(e){y()||d()||requestAnimationFrame(()=>{S.querySelectorAll(`[data-id]`).forEach(t=>{let n=Number(t.dataset.id),r=I.find(e=>e.id===n);if(r?.removing&&r.exitMode===`slide`)return;let i=e.get(n);if(!i)return;let a=t.getBoundingClientRect(),o=i.top-a.top;o!==0&&t.animate([{transform:`translateY(${o}px)`},{transform:`translateY(0)`}],{duration:D,easing:O})})})}function Oe(e){let t=e.title===void 0&&E(l(),e.type),n;n=e.title===!1?null:e.title===void 0?t?m(e.type):null:e.title;let r=t?null:`${m(e.type)}: `,a=e.icon!==void 0&&e.icon!==!1?e.icon:null,o;return o=a===null?e.type===`loading`||e.icon===void 0&&E(i(),e.type)?e.icon===!1?`none`:`default`:`none`:`custom`,{id:e.id,type:e.type,duration:e.duration,dismissLabel:m(`dismiss`),iconMode:o,icon:a,severityLabel:r,title:n,message:e.message,actions:e.actions.map(e=>({label:e.label})),dismissible:e.dismissible,appearance:f(e.type)}}function q(e){F.render(I.filter(e=>!e.queued).map(Oe)),ke(),e&&De(e)}function ke(){if(!d())return;S.dataset.stackMotion=`shuffle`;let e=Array.from(S.querySelectorAll(`:scope > [data-id]`)),t=e.length-1,n=e[t]?.offsetHeight??0,r=0;for(let i=t;i>=0;i--){let a=e[i],o=Math.min(t-i,me),s=1-o*pe,c=n+o*fe-a.offsetHeight*s;C.set(a,{scale:s,collapsed:Math.max(0,c),expanded:r}),r+=a.offsetHeight+8}let i=e[t]?.offsetHeight??0;w={collapsed:i,expanded:Math.max(i,r-8)},Ae()}function Ae(){if(!d())return;let e=S.dataset.expanded===`on`,t=x(o()).vertical===`top`?1:-1;S.querySelectorAll(`:scope > [data-id]`).forEach(n=>{let r=C.get(n);r&&(n.style.translate=`0 ${(e?r.expanded:r.collapsed)*t}px`,n.style.scale=e?`1`:String(r.scale))}),S.style.height=`${e?w.expanded:w.collapsed}px`}function J(e){let t=S.querySelector(`[data-id="${e.id}"]`),n=t?.querySelector(`[slot="title"]`)?.textContent?.trim()??``,r=t?.querySelector(`[slot="content"]`)?.textContent?.trim()??``,i=[m(e.type),n,r].filter(Boolean).join(` `),a=oe(e.type)===`alert`?M:k;a&&(a.textContent=``,requestAnimationFrame(()=>{a.textContent=i}))}function je(e){let t=S.querySelector(`[data-id="${e.id}"]`);t&&!y()&&(t.style.transform=Ce(),t.style.opacity=`0`,t.offsetWidth,t.style.transition=se,t.style.transform=``,t.style.opacity=``,window.setTimeout(()=>{t.style.transition=``},D))}function Y(e,t=`slide`){let n=I.find(t=>t.id===e);if(!n||n.removing)return;if(n.queued){let t=I.findIndex(t=>t.id===e);t!==-1&&I.splice(t,1);return}n.removing=!0,n.exitMode=t,n.timer!==null&&(window.clearTimeout(n.timer),n.timer=null);let r=()=>{let t=I.findIndex(t=>t.id===e);if(t===-1)return;let n=K();I.splice(t,1),q(n),X()},i=S.querySelector(`[data-id="${e}"]`);!i||y()?r():t===`fade`?(i.style.transition=he,requestAnimationFrame(()=>{i.style.opacity=`0`}),window.setTimeout(r,ge)):(i.style.transition=ce,requestAnimationFrame(()=>{i.style.transform=we()}),window.setTimeout(r,le))}function Me(){return I.filter(e=>!e.removing&&!e.queued).length}function Ne(){let e=u();if(e===1/0)return;let t=I.filter(e=>!e.removing&&!e.queued),n=t.length-e;for(let e=0;e<n;e++)Y(t[e].id,`fade`)}function X(){let e=u();if(s()!==`queue`||e===1/0||Me()>=e)return!1;let t=I.find(e=>e.queued);if(!t)return!1;let n=K();return t.queued=!1,q(n),je(t),U(t),J(t),!0}function Z(e){return typeof e==`string`?{message:e}:e}function Q(e){return{dismiss:()=>Y(e),set:t=>Pe(e,t)}}function Pe(e,t){let n=I.find(t=>t.id===e);if(!n||n.removing)return;n.type=t.type,n.title=t.title,n.icon=t.icon,n.message=t.message,n.actions=t.actions??[],n.dismissible=t.dismissible??!0;let r=A(t);n.duration=r,n.remaining=r,n.timer!==null&&(window.clearTimeout(n.timer),n.timer=null),n.queued||U(n),n.queued||(q(),J(n))}function Fe(e){ye();let t=K(),n=A(e),r={id:be++,type:e.type,title:e.title,icon:e.icon,message:e.message,duration:n,removing:!1,exitMode:null,timer:null,remaining:n,startedAt:0,actions:e.actions??[],dismissible:e.dismissible??!0,queued:!1};return I.push(r),s()===`queue`&&Me()>u()?(r.queued=!0,Q(r.id)):(q(t),je(r),U(r),J(r),s()===`evict`&&Ne(),Q(r.id))}function $(e,t){return Fe({type:e,...Z(t)})}return _(),{info(e){return $(`info`,e)},success(e){return $(`success`,e)},warn(e){return $(`warn`,e)},error(e){return $(`error`,e)},loading(e){return $(`loading`,e)},promise(e,t){let n=$(`loading`,t.loading);return e.then(e=>{let r=typeof t.success==`function`?t.success(e):t.success;n.set({type:`success`,...Z(r)})},e=>{let r=typeof t.error==`function`?t.error(e):t.error;n.set({type:`error`,...Z(r)})}),e},configure(e){for(j(e),r={...e,adapter:n},_(),P(),Ne();X(););q()},dismissAll(){for(let e of I.filter(e=>e.queued))Y(e.id);for(let e of[...I])Y(e.id)},destroy(){for(let e of I)e.timer!==null&&(window.clearTimeout(e.timer),e.timer=null);I.length=0,window.clearTimeout(R),document.removeEventListener(`keydown`,V),document.removeEventListener(`visibilitychange`,H),document.removeEventListener(`pointerdown`,Se),document.removeEventListener(`pointermove`,L),g?.(),F.destroy?.(),S.remove()}}}export{M as t};