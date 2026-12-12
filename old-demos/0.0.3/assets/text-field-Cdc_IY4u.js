import{i as e,s as t}from"./client-Ba5nQOjt.js";import{n,t as r}from"./main-DU40528t.js";import{n as i,r as a,t as o}from"./main-OLms52pO.js";function s(e){if(typeof e==`object`&&e){for(let t of Object.values(e))s(t);Object.freeze(e)}return e}var c=(e,t)=>`var(--ui-${e}, ${t})`,l=s({textColor:c(`color-text`,`CanvasText`),mutedTextColor:c(`color-muted`,`light-dark(#666, #bbb)`),backgroundColor:c(`color-background`,`Canvas`),fieldBackgroundColor:c(`color-field`,`light-dark(#fff, #111)`),fieldTextColor:c(`color-field-text`,`light-dark(#111, #f5f5f5)`),borderColor:c(`color-border`,`light-dark(#b2b8be, #696a6c)`),dividerColor:c(`color-divider`,`light-dark(#dee2e6, #424242)`),hoverBackgroundColor:c(`color-hover`,`light-dark(#f5f5f5, #1d1d1d)`),activeBackgroundColor:c(`color-active`,`light-dark(#e9ecef, #262626)`),highlightBackgroundColor:c(`color-subtle`,`light-dark(#f7f7f7, #1a1a1a)`),accentColor:c(`color-accent`,`light-dark(#1a1a1a, #f0f0f0)`),accentTextColor:c(`color-on-accent`,`light-dark(#fff, #111)`),dangerColor:c(`color-danger`,`light-dark(#b3141f, #ff6b63)`),borderRadius:c(`radius-sm`,`2px`),buttonBorderRadius:c(`radius-md`,`5px`),popupBorderRadius:c(`radius-lg`,`6px`),popupBoxShadow:c(`shadow-md`,`0 4px 12px light-dark(rgb(0 0 0 / 15%), rgb(0 0 0 / 60%))`),fontSize:c(`font-size-sm`,`0.875rem`),smallFontSize:c(`font-size-xs`,`0.75rem`),largeFontSize:c(`font-size-md`,`1rem`)});function u(e={}){let t={...l};for(let[n,r]of Object.entries(e))r!==void 0&&(t[n]=r);return t}var d=Symbol(`forms`),f=Symbol(`askFormsConfig`),p=class extends Event{context;contextTarget;callback;subscribe=!0;constructor(e,t,n){super(`context-request`,{bubbles:!0,composed:!0}),this.context=e,this.contextTarget=t,this.callback=n}},m=class extends Event{context;contextTarget;constructor(e,t){super(`context-provider`,{bubbles:!0,composed:!0}),this.context=e,this.contextTarget=t}};function h(e,t){let n,r=()=>{e.dispatchEvent(new p(d,e,(e,r)=>{n=r,t(e)}))};if(r(),n!==void 0)return n;t({});let i=e=>{e instanceof m&&e.context===d&&(r(),n!==void 0&&document.removeEventListener(`context-provider`,i))};return document.addEventListener(`context-provider`,i),()=>{document.removeEventListener(`context-provider`,i),n?.()}}function g(e){e.dispatchEvent(new m(d,e))}var _=class{#e;#t;#n=l;#r;#i;#a;constructor(e){this.#e=e}get i18n(){return this.#t}get theme(){return this.#n}connect(e){this.#o(e),this.#a=this.#t?.onChange?.(()=>this.#e.texts()),this.#r=e}disconnect(){this.#r=void 0,this.#i?.(),this.#i=void 0,this.#a?.(),this.#a=void 0}ask(){this.#r!==void 0&&(this.#i?.(),this.#o(this.#r))}#o(e){this.#i=h(e,e=>{let t=e.i18n,n=e.theme??l;(t!==this.#t||n!==this.#n)&&(t!==this.#t&&this.#r!==void 0&&(this.#a?.(),this.#a=t?.onChange?.(()=>this.#e.texts())),this.#t=t,this.#n=n,this.#e.config())})}};function v(e,t,n){return t.includes(e)?e:n}function y(e,t,n){if(!t.includes(e))throw RangeError(`Invalid ${n}: ${String(e)} (one of ${t.join(`, `)})`);return e}var ee=new WeakMap;function b(e,t){let n=ee.get(t);n===void 0&&(n=new Map,ee.set(t,n));let r=n.get(e);return r===void 0&&(r=new CSSStyleSheet,r.replaceSync(e.replaceAll(/var\(--param-([a-z-]+)\)/g,(e,n)=>{let r=n.replaceAll(/-([a-z])/g,(e,t)=>t.toUpperCase());if(!(r in t))throw Error(`Unknown theme value: --param-${n}`);return t[r]})),n.set(e,r)),r}var te=`
  :host {
    display: inline-flex;
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none;
  }

  .button {
    flex: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5em;
    /* In em: the size sets only the text size, the padding follows it (6px and 14px at the medium size). */
    padding: 0.43em 1em;
    border: 1px solid var(--param-border-color);
    border-radius: var(--param-button-border-radius);
    background-color: var(--param-field-background-color);
    color: var(--param-field-text-color);
    font: inherit;
    font-size: var(--param-font-size);
    cursor: pointer;

    &:hover:not(:disabled) {
      background-color: var(--param-hover-background-color);
    }

    &:active:not(:disabled) {
      background-color: var(--param-active-background-color);
    }

    &:disabled {
      opacity: 0.5;
      cursor: default;
    }

    &:focus-visible {
      outline: 2px solid var(--param-accent-color);
      outline-offset: 2px;
    }
  }

  :host([size='small']) .button {
    font-size: var(--param-small-font-size);
  }

  :host([size='large']) .button {
    font-size: var(--param-large-font-size);
  }

  /* The main action: filled in the accent; hovered and pressed a step towards the background. */
  :host([variant='primary']) .button {
    border-color: var(--param-accent-color);
    background-color: var(--param-accent-color);
    color: var(--param-accent-text-color);

    &:hover:not(:disabled) {
      background-color: color-mix(in srgb, var(--param-accent-color) 85%, var(--param-background-color));
    }

    &:active:not(:disabled) {
      background-color: color-mix(in srgb, var(--param-accent-color) 72%, var(--param-background-color));
    }
  }

  /* A destructive main action: filled in the danger color, its ring too (an accent ring next to red looks foreign). */
  :host([variant='danger']) .button {
    border-color: var(--param-danger-color);
    background-color: var(--param-danger-color);
    color: var(--param-accent-text-color);

    &:hover:not(:disabled) {
      background-color: color-mix(in srgb, var(--param-danger-color) 85%, var(--param-background-color));
    }

    &:active:not(:disabled) {
      background-color: color-mix(in srgb, var(--param-danger-color) 72%, var(--param-background-color));
    }

    &:focus-visible {
      outline-color: var(--param-danger-color);
    }
  }

  /* A quiet action: no background and no border (transparent, so it is as large as the others) until hovered. */
  :host([variant='subtle']) .button {
    border-color: transparent;
    background-color: transparent;

    /* Again: the rule above is as specific as the base's hover, and comes later. */
    &:hover:not(:disabled) {
      background-color: var(--param-hover-background-color);
    }

    &:active:not(:disabled) {
      background-color: var(--param-active-background-color);
    }
  }

  /* Like a link: the text's color, no padding, background or border; hovered, the accent and a stroke around the
     letters (bold without widening); pressed, a darker accent (towards the text's color). Its ring further out, as it
     has no padding. */
  :host([variant='link']) .button {
    padding: 0;
    border-color: transparent;
    border-radius: 0;
    color: var(--param-text-color);

    &,
    &:hover:not(:disabled),
    &:active:not(:disabled) {
      background-color: transparent;
    }

    &:hover:not(:disabled) {
      color: var(--param-accent-color);
      -webkit-text-stroke: 0.04em currentColor;
    }

    &:active:not(:disabled) {
      color: color-mix(in srgb, var(--param-accent-color) 80%, var(--param-text-color));
    }

    &:focus-visible {
      outline-offset: 4px;
    }
  }
`;function ne(e){return b(te,e)}var re=`
  .chevron {
    display: inline-grid;
    margin-inline-end: -0.25em;

    & svg {
      width: 1em;
      height: 1em;
      transition: rotate 0.15s;
    }
  }

  .button[aria-expanded='true'] .chevron svg {
    rotate: 180deg;
  }

  @media (prefers-reduced-motion: reduce) {
    .chevron svg {
      transition: none;
    }
  }
`;function ie(e){return b(te+re,e)}var ae=s([`submit`,`reset`,`button`]),oe=s([`secondary`,`primary`,`danger`,`subtle`,`link`]),se=s([`small`,`medium`,`large`]),ce=class extends HTMLElement{static formAssociated=!0;static observedAttributes=[`disabled`];#e;#t;#n;#r=!1;constructor(){super(),this.#n=new _({config:()=>this.#i(),texts:()=>{}}),this.#e=this.attachInternals();let e=this.attachShadow({mode:`open`,delegatesFocus:!0});e.adoptedStyleSheets=[ne(this.#n.theme)],this.#t=document.createElement(`button`),this.#t.className=`button`,this.#t.setAttribute(`part`,`button`),this.#t.type=`button`,this.#t.append(document.createElement(`slot`)),e.append(this.#t),this.addEventListener(`click`,e=>{this.#o()?(e.preventDefault(),e.stopImmediatePropagation()):setTimeout(()=>{e.defaultPrevented||this.#a()})},{capture:!0})}get type(){return v(this.getAttribute(`type`),ae,`submit`)}set type(e){this.setAttribute(`type`,y(e,ae,`type`))}get variant(){return v(this.getAttribute(`variant`),oe,`secondary`)}set variant(e){this.setAttribute(`variant`,y(e,oe,`variant`))}get size(){return v(this.getAttribute(`size`),se,`medium`)}set size(e){this.setAttribute(`size`,y(e,se,`size`))}get disabled(){return this.hasAttribute(`disabled`)}set disabled(e){this.toggleAttribute(`disabled`,!!e)}get form(){return this.#e.form}get labels(){return this.#e.labels}connectedCallback(){this.#n.connect(this)}disconnectedCallback(){this.#n.disconnect()}[f](){this.#n.ask()}attributeChangedCallback(){this.#s()}formDisabledCallback(e){this.#r=e,this.#s()}#i(){this.shadowRoot.adoptedStyleSheets=[ne(this.#n.theme)]}#a(){let e=this.#e.form;this.type===`submit`?e?.requestSubmit():this.type===`reset`&&e?.reset()}#o(){return this.disabled||this.#r}#s(){this.#t.disabled=this.#o()}},x=(e,t)=>new Intl.NumberFormat(t).format(e),le={valueMissing:e=>`Please fill in this field.`,valueMissingCheckbox:e=>`Please check this box.`,valueMissingSwitch:e=>`Please turn this on.`,typeMismatchEmail:e=>`Please enter an email address.`,valueMissingOption:e=>`Please choose an option.`,tooShort:({count:e},t)=>`Please enter at least ${x(e,t)} ${e===1?`character`:`characters`}.`,tooLong:({count:e},t)=>`Please enter at most ${x(e,t)} ${e===1?`character`:`characters`}.`,badInput:e=>`Please enter a number.`,rangeUnderflow:({min:e},t)=>`The value must be at least ${x(e,t)}.`,rangeOverflow:({max:e},t)=>`The value must be at most ${x(e,t)}.`,clearValue:e=>`Clear`,stepDown:e=>`Decrease`,stepUp:e=>`Increase`,showPassword:e=>`Show password`,chipRemove:({label:e})=>`Remove ${e}`},ue=`en-US`;function S(e){let t=de(e?.currentLocale()??`en-US`);return(n,r)=>{let i=le[n];return e?.translate(`forms`,n,r,t)??i(r,t)}}function de(e){try{return new Intl.Locale(e).toString()}catch{return ue}}var C=`
  :host {
    display: inline-flex;
    flex-direction: column;
    gap: 0.25rem;
    vertical-align: top;
    color: var(--param-text-color);
  }

  :host([hidden]),
  [hidden] {
    display: none;
  }

  .label {
    font-size: var(--param-font-size);
    font-weight: 600;
  }

  .required-mark {
    margin-inline-start: 0.25em;
    color: var(--param-danger-color);
  }

  .description {
    color: var(--param-muted-text-color);
    font-size: var(--param-small-font-size);
  }

  .error {
    color: var(--param-danger-color);
    font-size: var(--param-small-font-size);
  }
`,w=class{label;description;error;#e;#t;constructor(){this.label=k(`label`,{class:`label`,part:`label`,for:`control`}),this.#e=k(`span`,{}),this.#t=k(`span`,{class:`required-mark`,"aria-hidden":`true`}),this.#t.textContent=`*`,this.label.append(this.#e,this.#t),this.description=k(`div`,{class:`description`,part:`description`,id:`description`}),this.error=k(`div`,{class:`error`,part:`error`,id:`error`})}render(e){this.#e.textContent=e.label,this.label.hidden=e.label===``,this.#t.hidden=!e.required,this.description.textContent=e.description,this.description.hidden=e.description===``,this.error.textContent=e.message,this.error.hidden=e.message===``}describedBy(){let e=[this.description.hidden?``:`description`,this.error.hidden?``:`error`].filter(Boolean);return e.length===0?null:e.join(` `)}},T=class{#e;#t=!1;#n=!1;constructor(e){this.#e=e}edit(){this.#t=!0}blur(){return!this.#t||this.#n?!1:(this.#n=!0,!0)}report(){this.#n=!0}reset(){this.#t=!1,this.#n=!1}marked(e){return e===void 0?!1:e.shown===!0||this.#r(e)&&(this.#t||this.#n)}message(e){return e===void 0?``:e.shown===!0||this.#r(e)&&this.#n?e.message:``}#r(e){return!this.#e()||e.flags.badInput===!0}},E=!1;function D(e){E||(E=!0,queueMicrotask(()=>{E=!1}),e.focus())}function O(e,t,n){e.getAttribute(t)!==n&&(n===null?e.removeAttribute(t):e.setAttribute(t,n))}function k(e,t){let n=document.createElement(e);for(let[e,r]of Object.entries(t))n.setAttribute(e,r);return n}var fe=`
  .options {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;

    &[data-orientation='horizontal'] {
      flex-direction: row;
      flex-wrap: wrap;
      column-gap: 1.25rem;
    }
  }

  .option {
    display: grid;
    grid-template-columns: auto 1fr;
    column-gap: 0.5rem;
    align-items: start;
    font-size: var(--param-font-size);
    line-height: 1.25rem;
    cursor: pointer;

    &:has(> :disabled) {
      color: var(--param-muted-text-color);
      cursor: default;
    }
  }

  .option-text {
    display: flex;
    flex-direction: column;
  }

  .option-description {
    color: var(--param-muted-text-color);
    font-size: var(--param-small-font-size);
    line-height: 1.3;
  }

  /* Indented to the labels, under the boxes' column. */
  .indented {
    margin-inline-start: 1.5rem;
  }

  .checkbox,
  .radio {
    box-sizing: border-box;
    flex: none;
    width: 1rem;
    height: 1rem;
    margin: 0.125rem 0 0;
    border: 1px solid var(--param-border-color);
    background-color: var(--param-field-background-color);
    appearance: none;
    cursor: pointer;

    &:hover {
      background-color: var(--param-hover-background-color);
    }

    &:focus-visible {
      outline: 2px solid var(--param-accent-color);
      outline-offset: 2px;
    }

    &:disabled {
      opacity: 0.5;
      cursor: default;
    }

    &[aria-invalid='true'] {
      border-color: var(--param-danger-color);
    }
  }

  .checkbox {
    display: inline-grid;
    place-content: center;
    border-radius: 3px;

    &::before {
      content: '';
      width: 0.75rem;
      height: 0.75rem;
      background-color: var(--param-accent-text-color);
      mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12l5 5l10 -10'/%3E%3C/svg%3E")
        center / contain no-repeat;
      visibility: hidden;
    }

    &:checked {
      border-color: var(--param-accent-color);
      background-color: var(--param-accent-color);

      &::before {
        visibility: visible;
      }
    }
  }

  .radio {
    border-radius: 50%;

    &:checked {
      border-color: var(--param-accent-color);
      /* The dot: 0.375rem wide, with a 1px soft edge. */
      background: radial-gradient(circle, var(--param-accent-text-color) 0.1875rem, transparent calc(0.1875rem + 1px))
        var(--param-accent-color);
    }
  }

  /* The switch: a track with a thumb, the thumb at the end and the track in the accent color when on. */
  .switch {
    box-sizing: border-box;
    flex: none;
    display: inline-flex;
    align-items: center;
    width: 1.75rem;
    height: 1rem;
    margin: 0.125rem 0 0;
    padding: 1px;
    border: 1px solid var(--param-border-color);
    border-radius: 999px;
    background-color: var(--param-hover-background-color);
    appearance: none;
    cursor: pointer;
    transition: background-color 0.15s, border-color 0.15s;

    &::before {
      content: '';
      width: 0.625rem;
      height: 0.625rem;
      border-radius: 50%;
      background-color: var(--param-muted-text-color);
      transition: translate 0.15s, background-color 0.15s;
    }

    &:checked {
      border-color: var(--param-accent-color);
      background-color: var(--param-accent-color);

      &::before {
        background-color: var(--param-accent-text-color);
        translate: 0.75rem;
      }
    }

    &:dir(rtl):checked::before {
      translate: -0.75rem;
    }

    &:focus-visible {
      outline: 2px solid var(--param-accent-color);
      outline-offset: 2px;
    }

    &:disabled {
      opacity: 0.5;
      cursor: default;
    }

    &[aria-invalid='true'] {
      border-color: var(--param-danger-color);
    }

    @media (prefers-reduced-motion: reduce) {
      &,
      &::before {
        transition: none;
      }
    }
  }

  /* The message under the switch's label: the track is wider than a box. */
  .option:has(.switch) ~ .indented {
    margin-inline-start: 2.25rem;
  }
`;function A(e){return b(C+fe,e)}var pe=[`error`,`checked`,`label`,`description`,`required`,`disabled`],me=class extends HTMLElement{static formAssociated=!0;static observedAttributes=pe;#e;#t;#n=new T(()=>this.#e.form?.noValidate===!0);#r;#i;#a;#o;#s;#c;#l=!1;#u=!1;#d=``;#f=!1;#p=!1;constructor(e){super(),this.#r=e,this.#t=new _({config:()=>this.#h(),texts:()=>this.#g()});let t=this.#t.theme;this.#e=this.attachInternals();let n=this.attachShadow({mode:`open`,delegatesFocus:!0});n.adoptedStyleSheets=[A(t)];let r=j(`label`,`option`),i=j(`span`,`option-text`),a=j(`span`,`option-label`);r.setAttribute(`part`,`label`),this.#i=j(`input`,e),this.#i.type=`checkbox`,e===`switch`&&this.#i.setAttribute(`role`,`switch`),this.#i.id=`control`,this.#i.setAttribute(`part`,`input`),this.#a=j(`span`,``),this.#o=j(`span`,`required-mark`),this.#o.textContent=`*`,this.#o.setAttribute(`aria-hidden`,`true`),this.#s=j(`span`,`option-description`),this.#s.id=`description`,this.#s.setAttribute(`part`,`description`),this.#c=j(`div`,`error indented`),this.#c.id=`error`,this.#c.setAttribute(`part`,`error`),a.append(this.#a,this.#o),i.append(a,this.#s),r.append(this.#i,i),n.append(r,this.#c),this.#i.addEventListener(`change`,()=>{this.#l=this.#i.checked,this.#u=!0,this.#n.edit(),this.#y(),this.dispatchEvent(new Event(`change`,{bubbles:!0}))}),this.#i.addEventListener(`blur`,()=>{this.#n.blur()&&this.#y()}),this.addEventListener(`invalid`,e=>{this.#p||(e.preventDefault(),this.#n.report(),this.#y(),D(this.#i))})}get checked(){return this.#l}set checked(e){this.#l=!!e,this.#u=!0,this.#y()}get defaultChecked(){return this.hasAttribute(`checked`)}set defaultChecked(e){this.toggleAttribute(`checked`,!!e)}get value(){return this.getAttribute(`value`)??`on`}set value(e){this.setAttribute(`value`,e),this.#y()}get name(){return this.getAttribute(`name`)??``}set name(e){this.setAttribute(`name`,e)}get label(){return this.getAttribute(`label`)??``}set label(e){this.setAttribute(`label`,e)}get error(){return this.getAttribute(`error`)??``}set error(e){this.setAttribute(`error`,e)}get description(){return this.getAttribute(`description`)??``}set description(e){this.setAttribute(`description`,e)}get required(){return this.hasAttribute(`required`)}set required(e){this.toggleAttribute(`required`,!!e)}get disabled(){return this.hasAttribute(`disabled`)}set disabled(e){this.toggleAttribute(`disabled`,!!e)}get form(){return this.#e.form}get labels(){return this.#e.labels}get validity(){return this.#e.validity}get validationMessage(){return this.#v()?.message??``}get willValidate(){return this.#e.willValidate}checkValidity(){this.#p=!0;try{return this.#e.checkValidity()}finally{this.#p=!1}}reportValidity(){return this.#e.reportValidity()}setCustomValidity(e){this.#d=String(e),this.#y()}connectedCallback(){this.#t.connect(this),this.#y()}disconnectedCallback(){this.#t.disconnect()}[f](){this.#t.ask()}get#m(){return this.#t.i18n}#h(){this.shadowRoot.adoptedStyleSheets=[A(this.#t.theme)],this.#y()}#g(){this.#y()}attributeChangedCallback(e){e===`checked`&&!this.#u&&(this.#l=this.defaultChecked),this.#y()}formResetCallback(){this.#l=this.defaultChecked,this.#u=!1,this.#n.reset(),this.#y()}formDisabledCallback(e){this.#f=e,this.#y()}#_(){return this.disabled||this.#f}#v(){if(!this.#_()){if(this.error!==``)return{flags:{customError:!0},message:this.error,shown:!0};if(this.#d!==``)return{flags:{customError:!0},message:this.#d};if(this.required&&!this.#l){let e=this.#r===`switch`?`valueMissingSwitch`:`valueMissingCheckbox`;return{flags:{valueMissing:!0},message:S(this.#m)(e,null)}}}}#y(){let e=this.#v(),t=this.#n.message(e);this.#a.textContent=this.label,this.#o.hidden=!this.required,this.#s.textContent=this.description,this.#s.hidden=this.description===``,this.#c.textContent=t,this.#c.hidden=t===``,this.#i.checked=this.#l,this.#i.disabled=this.#_(),O(this.#i,`aria-invalid`,this.#n.marked(e)?`true`:null),O(this.#i,`aria-describedby`,he(this.#s,this.#c)),this.#e.setFormValue(this.#l?this.value:null),this.#e.setValidity(e?.flags??{},e?.message,this.#i)}};function he(...e){let t=e.filter(e=>!e.hidden).map(e=>e.id);return t.length===0?null:t.join(` `)}function j(e,t){let n=document.createElement(e);return t!==``&&(n.className=t),n}var ge=class extends me{constructor(){super(`checkbox`)}},M=Symbol(`group`),_e=[`error`,`name`,`label`,`description`,`required`,`disabled`,`orientation`],ve=s([`vertical`,`horizontal`]),ye=class extends HTMLElement{static formAssociated=!0;static observedAttributes=_e;#e;#t;#n;#r=new w;#i=new T(()=>this.#e.form?.noValidate===!0);#a;#o=[];#s=[];#c=[];#l=[];#u=``;#d=!1;#f=!1;[M]={values:()=>this.#c,setValues:e=>{let t=[...new Set(e.map(String))];this.#c=this.#n===`radio`?t.slice(0,1):t,this.#l=this.#c,this.#y()}};constructor(e){super(),this.#t=new _({config:()=>this.#m(),texts:()=>this.#h()});let t=this.#t.theme;this.#n=e,this.#e=this.attachInternals();let n=this.attachShadow({mode:`open`,delegatesFocus:!0});n.adoptedStyleSheets=[A(t)],this.#r.label.removeAttribute(`for`),this.#r.label.querySelector(`span`).id=`label-text`,this.#a=N(`div`,`options`),this.#a.setAttribute(`part`,`options`),this.#a.setAttribute(`role`,e===`radio`?`radiogroup`:`group`),this.#a.setAttribute(`aria-labelledby`,`label-text`),n.append(this.#r.label,this.#r.description,this.#a,this.#r.error),this.#a.addEventListener(`change`,e=>{e.stopPropagation(),this.#c=this.#s.filter(e=>e.checked).map(e=>e.value),this.#i.edit(),this.#y(),this.dispatchEvent(new Event(`change`,{bubbles:!0}))}),n.addEventListener(`focusout`,e=>{!n.contains(e.relatedTarget)&&this.#i.blur()&&this.#y()}),this.addEventListener(`invalid`,e=>{if(this.#f)return;e.preventDefault(),this.#i.report(),this.#y();let t=this.#s.find(e=>!e.disabled);t!==void 0&&D(t)})}get options(){return this.#o}set options(e){this.#o=[...e],this.#s=this.#o.map(e=>this.#g(e)),this.#a.replaceChildren(...this.#s.map(e=>e.parentElement)),this.#y()}get selectedOptions(){return this.#o.filter(e=>this.#c.includes(e.value))}get orientation(){let e=this.getAttribute(`orientation`);return ve.includes(e)?e:`vertical`}set orientation(e){if(!ve.includes(e))throw RangeError(`Invalid orientation: ${String(e)} (vertical or horizontal)`);this.setAttribute(`orientation`,e)}get name(){return this.getAttribute(`name`)??``}set name(e){this.setAttribute(`name`,e)}get label(){return this.getAttribute(`label`)??``}set label(e){this.setAttribute(`label`,e)}get error(){return this.getAttribute(`error`)??``}set error(e){this.setAttribute(`error`,e)}get description(){return this.getAttribute(`description`)??``}set description(e){this.setAttribute(`description`,e)}get required(){return this.hasAttribute(`required`)}set required(e){this.toggleAttribute(`required`,!!e)}get disabled(){return this.hasAttribute(`disabled`)}set disabled(e){this.toggleAttribute(`disabled`,!!e)}get form(){return this.#e.form}get labels(){return this.#e.labels}get validity(){return this.#e.validity}get validationMessage(){return this.#v()?.message??``}get willValidate(){return this.#e.willValidate}checkValidity(){this.#f=!0;try{return this.#e.checkValidity()}finally{this.#f=!1}}reportValidity(){return this.#e.reportValidity()}setCustomValidity(e){this.#u=String(e),this.#y()}connectedCallback(){this.#t.connect(this),this.#y()}disconnectedCallback(){this.#t.disconnect()}[f](){this.#t.ask()}get#p(){return this.#t.i18n}#m(){this.shadowRoot.adoptedStyleSheets=[A(this.#t.theme)],this.#y()}#h(){this.#y()}attributeChangedCallback(){this.#y()}formResetCallback(){this.#c=this.#l,this.#i.reset(),this.#y()}formDisabledCallback(e){this.#d=e,this.#y()}#g(e){let t=N(`label`,`option`),n=N(`input`,this.#n),r=N(`span`,`option-text`),i=N(`span`,`option-label`);if(t.setAttribute(`part`,`option`),n.type=this.#n,n.name=`group`,n.value=e.value,i.textContent=e.label,r.append(i),e.description!==void 0&&e.description!==``){let t=N(`span`,`option-description`);t.textContent=e.description,r.append(t)}return t.append(n,r),n}#_(){return this.disabled||this.#d}#v(){if(!this.#_()){if(this.error!==``)return{flags:{customError:!0},message:this.error,shown:!0};if(this.#u!==``)return{flags:{customError:!0},message:this.#u};if(this.required&&this.#c.length===0)return{flags:{valueMissing:!0},message:S(this.#p)(`valueMissingOption`,null)}}}#y(){let e=this.#v(),t=this.#_();this.#r.render({label:this.label,description:this.description,required:this.required,message:this.#i.message(e)});for(let[e,n]of this.#s.entries())n.checked=this.#c.includes(n.value),n.disabled=t||this.#o[e]?.disabled===!0;this.#a.dataset.orientation=this.orientation,O(this.#a,`aria-required`,this.required?`true`:null),O(this.#a,`aria-invalid`,this.#i.marked(e)?`true`:null),O(this.#a,`aria-describedby`,this.#r.describedBy());for(let t of this.#s)O(t,`aria-invalid`,this.#i.marked(e)?`true`:null);this.#e.setFormValue(this.#b()),this.#e.setValidity(e?.flags??{},e?.message,this.#s[0]??this.#a)}#b(){if(this.name===``)return null;let e=new FormData;for(let t of this.#c)e.append(this.name,t);return e}};function N(e,t){let n=document.createElement(e);return t!==``&&(n.className=t),n}var be=class extends ye{constructor(){super(`checkbox`)}get values(){return this[M].values()}set values(e){this[M].setValues(e)}},xe=class extends ye{constructor(){super(`radio`)}get value(){return this[M].values()[0]??``}set value(e){this[M].setValues(e===``?[]:[e])}},Se=class extends me{constructor(){super(`switch`)}},Ce=`
  .frame {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem;
    box-sizing: border-box;
    min-height: calc(1.125rem + 0.75em + 2px);
    padding: 0.1875em 0.375em 0.1875em 0.625em;
    border: 1px solid var(--param-border-color);
    border-radius: var(--param-border-radius);
    background-color: var(--param-field-background-color);
    color: var(--param-field-text-color);
    line-height: 1.125rem;

    &:focus-within {
      outline: 2px solid var(--param-accent-color);
      outline-offset: 2px;
    }

    &[data-disabled] {
      opacity: 0.5;
    }

    &[data-invalid] {
      border-color: var(--param-danger-color);
    }

    &[data-invalid]:focus-within {
      outline-color: var(--param-danger-color);
    }
  }

  .input {
    flex: 1 1 6rem;
    min-width: 6rem;
    padding: 0.1875em 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    outline: none;

    &::placeholder {
      color: var(--param-muted-text-color);
    }

    &:read-only:not(:disabled) {
      cursor: pointer;
    }
  }

  .chips {
    display: contents;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: 0.125em;
    max-width: 100%;
    padding-inline: 0.5em 0.125em;
    border-radius: var(--param-border-radius);
    background-color: var(--param-active-background-color);
    font-size: var(--param-font-size);
    line-height: 1.6;
  }

  .chip-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .icon-button {
    flex: none;
    display: grid;
    place-items: center;
    width: 1.25rem;
    height: 1.25rem;
    padding: 0;
    border: 0;
    border-radius: var(--param-border-radius);
    background: transparent;
    color: var(--param-muted-text-color);
    cursor: pointer;

    &:hover:not(:disabled) {
      background-color: var(--param-hover-background-color);
      color: var(--param-field-text-color);
    }

    &:disabled {
      cursor: default;
    }

    /* As specific as \`display: grid\` above, so it comes after it. */
    &[hidden] {
      display: none;
    }

    & svg {
      width: 14px;
      height: 14px;
    }
  }

  .chip .icon-button {
    width: 1.25em;
    height: 1.25em;
    color: inherit;
  }

  .option-label {
    display: block;
  }

  .option-description {
    display: block;
    color: var(--param-muted-text-color);
    font-size: 0.85em;
  }
`,we=new WeakMap;function Te(e){let t=we.get(e);return t===void 0&&(t=i({backgroundColor:e.fieldBackgroundColor,borderColor:e.borderColor,borderRadius:e.borderRadius,boxShadow:e.popupBoxShadow,fontSize:e.fontSize,groupTextColor:e.mutedTextColor,optionActiveBackgroundColor:e.hoverBackgroundColor,optionBorderRadius:e.borderRadius,selectionMarkColor:e.accentColor,statusTextColor:e.mutedTextColor,textColor:e.fieldTextColor}),we.set(e,t)),t}function Ee(e){return b(C+Ce,e)}var P=Symbol(`choiceField`),De=[`error`,`label`,`description`,`placeholder`,`required`,`disabled`,`multiple`,`name`],Oe=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6l6 -6"/></svg>`,ke=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6l-12 12"/><path d="M6 6l12 12"/></svg>`,F=class extends HTMLElement{static formAssociated=!0;static observedAttributes=De;#e;#t;#n;#r=new w;#i=new T(()=>this.#e.form?.noValidate===!0);#a;#o;#s;#c;#l;#u;#d=[];#f=0;#p=[];#m=[];#h=new Map;#g;#_=``;#v=!1;#y=!1;[P]={setItems:e=>{this.#d=e,this.#g?.update({items:e}),this.#E()},setMinQueryLength:e=>{this.#f=e,this.#g?.update({minQueryLength:e})},setSelectedOptions:e=>{for(let t of e)this.#h.set(t.value,t);this.values=e.map(e=>e.value)}};constructor(e){super(),this.#t=new _({config:()=>this.#x(),texts:()=>this.#S()});let t=this.#t.theme;this.#n=e,this.#e=this.attachInternals();let n=this.attachShadow({mode:`open`,delegatesFocus:!0});if(n.adoptedStyleSheets=[Ee(t)],this.#a=L(`div`,`frame`),this.#o=L(`span`,`chips`),this.#s=L(`input`,`input`),this.#s.id=`control`,this.#c=I(ke),this.#l=L(`div`,`popup`),this.#a.setAttribute(`part`,`frame`),this.#s.setAttribute(`part`,`input`),this.#a.append(this.#o,this.#s,this.#c),e!==`autocomplete`){let e=I(Oe);e.setAttribute(`aria-hidden`,`true`),e.addEventListener(`click`,()=>this.#g?.toggle()),this.#a.append(e)}n.append(this.#r.label,this.#r.description,this.#a,this.#r.error,this.#l),this.#u=this.#C();for(let e of[`input`,`change`])this.#s.addEventListener(e,e=>e.stopPropagation());this.#s.addEventListener(`blur`,()=>{this.#i.blur()&&this.#A()}),this.#c.addEventListener(`click`,()=>{this.#g?.setSelected([]),this.#T([])}),this.addEventListener(`invalid`,e=>{this.#y||(e.preventDefault(),this.#i.report(),this.#A(),D(this.#s))})}get value(){return this.#p[0]??``}set value(e){this.values=e===``?[]:[String(e)]}get values(){return this.#p}set values(e){this.#p=e.map(String),this.#m=this.#p,this.#E(),this.#A()}get selectedOptions(){return this.#p.map(e=>this.#D(e))}get name(){return this.getAttribute(`name`)??``}set name(e){this.setAttribute(`name`,e)}get label(){return this.getAttribute(`label`)??``}set label(e){this.setAttribute(`label`,e)}get error(){return this.getAttribute(`error`)??``}set error(e){this.setAttribute(`error`,e)}get description(){return this.getAttribute(`description`)??``}set description(e){this.setAttribute(`description`,e)}get placeholder(){return this.getAttribute(`placeholder`)??``}set placeholder(e){this.setAttribute(`placeholder`,e)}get required(){return this.hasAttribute(`required`)}set required(e){this.toggleAttribute(`required`,!!e)}get disabled(){return this.hasAttribute(`disabled`)}set disabled(e){this.toggleAttribute(`disabled`,!!e)}get multiple(){return this.hasAttribute(`multiple`)}set multiple(e){this.toggleAttribute(`multiple`,!!e)}get form(){return this.#e.form}get labels(){return this.#e.labels}get validity(){return this.#e.validity}get validationMessage(){return this.#O()?.message??``}get willValidate(){return this.#e.willValidate}checkValidity(){this.#y=!0;try{return this.#e.checkValidity()}finally{this.#y=!1}}reportValidity(){return this.#e.reportValidity()}setCustomValidity(e){this.#_=String(e),this.#A()}connectedCallback(){this.#t.connect(this),this.#g??=a({inputElement:this.#s,popupContainer:this.#l,anchorElement:this.#a,items:this.#d,selected:this.selectedOptions,getValue:e=>e.value,getLabel:e=>e.label,isDisabled:e=>e.disabled===!0,editable:this.#n!==`select`,multiple:this.multiple,disabled:this.#w(),minQueryLength:this.#f,render:(e,t)=>{this.#u(e,t),this.#k(e,t)},onChange:e=>this.#T(e)}),this.#A()}disconnectedCallback(){this.#t.disconnect(),this.#g?.destroy(),this.#g=void 0}[f](){this.#t.ask()}get#b(){return this.#t.i18n}#x(){this.shadowRoot.adoptedStyleSheets=[Ee(this.#t.theme)],this.#u=this.#C(),this.#g?.update({}),this.#A()}#S(){this.#g?.update({}),this.#A()}#C(){return o({theme:Te(this.#t.theme),i18n:this.#b,renderOption:Ae})}attributeChangedCallback(e){e===`multiple`&&this.#g?.update({multiple:this.multiple}),this.#A()}formResetCallback(){this.#p=this.#m,this.#i.reset(),this.#E(),this.#A()}formDisabledCallback(e){this.#v=e,this.#A()}#w(){return this.disabled||this.#v}#T(e){for(let t of e)this.#h.set(t.value,t);this.#p=e.map(e=>e.value),this.#i.edit(),this.#A(),this.dispatchEvent(new Event(`input`,{bubbles:!0,composed:!0})),this.dispatchEvent(new Event(`change`,{bubbles:!0}))}#E(){this.#g?.setSelected(this.selectedOptions)}#D(e){let t=this.#d;return(Array.isArray(t)?t.find(t=>t.value===e):void 0)??this.#h.get(e)??{value:e,label:e}}#O(){if(!this.#w()){if(this.error!==``)return{flags:{customError:!0},message:this.error,shown:!0};if(this.#_!==``)return{flags:{customError:!0},message:this.#_};if(this.required&&this.#p.length===0)return{flags:{valueMissing:!0},message:S(this.#b)(`valueMissing`,null)}}}#k(e,t){let n=S(this.#b);this.#o.replaceChildren(...(e.multiple?e.selected:[]).map(r=>{let i=L(`span`,`chip`),a=L(`span`,`chip-label`),o=I(ke);return i.setAttribute(`part`,`chip`),a.textContent=r.label,o.setAttribute(`aria-label`,n(`chipRemove`,{label:r.label})),o.disabled=e.disabled,o.addEventListener(`click`,()=>t.remove(r)),i.append(a,o),i}))}#A(){let e=this.#O(),t=this.#w();this.#r.render({label:this.label,description:this.description,required:this.required,message:this.#i.message(e)}),this.#g?.update({disabled:t}),this.#s.placeholder=this.#p.length===0?this.placeholder:``,this.#c.hidden=this.required||t||this.#p.length===0,this.#c.setAttribute(`aria-label`,S(this.#b)(`clearValue`,null)),this.#a.toggleAttribute(`data-disabled`,t),this.#a.toggleAttribute(`data-invalid`,this.#i.marked(e)),O(this.#s,`aria-required`,this.required?`true`:null),O(this.#s,`aria-invalid`,this.#i.marked(e)?`true`:null),O(this.#s,`aria-describedby`,this.#r.describedBy()),this.#e.setFormValue(this.#j()),this.#e.setValidity(e?.flags??{},e?.message,this.#s)}#j(){if(!this.multiple)return this.value;if(this.name===``)return null;let e=new FormData;for(let t of this.#p)e.append(this.name,t);return e}};function Ae(e){if(e.description===void 0)return e.label;let t=document.createDocumentFragment(),n=L(`span`,`option-label`),r=L(`span`,`option-description`);return n.textContent=e.label,r.textContent=e.description,t.append(n,r),t}function I(e){let t=L(`button`,`icon-button`);return t.type=`button`,t.tabIndex=-1,t.innerHTML=e,t.addEventListener(`pointerdown`,e=>e.preventDefault()),t}function L(e,t){let n=document.createElement(e);return n.className=t,n}var je=1,Me=class extends F{#e=null;#t=je;constructor(){super(`autocomplete`),this[P].setItems((e,{signal:t})=>this.#e?.(e,t)??[]),this[P].setMinQueryLength(je)}get load(){return this.#e}set load(e){this.#e=e}get minQueryLength(){return this.#t}set minQueryLength(e){if(!(e>=0))throw RangeError(`The minQueryLength must not be negative: ${e}`);this.#t=e,this[P].setMinQueryLength(e)}get selectedOptions(){return super.selectedOptions}set selectedOptions(e){this[P].setSelectedOptions(e)}},Ne=class extends F{#e=[];constructor(){super(`combo`)}get options(){return this.#e}set options(e){this.#e=e,this[P].setItems(e)}},Pe=class extends F{#e=[];constructor(){super(`select`)}get options(){return this.#e}set options(e){this.#e=e,this[P].setItems(e)}};function Fe(e,t,n){let r=e===``?[]:e.split(`,`),[i,a]=r;return t.endsWith(`Range`)&&i!==void 0&&a!==void 0?t===`dateRange`?new Intl.DateTimeFormat(n,{dateStyle:`medium`}).formatRange(Temporal.PlainDate.from(i),Temporal.PlainDate.from(a)):`${R(i,n)} – ${R(a,n)}`:r.map(e=>R(e,n)).join(`, `)}function R(e,t){let n=e=>{let n=new Intl.DisplayNames(t,{type:`dateTimeField`}).of(e)??e;return n.charAt(0).toLocaleUpperCase(t)+n.slice(1)},r=/^(\d{4})-W(\d{2})$/.exec(e),i=/^(\d{4})-Q([1-4])$/.exec(e);return r===null?i===null?/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(e)?Temporal.PlainDateTime.from(e).toLocaleString(t,{dateStyle:`medium`,timeStyle:`short`}):/^\d{4}-\d{2}-\d{2}$/.test(e)?Temporal.PlainDate.from(e).toLocaleString(t,{dateStyle:`medium`}):/^\d{4}-\d{2}$/.test(e)?Temporal.PlainDate.from(`${e}-01`).toLocaleString(t,{year:`numeric`,month:`short`}):/^\d{1,2}:\d{2}$/.test(e)?Temporal.PlainTime.from(e.padStart(5,`0`)).toLocaleString(t,{timeStyle:`short`}):e:`${n(`quarter`)} ${i[2]}, ${i[1]}`:`${n(`weekOfYear`)} ${Number(r[2])}, ${r[1]}`}var Ie=`
  .frame {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    box-sizing: border-box;
    padding-inline-end: 0.375em;
    border: 1px solid var(--param-border-color);
    border-radius: var(--param-border-radius);
    background-color: var(--param-field-background-color);
    color: var(--param-field-text-color);

    &:focus-within {
      outline: 2px solid var(--param-accent-color);
      outline-offset: 2px;
    }

    &[data-disabled] {
      opacity: 0.5;
    }

    &[data-invalid] {
      border-color: var(--param-danger-color);
    }

    &[data-invalid]:focus-within {
      outline-color: var(--param-danger-color);
    }
  }

  /* As high as a text field also when empty (the placeholder may be ''). */
  .input {
    flex: 1;
    min-width: 0;
    min-height: calc(1.125rem + 0.75em);
    padding: 0.375em 0 0.375em 0.625em;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    line-height: 1.125rem;
    text-align: start;
    cursor: pointer;
    outline: none;

    &:disabled {
      cursor: default;
    }
  }

  .placeholder {
    color: var(--param-muted-text-color);
  }

  .calendar-icon {
    flex: none;
    display: grid;
    place-items: center;
    width: 1.25rem;
    height: 1.25rem;
    color: var(--param-muted-text-color);
    pointer-events: none;

    & svg {
      width: 14px;
      height: 14px;
    }
  }

  .icon-button {
    flex: none;
    display: grid;
    place-items: center;
    width: 1.25rem;
    height: 1.25rem;
    padding: 0;
    border: 0;
    border-radius: var(--param-border-radius);
    background: transparent;
    color: var(--param-muted-text-color);
    cursor: pointer;

    &:hover {
      background-color: var(--param-hover-background-color);
      color: var(--param-field-text-color);
    }

    /* As specific as \`display: grid\` above, so it comes after it. */
    &[hidden] {
      display: none;
    }

    & svg {
      width: 14px;
      height: 14px;
    }
  }

  /* The picker's text size, so the \`em\` of its width (\`maxSheetCount\`) are the picker's. */
  .calendar {
    font-size: var(--param-font-size);
  }

  .popup {
    position: fixed;
    inset: auto;
    margin: 4px 0;
    padding: 0.5rem;
    border: 1px solid var(--param-border-color);
    border-radius: var(--param-popup-border-radius);
    background-color: var(--param-field-background-color);
    color: var(--param-field-text-color);
    box-shadow: var(--param-popup-box-shadow);
    position-area: block-end span-inline-end;
    position-try-fallbacks: flip-block;
    position-visibility: anchors-visible;
    overscroll-behavior: none;
  }
`,Le=new WeakMap;function Re(e){let t=Le.get(e);return t===void 0&&(t=n({borderColor:e.dividerColor,buttonBorderRadius:e.buttonBorderRadius,cellAdjacentTextColor:e.mutedTextColor,cellCurrentTextColor:e.accentColor,cellHighlightedBackgroundColor:e.highlightBackgroundColor,cellHoverBackgroundColor:e.hoverBackgroundColor,cellHoverTextColor:e.fieldTextColor,cellInRangeBackgroundColor:`color-mix(in srgb, ${e.accentColor} 15%, transparent)`,cellSelectedBackgroundColor:e.accentColor,cellSelectedHoverBackgroundColor:`color-mix(in srgb, ${e.accentColor} 85%, ${e.backgroundColor})`,cellSelectedTextColor:e.accentTextColor,focusRingColor:e.accentColor,fontSize:e.fontSize,headerActiveBackgroundColor:e.activeBackgroundColor,headerActiveTextColor:e.fieldTextColor,headerHoverBackgroundColor:e.hoverBackgroundColor,headerHoverTextColor:e.fieldTextColor,headerTextColor:e.mutedTextColor}),Le.set(e,t)),t}function ze(e){return b(C+Ie,e)}var Be=[`error`,`label`,`description`,`placeholder`,`required`,`disabled`,`selection-mode`,`min-date`,`max-date`,`max-sheet-count`],z=s([`date`,`dates`,`dateRange`,`dateTime`,`dateTimeRange`,`time`,`timeRange`,`week`,`weeks`,`weekRange`,`month`,`months`,`monthRange`,`quarter`,`quarters`,`quarterRange`,`year`,`years`,`yearRange`]),Ve=s([`dates`,`weeks`,`months`,`quarters`,`years`,`time`,`timeRange`,`dateTime`,`dateTimeRange`]),He=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z"/><path d="M16 3v4"/><path d="M8 3v4"/><path d="M4 11h16"/></svg>`,Ue=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6l-12 12"/><path d="M6 6l12 12"/></svg>`,We=17.5,Ge=0,Ke=class extends HTMLElement{static formAssociated=!0;static observedAttributes=Be;#e;#t;#n=new w;#r=new T(()=>this.#e.form?.noValidate===!0);#i;#a;#o;#s;#c;#l;#u;#d=``;#f=``;#p=!1;#m=!1;constructor(){super(),this.#t=new _({config:()=>this.#g(),texts:()=>this.#_()});let e=this.#t.theme;this.#e=this.attachInternals();let t=this.attachShadow({mode:`open`,delegatesFocus:!0}),n=`--date-field-${++Ge}`;t.adoptedStyleSheets=[ze(e)],this.#i=V(`div`,`frame`),this.#i.setAttribute(`part`,`frame`),this.#i.style.setProperty(`anchor-name`,n),this.#a=V(`button`,`input`),this.#a.type=`button`,this.#a.id=`control`,this.#a.setAttribute(`part`,`input`),this.#a.setAttribute(`aria-haspopup`,`dialog`),this.#a.setAttribute(`aria-expanded`,`false`),this.#a.setAttribute(`aria-labelledby`,`label-text value`),this.#o=V(`span`,``),this.#o.id=`value`,this.#a.append(this.#o),this.#s=V(`button`,`icon-button`),this.#s.type=`button`,this.#s.tabIndex=-1,this.#s.innerHTML=Ue;let r=V(`span`,`calendar-icon`);r.innerHTML=He,this.#i.append(this.#a,this.#s,r),this.#c=V(`div`,`popup`),this.#c.setAttribute(`part`,`popup`),this.#c.setAttribute(`role`,`dialog`),this.#c.setAttribute(`aria-labelledby`,`label-text`),this.#c.popover=`auto`,this.#c.style.setProperty(`position-anchor`,n),this.#l=V(`div`,`calendar`),this.#c.append(this.#l),this.#n.label.querySelector(`span`).id=`label-text`,t.append(this.#n.label,this.#n.description,this.#i,this.#n.error,this.#c),this.#u=this.#v(``),this.#u.render(this.#l),this.#a.addEventListener(`click`,()=>this.#w()),this.#a.addEventListener(`keydown`,e=>{e.key===`ArrowDown`&&!this.#S()&&(e.preventDefault(),this.#C())}),this.#a.addEventListener(`blur`,()=>{!this.#S()&&this.#r.blur()&&this.#D()}),this.#s.addEventListener(`pointerdown`,e=>e.preventDefault()),this.#s.addEventListener(`click`,()=>{this.#u.value=``,this.#T(``)}),this.#c.addEventListener(`toggle`,e=>{let t=e.newState===`open`;this.#a.setAttribute(`aria-expanded`,String(t)),t||((this.shadowRoot.activeElement===null||this.#c.contains(this.shadowRoot.activeElement))&&this.#a.focus(),this.#r.blur()&&this.#D())}),this.addEventListener(`invalid`,e=>{this.#m||(e.preventDefault(),this.#r.report(),this.#D(),D(this.#a))})}get value(){return this.#u.value}set value(e){this.#u.value=String(e),this.#d=this.#u.value,this.#D()}get selectionMode(){let e=this.getAttribute(`selection-mode`);return z.includes(e)?e:`date`}set selectionMode(e){if(!z.includes(e))throw RangeError(`Invalid selectionMode: ${String(e)} (one of ${z.join(`, `)})`);this.setAttribute(`selection-mode`,e)}get minDate(){return Ye(this.getAttribute(`min-date`))}set minDate(e){this.#y(`min-date`,e)}get maxDate(){return Ye(this.getAttribute(`max-date`))}set maxDate(e){this.#y(`max-date`,e)}get maxSheetCount(){let e=Number(this.getAttribute(`max-sheet-count`));return Je(e)?e:1}set maxSheetCount(e){if(!Je(e))throw RangeError(`Invalid maxSheetCount: ${String(e)} (a whole number from 1 to 3)`);this.setAttribute(`max-sheet-count`,String(e))}get name(){return this.getAttribute(`name`)??``}set name(e){this.setAttribute(`name`,e)}get label(){return this.getAttribute(`label`)??``}set label(e){this.setAttribute(`label`,e)}get error(){return this.getAttribute(`error`)??``}set error(e){this.setAttribute(`error`,e)}get description(){return this.getAttribute(`description`)??``}set description(e){this.setAttribute(`description`,e)}get placeholder(){return this.getAttribute(`placeholder`)??``}set placeholder(e){this.setAttribute(`placeholder`,e)}get required(){return this.hasAttribute(`required`)}set required(e){this.toggleAttribute(`required`,!!e)}get disabled(){return this.hasAttribute(`disabled`)}set disabled(e){this.toggleAttribute(`disabled`,!!e)}get form(){return this.#e.form}get labels(){return this.#e.labels}get validity(){return this.#e.validity}get validationMessage(){return this.#E()?.message??``}get willValidate(){return this.#e.willValidate}checkValidity(){this.#m=!0;try{return this.#e.checkValidity()}finally{this.#m=!1}}reportValidity(){return this.#e.reportValidity()}setCustomValidity(e){this.#f=String(e),this.#D()}connectedCallback(){this.#t.connect(this),this.#D()}disconnectedCallback(){this.#t.disconnect()}[f](){this.#t.ask()}get#h(){return this.#t.i18n}#g(){this.shadowRoot.adoptedStyleSheets=[ze(this.#t.theme)];let e=this.#u.value;this.#u.destroy(),this.#u=this.#v(e),this.#u.render(this.#l),this.#D()}#_(){this.#D()}#v(e){return r({highlightCurrent:!0,selectionMode:this.selectionMode,minDate:B(this.minDate),maxDate:B(this.maxDate),maxSheetCount:this.maxSheetCount,value:e,theme:Re(this.#t.theme),i18n:this.#h,onChange:e=>this.#T(e)})}attributeChangedCallback(e){e===`selection-mode`?this.#u.update({selectionMode:this.selectionMode}):e===`min-date`||e===`max-date`?this.#u.update({minDate:B(this.minDate),maxDate:B(this.maxDate)}):e===`max-sheet-count`&&(this.#u.update({maxSheetCount:this.maxSheetCount}),this.#b()),this.#D()}formResetCallback(){this.#u.value=this.#d,this.#r.reset(),this.#D()}formDisabledCallback(e){this.#p=e,this.#D()}#y(e,t){if(t===``)this.removeAttribute(e);else{if(Ye(t)===``)throw RangeError(`Invalid ${e}: ${t} (a day like 2026-12-04, or '' for none)`);this.setAttribute(e,t)}}#b(){let e=this.maxSheetCount;this.#l.style.width=e===1?``:`min(${e*We}em, calc(100dvw - 3rem))`}#x(){return this.disabled||this.#p}#S(){return`showPopover`in this.#c&&this.#c.matches(`:popover-open`)}#C(){!this.#x()&&`showPopover`in this.#c&&!this.#S()&&this.#c.showPopover()}#w(){this.#S()?this.#c.hidePopover():this.#C()}#T(e){this.#r.edit(),this.#D(),this.dispatchEvent(new Event(`input`,{bubbles:!0,composed:!0})),this.dispatchEvent(new Event(`change`,{bubbles:!0})),this.#S()&&qe(this.selectionMode,e)&&this.#c.hidePopover()}#E(){if(!this.#x()){if(this.error!==``)return{flags:{customError:!0},message:this.error,shown:!0};if(this.#f!==``)return{flags:{customError:!0},message:this.#f};if(this.required&&this.value===``)return{flags:{valueMissing:!0},message:S(this.#h)(`valueMissing`,null)}}}#D(){let e=this.#E(),t=this.#x(),n=this.value,r=this.#h?.currentLocale()??`en-US`;this.#n.render({label:this.label,description:this.description,required:this.required,message:this.#r.message(e)}),this.#o.textContent=n===``?this.placeholder:Fe(n,this.selectionMode,r),this.#o.className=n===``?`placeholder`:``,this.#a.disabled=t,this.#s.hidden=this.required||t||n===``,this.#s.setAttribute(`aria-label`,S(this.#h)(`clearValue`,null)),this.#i.toggleAttribute(`data-disabled`,t),this.#i.toggleAttribute(`data-invalid`,this.#r.marked(e)),O(this.#a,`aria-required`,this.required?`true`:null),O(this.#a,`aria-invalid`,this.#r.marked(e)?`true`:null),O(this.#a,`aria-describedby`,this.#n.describedBy()),t&&this.#S()&&this.#c.hidePopover(),this.#e.setFormValue(n),this.#e.setValidity(e?.flags??{},e?.message,this.#a)}};function qe(e,t){let n=t===``?0:t.split(`,`).length;return Ve.includes(e)?!1:e.endsWith(`Range`)?n===2:n===1}function Je(e){return Number.isInteger(e)&&e>=1&&e<=3}function Ye(e){if(e===null)return``;try{return Temporal.PlainDate.from(e,{overflow:`reject`}).toString()===e?e:``}catch{return``}}function B(e){return e===``?null:Temporal.PlainDate.from(e)}function V(e,t){let n=document.createElement(e);return t!==``&&(n.className=t),n}var Xe=20,Ze=new Map;function Qe(e,t){return new Intl.NumberFormat(t,{maximumFractionDigits:Xe}).format(e)}function $e(e,t){let n=e.trim();if(n===``)return null;let{group:r,decimal:i,digits:a}=nt(t),o=``;for(let e of n.replaceAll(`−`,`-`)){let t=a.indexOf(e);o+=t>=0?String(t):e===i?`.`:tt(e,r)?`,`:e}let s=/^([-+]?)(\d{1,3}(?:,\d{3})+|\d*)(?:\.(\d*))?$/.exec(o);if(!(s===null||s[2]===``&&(s[3]??``)===``))return Number(`${s[1]}${s[2].replaceAll(`,`,``)||`0`}.${s[3]??``}`.replace(/\.$/,``))}function et(e,t,n){let{group:r,decimal:i,digits:a}=nt(t),o=``;for(let t of e)if(/\d/.test(t)||a.includes(t))o+=`d`;else if(t===i)o+=`.`;else if(tt(t,r))o+=`,`;else if(t===`-`||t===`−`)o+=`-`;else return!1;return(n?/^-?[d,]*(?:\.d*)?$/:/^[d,]*(?:\.d*)?$/).test(o)}function tt(e,t){return e===t||/\s/.test(t)&&/\s/.test(e)||t===`’`&&e===`'`}function nt(e){let t=Ze.get(e);if(t===void 0){let n=new Intl.NumberFormat(e).formatToParts(12345.6),r=new Intl.NumberFormat(e,{useGrouping:!1});t={group:n.find(e=>e.type===`group`)?.value??`,`,decimal:n.find(e=>e.type===`decimal`)?.value??`.`,digits:Array.from({length:10},(e,t)=>r.format(t))},Ze.set(e,t)}return t}var rt=`
  .input {
    box-sizing: border-box;
    width: 100%;
    padding: 0.375em 0.625em;
    border: 1px solid var(--param-border-color);
    border-radius: var(--param-border-radius);
    background-color: var(--param-field-background-color);
    color: var(--param-field-text-color);
    font: inherit;
    line-height: 1.125rem;

    &::placeholder {
      color: var(--param-muted-text-color);
    }

    &:focus-visible {
      outline: 2px solid var(--param-accent-color);
      outline-offset: 2px;
    }

    &:disabled {
      opacity: 0.5;
      cursor: default;
    }

    &[aria-invalid='true'] {
      border-color: var(--param-danger-color);
    }

    &[aria-invalid='true']:focus-visible {
      outline-color: var(--param-danger-color);
    }
  }

  /* The textarea: its height set by script (its lines); it scrolls only past its most lines. */
  textarea.input {
    display: block;
    overflow-y: hidden;
    resize: none;

    &[data-scrolls] {
      overflow-y: auto;
      overscroll-behavior: none;
    }
  }

  /* The input with something at its end, inside its frame: the password's button, the email's envelope. */
  .end-control {
    position: relative;

    & .input {
      padding-inline-end: calc(1.5rem + 0.625em);
    }
  }

  .end-icon {
    position: absolute;
    inset-block: 0;
    inset-inline-end: 0.25em;
    display: grid;
    place-items: center;
    width: 1.5rem;
    color: var(--param-muted-text-color);
    pointer-events: none;

    & svg {
      width: 16px;
      height: 16px;
    }
  }

  .reveal-button {
    position: absolute;
    inset-block: 0;
    inset-inline-end: 0.25em;
    display: grid;
    place-items: center;
    width: 1.5rem;
    height: 1.5rem;
    margin-block: auto;
    padding: 0;
    border: 0;
    border-radius: var(--param-border-radius);
    background: transparent;
    color: var(--param-muted-text-color);
    cursor: pointer;

    &:hover:not(:disabled) {
      color: var(--param-field-text-color);
    }

    &:disabled {
      opacity: 0.5;
      cursor: default;
    }

    & svg {
      width: 16px;
      height: 16px;
    }
  }
`;function it(e){return b(C+rt,e)}var at=`
  .control {
    position: relative;
  }

  .control[data-steps] .input {
    padding-inline-end: calc(3.25rem + 0.375em);
  }

  .steps {
    position: absolute;
    inset-block: 0;
    inset-inline-end: 0.25em;
    display: flex;
    align-items: center;
    gap: 0.125rem;

    &[hidden] {
      display: none;
    }
  }

  .step-button {
    display: grid;
    place-items: center;
    width: 1.5rem;
    height: 1.5rem;
    padding: 0;
    border: 0;
    border-radius: var(--param-border-radius);
    background: transparent;
    color: var(--param-muted-text-color);
    cursor: pointer;
    touch-action: manipulation;

    &:hover:not(:disabled) {
      background-color: var(--param-hover-background-color);
      color: var(--param-field-text-color);
    }

    &:disabled {
      opacity: 0.5;
      cursor: default;
    }

    & svg {
      width: 14px;
      height: 14px;
    }
  }
`;function ot(e){return b(C+rt+at,e)}var st=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l14 0"/></svg>`,ct=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5l0 14"/><path d="M5 12l14 0"/></svg>`,lt=400,ut=60,dt=new Set([`insertText`,`insertFromPaste`,`insertFromDrop`,`insertReplacementText`]),ft=[`error`,`label`,`description`,`placeholder`,`value`,`required`,`disabled`,`readonly`,`min`,`max`,`step`],pt=class extends HTMLElement{static formAssociated=!0;static observedAttributes=ft;#e;#t;#n=new w;#r;#i;#a;#o;#s;#c=``;#l;#u=new T(()=>this.#e.form?.noValidate===!0);#d=null;#f=null;#p=!1;#m=``;#h=!1;#g=!1;constructor(){super(),this.#t=new _({config:()=>this.#v(),texts:()=>this.#y()});let e=this.#t.theme;this.#e=this.attachInternals();let t=this.attachShadow({mode:`open`,delegatesFocus:!0});t.adoptedStyleSheets=[ot(e)],this.#r=document.createElement(`input`),this.#r.className=`input`,this.#r.id=`control`,this.#r.type=`text`,this.#r.autocomplete=`off`,this.#r.setAttribute(`part`,`input`),this.#o=this.#T(st,-1),this.#s=this.#T(ct,1),this.#a=document.createElement(`div`),this.#a.className=`steps`,this.#a.append(this.#o,this.#s),this.#i=document.createElement(`div`),this.#i.className=`control`,this.#i.append(this.#r,this.#a),t.append(this.#n.label,this.#n.description,this.#i,this.#n.error),this.#r.addEventListener(`beforeinput`,e=>{dt.has(e.inputType)&&!this.#C(this.#w(e))&&e.preventDefault()}),this.#r.addEventListener(`input`,e=>{if(!this.#C(this.#r.value)){e instanceof InputEvent&&e.isComposing||(this.#r.value=this.#c);return}this.#c=this.#r.value;let t=$e(this.#r.value,this.#b());this.#f=this.#r.value,this.#d=t??null,this.#p=!0,this.#u.edit(),this.#A()}),this.#r.addEventListener(`change`,()=>{this.#S(),this.dispatchEvent(new Event(`change`,{bubbles:!0}))}),this.#r.addEventListener(`compositionend`,()=>{this.#C(this.#r.value)||(this.#r.value=this.#c)}),this.#r.addEventListener(`blur`,()=>{this.#u.blur()&&this.#A()}),this.#r.addEventListener(`keydown`,e=>{e.key===`Enter`&&!e.isComposing?(this.#S(),this.#e.form?.requestSubmit()):(e.key===`ArrowUp`||e.key===`ArrowDown`)&&!this.#r.readOnly&&(e.preventDefault(),this.#O(e.key===`ArrowUp`?1:-1))}),this.addEventListener(`invalid`,e=>{this.#g||(e.preventDefault(),this.#u.report(),this.#A(),D(this.#r))})}get value(){return this.#d}set value(e){if(e!==null&&!Number.isFinite(e))throw RangeError(`Invalid value: ${String(e)} (a finite number, or null for none)`);this.#d=e,this.#f=null,this.#p=!0,this.#A()}get defaultValue(){return H(this.getAttribute(`value`))}set defaultValue(e){e===null?this.removeAttribute(`value`):this.setAttribute(`value`,String(e))}get min(){return H(this.getAttribute(`min`))??-1/0}set min(e){this.#x(`min`,e,-1/0)}get max(){return H(this.getAttribute(`max`))??1/0}set max(e){this.#x(`max`,e,1/0)}get step(){let e=H(this.getAttribute(`step`));return e!==null&&e>0?e:null}set step(e){if(e===null)this.removeAttribute(`step`);else{if(!(Number.isFinite(e)&&e>0))throw RangeError(`Invalid step: ${String(e)} (a finite number above 0, or null for none)`);this.setAttribute(`step`,String(e))}}get name(){return this.getAttribute(`name`)??``}set name(e){this.setAttribute(`name`,e)}get label(){return this.getAttribute(`label`)??``}set label(e){this.setAttribute(`label`,e)}get error(){return this.getAttribute(`error`)??``}set error(e){this.setAttribute(`error`,e)}get description(){return this.getAttribute(`description`)??``}set description(e){this.setAttribute(`description`,e)}get placeholder(){return this.getAttribute(`placeholder`)??``}set placeholder(e){this.setAttribute(`placeholder`,e)}get required(){return this.hasAttribute(`required`)}set required(e){this.toggleAttribute(`required`,!!e)}get disabled(){return this.hasAttribute(`disabled`)}set disabled(e){this.toggleAttribute(`disabled`,!!e)}get readOnly(){return this.hasAttribute(`readonly`)}set readOnly(e){this.toggleAttribute(`readonly`,!!e)}get form(){return this.#e.form}get labels(){return this.#e.labels}get validity(){return this.#e.validity}get validationMessage(){return this.#k()?.message??``}get willValidate(){return this.#e.willValidate}checkValidity(){this.#g=!0;try{return this.#e.checkValidity()}finally{this.#g=!1}}reportValidity(){return this.#e.reportValidity()}setCustomValidity(e){this.#m=String(e),this.#A()}connectedCallback(){this.#t.connect(this),this.#A()}disconnectedCallback(){this.#t.disconnect(),this.#D()}[f](){this.#t.ask()}get#_(){return this.#t.i18n}#v(){this.shadowRoot.adoptedStyleSheets=[ot(this.#t.theme)],this.#A()}#y(){this.#A()}attributeChangedCallback(e){e===`value`&&!this.#p&&(this.#d=this.defaultValue,this.#f=null),this.#A()}formResetCallback(){this.#d=this.defaultValue,this.#f=null,this.#p=!1,this.#u.reset(),this.#A()}formDisabledCallback(e){this.#h=e,this.#A()}#b(){return this.#_?.currentLocale()??`en-US`}#x(e,t,n){if(Number.isNaN(t)||typeof t!=`number`)throw RangeError(`Invalid ${e}: ${String(t)} (a number)`);t===n?this.removeAttribute(e):this.setAttribute(e,String(t))}#S(){this.#f!==null&&$e(this.#f,this.#b())!==void 0&&(this.#f=null,this.#A())}#C(e){return et(e,this.#b(),this.min<0||/^[-−]/.test(this.#c))}#w(e){let t=this.#r,n=e.data??e.dataTransfer?.getData(`text/plain`)??``;if(e.inputType===`insertFromDrop`)return n;let r=t.selectionStart??t.value.length,i=t.selectionEnd??r;return t.value.slice(0,r)+n+t.value.slice(i)}#T(e,t){let n=document.createElement(`button`);n.className=`step-button`,n.type=`button`,n.tabIndex=-1,n.innerHTML=e,n.addEventListener(`pointerdown`,e=>{e.button!==0||n.disabled||(e.preventDefault(),this.#O(t),this.#E(n,t))}),n.addEventListener(`click`,e=>{e.detail===0&&this.#O(t)});for(let e of[`pointerup`,`pointerleave`,`pointercancel`])n.addEventListener(e,()=>this.#D());return n}#E(e,t){let n=()=>{e.disabled?this.#D():(this.#O(t),this.#l=setTimeout(n,ut))};this.#D(),this.#l=setTimeout(n,lt)}#D(){clearTimeout(this.#l),this.#l=void 0}#O(e){let{min:t,max:n}=this,r=this.step??1,i=this.#d??(Number.isFinite(t)&&t>0?t-e*r:0),a=(String(r).split(`.`)[1]??``).length,o=Math.min(n,Math.max(t,Number((i+e*r).toFixed(a))));(o!==this.#d||this.#f!==null)&&(this.#d=o,this.#f=null,this.#p=!0,this.#u.edit(),this.#A(),this.dispatchEvent(new Event(`input`,{bubbles:!0,composed:!0})),this.dispatchEvent(new Event(`change`,{bubbles:!0})))}#k(){if(this.disabled||this.#h||this.readOnly)return;let e=S(this.#_),t=this.#d,{min:n,max:r}=this;if(this.error!==``)return{flags:{customError:!0},message:this.error,shown:!0};if(this.#m!==``)return{flags:{customError:!0},message:this.#m};if(this.#f!==null&&t===null&&this.#f.trim()!==``)return{flags:{badInput:!0},message:e(`badInput`,null)};if(this.required&&t===null)return{flags:{valueMissing:!0},message:e(`valueMissing`,null)};if(t!==null&&t<n)return{flags:{rangeUnderflow:!0},message:e(`rangeUnderflow`,{min:n})};if(t!==null&&t>r)return{flags:{rangeOverflow:!0},message:e(`rangeOverflow`,{max:r})}}#A(){let e=this.#r,t=this.#k(),n=this.#f??(this.#d===null?``:Qe(this.#d,this.#b()));this.#n.render({label:this.label,description:this.description,required:this.required,message:this.#u.message(t)}),e.value!==n&&(e.value=n),this.#c=n,e.disabled=this.disabled||this.#h,e.readOnly=this.readOnly,e.placeholder=this.placeholder,e.inputMode=this.min>=0?`decimal`:`text`,O(e,`aria-required`,this.required?`true`:null),O(e,`aria-invalid`,this.#u.marked(t)?`true`:null),O(e,`aria-describedby`,this.#n.describedBy()),this.#j(e.disabled||e.readOnly),this.#e.setFormValue(this.#d===null?``:String(this.#d)),this.#e.setValidity(t?.flags??{},t?.message,e)}#j(e){let t=S(this.#_),n=this.#d,r=this.step!==null;this.#a.hidden=!r,O(this.#i,`data-steps`,r?``:null),this.#o.disabled=e||n!==null&&n<=this.min,this.#s.disabled=e||n!==null&&n>=this.max,this.#o.setAttribute(`aria-label`,t(`stepDown`,null)),this.#s.setAttribute(`aria-label`,t(`stepUp`,null))}};function H(e){if(e===null||e.trim()===``)return null;let t=Number(e);return Number.isFinite(t)?t:null}var mt=`:host { display: contents; }`,ht=class extends HTMLElement{#e=null;#t=null;#n={};#r=new Set;#i;constructor(){super();let e=this.attachShadow({mode:`open`}),t=new CSSStyleSheet;t.replaceSync(mt),e.adoptedStyleSheets=[t],e.append(document.createElement(`slot`)),this.addEventListener(`context-request`,e=>{if(!(e instanceof p)||e.context!==d||e.contextTarget===this)return;let t=t=>e.callback(t,n),n=()=>this.#r.delete(t);e.stopPropagation(),this.#r.add(t),t(this.#a())})}get i18n(){return this.#e}set i18n(e){e!==this.#e&&(this.#e=e,this.#o())}get theme(){return this.#t}set theme(e){gt(e,this.#t)||(this.#t=e,this.#o())}connectedCallback(){this.#i=h(this,e=>{this.#n=e,this.#o()}),g(this)}disconnectedCallback(){this.#i?.(),this.#i=void 0,this.#n={}}#a(){return{i18n:this.#e??this.#n.i18n,theme:this.#t??this.#n.theme}}#o(){let e=this.#a();for(let t of this.#r)t(e)}};function gt(e,t){return e===t||e!==null&&t!==null&&JSON.stringify(e)===JSON.stringify(t)}var _t=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10z"/><path d="M3 7l9 6l9 -6"/></svg>`,vt=/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/,yt=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0"/><path d="M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6"/></svg>`,bt=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.585 10.587a2 2 0 0 0 2.829 2.828"/><path d="M16.681 16.673a8.717 8.717 0 0 1 -4.681 1.327c-3.6 0 -6.6 -2 -9 -6c1.272 -2.12 2.712 -3.678 4.32 -4.674m2.86 -1.146a9.055 9.055 0 0 1 1.82 -.18c3.6 0 6.6 2 9 6c-.666 1.11 -1.379 2.067 -2.138 2.87"/><path d="M3 3l18 18"/></svg>`,xt=2,St=[`error`,`label`,`description`,`placeholder`,`value`,`required`,`disabled`,`readonly`,`minlength`,`maxlength`,`autocomplete`,`rows`,`max-rows`],U=class extends HTMLElement{static formAssociated=!0;static observedAttributes=St;#e;#t;#n=new w;#r;#i;#a=null;#o=!1;#s=new T(()=>this.#e.form?.noValidate===!0);#c=``;#l=!1;#u=``;#d=!1;#f=!1;constructor(e){super(),this.#r=e,this.#t=new _({config:()=>this.#m(),texts:()=>this.#h()});let t=this.#t.theme;this.#e=this.attachInternals();let n=this.attachShadow({mode:`open`,delegatesFocus:!0});n.adoptedStyleSheets=[it(t)],this.#i=document.createElement(e===`textarea`?`textarea`:`input`),this.#i.className=`input`,this.#i.id=`control`,this.#i.setAttribute(`part`,`input`),this.#i instanceof HTMLInputElement&&(this.#i.type=e===`textarea`?`text`:e);let r=this.#i;if(e===`password`||e===`email`){if(r=document.createElement(`div`),r.className=`end-control`,e===`password`)this.#a=this.#b(),r.append(this.#i,this.#a);else{let e=document.createElement(`span`);e.className=`end-icon`,e.innerHTML=_t,r.append(this.#i,e)}}n.append(this.#n.label,this.#n.description,r,this.#n.error),this.#i.addEventListener(`input`,()=>{this.#c=this.#y(this.#i.value),this.#l=!0,this.#s.edit(),this.#v(),this.#x()}),this.#i.addEventListener(`change`,()=>{this.dispatchEvent(new Event(`change`,{bubbles:!0}))}),this.#i.addEventListener(`blur`,()=>{this.#s.blur()&&this.#v()}),this.#i.addEventListener(`keydown`,t=>{t instanceof KeyboardEvent&&t.key===`Enter`&&!t.isComposing&&e!==`textarea`&&this.#e.form?.requestSubmit()}),this.addEventListener(`invalid`,e=>{this.#f||(e.preventDefault(),this.#s.report(),this.#v(),D(this.#i))}),e===`textarea`&&typeof ResizeObserver<`u`&&new ResizeObserver(()=>this.#x()).observe(this.#i)}get value(){return this.#c}set value(e){this.#c=this.#y(String(e)),this.#l=!0,this.#v(),this.#x()}get defaultValue(){return this.getAttribute(`value`)??``}set defaultValue(e){this.setAttribute(`value`,e)}get name(){return this.getAttribute(`name`)??``}set name(e){this.setAttribute(`name`,e)}get label(){return this.getAttribute(`label`)??``}set label(e){this.setAttribute(`label`,e)}get error(){return this.getAttribute(`error`)??``}set error(e){this.setAttribute(`error`,e)}get description(){return this.getAttribute(`description`)??``}set description(e){this.setAttribute(`description`,e)}get placeholder(){return this.getAttribute(`placeholder`)??``}set placeholder(e){this.setAttribute(`placeholder`,e)}get autocomplete(){return this.getAttribute(`autocomplete`)||`off`}set autocomplete(e){this.setAttribute(`autocomplete`,e)}get required(){return this.hasAttribute(`required`)}set required(e){this.toggleAttribute(`required`,!!e)}get disabled(){return this.hasAttribute(`disabled`)}set disabled(e){this.toggleAttribute(`disabled`,!!e)}get readOnly(){return this.hasAttribute(`readonly`)}set readOnly(e){this.toggleAttribute(`readonly`,!!e)}get minLength(){return Tt(this.getAttribute(`minlength`),0)}set minLength(e){this.#g(`minlength`,e,0)}get maxLength(){return Tt(this.getAttribute(`maxlength`),1/0)}set maxLength(e){this.#g(`maxlength`,e,1/0)}get form(){return this.#e.form}get labels(){return this.#e.labels}get validity(){return this.#e.validity}get validationMessage(){return this.#_()?.message??``}get willValidate(){return this.#e.willValidate}checkValidity(){this.#f=!0;try{return this.#e.checkValidity()}finally{this.#f=!1}}reportValidity(){return this.#e.reportValidity()}setCustomValidity(e){this.#u=String(e),this.#v()}connectedCallback(){this.#t.connect(this),this.#v(),this.#x()}disconnectedCallback(){this.#t.disconnect()}[f](){this.#t.ask()}get#p(){return this.#t.i18n}#m(){this.shadowRoot.adoptedStyleSheets=[it(this.#t.theme)],this.#v(),this.#x()}#h(){this.#v()}attributeChangedCallback(e){e===`value`&&!this.#l&&(this.#c=this.#y(this.defaultValue)),this.#v(),this.#x()}formResetCallback(){this.#c=this.#y(this.defaultValue),this.#l=!1,this.#o=!1,this.#s.reset(),this.#v(),this.#x()}formDisabledCallback(e){this.#d=e,this.#v()}formStateRestoreCallback(e){typeof e==`string`&&(this.value=e)}#g(e,t,n){let r=Number(t);if(!(r>=0))throw RangeError(`The ${e} must not be negative: ${t}`);r===n?this.removeAttribute(e):this.setAttribute(e,String(Math.floor(r)))}#_(){if(this.disabled||this.#d||this.readOnly)return;let e=S(this.#p),t=this.#c,{minLength:n,maxLength:r}=this;if(this.error!==``)return{flags:{customError:!0},message:this.error,shown:!0};if(this.#u!==``)return{flags:{customError:!0},message:this.#u};if(this.required&&t===``)return{flags:{valueMissing:!0},message:e(`valueMissing`,null)};if(this.#r===`email`&&t!==``&&!vt.test(t))return{flags:{typeMismatch:!0},message:e(`typeMismatchEmail`,null)};if(t!==``&&t.length<n)return{flags:{tooShort:!0},message:e(`tooShort`,{count:n})};if(t.length>r)return{flags:{tooLong:!0},message:e(`tooLong`,{count:r})}}#v(){let e=this.#i,t=this.#_();this.#n.render({label:this.label,description:this.description,required:this.required,message:this.#s.message(t)}),e.value!==this.#c&&(e.value=this.#c),e.disabled=this.disabled||this.#d,e.readOnly=this.readOnly,e.placeholder=this.placeholder,e.setAttribute(`autocomplete`,this.autocomplete),O(e,`maxlength`,Number.isFinite(this.maxLength)?String(this.maxLength):null),O(e,`aria-required`,this.required?`true`:null),O(e,`aria-invalid`,this.#s.marked(t)?`true`:null),O(e,`aria-describedby`,this.#n.describedBy()),e instanceof HTMLTextAreaElement&&(e.rows=Ct(this)),e instanceof HTMLInputElement&&this.#a!==null&&(e.type=this.#o?`text`:`password`,this.#a.innerHTML=this.#o?bt:yt,this.#a.setAttribute(`aria-pressed`,String(this.#o)),this.#a.setAttribute(`aria-label`,S(this.#p)(`showPassword`,null)),this.#a.disabled=e.disabled),this.#e.setFormValue(this.#c),this.#e.setValidity(t?.flags??{},t?.message,e)}#y(e){return this.#r===`email`?e.trim():e}#b(){let e=document.createElement(`button`);return e.className=`reveal-button`,e.type=`button`,e.tabIndex=-1,e.addEventListener(`pointerdown`,e=>e.preventDefault()),e.addEventListener(`click`,()=>{this.#o=!this.#o,this.#v()}),e}#x(){let e=this.#i;if(!(e instanceof HTMLTextAreaElement)||!e.isConnected)return;let t=getComputedStyle(e),n=Number.parseFloat(t.lineHeight);if(!Number.isFinite(n))return;let r=Number.parseFloat(t.paddingTop)+Number.parseFloat(t.paddingBottom),i=Number.parseFloat(t.borderTopWidth)+Number.parseFloat(t.borderBottomWidth),a=Ct(this),o=Math.max(a,wt(this));e.style.height=`auto`;let s=e.scrollHeight-r,c=Math.min(Math.max(s,a*n),o*n);e.style.height=`${c+r+i}px`,O(e,`data-scrolls`,s>o*n?``:null)}};function Ct(e){let t=Number.parseInt(e.getAttribute(`rows`)??``,10);return t>=1?t:xt}function wt(e){let t=Number.parseInt(e.getAttribute(`max-rows`)??``,10);return t>=1?t:1/0}function Tt(e,t){let n=e===null?NaN:Number.parseInt(e,10);return Number.isNaN(n)||n<0?t:n}var Et=class extends U{constructor(){super(`email`)}},Dt=class extends U{constructor(){super(`password`)}},Ot=class extends U{constructor(){super(`text`)}},kt=class extends U{constructor(){super(`textarea`)}get rows(){return Ct(this)}set rows(e){if(!(Number.isInteger(e)&&e>=1))throw RangeError(`Invalid rows: ${String(e)} (a whole number of at least 1)`);this.setAttribute(`rows`,String(e))}get maxRows(){return wt(this)}set maxRows(e){if(e===1/0)this.removeAttribute(`max-rows`);else{if(!(Number.isInteger(e)&&e>=1))throw RangeError(`Invalid maxRows: ${String(e)} (a whole number of at least 1, or Infinity)`);this.setAttribute(`max-rows`,String(e))}}},W=t(e(),1);function G(e,t){if(typeof e==`function`){let n=e(t);return typeof n==`function`?n:()=>e(null)}if(e!=null)return e.current=t,()=>{e.current=null}}function K(e,t){let n;return()=>(n===void 0&&(n=At(`internal-${e}-`),customElements.define(n,t())),n)}function At(e){let t=1;for(;customElements.get(`${e}${t}`)!==void 0;)t++;return`${e}${t}`}var jt=(0,W.createContext)(null),Mt=K(`forms-provider`,()=>class extends ht{});function Nt({i18n:e,theme:t,children:n}){let r=(0,W.useContext)(jt),i=Pt(t),a=e??r?.i18n,o=i??r?.theme,s=(0,W.useMemo)(()=>({i18n:a,theme:o}),[a,o]),c=(0,W.createElement)(jt.Provider,{value:s},n);return typeof customElements>`u`?c:(0,W.createElement)(Mt(),{i18n:e??null,theme:i??null},c)}function Pt(e){let t=(0,W.useRef)(e);return e!==t.current&&JSON.stringify(e)!==JSON.stringify(t.current)&&(t.current=e),t.current}function q(e){let t=(0,W.useContext)(jt);(0,W.useLayoutEffect)(()=>{if(e===null||t===null)return;let n=n=>{n instanceof p&&n.context===d&&n.contextTarget===e&&(n.stopPropagation(),n.callback(t,()=>{}))};return e.addEventListener(`context-request`,n),e[f](),()=>e.removeEventListener(`context-request`,n)},[e,t])}var Ft=s({type:`submit`,variant:`secondary`,size:`medium`,disabled:!1}),It=s(Object.keys(Ft)),Lt=K(`button`,()=>class extends ce{});function Rt(e){let{ref:t,id:n,className:r,style:i,lang:a,children:o,onClick:s}=e,[c,l]=(0,W.useState)(null);return q(c),(0,W.useLayoutEffect)(()=>{if(c!==null)for(let t of It){let n=e[t]??Ft[t];c[t]!==n&&Reflect.set(c,t,n)}}),(0,W.useLayoutEffect)(()=>c===null?void 0:G(t,c),[c,t]),typeof customElements>`u`?null:(0,W.createElement)(Lt(),{ref:l,id:n,className:r,style:i,lang:a,onClick:s},o)}function J(e,t){if(t===void 0)return e;let n={...t};for(let[t,r]of Object.entries(e))r!==void 0&&(n[t]=r);return n.onChange=zt(t.onChange,e.onChange),n.onBlur=zt(t.onBlur,e.onBlur),n}function Y(e){return{name:e.name,label:e.label,required:e.required,error:e.error,onBlur:e.onBlur}}function zt(e,t){return e===void 0||t===void 0?e??t:(...n)=>{e(...n),t(...n)}}var Bt=s({name:``,label:``,description:``,error:``,required:!1,disabled:!1}),Vt=s(Object.keys(Bt)),Ht=s([]),Ut=X({name:`checkbox`,classOf:()=>class extends ge{},setOwn:(e,t)=>{Z(e,`value`,t.value??`on`),Z(e,`defaultChecked`,t.defaultChecked??!1),t.checked!==void 0&&Z(e,`checked`,t.checked)},valueOf:e=>e.checked,bindingValue:e=>({checked:e})}),Wt=X({name:`switch`,classOf:()=>class extends Se{},setOwn:(e,t)=>{Z(e,`value`,t.value??`on`),Z(e,`defaultChecked`,t.defaultChecked??!1),t.checked!==void 0&&Z(e,`checked`,t.checked)},valueOf:e=>e.checked,bindingValue:e=>({checked:e})}),Gt=X({name:`checkbox-group`,classOf:()=>class extends be{},setOwn:(e,t)=>{Z(e,`options`,t.options??Ht),Z(e,`orientation`,t.orientation??`vertical`),t.values!==void 0&&!qt(e.values,t.values)&&(e.values=t.values)},valueOf:e=>e.values,bindingValue:e=>({values:e})}),Kt=X({name:`radio-group`,classOf:()=>class extends xe{},setOwn:(e,t)=>{Z(e,`options`,t.options??Ht),Z(e,`orientation`,t.orientation??`vertical`),t.value!==void 0&&Z(e,`value`,t.value)},valueOf:e=>e.value,bindingValue:e=>({value:e})});function X(e){let t=K(e.name,e.classOf);function n(n){let r=n.bind,i=J(n,r&&{...Y(r),...e.bindingValue(r.value),onChange:r.onChange}),{ref:a,id:o,className:s,style:c,lang:l,onChange:u,onBlur:d}=i,[f,p]=(0,W.useState)(null);q(f);let m=(0,W.useRef)({onChange:u,onBlur:d});return(0,W.useLayoutEffect)(()=>{m.current={onChange:u,onBlur:d}}),(0,W.useLayoutEffect)(()=>{if(f!==null){e.setOwn(f,i);for(let e of Vt){let t=i[e]??Bt[e];f[e]!==t&&Reflect.set(f,e,t)}}}),(0,W.useEffect)(()=>{if(f===null)return;let t=()=>m.current.onChange?.(e.valueOf(f)),n=()=>m.current.onBlur?.();return f.addEventListener(`change`,t),f.addEventListener(`focusout`,n),()=>{f.removeEventListener(`change`,t),f.removeEventListener(`focusout`,n)}},[f]),(0,W.useLayoutEffect)(()=>f===null?void 0:G(a,f),[f,a]),typeof customElements>`u`?null:(0,W.createElement)(t(),{ref:p,id:o,className:s,style:c,lang:l})}return n}function Z(e,t,n){e[t]!==n&&(e[t]=n)}function qt(e,t){return e.length===t.length&&e.every((e,n)=>e===t[n])}var Jt=s({name:``,label:``,description:``,error:``,placeholder:``,required:!1,disabled:!1,multiple:!1}),Yt=s(Object.keys(Jt)),Xt=$t(`select-field`,()=>class extends Pe{},(e,t)=>{Q(e,`options`,t.options)}),Zt=$t(`combo-field`,()=>class extends Ne{},(e,t)=>{Q(e,`options`,t.options)}),Qt=$t(`autocomplete-field`,()=>class extends Me{},(e,t)=>{Q(e,`load`,t.load),Q(e,`minQueryLength`,t.minQueryLength??1),t.selectedOptions!==void 0&&!tn(e.selectedOptions,t.selectedOptions)&&(e.selectedOptions=t.selectedOptions)});function $t(e,t,n){let r=K(e,t);function i(t){if(t.bind!==void 0&&rn(t.bind.value)!==(t.multiple===!0))throw Error(`${e}: \`multiple\` must match the binding's value: set for an array of values, not for one value.`);let i=J(t,t.bind&&nn(t.bind)),{ref:a,id:o,className:s,style:c,lang:l,onChange:u,onBlur:d}=i,[f,p]=(0,W.useState)(null);q(f);let m=(0,W.useRef)({onChange:u,onBlur:d});return(0,W.useLayoutEffect)(()=>{m.current={onChange:u,onBlur:d}}),(0,W.useLayoutEffect)(()=>{if(f===null)return;n(f,i);for(let e of Yt){let t=i[e]??Jt[e];f[e]!==t&&Reflect.set(f,e,t)}let e=i.values??(i.value===void 0?void 0:i.value===``?[]:[i.value]);e!==void 0&&!en(f.values,e)&&(f.values=e)}),(0,W.useEffect)(()=>{if(f===null)return;let e=()=>m.current.onChange?.(f.values),t=()=>m.current.onBlur?.();return f.addEventListener(`change`,e),f.addEventListener(`focusout`,t),()=>{f.removeEventListener(`change`,e),f.removeEventListener(`focusout`,t)}},[f]),(0,W.useLayoutEffect)(()=>f===null?void 0:G(a,f),[f,a]),typeof customElements>`u`?null:(0,W.createElement)(r(),{ref:p,id:o,className:s,style:c,lang:l})}return i}function Q(e,t,n){e[t]!==n&&(e[t]=n)}function en(e,t){return e.length===t.length&&e.every((e,n)=>e===t[n])}function tn(e,t){return e.length===t.length&&e.every((e,n)=>e.value===t[n].value&&e.label===t[n].label)}function nn(e){let t=Y(e);if(rn(e.value)){let n=e.onChange;return{...t,values:e.value,onChange:n}}let n=e.onChange;return{...t,value:e.value,onChange:e=>n(e[0]??``)}}var rn=e=>Array.isArray(e),an=s({name:``,label:``,description:``,error:``,placeholder:``,required:!1,disabled:!1,selectionMode:`date`,minDate:``,maxDate:``,maxSheetCount:1}),on=s(Object.keys(an)),sn=K(`date-field`,()=>class extends Ke{});function cn(e){let t=e.bind,n=J(e,t&&{...Y(t),value:t.value,onChange:t.onChange}),{ref:r,id:i,className:a,style:o,lang:s,value:c,onChange:l,onBlur:u}=n,[d,f]=(0,W.useState)(null);q(d);let p=(0,W.useRef)({onChange:l,onBlur:u});return(0,W.useLayoutEffect)(()=>{p.current={onChange:l,onBlur:u}}),(0,W.useLayoutEffect)(()=>{if(d!==null){for(let e of on){let t=n[e]??an[e];d[e]!==t&&Reflect.set(d,e,t)}c!==void 0&&d.value!==c&&(d.value=c)}}),(0,W.useEffect)(()=>{if(d===null)return;let e=()=>p.current.onChange?.(d.value),t=()=>p.current.onBlur?.();return d.addEventListener(`change`,e),d.addEventListener(`focusout`,t),()=>{d.removeEventListener(`change`,e),d.removeEventListener(`focusout`,t)}},[d]),(0,W.useLayoutEffect)(()=>d===null?void 0:G(r,d),[d,r]),typeof customElements>`u`?null:(0,W.createElement)(sn(),{ref:f,id:i,className:a,style:o,lang:s})}var ln=s({name:``,label:``,description:``,error:``,placeholder:``,defaultValue:null,required:!1,disabled:!1,readOnly:!1,min:-1/0,max:1/0,step:null}),un=s(Object.keys(ln)),dn=K(`number-field`,()=>class extends pt{});function fn(e){let t=e.bind,n=J(e,t&&{...Y(t),value:t.value,onChange:t.onChange,min:t.min,max:t.max}),{ref:r,id:i,className:a,style:o,lang:s,value:c,onChange:l,onBlur:u}=n,[d,f]=(0,W.useState)(null);q(d);let p=(0,W.useRef)({onChange:l,onBlur:u});return(0,W.useLayoutEffect)(()=>{p.current={onChange:l,onBlur:u}}),(0,W.useLayoutEffect)(()=>{if(d!==null){for(let e of un){let t=n[e]??ln[e];d[e]!==t&&Reflect.set(d,e,t)}c!==void 0&&d.value!==c&&(d.value=c)}}),(0,W.useEffect)(()=>{if(d===null)return;let e=()=>p.current.onChange?.(d.value),t=()=>p.current.onBlur?.();return d.addEventListener(`input`,e),d.addEventListener(`focusout`,t),()=>{d.removeEventListener(`input`,e),d.removeEventListener(`focusout`,t)}},[d]),(0,W.useLayoutEffect)(()=>d===null?void 0:G(r,d),[d,r]),typeof customElements>`u`?null:(0,W.createElement)(dn(),{ref:f,id:i,className:a,style:o,lang:s})}var pn=s({name:``,label:``,description:``,error:``,placeholder:``,defaultValue:``,required:!1,disabled:!1,readOnly:!1,minLength:0,maxLength:1/0}),mn=s(Object.keys(pn)),hn=$(`text-field`,()=>class extends Ot{},()=>{}),gn=$(`email-field`,()=>class extends Et{},()=>{}),_n=$(`password-field`,()=>class extends Dt{},()=>{}),vn=$(`textarea-field`,()=>class extends kt{},(e,t)=>{let n=t.rows??2,r=t.maxRows??1/0;e.rows!==n&&(e.rows=n),e.maxRows!==r&&(e.maxRows=r)});function $(e,t,n){let r=K(e,t);return e=>yn(r,e,n)}function yn(e,t,n){let r=t.bind,i=J(t,r&&{...Y(r),value:r.value,onChange:r.onChange,minLength:r.minLength,maxLength:r.maxLength}),{ref:a,id:o,className:s,style:c,lang:l,value:u,autoComplete:d,onChange:f,onBlur:p}=i,[m,h]=(0,W.useState)(null);q(m);let g=(0,W.useRef)({onChange:f,onBlur:p});return(0,W.useLayoutEffect)(()=>{g.current={onChange:f,onBlur:p}}),(0,W.useLayoutEffect)(()=>{if(m!==null){for(let e of mn){let t=i[e]??pn[e];m[e]!==t&&Reflect.set(m,e,t)}n(m,t),m.autocomplete!==(d??`off`)&&(m.autocomplete=d??`off`),u!==void 0&&m.value!==u&&(m.value=u)}}),(0,W.useEffect)(()=>{if(m===null)return;let e=()=>g.current.onChange?.(m.value),t=()=>g.current.onBlur?.();return m.addEventListener(`input`,e),m.addEventListener(`focusout`,t),()=>{m.removeEventListener(`input`,e),m.removeEventListener(`focusout`,t)}},[m]),(0,W.useLayoutEffect)(()=>m===null?void 0:G(a,m),[m,a]),typeof customElements>`u`?null:(0,W.createElement)(e(),{ref:h,id:o,className:s,style:c,lang:l})}export{xe as A,f as B,ht as C,Ne as D,Pe as E,ce as F,s as H,ie as I,y as L,ge as M,se as N,Me as O,oe as P,v as R,Et as S,Ke as T,u as V,K as _,fn as a,Ot as b,Zt as c,Gt as d,Kt as f,q as g,Nt as h,vn as i,be as j,Se as k,Xt as l,Rt as m,_n as n,cn as o,Wt as p,hn as r,Qt as s,gn as t,Ut as u,G as v,pt as w,Dt as x,kt as y,_ as z};