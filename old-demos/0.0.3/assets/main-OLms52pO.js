function e(e,t){if(t===void 0)return e;let n=new Map;for(let r of e){let e=t(r),i=n.get(e);i===void 0?n.set(e,[r]):i.push(r)}return[...n.values()].flat()}function t(e,t,n,r){for(let i=n;i>=0&&i<e;i+=r)if(t(i))return i;return-1}function n(e,n,r,i){let a=i>0?1:-1;if(r<0)return t(e,n,a>0?0:e-1,a);let o=Math.min(Math.max(r+i,0),e-1),s=t(e,n,o,a);return s>=0?s:t(e,n,o,a>0?-1:1)}function r(e,t,n,r){let i=r.toLocaleLowerCase(),a=r.length===1?n+1:Math.max(n,0);for(let n=0;n<e.length;n++){let r=(a+n)%e.length;if(t(r)&&e[r].toLocaleLowerCase().startsWith(i))return r}return-1}function i(e){if(typeof e==`object`&&e){for(let t of Object.values(e))i(t);Object.freeze(e)}return e}function a(e){return Object.fromEntries(Object.entries(e).filter(([,e])=>e!==void 0))}var o;function s(e){o===void 0&&(o=new CSSStyleSheet,o.replaceSync(`
  :where([data-combo-popup]) {
    position-area: block-end span-inline-end;
    position-try-fallbacks: flip-block;
    position-try-order: most-height;
    position-visibility: anchors-visible;
    inset: auto;
    margin: 0;
    min-width: anchor-size(width);
    max-height: 100%;
    box-sizing: border-box;
  }
`)),c(e,o)}function c(e,t){let n=e.getRootNode();(n instanceof Document||n instanceof ShadowRoot)&&(n.adoptedStyleSheets.includes(t)||(n.adoptedStyleSheets=[...n.adoptedStyleSheets,t]))}var l=i([`role`,`aria-autocomplete`,`aria-haspopup`,`aria-expanded`,`aria-controls`,`aria-activedescendant`,`autocomplete`]),u=typeof Element<`u`&&`ariaActiveDescendantElement`in Element.prototype,d=Math.random().toString(36).slice(2,8),ee=0;function te(t){let{inputElement:i,popupContainer:o,anchorElement:c,selected:te,...re}=t,p=c??i,m=`combo-${d}-${++ee}`,h=`--${m}`,g=`${m}-listbox`,_=e=>`${m}-option-${e}`,v=new Map(l.map(e=>[e,i.getAttribute(e)])),y=i.readOnly,b=ue(re),x=te??[],S=!1,C=``,w=[],T=-1,E=`none`,D=`ready`,O=!1,k=null,A,ie,j,M=``,N,P=0,F=0,I=(e,t)=>Object.is(b.getValue(e),b.getValue(t)),ae=e=>x.some(t=>I(t,e)),oe=e=>b.isDisabled(e),L=e=>!oe(w[e]),se=e=>b.getLabel(e),ce=e=>b.getGroup?.(e),le=()=>C.trim().length<b.minQueryLength,R=new Set,z=ve();o.setAttribute(`popover`,`manual`),o.toggleAttribute(`data-combo-popup`,!0),o.style.setProperty(`position-anchor`,h),p.style.setProperty(`anchor-name`,h),i.setAttribute(`role`,`combobox`),i.setAttribute(`aria-haspopup`,`listbox`),i.setAttribute(`autocomplete`,`off`),i.addEventListener(`keydown`,pe),i.addEventListener(`input`,Q),i.addEventListener(`click`,he),i.addEventListener(`blur`,ge),o.addEventListener(`pointerdown`,_e);function ue(e,t){return{getValue:e=>e,getLabel:e=>String(e),isDisabled:()=>!1,filter:(e,t)=>b.getLabel(e).toLocaleLowerCase().includes(t.trim().toLocaleLowerCase()),multiple:!1,editable:!0,disabled:!1,debounce:200,minQueryLength:0,...t,...a(e)}}function B(){i.readOnly=!b.editable,i.disabled=b.disabled,b.editable?i.setAttribute(`aria-autocomplete`,`list`):i.removeAttribute(`aria-autocomplete`),b.disabled&&K()}function V(t){let n=b.items;le()?(W(),w=[],T=-1,E=`none`):typeof n==`function`?(W(),k===C&&D!==`error`?q():t===`typing`?ie=setTimeout(()=>H(n),b.debounce):(t===`opening`&&(w=[]),H(n))):(w=e(C.trim()===``?n:n.filter(e=>b.filter(e,C)),b.getGroup),D=`ready`,q())}function H(t){A?.abort(),A=new AbortController;let{signal:n}=A,r=C;D=`loading`,clearTimeout(j),j=setTimeout(()=>{O=!0,$()},100),$(),new Promise(e=>e(t(r,{signal:n}))).then(t=>{n.aborted||(w=e(t,b.getGroup),k=r,U(`ready`),q(),$(),Y())},()=>{n.aborted||(w=[],k=null,U(`error`),$())})}function U(e){D=e,O=!1,clearTimeout(j)}function W(){clearTimeout(ie),D===`loading`&&(A?.abort(),U(`ready`))}function G(e){S||b.disabled||(S=!0,C=``,E=e,V(`opening`),$(),Y())}function K(){S&&(S=!1,C=``,T=-1,M=``,W(),$())}function q(){T=de(E),E=`none`}function de(e){let t=e=>n(w.length,L,-1,e);if(e===`none`)return-1;if(e===`first`)return t(1);let r=typeof e==`object`?e.item:x[0],i=r===void 0?-1:w.findIndex(e=>I(e,r));return i>=0&&L(i)?i:typeof e==`object`?-1:t(e===`selectedOrLast`?-1:1)}function J(e,t){e!==T&&(T=e,$(),t&&Y())}function Y(){cancelAnimationFrame(P),P=requestAnimationFrame(()=>{let e=T>=0?_(T):null;(e===null?null:o.querySelector(`[id="${e}"]`))?.scrollIntoView({block:`nearest`})})}function X(e){let t=w[e];if(t!==void 0&&L(e)){if(b.multiple)x=ae(t)?x.filter(e=>!I(e,t)):[...x,t],C!==``&&(i.value=``,C=``,E={item:t},V(`change`)),$(),Y(),b.onChange?.(x);else{let e=!(x.length===1&&I(x[0],t));x=[t],K(),Z(),e&&b.onChange?.(x)}}}function fe(e){x=x.filter(t=>!I(t,e)),$(),b.onChange?.(x)}function Z(){i.value=b.multiple||x[0]===void 0?``:b.getLabel(x[0])}function pe(e){if(b.disabled||e.isComposing)return;let{key:t}=e,r=()=>e.preventDefault();switch(t){case`ArrowDown`:case`ArrowUp`:r(),e.altKey?t===`ArrowDown`?G(`none`):K():S?J(n(w.length,L,T,t===`ArrowDown`?1:-1),!0):G(t===`ArrowDown`?`selected`:`selectedOrLast`);break;case`PageDown`:case`PageUp`:S&&(r(),J(n(w.length,L,T,t===`PageDown`?10:-10),!0));break;case`Home`:case`End`:b.editable||(r(),G(`none`),J(n(w.length,L,-1,t===`Home`?1:-1),!0));break;case`Enter`:S?(r(),T>=0?X(T):K()):b.editable||(r(),G(`selected`));break;case` `:b.editable||(r(),M===``?S&&T>=0?X(T):G(`selected`):me(t));break;case`Escape`:S?(r(),K()):b.editable&&i.value!==``&&(r(),i.value=``);break;case`Tab`:K();break;case`Backspace`:{let e=x.at(-1);b.multiple&&i.value===``&&e!==void 0&&(r(),fe(e));break}default:!b.editable&&t.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&(r(),me(t))}}function me(e){clearTimeout(N),M+=e,N=setTimeout(()=>M=``,500),G(`selected`);let t=/^(.)\1*$/su.test(M)?M[0]:M,n=r(w.map(e=>b.getLabel(e)),L,T,t);n>=0&&J(n,!0)}function Q(){b.editable&&!b.disabled&&(S=!0,C=i.value,E=`first`,V(`typing`),$())}function he(){b.disabled||(S?b.editable||K():G(`selected`))}function ge(){K(),b.editable&&(!b.multiple&&i.value.trim()===``&&x.length>0&&(x=[],$(),b.onChange?.(x)),Z())}function _e(e){e.preventDefault()}function ve(){let e=D===`loading`&&O,t=D===`error`;return Object.freeze({open:S&&(w.length>0||e||t||C.trim()!==``&&!le()),query:C,options:w,activeIndex:T,selected:x,loading:e,error:t,multiple:b.multiple,disabled:b.disabled,listboxId:g,optionId:_,isSelected:ae,isDisabled:oe,getLabel:se,getGroup:ce})}function $(){z=ve(),i.setAttribute(`aria-expanded`,String(z.open)),b.render?.(z,Se);for(let e of R)e(z);be(z.open),ye(),cancelAnimationFrame(F),F=requestAnimationFrame(ye)}function ye(){let e=e=>o.querySelector(`[id="${e}"]`),t=e(g),n=z.open&&T>=0?e(_(T)):null;u?(i.ariaControlsElements=t===null?null:[t],i.ariaActiveDescendantElement=n):(f(i,`aria-controls`,t?.id??null),f(i,`aria-activedescendant`,n?.id??null))}function be(e){if(!(`showPopover`in o)||!o.isConnected)return;let t=o.matches(`:popover-open`);e&&!t?(s(o),o.showPopover()):!e&&t&&o.hidePopover()}function xe(){b.disabled||(i.focus({preventScroll:!0}),G(`selected`))}let Se={get state(){return z},popupContainer:o,subscribe(e){return R.add(e),()=>{R.delete(e)}},open:xe,close:K,toggle(){S?K():xe()},highlight(e){(e<0||e<w.length&&L(e))&&J(e,!1)},pick:X,remove:fe,setSelected(e){x=[...e],Z(),$()},update(e){let t=b;b=ue(e,b),e.items!==void 0&&e.items!==t.items&&(k=null,W(),S?(E=T>=0?{item:w[T]}:`none`,V(`change`)):w=[]),B(),e.multiple!==void 0&&e.multiple!==t.multiple&&Z(),$()},destroy(){W(),clearTimeout(N),cancelAnimationFrame(P),cancelAnimationFrame(F),R.clear(),u&&(i.ariaControlsElements=null,i.ariaActiveDescendantElement=null),be(!1),i.removeEventListener(`keydown`,pe),i.removeEventListener(`input`,Q),i.removeEventListener(`click`,he),i.removeEventListener(`blur`,ge),o.removeEventListener(`pointerdown`,_e);for(let[e,t]of v)f(i,e,t);i.readOnly=y,ne(p,`anchor-name`),ne(o,`position-anchor`),o.removeAttribute(`popover`),o.removeAttribute(`data-combo-popup`)}};return B(),Z(),$(),Se}function ne(e,t){e.style.removeProperty(t),e.style.length===0&&e.removeAttribute(`style`)}function f(e,t,n){n===null?e.removeAttribute(t):e.setAttribute(t,n)}var re={loading:()=>`Loading…`,noMatches:()=>`No matches`,loadError:()=>`The options could not be loaded.`},p=`en-US`;function m(e){let t=h(e?.currentLocale()??`en-US`);return{locale:t,text:n=>e?.translate(`comboKit`,n,null,t)??re[n]()}}function h(e){try{return new Intl.Locale(e).toString()}catch{return p}}var g=`light-dark(#666, #bbb)`,_=i({backgroundColor:`light-dark(#fff, #111)`,borderColor:`light-dark(#b2b8be, #696a6c)`,borderRadius:`2px`,boxShadow:`0 4px 12px light-dark(rgb(0 0 0 / 15%), rgb(0 0 0 / 60%))`,fontFamily:`inherit`,fontSize:`0.875rem`,groupTextColor:g,maxHeight:`18rem`,optionActiveBackgroundColor:`light-dark(#f5f5f5, #1d1d1d)`,optionBorderRadius:`2px`,optionDisabledTextColor:`light-dark(#adb5bd, #5c5f66)`,optionSelectedBackgroundColor:`transparent`,optionSelectedFontWeight:`inherit`,optionSelectedTextColor:`inherit`,selectionMarkColor:`light-dark(#1a1a1a, #f0f0f0)`,selectionMarkIcon:`url("data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20viewBox%3D'0%200%2024%2024'%20fill%3D'none'%20stroke%3D'black'%20stroke-width%3D'2.5'%20stroke-linecap%3D'round'%20stroke-linejoin%3D'round'%3E%3Cpath%20d%3D'M5%2012l5%205l10%20-10'%2F%3E%3C%2Fsvg%3E")`,selectionMarkMultipleUnselectedColor:`transparent`,selectionMarkMultipleUnselectedIcon:`none`,selectionMarkMultipleUnselectedSecondaryColor:`transparent`,selectionMarkMultipleUnselectedSecondaryIcon:`none`,selectionMarkPosition:`start`,selectionMarkSecondaryColor:`transparent`,selectionMarkSecondaryIcon:`none`,statusTextColor:g,textColor:`light-dark(#111, #f5f5f5)`});function v(e={}){return{..._,...a(e)}}var y=i({start:{order:`-1`,display:`block`},end:{order:`1`,display:`block`},none:{order:`0`,display:`none`}}),b=new Map;function x(e){let t=JSON.stringify(e),n=b.get(t);if(n===void 0){let r=b.size+1,i=new CSSStyleSheet;i.replaceSync(S(e,r)),n={sheet:i,number:r},b.set(t,n)}return n}function S(e,t){let n=C(e);return`.combo-popup[data-theme='${t}'] {${w.replace(/var\(--param-([a-z-]+)\)/g,(e,t)=>{let r=t.replace(/-([a-z])/g,(e,t)=>t.toUpperCase());return n[r]??``})}}`}function C(e){let t=e.selectionMarkMultiplePosition??e.selectionMarkPosition,n=e.selectionMarkMultipleIcon??e.selectionMarkIcon,r=e.selectionMarkMultipleSecondaryIcon??e.selectionMarkSecondaryIcon,i=e=>e===`none`?`none`:`block`;return{...e,optionSelectedActiveBackgroundColor:e.optionSelectedActiveBackgroundColor??e.optionActiveBackgroundColor,selectionMarkOrder:y[e.selectionMarkPosition].order,selectionMarkDisplay:y[e.selectionMarkPosition].display,selectionMarkLayerDisplay:i(e.selectionMarkIcon),selectionMarkSecondaryLayerDisplay:i(e.selectionMarkSecondaryIcon),selectionMarkMultipleOrder:y[t].order,selectionMarkMultipleDisplay:y[t].display,selectionMarkMultipleIcon:n,selectionMarkMultipleColor:e.selectionMarkMultipleColor??e.selectionMarkColor,selectionMarkMultipleLayerDisplay:i(n),selectionMarkMultipleSecondaryIcon:r,selectionMarkMultipleSecondaryColor:e.selectionMarkMultipleSecondaryColor??e.selectionMarkSecondaryColor,selectionMarkMultipleSecondaryLayerDisplay:i(r),selectionMarkMultipleUnselectedLayerDisplay:i(e.selectionMarkMultipleUnselectedIcon),selectionMarkMultipleUnselectedSecondaryLayerDisplay:i(e.selectionMarkMultipleUnselectedSecondaryIcon)}}var w=`
  max-height: min(var(--param-max-height), 100%);
  margin-block: 4px;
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

  & .combo-popup__listbox[hidden],
  & .combo-popup__status[hidden] {
    display: none;
  }

  & .combo-popup__group-label {
    padding: 0.5em 0.5em 0.125em;
    color: var(--param-group-text-color);
    font-size: 0.85em;
    font-weight: 600;
  }

  & .combo-popup__option {
    display: flex;
    align-items: center;
    gap: 0.375em;
    padding: 0.25em 0.5em;
    border-radius: var(--param-option-border-radius);
    cursor: pointer;
    user-select: none;

    &[data-active] {
      background-color: var(--param-option-active-background-color);
    }

    &[aria-selected='true'] {
      background-color: var(--param-option-selected-background-color);
      color: var(--param-option-selected-text-color);
      font-weight: var(--param-option-selected-font-weight);
    }

    &[aria-selected='true'][data-active] {
      background-color: var(--param-option-selected-active-background-color);
    }

    &[aria-disabled='true'] {
      color: var(--param-option-disabled-text-color);
      cursor: default;
    }
  }

  & .combo-popup__option-content {
    flex: 1 1 auto;
    min-width: 0;
  }

  & .combo-popup__selection-mark {
    position: relative;
    flex: none;
    width: 1em;
    height: 1em;

    &::before,
    &::after {
      content: '';
      position: absolute;
      inset: 0;
      mask-position: center;
      mask-size: contain;
      mask-repeat: no-repeat;
    }
  }

  & .combo-popup__listbox[aria-multiselectable='false'] .combo-popup__selection-mark {
    order: var(--param-selection-mark-order);
    display: var(--param-selection-mark-display);
  }

  & .combo-popup__listbox[aria-multiselectable='false'] [aria-selected='false'] > .combo-popup__selection-mark {
    visibility: hidden;
  }

  & .combo-popup__listbox[aria-multiselectable='false'] [aria-selected='true'] > .combo-popup__selection-mark {
    &::before {
      display: var(--param-selection-mark-secondary-layer-display);
      mask-image: var(--param-selection-mark-secondary-icon);
      background-color: var(--param-selection-mark-secondary-color);
    }

    &::after {
      display: var(--param-selection-mark-layer-display);
      mask-image: var(--param-selection-mark-icon);
      background-color: var(--param-selection-mark-color);
    }
  }

  & .combo-popup__listbox[aria-multiselectable='true'] .combo-popup__selection-mark {
    order: var(--param-selection-mark-multiple-order);
    display: var(--param-selection-mark-multiple-display);
  }

  & .combo-popup__listbox[aria-multiselectable='true'] [aria-selected='true'] > .combo-popup__selection-mark {
    &::before {
      display: var(--param-selection-mark-multiple-secondary-layer-display);
      mask-image: var(--param-selection-mark-multiple-secondary-icon);
      background-color: var(--param-selection-mark-multiple-secondary-color);
    }

    &::after {
      display: var(--param-selection-mark-multiple-layer-display);
      mask-image: var(--param-selection-mark-multiple-icon);
      background-color: var(--param-selection-mark-multiple-color);
    }
  }

  & .combo-popup__listbox[aria-multiselectable='true'] [aria-selected='false'] > .combo-popup__selection-mark {
    &::before {
      display: var(--param-selection-mark-multiple-unselected-secondary-layer-display);
      mask-image: var(--param-selection-mark-multiple-unselected-secondary-icon);
      background-color: var(--param-selection-mark-multiple-unselected-secondary-color);
    }

    &::after {
      display: var(--param-selection-mark-multiple-unselected-layer-display);
      mask-image: var(--param-selection-mark-multiple-unselected-icon);
      background-color: var(--param-selection-mark-multiple-unselected-color);
    }
  }

  & .combo-popup__status {
    padding: 0.375em 0.5em;
    color: var(--param-status-text-color);
  }
`;function T(e={}){let{sheet:t,number:n}=x(e.theme??_);return(r,i)=>{let a=i.popupContainer;c(a,t),a.classList.add(`combo-popup`),a.dataset.theme=String(n);let o=E(r,i,e),s=a.querySelector(`:scope > .combo-popup__listbox`),l=a.querySelector(`:scope > .combo-popup__status`);s===null||l===null?a.replaceChildren(o,D(O(`div`,`combo-popup__status`,{role:`status`}),r,e)):(s.replaceWith(o),D(l,r,e))}}function E(e,t,n){let r=O(`div`,`combo-popup__listbox`,{id:e.listboxId,role:`listbox`,"aria-multiselectable":String(e.multiple)}),i=r,a;return e.options.forEach((o,s)=>{let c=e.getGroup(o);if((s===0||c!==a)&&(a=c,i=r,c!==void 0)){let t=`${e.listboxId}-group-${s}`,n=O(`div`,`combo-popup__group-label`,{id:t});n.textContent=c,i=O(`div`,`combo-popup__group`,{role:`group`,"aria-labelledby":t}),i.append(n),r.append(i)}let l=O(`div`,`combo-popup__option`,{id:e.optionId(s),role:`option`,"aria-selected":String(e.isSelected(o))}),u=O(`span`,`combo-popup__selection-mark`,{"aria-hidden":`true`}),d=O(`span`,`combo-popup__option-content`,{});d.append(n.renderOption?.(o)??e.getLabel(o)),l.toggleAttribute(`data-active`,s===e.activeIndex),e.isDisabled(o)&&l.setAttribute(`aria-disabled`,`true`),l.append(u,d),l.addEventListener(`pointermove`,()=>t.highlight(s)),l.addEventListener(`click`,()=>t.pick(s)),i.append(l)}),r.hidden=e.options.length===0,r}function D(e,t,n){let{text:r}=m(n.i18n),i=t.error?r(`loadError`):t.loading&&t.options.length===0?r(`loading`):t.options.length===0&&t.query.trim()!==``?r(`noMatches`):``;return e.textContent!==i&&(e.textContent=i),e.hidden=i===``,e}function O(e,t,n){let r=document.createElement(e);r.className=t;for(let[e,t]of Object.entries(n))r.setAttribute(e,t);return r}export{i,v as n,te as r,T as t};