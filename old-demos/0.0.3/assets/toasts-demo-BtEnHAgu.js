import{o as e,r as t}from"./lit-8QArgbmH.js";import{t as n}from"./controller-ZHPZ1MXs.js";import{Nt as r,Pt as i,jt as a}from"./index-CJrdaQrm.js";var o=({container:e,tag:n})=>{let o=r(n);return{render(n){t(i`
          ${a(n,e=>e.id,e=>i`
              <${o}
                data-id=${e.id}
                type=${e.type}
                duration=${e.duration}
                dismiss-label=${e.dismissLabel}
                icon-mode=${e.iconMode}
                dismissible=${String(e.dismissible)}
                ?has-actions=${e.actions.length>0}
                appearance=${e.appearance}
              >
                ${e.icon===null?``:i`<span slot="icon">${e.icon}</span>`}
                ${e.severityLabel===null?``:i`<span slot="severity">${e.severityLabel}</span>`}
                ${e.title===null?``:i`<span slot="title">${e.title}</span>`}
                <span slot="content">${e.message}</span>
                ${e.actions.map((e,t)=>i`
                    <button
                      slot="action"
                      type="button"
                      data-action-index=${t}
                    >
                      ${e.label}
                    </button>
                  `)}
              </${o}>
            `)}
        `,e)},destroy(){e.replaceChildren()}}},s=new Set;function c(e,t){let n=new Date().toLocaleTimeString(),r=t===void 0?``:` `+JSON.stringify(t,null,2);for(let t of s)t.textContent=`[${n}] ${e}${r}\n\n`+t.textContent}var l=`light`,u=`top-end`,d=`medium`,f=`no`,p=l,m=u,h=d,g=f;function _(){return{maxVisible:4,autoTitles:!1,autoIcons:!0,appearance:p,placement:m,size:h,stacked:g===`yes`,overflow:`evict`}}var v=n({adapter:o,..._()});function y(){v.configure(_())}function b(e){let t=e.replace(/-/g,` `).replace(/([A-Z])/g,` $1`).toLowerCase();return t.charAt(0).toUpperCase()+t.slice(1)}var x=t=>e`
  <button
    class="ui-button"
    @click=${()=>void v[t]({message:`Toast sent at `+new Date().toLocaleTimeString(),actions:[{label:`Click me`,onClick:()=>alert(`Woohoo`)}]})}
  >
    ${b(t)}
  </button>
`;async function S(){let e=new Promise(e=>setTimeout(()=>e(`Report ready`),3e3));c(`Toast promise settled`,await v.promise(e,{loading:`Generating report…`,success:e=>e,error:`Could not generate the report`}))}async function C(){let e=v.loading({message:`Uploading 0%`,dismissible:!1});try{for(let t=10;t<=100;t+=10)await new Promise(e=>setTimeout(e,300)),e.set({type:`loading`,message:`Uploading ${t}%`,dismissible:!1});e.set({type:`success`,message:`Upload complete`}),c(`Toast loading settled`,`success`)}catch(t){e.set({type:`error`,message:`Upload failed: ${String(t)}`}),c(`Toast loading settled`,`error`)}}var w=[`light`,`solid`,`dark`],T=[`small`,`medium`,`large`],E=[`no`,`yes`],D=[`top-start`,`top-center`,`top-end`,`bottom-start`,`bottom-center`,`bottom-end`];function O(t,n,r,i,a){return e`
    <div class="ui-field ui-field--stacked" role="group" aria-label=${n}>
      <span aria-hidden="true">${n}</span>
      <div class="choice-options">
        ${r.map(r=>e`
            <label class="choice-option">
              <input
                class="ui-radio"
                type="radio"
                name=${t}
                value=${r}
                ?checked=${r===i}
                autocomplete="off"
                @change=${()=>{a(r),y(),c(`Toast ${n.toLowerCase()}`,r)}}
              />
              ${b(r)}
            </label>
          `)}
      </div>
    </div>
  `}var k=()=>O(`toast-appearance`,`Appearance`,w,l,e=>{p=e}),A=()=>O(`toast-size`,`Size`,T,d,e=>{h=e}),j=()=>O(`toast-stacked`,`Stacked`,E,f,e=>{g=e}),M=()=>e`
  <label class="ui-field ui-field--stacked">
    ToastPlacement
    <select
      class="ui-select"
      autocomplete="off"
      @change=${e=>{m=e.target.value,y(),c(`Toast placement`,m)}}
    >
      ${D.map(t=>e`
          <option value=${t} ?selected=${t===u}>
            ${b(t)}
          </option>
        `)}
    </select>
  </label>
`,N=e`
  <section class="ui-stack ui-stack--tight toasts-demo-results">
    <h2 class="ui-heading">Result log</h2>
    <pre class="toasts-demo-log" aria-live="polite"></pre>
  </section>
`,P=e`
  <div class="ui-columns">
    <div class="ui-stack">
      <section class="ui-stack ui-stack--tight">
        <h2 class="ui-heading">Toasts</h2>
        <div class="toasts-demo-row">
          ${x(`info`)} ${x(`success`)} ${x(`warn`)}
          ${x(`error`)}
          <button class="ui-button" @click=${()=>void S()}>
            Loading → Success
          </button>
          <button class="ui-button" @click=${()=>void C()}>
            Loading with progress
          </button>
          <button
            class="ui-button"
            @click=${()=>void v.info({message:`This one stays until it is closed.`,duration:1/0})}
          >
            Stays
          </button>
          <button class="ui-button" @click=${()=>v.dismissAll()}>Dismiss all</button>
        </div>
        <div class="toasts-demo-row">${k()}</div>
        <div class="toasts-demo-row">${A()}</div>
        <div class="toasts-demo-row">${j()}</div>
        <div class="toasts-demo-row">${M()}</div>
      </section>
    </div>
    ${N}
  </div>
`;function F(e){t(P,e);let n=e.querySelector(`.toasts-demo-log`);n&&s.add(n)}var I=new Set,L=0;function R(e=document){let t=[...e.querySelectorAll(`.ui-tabs`)].filter(e=>![...I].some(t=>t.tablist===e)).map(z);return()=>{for(let e of t)e()}}function z(e){let t=[...e.querySelectorAll(`.ui-tabs__tab`)],n=[...e.parentElement?.children??[]].filter(e=>e instanceof HTMLElement&&e.classList.contains(`ui-tabs__panel`)),r=B(e),i=0;for(let t=e.parentElement;t!==null;t=t.parentElement)i+=t.classList.contains(`ui-tabs__panel`)||t.hasAttribute(`data-hash-segment`)?1:0;let a=e.classList.contains(`ui-tabs--vertical`);e.setAttribute(`role`,`tablist`),a&&e.setAttribute(`aria-orientation`,`vertical`);for(let[e,r]of t.entries()){let t=n[e],i=++L;r.id||=`ui-tab-${i}`,r.setAttribute(`role`,`tab`),r.dataset.label=(r.textContent??``).trim(),t!==void 0&&(t.id||=`ui-tabpanel-${i}`,t.setAttribute(`role`,`tabpanel`),t.setAttribute(`aria-labelledby`,r.id),r.setAttribute(`aria-controls`,t.id))}let o=e=>{for(let[r,i]of t.entries()){let t=i===e;i.setAttribute(`aria-selected`,String(t)),i.tabIndex=t?0:-1;let a=n[r];a!==void 0&&(a.hidden=!t)}},s={tablist:e,tabs:t,level:i,selected:()=>t.find(e=>e.getAttribute(`aria-selected`)===`true`),selectFromHash:()=>{let e=location.hash.slice(1).split(`/`)[i],n=t.find(t=>V(t)===e)??t[0];n!==void 0&&o(n)}};for(let[e,n]of t.entries())n.addEventListener(`click`,()=>{o(n),H()}),n.addEventListener(`keydown`,n=>{let r={[a?`ArrowDown`:`ArrowRight`]:t[(e+1)%t.length],[a?`ArrowUp`:`ArrowLeft`]:t[(e-1+t.length)%t.length],Home:t[0],End:t.at(-1)}[n.key];r!==void 0&&(n.preventDefault(),o(r),r.focus(),H())});let c=new MutationObserver(()=>{e.closest(`[hidden]`)===null&&H()});for(let e of r)c.observe(e,{attributes:!0,attributeFilter:[`hidden`]});return I.add(s),s.selectFromHash(),window.addEventListener(`hashchange`,s.selectFromHash),()=>{I.delete(s),c.disconnect(),window.removeEventListener(`hashchange`,s.selectFromHash)}}function B(e){let t=[];for(let n=e.parentElement;n!==null;n=n.parentElement)n.hasAttribute(`data-hash-segment`)&&t.push(n);return t}function V(e){return(e.textContent??``).trim().toLowerCase().replace(/[^a-z0-9]+/g,`-`).replace(/^-|-$/g,``)}function H(){let e=[];for(let{tablist:t,tabs:n,level:r,selected:i}of I){let a=i();if(a!==void 0&&t.isConnected&&t.closest(`[hidden]`)===null){e[r]={segment:V(a),first:a===n[0]};let i=r;for(let n=t.parentElement;n!==null;n=n.parentElement)if(n.classList.contains(`ui-tabs__panel`)||n.hasAttribute(`data-hash-segment`)){--i;let t=n.getAttribute(`data-hash-segment`);t!==null&&i>=0&&(e[i]={segment:t,first:!1})}}}for(;e.length>0&&(e.at(-1)?.first??!0);)e.pop();let t=e.length===0?``:`#${[...e].map(e=>e?.segment??``).join(`/`)}`;location.hash!==t&&history.replaceState(null,``,`${location.pathname}${location.search}${t}`)}var U=class extends HTMLElement{#e=!1;#t=null;connectedCallback(){this.#e||(this.#e=!0,this.innerHTML=`<div class="ui-stack toasts-demo"></div>`,F(this.querySelector(`.toasts-demo`))),this.#t=R(this)}disconnectedCallback(){this.#t?.(),this.#t=null}};export{U as ToastsDemo};