import{i as e,n as t,s as n,t as r}from"./client-Ba5nQOjt.js";import{i,o as a}from"./styles-rF31WmKm.js";import{t as o}from"./react-CCVbvhnW.js";import"./themes-BojiDeqG.js";import{t as s}from"./create-file-upload-class-DNzrg2Fv.js";import"./main-PWe39tUu.js";function c(e){if(e.length===0)return`No files yet`;let t=new Map;for(let{status:n}of e)t.set(n,(t.get(n)??0)+1);return`${e.length} files: ${[...t].map(([e,t])=>`${t} ${e}`).join(`, `)}`}function l(e){let t=e.getAll(`attachments`).map(String);return`Sent: ${t.length===0?`nothing`:t.join(`, `)}`}var u=a({dropHint:`Dateien hierher ziehen oder`,browse:`Durchsuchen`,hintAccept:({types:e})=>`Erlaubt: ${e}`,hintMaxFiles:({count:e})=>`Maximale Anzahl Dateien: ${e.toLocaleString(`de`)}`,hintMaxFileSize:({size:e})=>`Maximale Größe pro Datei: ${e}`,fileList:`Dateien`,statusReady:`Bereit zum Hochladen`,statusQueued:`Wartet`,statusUploading:({percent:e})=>`Wird hochgeladen: ${e.toLocaleString(`de`)} %`,statusDone:`Hochgeladen`,statusError:`Hochladen fehlgeschlagen`,statusAborted:`Abgebrochen`,rejectedType:`Dieser Dateityp ist nicht erlaubt`,rejectedSize:({size:e})=>`Die Datei ist größer als ${e}`,rejectedCount:({count:e})=>`Zu viele Dateien, maximal ${e.toLocaleString(`de`)}`,upload:`Hochladen`,uploadAll:`Alle hochladen`,clear:`Leeren`,cancel:`Abbrechen`,stop:`Stoppen`,retry:`Erneut versuchen`,remove:`Entfernen`,showPreview:`Vorschau anzeigen`,closePreview:`Vorschau schließen`,validationFailed:`Die fehlgeschlagenen Dateien erneut hochladen oder entfernen.`,validationPending:`Warten, bis alle Dateien hochgeladen sind.`,validationRequired:`Bitte eine Datei hinzufügen.`}),d=a({de:u});function f(){let e=document.documentElement,t=()=>e.lang||`en-US`;return{currentLocale:t,translate:(e,n,r)=>m(t(),e,n,r),onChange:t=>{let n=new MutationObserver(t);return n.observe(e,{attributes:!0,attributeFilter:[`lang`]}),()=>n.disconnect()}}}function p(e){return{currentLocale:()=>e,translate:(t,n,r)=>m(e,t,n,r)}}function m(e,t,n,r){let i=(t===`fileUpload`?d[e.split(`-`)[0]??``]:void 0)?.[n];return typeof i==`function`?i(r):i??null}var h=n(e(),1),g=r(),_=a([`works`,`slow`,`flaky`,`fails`]),v=100;function y(e){return _.some(t=>t===e)}function b(e){return({file:t,signal:n,onProgress:r})=>new Promise((i,a)=>{let o=Math.min(5e3,1500+t.size/500),s=e===`slow`?o*4:o,c=e===`fails`?.6:e===`flaky`&&Math.random()<.5?.2+Math.random()*.7:void 0,l=0,u=()=>clearInterval(d),d=setInterval(()=>{l+=v;let e=l/s;c!==void 0&&e>=c?(u(),a(Error(`The server did not answer`))):e>=1?(u(),i(`srv-${crypto.randomUUID().slice(0,8)}`)):r(e)},v);n.addEventListener(`abort`,()=>{u(),a(n.reason)},{once:!0})})}var x=t(),S=(0,h.createContext)(`en-US`),C=o({useI18n:()=>{let e=(0,h.useContext)(S);return(0,h.useMemo)(()=>p(e),[e])}}),w=b(`works`);function T({title:e,initialLocale:t,label:n,prompt:r}){let[i,a]=(0,h.useState)(t),[o,s]=(0,h.useState)(!1),[u,d]=(0,h.useState)(!1),[f,p]=(0,h.useState)([]),[m,g]=(0,h.useState)(``);return(0,x.jsxs)(`section`,{className:`ui-stack`,children:[(0,x.jsx)(`h2`,{className:`ui-heading`,children:e}),(0,x.jsxs)(`div`,{className:`ui-toolbar`,children:[(0,x.jsxs)(`label`,{className:`ui-field`,children:[`Language`,(0,x.jsxs)(`select`,{className:`ui-select`,value:i,onChange:e=>a(e.target.value),children:[(0,x.jsx)(`option`,{value:`en-US`,children:`English`}),(0,x.jsx)(`option`,{value:`de-DE`,children:`Deutsch`})]})]}),(0,x.jsxs)(`label`,{className:`ui-field`,children:[`Required`,(0,x.jsxs)(`select`,{className:`ui-select`,value:o?`on`:`off`,onChange:e=>s(e.target.value===`on`),children:[(0,x.jsx)(`option`,{value:`off`,children:`off`}),(0,x.jsx)(`option`,{value:`on`,children:`on`})]})]}),(0,x.jsxs)(`label`,{className:`ui-field`,children:[`Error (set by the app)`,(0,x.jsxs)(`select`,{className:`ui-select`,value:u?`on`:`off`,onChange:e=>d(e.target.value===`on`),children:[(0,x.jsx)(`option`,{value:`off`,children:`off`}),(0,x.jsx)(`option`,{value:`on`,children:`on`})]})]})]}),(0,x.jsx)(S,{value:i,children:(0,x.jsxs)(`form`,{className:`ui-stack ui-stack--tight`,onSubmit:e=>{e.preventDefault(),g(l(new FormData(e.currentTarget)))},children:[(0,x.jsx)(C,{name:`attachments`,upload:w,multiple:!0,previews:!0,required:o,error:u?(0,x.jsxs)(x.Fragment,{children:[`Please check your `,(0,x.jsx)(`b`,{children:`attachments`}),`.`]}):void 0,label:n,prompt:r,onChange:p}),(0,x.jsx)(`p`,{className:`ui-note`,children:c(f)}),(0,x.jsxs)(`div`,{className:`ui-toolbar`,children:[(0,x.jsx)(`button`,{className:`ui-button`,children:`Submit`}),(0,x.jsx)(`output`,{className:`ui-result`,children:m})]})]})})]})}function E(){return(0,x.jsxs)(`div`,{className:`ui-columns`,children:[(0,x.jsx)(T,{title:`English`,initialLocale:`en-US`,label:`Attachments`}),(0,x.jsx)(T,{title:`German, own prompt (a slot)`,initialLocale:`de-DE`,label:(0,x.jsxs)(x.Fragment,{children:[`Rechnungen `,(0,x.jsx)(`small`,{children:`(PDF, a JSX label)`})]}),prompt:`Rechnungen hierher ziehen oder`})]})}function D(e){let t=(0,g.createRoot)(e);return t.render((0,x.jsx)(h.StrictMode,{children:(0,x.jsx)(E,{})})),()=>t.unmount()}var O=new Set,k=0;function A(e=document){let t=[...e.querySelectorAll(`.ui-tabs`)].filter(e=>![...O].some(t=>t.tablist===e)).map(j);return()=>{for(let e of t)e()}}function j(e){let t=[...e.querySelectorAll(`.ui-tabs__tab`)],n=[...e.parentElement?.children??[]].filter(e=>e instanceof HTMLElement&&e.classList.contains(`ui-tabs__panel`)),r=M(e),i=0;for(let t=e.parentElement;t!==null;t=t.parentElement)i+=t.classList.contains(`ui-tabs__panel`)||t.hasAttribute(`data-hash-segment`)?1:0;let a=e.classList.contains(`ui-tabs--vertical`);e.setAttribute(`role`,`tablist`),a&&e.setAttribute(`aria-orientation`,`vertical`);for(let[e,r]of t.entries()){let t=n[e],i=++k;r.id||=`ui-tab-${i}`,r.setAttribute(`role`,`tab`),r.dataset.label=(r.textContent??``).trim(),t!==void 0&&(t.id||=`ui-tabpanel-${i}`,t.setAttribute(`role`,`tabpanel`),t.setAttribute(`aria-labelledby`,r.id),r.setAttribute(`aria-controls`,t.id))}let o=e=>{for(let[r,i]of t.entries()){let t=i===e;i.setAttribute(`aria-selected`,String(t)),i.tabIndex=t?0:-1;let a=n[r];a!==void 0&&(a.hidden=!t)}},s={tablist:e,tabs:t,level:i,selected:()=>t.find(e=>e.getAttribute(`aria-selected`)===`true`),selectFromHash:()=>{let e=location.hash.slice(1).split(`/`)[i],n=t.find(t=>N(t)===e)??t[0];n!==void 0&&o(n)}};for(let[e,n]of t.entries())n.addEventListener(`click`,()=>{o(n),P()}),n.addEventListener(`keydown`,n=>{let r={[a?`ArrowDown`:`ArrowRight`]:t[(e+1)%t.length],[a?`ArrowUp`:`ArrowLeft`]:t[(e-1+t.length)%t.length],Home:t[0],End:t.at(-1)}[n.key];r!==void 0&&(n.preventDefault(),o(r),r.focus(),P())});let c=new MutationObserver(()=>{e.closest(`[hidden]`)===null&&P()});for(let e of r)c.observe(e,{attributes:!0,attributeFilter:[`hidden`]});return O.add(s),s.selectFromHash(),window.addEventListener(`hashchange`,s.selectFromHash),()=>{O.delete(s),c.disconnect(),window.removeEventListener(`hashchange`,s.selectFromHash)}}function M(e){let t=[];for(let n=e.parentElement;n!==null;n=n.parentElement)n.hasAttribute(`data-hash-segment`)&&t.push(n);return t}function N(e){return(e.textContent??``).trim().toLowerCase().replace(/[^a-z0-9]+/g,`-`).replace(/^-|-$/g,``)}function P(){let e=[];for(let{tablist:t,tabs:n,level:r,selected:i}of O){let a=i();if(a!==void 0&&t.isConnected&&t.closest(`[hidden]`)===null){e[r]={segment:N(a),first:a===n[0]};let i=r;for(let n=t.parentElement;n!==null;n=n.parentElement)if(n.classList.contains(`ui-tabs__panel`)||n.hasAttribute(`data-hash-segment`)){--i;let t=n.getAttribute(`data-hash-segment`);t!==null&&i>=0&&(e[i]={segment:t,first:!1})}}}for(;e.length>0&&(e.at(-1)?.first??!0);)e.pop();let t=e.length===0?``:`#${[...e].map(e=>e?.segment??``).join(`/`)}`;location.hash!==t&&history.replaceState(null,``,`${location.pathname}${location.search}${t}`)}var F=a({images:`image/*`,documents:`.pdf,.doc,.docx,.txt`}),I=a({"100 KB":102400,"5 MB":5242880}),L=a({3:3,5:5}),R=0,z=class extends HTMLElement{#e=!1;#t=[];connectedCallback(){this.#e||(this.#e=!0,this.#n());let e=this.querySelector(`[data-react-root]`);this.#t=[A(this),...e===null?[]:[D(e)]]}disconnectedCallback(){for(let e of this.#t)e();this.#t=[]}#n(){q();let e=`file-upload-demo-${++R}`;this.innerHTML=`
  <div class="ui-stack">
    <nav class="ui-tabs" aria-label="File upload">
      <button class="ui-tabs__tab" type="button">Custom element</button>
      <button class="ui-tabs__tab" type="button">React</button>
    </nav>
    <section class="ui-tabs__panel ui-stack">
      <form class="ui-toolbar" data-switches>
        <label class="ui-field">Server
          <select class="ui-select" name="server">
            <option value="works">works</option>
            <option value="slow">slow</option>
            <option value="flaky">flaky</option>
            <option value="fails">fails</option>
          </select>
        </label>
        <label class="ui-field">Accept
          <select class="ui-select" name="accept">
            <option value="any">any</option>
            <option value="images">images</option>
            <option value="documents">documents</option>
          </select>
        </label>
        <label class="ui-field">Max. file size
          <select class="ui-select" name="maxFileSize">
            <option value="none">none</option>
            <option value="100 KB">100 KB</option>
            <option value="5 MB">5 MB</option>
          </select>
        </label>
        <label class="ui-field">Max. files
          <select class="ui-select" name="maxFiles">
            <option value="none">none</option>
            <option value="3">3</option>
            <option value="5">5</option>
          </select>
        </label>
        <label class="ui-field">Parallel uploads
          <select class="ui-select" name="maxParallel">
            <option value="1">1</option>
            <option value="3" selected>3</option>
          </select>
        </label>
        <label class="ui-field">Multiple
          <select class="ui-select" name="multiple">
            <option value="off">off</option>
            <option value="on" selected>on</option>
          </select>
        </label>
        <label class="ui-field">Manual upload
          <select class="ui-select" name="manualUpload">
            <option value="off">off</option>
            <option value="on">on</option>
          </select>
        </label>
        <label class="ui-field">Previews
          <select class="ui-select" name="previews">
            <option value="off">off</option>
            <option value="on" selected>on</option>
          </select>
        </label>
        <label class="ui-field">Remove done
          <select class="ui-select" name="removeDone">
            <option value="off">off</option>
            <option value="on">on</option>
          </select>
        </label>
        <label class="ui-field">Density
          <select class="ui-select" name="density">
            <option value="compact">compact</option>
            <option value="normal" selected>normal</option>
            <option value="comfortable">comfortable</option>
          </select>
        </label>
        <label class="ui-field">Required
          <select class="ui-select" name="required">
            <option value="off">off</option>
            <option value="on">on</option>
          </select>
        </label>
        <label class="ui-field">Error (set by the app)
          <select class="ui-select" name="error">
            <option value="off">off</option>
            <option value="on">on</option>
          </select>
        </label>
        <label class="ui-field">Disabled
          <select class="ui-select" name="disabled">
            <option value="off">off</option>
            <option value="on">on</option>
          </select>
        </label>
      </form>
      <div class="ui-columns">
        <section class="ui-stack">
          <h2 class="ui-heading">Default look</h2>
          <form class="upload-form ui-stack ui-stack--tight">
            <label class="ui-label" for="${e}">Attachments (a label of the page)</label>
            <file-upload id="${e}" name="attachments"></file-upload>
            <p class="ui-note" data-state></p>
            <div class="ui-toolbar">
              <button class="ui-button">Submit</button>
              <output class="ui-result"></output>
            </div>
          </form>
        </section>
        <section class="ui-stack">
          <h2 class="ui-heading">Own theme, styles, part and slot</h2>
          <form class="upload-form ui-stack ui-stack--tight">
            <acme-upload name="attachments" label="Invoices (its own label)">
              <span slot="prompt">Drop your invoices here or</span>
            </acme-upload>
            <p class="ui-note" data-state></p>
            <div class="ui-toolbar">
              <button class="ui-button">Submit</button>
              <output class="ui-result"></output>
            </div>
          </form>
        </section>
      </div>
    </section>
    <section class="ui-tabs__panel" hidden>
      <div data-react-root></div>
    </section>
  </div>
    `;let t=this.querySelector(`[data-switches]`),n=[...this.querySelectorAll(`file-upload, acme-upload`)];for(let e of n){let t=e.parentElement?.querySelector(`[data-state]`);t!=null&&(t.textContent=c(e.items),e.addEventListener(`change`,()=>{t.textContent=c(e.items)}))}for(let e of this.querySelectorAll(`.upload-form`)){let t=e.querySelector(`output`);e.addEventListener(`submit`,n=>{n.preventDefault(),t!==null&&(t.value=l(new FormData(e)))})}t!==null&&(t.addEventListener(`change`,()=>V(t,n)),V(t,n))}},B=a([`compact`,`normal`,`comfortable`]);function V(e,t){let n=new FormData(e),r=e=>String(n.get(e)??``),i=r(`server`),a=b(y(i)?i:`works`);for(let e of t)e.upload=a,e.accept=F[r(`accept`)]??``,e.maxFileSize=I[r(`maxFileSize`)]??1/0,e.maxFiles=L[r(`maxFiles`)]??1/0,e.maxParallel=Number(r(`maxParallel`)),e.multiple=r(`multiple`)===`on`,e.manualUpload=r(`manualUpload`)===`on`,e.previews=r(`previews`)===`on`,e.removeDone=r(`removeDone`)===`on`,e.density=B.find(e=>e===r(`density`))??`normal`,e.required=r(`required`)===`on`,e.error=r(`error`)===`on`?`Please check your attachments.`:``,e.disabled=r(`disabled`)===`on`}var H=f(),U=`light-dark(#0ca678, #20c997)`,W=`light-dark(#e6fcf5, #0b3b2e)`,G=class extends s({i18n:H}){},K=class extends s({i18n:H,theme:i({focusRingColor:U,focusRingOffset:`1px`,dragOverBorderColor:U,progressColor:U,buttonHoverBackgroundColor:W,thumbnailBackgroundColor:W,progressTrackColor:W,previewBackgroundColor:W,borderRadius:`2px`,buttonBorderRadius:`2px`,previewBorderRadius:`2px`,fontFamily:`Georgia, serif`,fontSize:`0.9375rem`}),styles:`.root { border-style: dashed; }`}){};function q(){customElements.get(`file-upload`)===void 0&&(customElements.define(`file-upload`,G),customElements.define(`acme-upload`,K))}export{z as FileUploadDemo};