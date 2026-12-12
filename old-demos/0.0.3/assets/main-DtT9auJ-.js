function e(e,t,n,r){let i=n<0&&r===-1?e:n;for(let n=1;n<=e;n++){let a=((i+n*r)%e+e)%e;if(t(a))return a}return-1}function t(t,n,r){return e(t,n,-1,r)}function n(e,t,n,r){let i=r.toLocaleLowerCase(),a=r.length===1?n+1:Math.max(n,0);for(let n=0;n<e.length;n++){let r=(a+n)%e.length;if(t(r)&&e[r].trim().toLocaleLowerCase().startsWith(i))return r}return-1}function r(e){if(typeof e==`object`&&e){for(let t of Object.values(e))r(t);Object.freeze(e)}return e}function i(e){return Object.fromEntries(Object.entries(e).filter(([,e])=>e!==void 0))}var a;function o(e){a===void 0&&(a=new CSSStyleSheet,a.replaceSync(`
  :where([data-menu-popup]) {
    position-try-order: most-height;
    position-visibility: anchors-visible;
    inset: auto;
    margin: 0;
    max-height: 100%;
    box-sizing: border-box;
  }

  :where([data-menu-popup][data-placement='bottom-start']) {
    position-area: block-end span-inline-end;
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
  }

  :where([data-menu-popup][data-placement='bottom-end']) {
    position-area: block-end span-inline-start;
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
  }

  :where([data-menu-popup][data-placement='top-start']) {
    position-area: block-start span-inline-end;
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
  }

  :where([data-menu-popup][data-placement='top-end']) {
    position-area: block-start span-inline-start;
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
  }

  :where([data-menu-popup][data-placement='right-start']) {
    position-area: inline-end span-block-end;
    position-try-fallbacks: flip-inline, flip-block, flip-inline flip-block;
  }

  :where([data-menu-popup][data-placement='right-end']) {
    position-area: inline-end span-block-start;
    position-try-fallbacks: flip-inline, flip-block, flip-inline flip-block;
  }

  :where([data-menu-popup][data-at-point]) {
    position-area: none;
    position-try-fallbacks: none;
    position-visibility: always;
    max-height: calc(100dvh - 16px);
  }
`)),s(e,a)}function s(e,t){let n=e.getRootNode();(n instanceof Document||n instanceof ShadowRoot)&&(n.adoptedStyleSheets.includes(t)||(n.adoptedStyleSheets=[...n.adoptedStyleSheets,t]))}var c=r([`aria-haspopup`,`aria-expanded`,`aria-controls`]),l=r([`role`,`tabindex`,`popover`,`aria-activedescendant`,`data-menu-popup`,`data-placement`,`data-at-point`]),u=typeof Element<`u`&&`ariaActiveDescendantElement`in Element.prototype,d=Math.random().toString(36).slice(2,8),f=0,p=new WeakMap;function m(r){let{popupContainer:a,triggerElement:s,anchorElement:m,parent:b,...te}=r,S=b===void 0?void 0:p.get(b),C=`menu-${d}-${++f}`,w=`--${C}`,T=e=>`${C}-item-${e}`,E=g(s,c),D=g(a,l),O=a.id,k=new Set,A=re(te),j=!1,M=-1,N,P,F=null,I=``,L,R=0,z=0,B=e=>A.isDisabled(e),V=e=>!B(A.items[e]),H=(e,t)=>{let n=A.items[e],r=n===void 0?void 0:A[t]?.(n);return r===void 0?void 0:p.get(r)},U=e=>H(e,`submenu`),W=e=>H(e,`itemMenu`),G=ye();a.id||=`${C}-popup`,a.setAttribute(`role`,`menu`),a.setAttribute(`tabindex`,`-1`),a.setAttribute(`popover`,`manual`),a.toggleAttribute(`data-menu-popup`,!0),a.addEventListener(`keydown`,he),a.addEventListener(`contextmenu`,ge),s!==void 0&&(s.setAttribute(`aria-haspopup`,`menu`),s.setAttribute(`aria-expanded`,`false`),s.addEventListener(`click`,pe),s.addEventListener(`keydown`,me),u?s.ariaControlsElements=[a]:s.setAttribute(`aria-controls`,a.id));let ne={popup:a,parent:S,isOpen:()=>j,holds:de,openAt:(e,t)=>ie(e,t),moveTo:ae,close:q,childClosed:()=>{N=void 0,X()}};X();function re(e,t){return{getLabel:e=>String(e),isDisabled:()=>!1,keepOpen:()=>!1,...t,...i(e)}}function K(e){let t=m??s;t!==void 0&&ie(t,e)}function ie(e,t){j&&P===e||(q(!1),P=e,v(e,w),a.style.setProperty(`position-anchor`,w),a.dataset.placement=le(),se(t))}function ae(e){j&&P!==void 0&&P!==e&&(y(P,w),P=e,v(e,w))}function oe(e,t,n){q(!1),F=h(),a.toggleAttribute(`data-at-point`,!0),a.style.setProperty(`position`,`fixed`),a.style.setProperty(`left`,`${e}px`),a.style.setProperty(`top`,`${t}px`),se(n),ue(e,t)}function se(e){j=!0,M=e===void 0?-1:t(A.items.length,V,e===`first`?1:-1),document.addEventListener(`pointerdown`,ve,!0),X(),a.focus({preventScroll:!0}),xe()}function q(e=!1){if(j){if(N?.internal.close(!1),j=!1,M=-1,I=``,document.removeEventListener(`pointerdown`,ve,!0),P!==void 0&&(y(P,w),x(a,`position-anchor`),P=void 0),a.hasAttribute(`data-at-point`)){a.removeAttribute(`data-at-point`);for(let e of[`position`,`left`,`top`])x(a,e)}X(),S?.childClosed(),e&&(S?.popup??A.returnFocus?.()??s??F)?.focus({preventScroll:!0}),F=null}}function ce(){let e=ne;for(;e.parent!==void 0;)e=e.parent;e.close(!0)}function le(){return A.placement??(S===void 0?`bottom-start`:`right-start`)}function ue(e,t){let{width:n,height:r}=a.getBoundingClientRect(),i=(e,t,n)=>e+t<=n-8?e:Math.max(8,e-t>=8?e-t:n-t-8);a.style.setProperty(`left`,`${i(e,n,window.innerWidth)}px`),a.style.setProperty(`top`,`${i(t,r,window.innerHeight)}px`)}function de(e){return[s,P,a].some(t=>t!==void 0&&e.includes(t))||N?.internal.holds(e)===!0}function J(e,t){e!==M&&(M=e,X(),t&&xe())}function fe(e,t){let n=A.items[e];if(n===void 0||!V(e))return;let r=U(e);r===void 0?(A.keepOpen(n)||ce(),A.onSelect(n)):Y(e,r,t)}function Y(e,t,n){if(N?.index===e){t.close(!1);return}let r=Q(e);r!==null&&(N?.internal.close(!1),M=e,N={internal:t,index:e},t.openAt(r,n),X())}function pe(e){j?q(!1):K(e.detail===0?`first`:void 0)}function me(e){(e.key===`ArrowDown`||e.key===`ArrowUp`)&&(e.preventDefault(),K(e.key===`ArrowDown`?`first`:`last`))}function he(n){if(n.target!==a||n.isComposing)return;let r=A.items.length;switch(n.key){case`ArrowDown`:case`ArrowUp`:J(e(r,V,M,n.key===`ArrowDown`?1:-1),!0);break;case`Home`:case`End`:J(t(r,V,n.key===`Home`?1:-1),!0);break;case`Enter`:case` `:I!==``&&n.key===` `?_e(n.key):M>=0&&fe(M,`first`);break;case`ArrowRight`:case`ContextMenu`:case`F10`:{if(n.key===`F10`&&!n.shiftKey)return;let e=(M>=0&&n.key===`ArrowRight`?U(M):void 0)??(M>=0?W(M):void 0);if(e===void 0||N?.index===M)return;Y(M,e,`first`);break}case`ArrowLeft`:if(S===void 0)return;q(!0);break;case`Escape`:q(!0);break;case`Tab`:ce();return;default:if(n.key.length!==1||n.ctrlKey||n.metaKey||n.altKey)return;_e(n.key)}n.preventDefault()}function ge(e){e.preventDefault()}function _e(e){clearTimeout(L),I+=e,L=setTimeout(()=>I=``,500);let t=/^(.)\1*$/su.test(I)?I[0]:I,r=n(A.items.map(e=>A.getLabel(e)),V,M,t);r>=0&&J(r,!0)}function ve(e){de(e.composedPath())||q(!1)}function ye(){return Object.freeze({open:j,items:A.items,activeIndex:M,submenuIndex:N?.index??-1,itemId:T,isDisabled:B})}function X(){G=ye(),s?.setAttribute(`aria-expanded`,String(j)),A.render?.(G);for(let e of k)e(G);Se(j),Z(),cancelAnimationFrame(z),z=requestAnimationFrame(Z)}function Z(){be();let e=N===void 0?null:Q(N.index);e!==null&&N.internal.moveTo(e)}function be(){let e=j&&M>=0?Q(M):null;u?a.ariaActiveDescendantElement=e:ee(a,`aria-activedescendant`,e?.id??null)}function Q(e){return a.querySelector(`[id="${T(e)}"]`)}function xe(){cancelAnimationFrame(R),R=requestAnimationFrame(()=>{M>=0&&Q(M)?.scrollIntoView({block:`nearest`})})}function Se(e){if(!(`showPopover`in a)||!a.isConnected)return;let t=a.matches(`:popover-open`);e&&!t?(o(a),a.showPopover()):!e&&t&&a.hidePopover()}let $={get state(){return G},subscribe(e){return k.add(e),()=>{k.delete(e)}},open:K,openAt:oe,close:q,toggle(){j?q(!1):K()},highlight(e){(e<0||e<A.items.length&&V(e))&&J(e,!1)},select(e){fe(e,void 0)},toggleItemMenu(e){let t=W(e);t!==void 0&&V(e)&&Y(e,t,void 0)},update(e){let t=A.items;A=re(e,A),A.items!==t&&(N?.internal.close(!1),M=M<A.items.length?M:-1),j&&P!==void 0&&(a.dataset.placement=le()),X()},destroy(){q(!1),clearTimeout(L),cancelAnimationFrame(R),cancelAnimationFrame(z),k.clear(),p.delete($),a.removeEventListener(`keydown`,he),a.removeEventListener(`contextmenu`,ge),s?.removeEventListener(`click`,pe),s?.removeEventListener(`keydown`,me),u&&(a.ariaActiveDescendantElement=null,s!==void 0&&(s.ariaControlsElements=null)),_(s,E),_(a,D),a.id=O,O===``&&a.removeAttribute(`id`)}};return p.set($,ne),$}function h(){let e=document.activeElement;for(;e?.shadowRoot?.activeElement;)e=e.shadowRoot.activeElement;return e instanceof HTMLElement?e:null}function g(e,t){return new Map(e===void 0?[]:t.map(t=>[t,e.getAttribute(t)]))}function _(e,t){if(e!==void 0)for(let[n,r]of t)ee(e,n,r)}function v(e,t){let n=b(e);n.includes(t)||e.style.setProperty(`anchor-name`,[...n,t].join(`, `))}function y(e,t){let n=b(e).filter(e=>e!==t);n.length>0?e.style.setProperty(`anchor-name`,n.join(`, `)):x(e,`anchor-name`)}function b(e){return e.style.getPropertyValue(`anchor-name`).split(`,`).map(e=>e.trim()).filter(e=>e!==``&&e!==`none`)}function x(e,t){e.style.removeProperty(t),e.style.length===0&&e.removeAttribute(`style`)}function ee(e,t,n){n===null?e.removeAttribute(t):e.setAttribute(t,n)}var te={backTo:({menu:e})=>`Back to ${e}`},S=`en-US`;function C(e){let t=w(e?.currentLocale()??`en-US`);return(n,r)=>{let i=te[n];return e?.translate(`menuKit`,n,r,t)??i(r,t)}}function w(e){try{return new Intl.Locale(e).toString()}catch{return S}}var T=`light-dark(#666, #bbb)`,E=`light-dark(#1a1a1a, #f0f0f0)`,D=e=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'>${e}</svg>`)}")`,O=`fill='none' stroke='black' stroke-linecap='round' stroke-linejoin='round'`,k=r({backgroundColor:`light-dark(#fff, #111)`,borderColor:`light-dark(#b2b8be, #696a6c)`,borderRadius:`2px`,boxShadow:`0 4px 12px light-dark(rgb(0 0 0 / 15%), rgb(0 0 0 / 60%))`,checkboxMarkColor:E,checkboxMarkIcon:D(`<path d='M5 12l5 5l10 -10' ${O} stroke-width='2.5'/>`),checkboxMarkSecondaryColor:`transparent`,checkboxMarkSecondaryIcon:`none`,checkboxMarkUncheckedColor:`transparent`,checkboxMarkUncheckedIcon:`none`,checkboxMarkUncheckedSecondaryColor:`transparent`,checkboxMarkUncheckedSecondaryIcon:`none`,detailTextColor:T,fontFamily:`inherit`,fontSize:`0.875rem`,itemActiveBackgroundColor:`light-dark(#f5f5f5, #1d1d1d)`,itemBorderRadius:`2px`,itemDangerTextColor:`light-dark(#c92a2a, #ff8787)`,itemDisabledTextColor:`light-dark(#adb5bd, #5c5f66)`,itemFocusRingColor:E,itemIconColor:`currentColor`,itemMenuButtonColor:T,itemMenuButtonIcon:D(`<path d='M5 12h.01M12 12h.01M19 12h.01' ${O} stroke-width='3'/>`),maxHeight:`20rem`,minWidth:`12rem`,radioMarkColor:E,radioMarkIcon:D(`<circle cx='12' cy='12' r='4.5'/>`),radioMarkSecondaryColor:`transparent`,radioMarkSecondaryIcon:`none`,radioMarkUncheckedColor:`transparent`,radioMarkUncheckedIcon:`none`,radioMarkUncheckedSecondaryColor:`transparent`,radioMarkUncheckedSecondaryIcon:`none`,sectionTextColor:T,separatorColor:`light-dark(#dee2e6, #424242)`,sheetBackdropColor:`rgb(0 0 0 / 32%)`,sheetBorderRadius:`12px`,submenuArrowColor:T,submenuArrowIcon:D(`<path d='M9 6l6 6l-6 6' ${O} stroke-width='2'/>`),textColor:`light-dark(#111, #f5f5f5)`});function A(e={}){return{...k,...i(e)}}var j=[{prefix:`checkboxMark`,selector:`[role='menuitemcheckbox'][aria-checked='true']`},{prefix:`checkboxMarkUnchecked`,selector:`[role='menuitemcheckbox'][aria-checked='false']`},{prefix:`radioMark`,selector:`[role='menuitemradio'][aria-checked='true']`},{prefix:`radioMarkUnchecked`,selector:`[role='menuitemradio'][aria-checked='false']`}],M=new Map;function N(e){let t=JSON.stringify(e),n=M.get(t);if(n===void 0){let r=M.size+1,i=new CSSStyleSheet;i.replaceSync(P(e,r)),n={sheet:i,number:r},M.set(t,n)}return n}function P(e,t){return`.menu-popup[data-theme='${t}'] {${(L+j.map(({prefix:t,selector:n})=>F(e,t,n)).join(``)).replace(/var\(--param-([a-z-]+)\)/g,(t,n)=>e[n.replace(/-([a-z])/g,(e,t)=>t.toUpperCase())])}}${I}`}function F(e,t,n){let r=(r,i)=>{let a=e[`${t}${i}Icon`],o=`${t}${i}`.replace(/[A-Z]/g,e=>`-${e.toLowerCase()}`);return a===`none`?``:`
  & .menu-popup__item${n} > .menu-popup__mark::${r} {
    content: '';
    mask-image: var(--param-${o}-icon);
    background-color: var(--param-${o}-color);
  }
`};return r(`before`,`Secondary`)+r(`after`,``)}var I=`
  @position-try --menu-popup-up {
    position-area: span-block-start inline-end;
    margin: 0;
    margin-block-end: -4px;
    margin-inline-start: 2px;
  }

  @position-try --menu-popup-below {
    position-area: block-end span-inline-start;
    margin: 0;
    margin-block-start: 4px;
  }

  @position-try --menu-popup-above {
    position-area: block-start span-inline-start;
    margin: 0;
    margin-block-end: 4px;
  }
`,L=`
  min-width: var(--param-min-width);
  max-height: min(var(--param-max-height), 100%);
  margin: 4px;
  padding: 3px;
  overflow-y: auto;
  overscroll-behavior: none;
  border: 1px solid var(--param-border-color);
  border-radius: var(--param-border-radius);
  background-color: var(--param-background-color);
  color: var(--param-text-color);
  box-shadow: var(--param-box-shadow);
  font-family: var(--param-font-family);
  font-size: var(--param-font-size);
  line-height: 1.4;
  outline: none;

  &[data-placement^='right'] {
    margin: -4px 2px;
  }

  &[data-child][data-placement='right-start'] {
    position-area: span-block-end inline-end;
    position-try-fallbacks: --menu-popup-up, --menu-popup-below, --menu-popup-above;
  }

  &[data-sheet] {
    position: fixed;
    inset: auto 0 0;
    position-area: none;
    position-try-fallbacks: none;
    position-visibility: always;
    width: auto;
    min-width: 0;
    max-height: 85dvh;
    margin: 0;
    padding: 8px 8px calc(8px + env(safe-area-inset-bottom));
    border: 0;
    border-radius: var(--param-sheet-border-radius) var(--param-sheet-border-radius) 0 0;
    box-shadow: 0 0 0 100vmax var(--param-sheet-backdrop-color);
    transition: translate 200ms ease-out;

    @starting-style {
      translate: 0 100%;
    }

    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }
  }

  &[data-sheet][data-covered] {
    visibility: hidden;
  }

  &[data-sheet] .menu-popup__item {
    min-height: 44px;
  }

  & .menu-popup__item[data-back] .menu-popup__label {
    display: flex;
    align-items: center;
    gap: 0.5em;
  }

  & .menu-popup__back-icon {
    width: 1em;
    height: 1em;
    mask-image: var(--param-submenu-arrow-icon);
    mask-position: center;
    mask-size: contain;
    mask-repeat: no-repeat;
    background-color: var(--param-submenu-arrow-color);
    scale: -1 1;
  }

  & .menu-popup__section-label {
    padding: 0.5em 0.5em 0.125em;
    color: var(--param-section-text-color);
    font-size: 0.85em;
    font-weight: 600;
  }

  & .menu-popup__separator {
    height: 1px;
    margin: 3px -3px;
    background-color: var(--param-separator-color);
  }

  & .menu-popup__item {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    gap: 0.5em;
    padding: 0.25em 0.5em;
    border-radius: var(--param-item-border-radius);
    cursor: pointer;
    user-select: none;

    &[data-active],
    &[aria-expanded='true'] {
      background-color: var(--param-item-active-background-color);
    }

    &[data-danger] {
      color: var(--param-item-danger-text-color);
    }

    &[aria-disabled='true'] {
      color: var(--param-item-disabled-text-color);
      cursor: default;
    }
  }

  &:focus-visible .menu-popup__item[data-active] {
    outline: 2px solid var(--param-item-focus-ring-color);
    outline-offset: -2px;
  }

  &[data-icons] .menu-popup__item {
    grid-template-columns: 1em 1fr auto;
  }

  &[data-marks] .menu-popup__item {
    grid-template-columns: 1em 1fr auto;
    padding-inline-start: 0.25em;
  }

  &[data-marks][data-icons] .menu-popup__item {
    grid-template-columns: 1em 1em 1fr auto;
  }

  & .menu-popup__mark,
  & .menu-popup__icon,
  & .menu-popup__arrow {
    position: relative;
    width: 1em;
    height: 1em;
  }

  & .menu-popup__mark::before,
  & .menu-popup__mark::after {
    position: absolute;
    inset: 0;
    mask-position: center;
    mask-size: contain;
    mask-repeat: no-repeat;
  }

  & .menu-popup__icon,
  & .menu-popup__arrow {
    mask-position: center;
    mask-size: contain;
    mask-repeat: no-repeat;
  }

  & .menu-popup__icon:not([data-empty]) {
    background-color: var(--param-item-icon-color);
  }

  & .menu-popup__label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  & .menu-popup__end {
    display: flex;
    align-items: center;
    gap: 0.75em;
    color: var(--param-detail-text-color);
    font-size: 0.85em;
  }

  & .menu-popup__shortcut {
    font: inherit;
  }

  & .menu-popup__item-menu-button {
    width: 1.5em;
    height: 1.5em;
    margin-block: -0.25em;
    border-radius: var(--param-item-border-radius);
    mask-image: var(--param-item-menu-button-icon);
    mask-position: center;
    mask-size: 1.15em;
    mask-repeat: no-repeat;
    background-color: var(--param-item-menu-button-color);
    visibility: hidden;
    cursor: pointer;
  }

  & .menu-popup__item:hover .menu-popup__item-menu-button,
  & .menu-popup__item[data-active] .menu-popup__item-menu-button,
  & .menu-popup__item[data-item-menu-open] .menu-popup__item-menu-button {
    visibility: visible;
  }

  @media (hover: none) {
    & .menu-popup__item-menu-button {
      visibility: visible;
    }
  }

  & .menu-popup__item[data-item-menu-open] {
    background-color: var(--param-item-active-background-color);
  }

  & .menu-popup__arrow {
    mask-image: var(--param-submenu-arrow-icon);
    background-color: var(--param-submenu-arrow-color);
  }
`;function R(e){let{container:t,triggerElement:n,anchorElement:r,theme:i=k,items:a,i18n:o,sheet:c,...l}=e,u=N(i),d=a,f=c===!0,p={sheet:()=>f,text:(e,t)=>C(o)(e,t)},h=document.createElement(`div`);t.append(h);let g=_(a,h,void 0,{...l,...n===void 0?{}:{triggerElement:n},...r===void 0?{}:{anchorElement:r}});v(g);function _(e,t,n,r){let i,a=m({...r,popupContainer:t,items:b(e,n),getLabel:e=>B(e,p),isDisabled:e=>e.item.disabled===!0,keepOpen:e=>e.back!==void 0||V(e.item)&&(e.item.kind===`checkbox`||e.item.kind===`radio`),submenu:e=>V(e.item)?void 0:i?.children.get(e)?.menu,itemMenu:e=>V(e.item)?i?.children.get(e)?.menu:void 0,onSelect:e=>{e.back===void 0?V(e.item)&&e.item.onSelect?.():a.close(!0)}}),o=()=>a.highlight(-1);return i={menu:a,popup:t,children:new Map,destroy:()=>{t.removeEventListener(`pointerleave`,o),a.destroy()}},s(t,u.sheet),t.classList.add(`menu-popup`),t.toggleAttribute(`data-child`,r.parent!==void 0),t.dataset.theme=String(u.number),t.addEventListener(`pointerleave`,o),a.subscribe(e=>H(t,e,a,p)),H(t,a.state,a,p),i}function v(e){for(let n of e.menu.state.items){let r=n.back===void 0&&V(n.item)?n.item.menu:void 0,i=n.back===void 0&&!V(n.item)?n.item.submenu:void 0,a=r??i;if(a===void 0)continue;let o=document.createElement(`div`);t.append(o);let s=_(a,o,n.item.label,{parent:e.menu});e.children.set(n,s),v(s)}}function y(e){for(let t of e.children.values())y(t),t.destroy(),t.popup.remove();e.children.clear()}function b(e,t){let n=z(e);return f&&t!==void 0?[{item:{label:t},section:-1,sectionLabel:void 0,back:t},...n]:n}function x(){g.menu.update({items:b(d,void 0)}),y(g),v(g)}return{open:e=>g.menu.open(e),openAt:(e,t,n)=>{g.menu.openAt(e,t,n),f&&(h.style.removeProperty(`left`),h.style.removeProperty(`top`))},close:e=>g.menu.close(e),toggle:()=>g.menu.toggle(),update(e){let{items:t,sheet:n,...r}=e,i=n!==void 0&&n!==f;g.menu.update(r),(t!==void 0||i)&&(d=t??d,f=n??f,x())},destroy(){y(g),g.destroy(),h.remove()}}}function z(e){let t=[],n=-1,r=!1;for(let i of e)`items`in i?(n+=1,r=!1,t.push(...i.items.map(e=>({item:e,section:n,sectionLabel:i.label})))):(r||=(n+=1,!0),t.push({item:i,section:n,sectionLabel:void 0}));return t}function B(e,t){return e.back===void 0?e.item.label:t.text(`backTo`,{menu:e.back})}function V(e){return!(`submenu`in e)}function H(e,t,n,r){let i=t.items,a=i.some(e=>V(e.item)&&e.item.kind!==void 0&&e.item.kind!==`action`),o=i.some(e=>e.item.icon!==void 0),s=[],c;e.toggleAttribute(`data-marks`,a),e.toggleAttribute(`data-icons`,o),e.toggleAttribute(`data-sheet`,r.sheet()),e.toggleAttribute(`data-covered`,r.sheet()&&t.submenuIndex>=0),i.forEach((e,l)=>{if((l===0||e.section!==i[l-1].section)&&(l>0&&s.push(W(`div`,`menu-popup__separator`,{role:`separator`})),c=void 0,e.sectionLabel!==void 0)){let n=`${t.itemId(l)}-section`,r=W(`div`,`menu-popup__section-label`,{id:n});r.textContent=e.sectionLabel,c=W(`div`,`menu-popup__section`,{role:`group`,"aria-labelledby":n}),c.append(r),s.push(c)}let u=U(e,l,t,n,r,a,o);u.addEventListener(`pointermove`,()=>n.highlight(l)),u.addEventListener(`click`,()=>n.select(l)),c===void 0?s.push(u):c.append(u)}),e.replaceChildren(...s)}function U(e,t,n,r,i,a,o){let{item:s}=e,c=V(s)?s.kind??`action`:`action`,l=c===`checkbox`?`menuitemcheckbox`:c===`radio`?`menuitemradio`:`menuitem`,u=W(`div`,`menu-popup__item`,{id:n.itemId(t),role:l}),d=W(`span`,`menu-popup__label`,{}),f=W(`span`,`menu-popup__end`,{"aria-hidden":`true`});if(u.toggleAttribute(`data-active`,t===n.activeIndex),d.textContent=B(e,i),e.back!==void 0&&(u.toggleAttribute(`data-back`,!0),d.prepend(W(`span`,`menu-popup__back-icon`,{"aria-hidden":`true`}))),a&&u.append(W(`span`,`menu-popup__mark`,{"aria-hidden":`true`})),o){let e=W(`span`,`menu-popup__icon`,{"aria-hidden":`true`});s.icon===void 0?e.toggleAttribute(`data-empty`,!0):e.style.maskImage=s.icon,u.append(e)}if(s.detail!==void 0){let e=W(`span`,`menu-popup__detail`,{});e.textContent=s.detail,f.append(e)}if(V(s)){if(c!==`action`&&u.setAttribute(`aria-checked`,String(s.checked===!0)),s.danger===!0&&u.toggleAttribute(`data-danger`,!0),s.shortcut!==void 0){let e=W(`kbd`,`menu-popup__shortcut`,{});e.textContent=s.shortcut,f.append(e)}if(s.menu!==void 0){let e=W(`span`,`menu-popup__item-menu-button`,{});e.addEventListener(`click`,e=>{e.stopPropagation(),r.toggleItemMenu(t)}),u.toggleAttribute(`data-item-menu-open`,n.submenuIndex===t),f.append(e)}}else u.setAttribute(`aria-haspopup`,`menu`),u.setAttribute(`aria-expanded`,String(n.submenuIndex===t)),f.append(W(`span`,`menu-popup__arrow`,{}));return s.disabled===!0&&u.setAttribute(`aria-disabled`,`true`),u.append(d,f),u}function W(e,t,n){let r=document.createElement(e);r.className=t;for(let[e,t]of Object.entries(n))r.setAttribute(e,t);return r}export{A as n,m as r,R as t};