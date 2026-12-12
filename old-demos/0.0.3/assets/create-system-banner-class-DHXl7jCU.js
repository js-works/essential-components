import{c as e,n as t,o as n,t as r}from"./lit-8QArgbmH.js";import{$t as i,At as a,Bt as o,Ft as s,Gt as c,Ht as l,It as u,Jt as d,Kt as f,Lt as p,Ot as m,Qt as h,Rt as g,Ut as _,Vt as v,Wt as y,Yt as b,Zt as x,an as S,en as C,kt as w,nn as T,on as E,qt as D,rn as O,tn as k,zt as A}from"./index-CJrdaQrm.js";function j(e){let t=M(e),n=e=>`calc(${t.fontSize} * ${e} / 14)`;return`
:host {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

/* The header above the content; with the tree, the tree at the start, beside both. */
.frame {
  display: flex;
  flex: 1 1 auto;
  min-height: 0;

  /* 1em of the theme's text: the frame itself has the page's font size (its slotted content inherits it). */
  &[data-tree] {
    gap: ${t.fontSize};
  }
}

.column {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

/* The app's content (the default slot) fills the rest; it scrolls itself. */
.content {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  margin-top: 16px;
}

::slotted(:not([slot])) {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

[hidden] {
  display: none !important;
}

button {
  margin: 0;
  border: 0;
  font: inherit;
  color: inherit;
  background: none;
  cursor: pointer;
}

a {
  color: inherit;
  text-decoration: none;
}

:focus-visible {
  outline: 2px solid ${t.focusRingColor};
  outline-offset: 1px;
}

/* Sticky: in a frame as high as its content (a host page that scrolls), the header stays on top. */
.header {
  container: app-frame / inline-size;
  position: sticky;
  top: 0;
  z-index: 100;
  flex: none;
  -webkit-user-select: none;
  user-select: none;
  padding-inline: 16px;
  background: ${t.backgroundColor};
  color: ${t.textColor};
  font-family: ${t.fontFamily};
  font-size: ${t.fontSize};

  /* With the tree: as wide as the content below it. */
  [data-tree] > .column > & {
    padding-inline: 0;
  }
}

.line {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 52px;
  border-bottom: 1px solid ${t.dividerColor};
}

.icon {
  flex: none;
  font-size: ${n(18)};
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* The cockpit's navigation (its phone layout with a top bar: the header and the cockpit's ☰ in one bar). */
.navigation-button {
  display: grid;
  flex: none;
  place-items: center;
  width: 40px;
  height: 40px;
  margin-inline-start: -10px;
  padding: 0;
  border-radius: ${t.borderRadius};

  &:hover {
    background: ${t.tabHoverBackgroundColor};
  }

  .icon {
    font-size: ${n(22)};
  }
}

/* The app's icon on its tile (hidden without one). */
.app-icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: ${t.iconBorderRadius};
  background: ${t.iconBackgroundColor};
  color: ${t.iconColor};
  font-size: ${n(22)};

  svg {
    width: 1em;
    height: 1em;
  }

  ::slotted(svg) {
    width: 1em;
    height: 1em;
  }
}

.title {
  flex: none;
  padding: 0;
  font-size: ${n(16)};
  font-weight: 700;
  white-space: nowrap;
}

/* The title as the switcher: a button with a chevron. */
.title--switcher {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 6px;
  margin-inline: -6px;
  border-radius: ${t.borderRadius};

  &:hover,
  &[data-state='open'] {
    background: ${t.tabHoverBackgroundColor};
  }

  .icon {
    font-size: ${n(16)};
  }
}

/* A folder's tab: its label and a chevron, a dropdown of its modules; current while it holds the current module. */
.tab--folder {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: inherit;
  font-family: inherit;

  &[data-state='open'] {
    background: ${t.tabHoverBackgroundColor};
  }

  .icon {
    font-size: ${n(14)};
  }
}

/* The modules as tabs; the current one in the accent's light ground. */
.modules {
  display: flex;
  gap: 2px;
  min-width: 0;
  margin-inline-start: 12px;
}

.tab,
.modules-trigger {
  padding: 6px 10px;
  border-radius: ${t.borderRadius};
  font-size: ${t.fontSize};
  white-space: nowrap;
}

.tab {
  &:hover {
    background: ${t.tabHoverBackgroundColor};
  }

  &[data-active] {
    background: ${t.tabActiveBackgroundColor};
    color: ${t.tabActiveTextColor};
  }
}

.modules-trigger {
  display: none;
  align-items: center;
  gap: 4px;
  background: ${t.tabActiveBackgroundColor};
  color: ${t.tabActiveTextColor};

  .icon {
    font-size: ${n(14)};
  }
}

.end {
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
  margin-inline-start: auto;
}

.history {
  display: flex;
  flex: none;
  gap: 2px;
}

.history-button {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border-radius: ${t.borderRadius};
  color: ${t.separatorColor};

  &:hover:not(:disabled) {
    background: ${t.tabHoverBackgroundColor};
  }

  &:disabled {
    opacity: 0.45;
    cursor: default;
  }
}

/* Pressed, the push buttons take the theme's \`buttonActiveTransform\` (\`none\` by default); the tabs do not. */
.title--switcher,
.history-button {
  &:active:not(:disabled) {
    transform: ${t.buttonActiveTransform};
  }
}

/* The breadcrumb: its crumbs end with an ellipsis when it is too short; "Home" keeps its size. */
.crumbs {
  display: flex;
  align-items: center;
  min-height: 36px;
  overflow: hidden;
}

.crumb-list {
  display: flex;
  align-items: center;
  min-width: 0;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: ${t.fontSize};
}

.crumb {
  display: flex;
  align-items: center;
  min-width: 0;
  white-space: nowrap;
}

.crumb--home {
  flex: none;
}

.crumb-separator {
  margin-inline: 6px;
  color: ${t.separatorColor};
}

.crumb-link,
.crumb-current {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;

  .icon {
    font-size: ${n(16)};
  }
}

.crumb-link {
  color: ${t.linkTextColor};

  &:hover {
    text-decoration: underline;
  }
}

/* With the tree: the line holds the breadcrumb (first), the slot \`end\` and Back and Forward. */
.bar[data-tree] {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 2.75em;
  border-bottom: 1px solid ${t.dividerColor};

  .line {
    order: 1;
    flex: none;
    min-height: 0;
    border-bottom: 0;
  }

  .crumbs {
    flex: 1;
    min-width: 0;
    min-height: 0;
  }
}

/* The tree (\`nav="tree"\`): a column at the start, as high as the frame, a line at its end. On top the icon and the
   title, then the modules, at the bottom the toggle. As a rail only icons, each with a tooltip. */
.tree {
  display: flex;
  flex: none;
  flex-direction: column;
  width: 232px;
  min-height: 0;
  padding-inline-end: 12px;
  border-inline-end: 1px solid ${t.dividerColor};
  color: ${t.textColor};
  font-family: ${t.fontFamily};
  font-size: ${t.fontSize};
  -webkit-user-select: none;
  user-select: none;

  [data-rail] > & {
    width: 56px;
  }
}

.tree-brand {
  display: flex;
  flex: none;
  align-items: center;
  gap: 10px;
  min-height: 2.75em;
  margin-bottom: 8px;
  border-bottom: 1px solid ${t.dividerColor};

  .title {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* No tile: the icon in the tile's color (the accent by default). */
  .app-icon {
    background: none;
    color: ${t.iconBackgroundColor};
  }
}

.tree-brand-toggle {
  display: grid;
  flex: none;
  padding: 0;
  border-radius: ${t.iconBorderRadius};
}

.tree-list,
.tree-children {
  margin: 0;
  padding: 0;
  list-style: none;
}

.tree-list {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 2px;
  min-height: 0;
  overflow: auto;
  overscroll-behavior: none;
}

.tree-children {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-top: 2px;
}

.tree-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 34px;
  padding: 0 8px;
  border-radius: ${t.borderRadius};
  font-size: ${t.fontSize};
  text-align: start;
  white-space: nowrap;

  &:hover,
  &[data-state='open'] {
    background: ${t.tabHoverBackgroundColor};
  }

  &[data-active] {
    background: ${t.tabActiveBackgroundColor};
    color: ${t.tabActiveTextColor};
  }

  /* A closed folder that holds the current module: its label in the accent. */
  &[data-holds-active] {
    color: ${t.tabActiveTextColor};
  }

  /* A folder's module: indented to the folder's label. */
  &[data-child] {
    padding-inline-start: 38px;
  }

  [data-rail] & {
    justify-content: center;
    width: 40px;
    padding: 0;
  }
}

.tree-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* A folder's chevron: right when closed, down when open. */
.tree-folder .icon--chevron {
  flex: none;
  font-size: ${n(14)};
  color: ${t.separatorColor};
  transition: rotate 150ms ease;
}

.tree-folder[aria-expanded='true'] .icon--chevron {
  rotate: 90deg;
}

.tree-icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 20px;
  height: 20px;
  font-size: ${n(18)};

  svg {
    width: 1em;
    height: 1em;
  }

  ::slotted(*) {
    display: grid;
    place-items: center;
    font-size: inherit;
  }
}

.icon--initials text {
  fill: currentColor;
  stroke: none;
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: -0.3px;
}

.icon--initials rect {
  stroke-width: 1.5;
}

.tree-toggle {
  display: grid;
  flex: none;
  place-items: center;
  width: 40px;
  height: 36px;
  margin-block: 8px;
  padding: 0;
  border-radius: ${t.borderRadius};
  color: ${t.separatorColor};

  &:hover {
    background: ${t.tabHoverBackgroundColor};
    color: ${t.textColor};
  }

  .icon {
    font-size: ${n(18)};
  }

  /* Its arrow points to where the tree goes. */
  [data-rail] & .icon {
    scale: -1 1;
  }
}

/* The menus: the switcher's and the narrow modules menu. Popovers (the top layer), placed by MENU_PLACEMENT_STYLES;
   4px between them and their trigger. */
${f}

${D({background:t.menuBackgroundColor,text:t.textColor,muted:t.menuDescriptionTextColor,divider:t.dividerColor,hover:t.tabHoverBackgroundColor,shadow:t.menuBoxShadow,accent:t.tabActiveTextColor,focusRing:t.focusRingColor,fontSize:t.fontSize,iconSize:n(16),labelSize:n(11),fontFamily:t.fontFamily,ease:`cubic-bezier(0.2, 0, 0, 1)`})}

.menu-positioner {
  padding: 4px 0;
}

/* The switcher's icons: the accent. */
.menu-icon {
  color: ${t.tabActiveTextColor};
}

/* An entry with a description: the label and below it the description (two lines at most, muted); the icon and the
   check at the label's line. */
.menu-item:has(.menu-description) {
  align-items: flex-start;
  padding-block: 6px;

  .menu-icon,
  .menu-check {
    height: 1lh;
  }
}

.menu-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.menu-description {
  display: -webkit-box;
  max-width: 280px;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  color: ${t.menuDescriptionTextColor};
  font-size: ${n(12)};
  line-height: 1.35;
  white-space: normal;
}


/* Below its target, else above it; moved into the window at its edges. */
.tooltip {
  position: fixed;
  inset: auto;
  margin: 6px 0 0;
  position-anchor: ${i};
  position-area: bottom;
  position-try-fallbacks: flip-block;
  border: 0;
  padding: 5px 8px;
  border-radius: ${t.tooltipBorderRadius};
  background: ${t.tooltipBackgroundColor};
  color: ${t.tooltipTextColor};
  font-family: ${t.fontFamily};
  font-size: ${n(12)};
  font-weight: 500;
  pointer-events: none;

  /* The rail's: at its right. */
  &[data-side='right'] {
    margin: 0 0 0 8px;
    position-area: right;
    position-try-fallbacks: none;
  }
}

@container app-frame (width < 896px) {
  .modules {
    display: none;
  }

  .modules-trigger {
    display: inline-flex;
  }
}

@container app-frame (width < 640px) {
  .history {
    display: none;
  }
}

/* A phone (below 600px): one row of 48px. Below the app's start page (\`data-crumbs\`): "‹ <parent>" (the crumb before
   the current one, a link one level up; "Home" below a module's start) and the current page in place of the icon and
   the title (the bottom bar names the app), then the modules' menu and the slot \`end\`. On the start page: the icon
   and the title as before, no breadcrumb (it would only say "Home"). The crumbs are the breadcrumb's own elements
   (their slots \`crumb-<index>\` too), shown in the line by \`display: contents\`. */
@container app-frame (width < 600px) {
  .bar:not([data-crumbs]) .crumbs {
    display: none;
  }

  .bar[data-crumbs] {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 48px;
    border-bottom: 1px solid ${t.dividerColor};

    .line {
      display: contents;
    }

    .navigation-button {
      order: -2;
    }

    .app-icon,
    .title {
      display: none;
    }

    .crumbs {
      order: -1;
      flex: 1;
      min-width: 0;
      min-height: 0;
    }

    .crumb-list {
      flex: 1;
      gap: 12px;
    }

    .crumb:not(:nth-last-child(-n + 2)),
    .crumb-separator {
      display: none;
    }

    /* The parent: a link up, "‹" before it, at most 40% of the row. */
    .crumb:nth-last-child(2) {
      flex: 0 1 auto;
      max-width: 40%;

      &::before {
        margin-inline-end: 2px;
        color: ${t.linkTextColor};
        font-size: ${n(20)};
        line-height: 1;
        content: '‹';
      }
    }

    /* The current page: the row's title. */
    .crumb:last-child {
      flex: 1 1 auto;
      font-size: ${n(15)};
      font-weight: 600;
    }
  }

  /* In the cockpit's phone top bar (\`data-navigation-scheme\`): the cockpit's navigation's colors (its bars'), dark
     by default (\`color-scheme\`), the page's with \`nav-scheme="page"\` (the accent of the links follows it: lighter on dark,
     \`accentOf()\`). As wide as the header (over its padding). */
  .bar[data-navigation-scheme] {
    margin-inline: -16px;
    padding-inline: 16px;
    background: light-dark(#f4f5f7, #272a2f);
    color: light-dark(#1f2328, #f1f3f5);

    .line,
    &[data-crumbs] {
      border-bottom-color: light-dark(#dee2e6, #424242);
    }

    .modules-trigger {
      background: color-mix(in srgb, currentColor 10%, transparent);
      color: inherit;
    }

    .navigation-button:hover {
      background: color-mix(in srgb, currentColor 10%, transparent);
    }

    /* The ☰ stands at the start; the title names the app. */
    .app-icon {
      display: none;
    }
  }

  .bar[data-navigation-scheme='dark'] {
    color-scheme: dark;
  }
}
`}function M(e){let t={...d,...x(e)},n=b(e);return{fontFamily:t.fontFamily,fontSize:t.fontSize,buttonActiveTransform:t.buttonActiveTransform,backgroundColor:t.headerBackgroundColor,textColor:t.headerTextColor,dividerColor:t.headerDividerColor,iconBackgroundColor:t.headerIconBackgroundColor??n,iconColor:t.headerIconColor,iconBorderRadius:t.headerIconBorderRadius,tabHoverBackgroundColor:t.headerTabHoverBackgroundColor,tabActiveBackgroundColor:t.headerTabActiveBackgroundColor??`color-mix(in srgb, ${n} 11%, transparent)`,tabActiveTextColor:t.headerTabActiveTextColor??n,linkTextColor:t.headerLinkTextColor??n,separatorColor:t.headerSeparatorColor,menuBackgroundColor:t.headerMenuBackgroundColor,menuBoxShadow:t.headerMenuBoxShadow,menuDescriptionTextColor:t.headerMenuDescriptionTextColor,tooltipBackgroundColor:t.headerTooltipBackgroundColor,tooltipTextColor:t.headerTooltipTextColor,tooltipBorderRadius:t.headerTooltipBorderRadius,borderRadius:t.headerBorderRadius,focusRingColor:t.headerFocusRingColor??n}}var N=0,P=1024,F=720,I=[`tabs`,`tree`],L=e=>I.includes(e),R=e=>`children`in e,z=class extends r{static properties={nav:{noAccessor:!0,reflect:!0},collapsed:{type:Boolean,reflect:!0},icon:{},heading:{},switcher:{attribute:!1},activeSwitcherItem:{attribute:`active-switcher-item`},modules:{attribute:!1},activeModule:{attribute:`active-module`},homeHref:{attribute:`home-href`},crumbs:{attribute:!1},back:{attribute:!1},forward:{attribute:!1},theme:{attribute:!1}};#e=new CSSStyleSheet;#t=`app-frame${++N}`;#n;#r;#i=new Map;#a=new Map;#o=`tabs`;#s=0;#c;#l;#u=null;#d=!1;#f;#p;#m;#h;#g;constructor(e){super(),this.collapsed=!1,this.icon=``,this.heading=``,this.switcher=[],this.activeSwitcherItem=``,this.modules=[],this.activeModule=``,this.homeHref=`#`,this.crumbs=[],this.back=null,this.forward=null,this.theme=e.theme??{},this.#f=new O(this,e.i18n),this.#n=new u(this,`${this.#t}-switcher`,{placement:`bottom-start`,selected:()=>this.activeSwitcherItem||void 0,onSelect:e=>this.#k(this.switcher.find(t=>t.id===e)?.href)}),this.#r=new u(this,`${this.#t}-modules`,{placement:`bottom-start`,selected:()=>this.activeModule||void 0,onSelect:e=>this.#k(this.#C.find(t=>t.id===e)?.href)})}get nav(){return this.#o}set nav(e){if(!L(e))throw RangeError(`Unknown nav: ${String(e)}`);let t=this.#o;this.#o=e,this.requestUpdate(`nav`,t)}attributeChangedCallback(e,t,n){e===`nav`?this.nav=L(n)?n:`tabs`:super.attributeChangedCallback(e,t,n)}connectedCallback(){super.connectedCallback();let e={setNavigation:e=>{(e?.open!==this.#u?.open||e?.scheme!==this.#u?.scheme||e?.inset!==this.#u?.inset)&&(this.#u=e,this.requestUpdate())}};this.#l=e,this.dispatchEvent(new CustomEvent(h,{bubbles:!0,composed:!0,detail:e})),this.#c=new ResizeObserver(()=>{let e=this.#b;this.#s=this.getBoundingClientRect().width,this.#b!==e&&this.requestUpdate()}),this.#c.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this.#l?.disconnect?.(),this.#l=void 0,this.#u=null,this.#d=!1,this.#c?.disconnect(),this.#c=void 0;for(let e of this.#y)e.close();this.#F()}createRenderRoot(){let e=super.createRenderRoot();return e instanceof ShadowRoot&&(e.adoptedStyleSheets=[this.#e]),e}willUpdate(e){e.has(`theme`)&&this.#e.replaceSync(j(this.theme))}updated(){for(let e of this.#y)e.rendered();this.#x!==this.#d&&(this.#d=this.#x,this.#l?.treeChange?.(this.#x)),this.#L()}get#_(){return this.icon!==``||this.querySelector(`:scope > [slot='icon']`)!==null}get#v(){return T(this.#f.adapter)}get#y(){return[this.#n,this.#r,...this.#i.values()]}get#b(){return this.#s===0||this.#s>=P?`wide`:this.#s>=F?`rail`:`phone`}get#x(){return this.#o===`tree`&&this.#b!==`phone`}get#S(){return this.#x&&(this.collapsed||this.#b===`rail`)}get#C(){return this.modules.flatMap(e=>R(e)?e.children:[e])}#w(e){return e.children.some(e=>e.id===this.activeModule)}#T(e){return this.#a.get(e.id)??this.#w(e)}#E(e,t){let n=`${t}:${e.id}`,r=this.#i.get(n);return r===void 0&&(r=new u(this,`${this.#t}-${t}-${this.#i.size}`,{placement:t===`tab`?`bottom-start`:`right-start`,selected:()=>this.activeModule||void 0,onSelect:e=>this.#k(this.#C.find(t=>t.id===e)?.href)}),this.#i.set(n,r)),r}#D=()=>{this.#F(),this.collapsed=!this.collapsed,this.dispatchEvent(new Event(`collapse-change`,{bubbles:!0}))};#O(e){let t={href:e};return this.dispatchEvent(new CustomEvent(`navigate`,{detail:t,cancelable:!0}))}#k(e){e!==void 0&&this.#O(e)&&location.assign(e)}#A=e=>{let t=e.currentTarget;e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||this.#O(t.getAttribute(`href`)??``)||e.preventDefault()};#j=()=>{this.#F(),this.dispatchEvent(new CustomEvent(`back`,{cancelable:!0}))&&history.back()};#M=()=>{this.#F(),this.dispatchEvent(new CustomEvent(`forward`,{cancelable:!0}))&&history.forward()};#N=e=>{let t=e.target.closest(`[data-tip]`);t!==this.#m&&(this.#F(),!(t===null||t.matches(`:disabled`))&&(this.#m=t,this.#h=setTimeout(()=>{let e=t.dataset.tip;this.#p={text:e===`back`||e===`forward`?this.#I(e):e??``,target:t,side:t.closest(`.tree`)===null?`bottom`:`right`},this.requestUpdate()},e.type===`focusin`?0:400)))};#P=e=>{let t=e.relatedTarget;this.#m!==void 0&&t!==null&&this.#m.contains(t)||this.#F()};#F(){clearTimeout(this.#h),this.#m=void 0,this.#p!==void 0&&(this.#p=void 0,this.requestUpdate())}#I(e){let t=this.#v,n=(this.querySelector(`:scope > [slot='${e}-page']`)?.textContent?.trim()??``)||((e===`back`?this.back:this.forward)?.page??``);return e===`back`?n===``?t.headerBack:t.headerBackTo({page:n}):n===``?t.headerForward:t.headerForwardTo({page:n})}#L(){let e=this.#p?.target;this.#g!==e&&(this.#g!==void 0&&k(this.#g,i),e!==void 0&&C(e,i),this.#g=e);let t=this.renderRoot.querySelector(`.tooltip`);e!==void 0&&t!==null&&e.isConnected&&(t.matches(`:popover-open`)||t.showPopover())}render(){let e=this.#v,r=this.#x;return n`<div class="frame" ?data-tree=${r} ?data-rail=${this.#S}>
      ${r?this.#z(e):t}
      <div class="column">
        <header
          class="header"
          style=${E(this.#u===null?void 0:`margin-inline: -${this.#u.inset}px`)}
          @pointerover=${this.#N}
          @pointerout=${this.#P}
          @focusin=${this.#N}
          @focusout=${this.#P}
        >
          <div
            class="bar"
            ?data-crumbs=${this.crumbs.length>0}
            ?data-tree=${r}
            data-navigation-scheme=${E(this.#u?.scheme)}
          >
          <div class="line">
            ${this.#u===null?t:n`<button
                type="button"
                class="navigation-button"
                aria-label=${e.navigation}
                @click=${()=>this.#u?.open()}
              >${l()}</button>`}
            ${r?t:n`${this.#R()}${this.#U()}
            <nav class="modules" aria-label=${e.headerModules}>${this.#W()}</nav>
            ${this.#G(e)}`}
            <div class="end">
              <slot name="end"></slot>
              ${this.#K(e)}
            </div>
          </div>
          ${this.#q(e)}
          </div>
        </header>
        <div class="content"><slot></slot></div>
      </div>
    </div>
    ${this.#J()} ${r?t:this.#Y()} ${this.#X(r)}
    ${this.#p===void 0?t:n`<div class="tooltip" role="tooltip" popover="manual" data-side=${this.#p.side}>${this.#p.text}</div>`}`}#R(){return n`<span class="app-icon" aria-hidden="true" ?hidden=${!this.#_}><slot
      name="icon"
      @slotchange=${()=>this.requestUpdate()}
    >${this.icon===``?t:S(this.icon)}</slot></span>`}#z(e){let r=this.#S,i=r?e.sidebarExpand:e.sidebarCollapse,a=this.#b===`rail`;return n`<nav
      class="tree"
      aria-label=${e.headerModules}
      @pointerover=${this.#N}
      @pointerout=${this.#P}
      @focusin=${this.#N}
      @focusout=${this.#P}
    >
      <div class="tree-brand">
        ${a||!this.#_?this.#R():n`<button
              type="button"
              class="tree-brand-toggle"
              aria-label=${i}
              aria-expanded=${r?`false`:`true`}
              @click=${this.#D}
            >${this.#R()}</button>`}
        ${r?t:this.#U()}
      </div>
      <ul class="tree-list">${this.modules.map(e=>this.#V(e,r))}</ul>
      ${a?t:n`<button
            type="button"
            class="tree-toggle"
            aria-label=${i}
            aria-expanded=${r?`false`:`true`}
            data-tip=${i}
            @click=${this.#D}
          >${c()}</button>`}
    </nav>`}#B(e,r){let i=this.querySelector(`:scope > [slot='module-icon-${e.id}']`)!==null,a=e.icon===void 0?r?y(e.label):t:S(e.icon);return n`<span
      class="tree-icon"
      aria-hidden="true"
      ?hidden=${!i&&e.icon===void 0&&!r}
    ><slot name=${`module-icon-${e.id}`} @slotchange=${()=>this.requestUpdate()}>${a}</slot></span>`}#V(e,t){if(!R(e))return n`<li>${this.#H(e,t,!1)}</li>`;let r=this.#w(e);if(t){let t=this.#E(e,`rail`);return n`<li><button
        type="button"
        class="tree-item"
        id=${t.triggerId}
        aria-label=${e.label}
        aria-haspopup="menu"
        aria-expanded=${t.open?`true`:`false`}
        aria-controls=${t.popupId}
        data-tip=${e.label}
        data-state=${t.open?`open`:`closed`}
        ?data-active=${r}
        @click=${t.toggle}
        @keydown=${t.onTriggerKeyDown}
      >${this.#B(e,!0)}</button></li>`}let i=this.#T(e);return n`<li>
      <button
        type="button"
        class="tree-item tree-folder"
        aria-expanded=${i?`true`:`false`}
        ?data-holds-active=${r&&!i}
        @click=${()=>{this.#a.set(e.id,!i),this.requestUpdate()}}
      >${this.#B(e,!1)}<span class="tree-label">${e.label}</span>${v()}</button>
      <ul class="tree-children" ?hidden=${!i}>${e.children.map(e=>n`<li>${this.#H(e,!1,!0)}</li>`)}</ul>
    </li>`}#H(e,r,i){let a=e.id===this.activeModule;return n`<a
      class="tree-item"
      href=${e.href}
      aria-current=${E(a?`page`:void 0)}
      aria-label=${E(r?e.label:void 0)}
      data-tip=${E(r?e.label:void 0)}
      ?data-active=${a}
      ?data-child=${i}
      @click=${this.#A}
    >${i?t:this.#B(e,r)}${r?t:n`<span class="tree-label">${e.label}</span>`}</a>`}#U(){let e=this.#n;return this.switcher.length===0?n`<span class="title">${this.heading}</span>`:n`<button
      type="button"
      class="title title--switcher"
      id=${e.triggerId}
      aria-haspopup="menu"
      aria-expanded=${e.open?`true`:`false`}
      aria-controls=${e.popupId}
      title=${this.#v.headerSwitchApp}
      data-state=${e.open?`open`:`closed`}
      @click=${e.toggle}
      @keydown=${e.onTriggerKeyDown}
    >${this.heading}${o()}</button>`}#W(){return this.modules.map(e=>{if(R(e)){let t=this.#E(e,`tab`);return n`<button
          type="button"
          class="tab tab--folder"
          id=${t.triggerId}
          aria-haspopup="menu"
          aria-expanded=${t.open?`true`:`false`}
          aria-controls=${t.popupId}
          data-state=${t.open?`open`:`closed`}
          ?data-active=${this.#w(e)}
          @click=${t.toggle}
          @keydown=${t.onTriggerKeyDown}
        >${e.label}${o()}</button>`}let t=e.id===this.activeModule;return n`<a
        class="tab"
        href=${e.href}
        aria-current=${E(t?`page`:void 0)}
        ?data-active=${t}
        @click=${this.#A}
      >${e.label}</a>`})}#G(e){let r=this.#r;return this.modules.length===0?t:n`<button
      type="button"
      class="modules-trigger"
      id=${r.triggerId}
      aria-haspopup="menu"
      aria-expanded=${r.open?`true`:`false`}
      aria-controls=${r.popupId}
      aria-label=${e.headerModules}
      data-state=${r.open?`open`:`closed`}
      @click=${r.toggle}
      @keydown=${r.onTriggerKeyDown}
    >${this.#C.find(e=>e.id===this.activeModule)?.label??e.headerModules}${o()}</button>`}#K(e){return n`<div class="history">
      <button
        type="button"
        class="history-button"
        aria-label=${e.headerBack}
        data-tip="back"
        ?disabled=${this.back===null}
        @click=${this.#j}
      >${p()}</button>
      <button
        type="button"
        class="history-button"
        aria-label=${e.headerForward}
        data-tip="forward"
        ?disabled=${this.forward===null}
        @click=${this.#M}
      >${g()}</button>
    </div>`}#q(e){let t=n`${_()}<span>${e.headerHome}</span>`,r=this.crumbs.length-1;return n`<nav class="crumbs" aria-label=${e.headerBreadcrumb}>
      <ol class="crumb-list">
        <li class="crumb crumb--home">${r<0?n`<span class="crumb-current" aria-current="page">${t}</span>`:n`<a class="crumb-link" href=${this.homeHref} @click=${this.#A}>${t}</a>`}</li>
        ${this.crumbs.map((e,t)=>{let i=n`<slot name=${`crumb-${t}`}>${e.label}</slot>`;return n`<li class="crumb"><span class="crumb-separator" aria-hidden="true">›</span>${t===r||e.href===void 0?n`<span class="crumb-current" aria-current=${E(t===r?`page`:void 0)}>${i}</span>`:n`<a class="crumb-link" href=${e.href} @click=${this.#A}>${i}</a>`}</li>`})}
      </ol>
    </nav>`}#J(){return this.switcher.length===0?t:this.#Z(this.#n,this.switcher,this.activeSwitcherItem,!0)}#Y(){let e=this.#r;return this.modules.length===0?t:s(e,`menu-popup`,this.modules.map(t=>R(t)?n`<div class="menu-group-label">${t.label}</div>${t.children.map(t=>this.#Q(e,t,this.activeModule,!1))}`:this.#Q(e,t,this.activeModule,!1)))}#X(e){return this.modules.filter(R).map(n=>{let r=this.#E(n,e?`rail`:`tab`);return e&&!this.#S?t:this.#Z(r,n.children,this.activeModule,!1)})}#Z(e,t,n,r){return s(e,`menu-popup`,t.map(t=>this.#Q(e,t,n,r)))}#Q(e,r,i,a){return n`<div
      class="menu-item"
      role="menuitemradio"
      aria-checked=${r.id===i?`true`:`false`}
      id=${e.itemId(r.id)}
      data-value=${r.id}
      ?data-highlighted=${e.highlighted===r.id}
      ?data-checked=${r.id===i}
    >
      ${a?n`<span class="menu-icon" aria-hidden="true">${r.icon===void 0?t:S(r.icon)}</span>`:t}
      ${a&&r.description!==void 0?n`<span class="menu-text"><span class="menu-label">${r.label}</span><span class="menu-description">${r.description}</span></span>`:n`<span class="menu-label">${r.label}</span>`}
      <span class="menu-check" ?data-checked=${r.id===i}>${A()}</span>
    </div>`}};function B(e={}){return class extends z{constructor(){super(e)}}}function V(e={}){let t=new CSSStyleSheet;return t.replaceSync(m(e.theme??{})),class extends a{constructor(){super(e,t)}}}var H=Object.freeze([`info`,`warning`,`danger`,`success`]),U=Object.freeze({info:e`<path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0-18 0" /><path d="M12 9h.01" /><path d="M11 12h1v4h1" />`,warning:e`<path d="M12 9v4" /><path d="M12 16h.01" />
      <path d="M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636-2.87L13.637 3.59a1.914 1.914 0 0 0-3.274 0z" />`,danger:e`<path d="M12.802 2.165l5.575 2.389c.48 .206 .863 .589 1.07 1.07l2.388 5.574c.22 .512 .22 1.092 0 1.604l-2.389 5.575c-.206 .48 -.589 .863 -1.07 1.07l-5.574 2.388c-.512 .22 -1.092 .22 -1.604 0l-5.575 -2.389a2.036 2.036 0 0 1 -1.07 -1.07l-2.388 -5.574a2.036 2.036 0 0 1 0 -1.604l2.389 -5.575c.206 -.48 .589 -.863 1.07 -1.07l5.574 -2.388a2.036 2.036 0 0 1 1.604 0z" />
      <path d="M12 8v4" /><path d="M12 16h.01" />`,success:e`<path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0-18 0" /><path d="M9 12l2 2l4-4" />`}),W=e=>H.includes(e),G=class extends r{static properties={tone:{noAccessor:!0,reflect:!0},message:{},actionLabel:{attribute:`action-label`},dismissible:{type:Boolean,reflect:!0}};#e;#t;#n=`info`;constructor(e,t){super(),this.message=``,this.actionLabel=``,this.dismissible=!1,this.#t=new O(this,e.i18n),this.#e=t}get tone(){return this.#n}set tone(e){if(!W(e))throw RangeError(`Unknown tone: ${String(e)}`);let t=this.#n;this.#n=e,this.requestUpdate(`tone`,t)}attributeChangedCallback(e,t,n){e===`tone`?this.tone=W(n)?n:`info`:super.attributeChangedCallback(e,t,n)}createRenderRoot(){let e=super.createRenderRoot();return e instanceof ShadowRoot&&(e.adoptedStyleSheets=[this.#e]),e}#r(){this.dispatchEvent(new Event(`action`,{bubbles:!0}))}#i(){this.dispatchEvent(new Event(`dismiss`,{bubbles:!0,cancelable:!0}))&&(this.hidden=!0)}render(){let e=T(this.#t.adapter);return n`
      <div class="banner" role=${this.#n===`danger`?`alert`:`status`}>
        <span class="icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="1em" height="1em">${U[this.#n]}</svg>
        </span>
        <span class="message">${this.message===``?n`<slot></slot>`:this.message}</span>
        ${this.actionLabel===``?t:n`<button class="action" type="button" @click=${this.#r}>${this.actionLabel}</button>`}
        ${this.dismissible?n`<button class="close" type="button" aria-label=${e.systemBannerDismiss} @click=${this.#i}>
            <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          </button>`:t}
      </div>
    `}};function K(e){let t=w(e),{size:n}=t,r={info:t.accent,warning:`light-dark(#b35c00, #ffb35c)`,danger:t.danger,success:`light-dark(#2b8a3e, #69db7c)`},i=(e,t)=>`
:host([tone='${e}']) {
  .banner {
    border-bottom-color: color-mix(in srgb, ${t} 35%, transparent);
    background: light-dark(color-mix(in srgb, ${t} 12%, #fff), color-mix(in srgb, ${t} 22%, #1a1a1a));
  }

  .icon {
    color: ${t};
  }

  .action {
    border-color: ${t};
  }

  .action:hover,
  .close:hover {
    background: color-mix(in srgb, ${t} 14%, transparent);
  }

  .action:focus-visible,
  .close:focus-visible {
    outline-color: ${t};
  }
}
`;return`
:host {
  display: block;
}

:host([hidden]) {
  display: none;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

.banner {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 36px;
  padding: 4px 8px 4px 16px;
  border-bottom: 1px solid transparent;
  color: CanvasText;
  ${e.fontFamily===void 0?``:`font-family: ${e.fontFamily};`}
  font-size: ${n(14)};
  line-height: 1.4;
}

.icon {
  display: flex;
  flex: none;

  svg {
    font-size: ${n(18)};
    fill: none;
    stroke: currentColor;
    stroke-width: 1.75;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
}

.message {
  flex: 1;
  min-width: 0;
  padding-block: 4px;
}

.action,
.close {
  flex: none;
  border-radius: ${t.buttonRadius};
  font: inherit;
  cursor: pointer;

  &:active {
    transform: ${t.buttonActiveTransform};
  }

  &:focus-visible {
    outline: 2px solid;
    outline-offset: 2px;
  }
}

.action {
  height: 28px;
  padding: 0 12px;
  border: 1px solid;
  background: transparent;
  color: inherit;
  font-size: ${n(13)};
  font-weight: 600;
}

.close {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;

  svg {
    font-size: ${n(16)};
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
  }
}
${Object.entries(r).map(([e,t])=>i(e,t)).join(``)}
@media (pointer: coarse) {
  .action,
  .close {
    min-width: 44px;
    height: 44px;
  }
}
`}function q(e={}){let t=new CSSStyleSheet;return t.replaceSync(K(e.theme??{})),class extends G{constructor(){super(e,t)}}}export{V as n,B as r,q as t};