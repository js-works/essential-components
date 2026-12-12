import{a as e,c as t,i as n,n as r,o as i,r as a,s as o,t as s}from"./en-DzMh7AK9.js";import{f as c,x as l}from"./index-CJrdaQrm.js";import{i as u,n as d,r as f,t as p}from"./en-B8zqTH-z.js";var m=u([`works`,`slow`,`fails`]),h=u([`Admin`,`AnnaBecker`,`JonasWeber`,`MiaSchulz`]),g=u([[`Meeting minutes`,`pdf`,`application/pdf`],[`Budget`,`xlsx`,`application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`],[`Contract`,`docx`,`application/vnd.openxmlformats-officedocument.wordprocessingml.document`],[`Architecture`,`png`,`image/png`],[`Team photo`,`jpg`,`image/jpeg`],[`Notes`,`txt`,`text/plain`]]),_=864e5,v=100;function y(e){return m.some(t=>t===e)}function b(e){let t=new Map(Array.from({length:120},(e,t)=>x(t)).map(e=>[e.name,e]));return{list:async n=>{if(await S(e()===`slow`?2e3:300,n),e()===`fails`)throw Error(`The server answered 500 Internal Server Error`);return[...t.values()]},upload:async({file:e,signal:n,onProgress:r})=>{let i=Math.max(5,Math.min(40,Math.round(e.size/5e4)));for(let e=1;e<=i;e++)await S(v,n),r(e/i);t.set(e.name,{name:e.name,size:e.size,author:`Admin`,date:new Date,url:URL.createObjectURL(e)})},delete:async e=>{await S(400),t.delete(e)}}}function x(e){let[t,n]=g[e%g.length]??g[0],r=`${t} ${String(e+1).padStart(3,`0`)}.${n}`;return{name:r,size:e*7919%3e6+1200,author:h[e%h.length]??`Admin`,date:new Date(Date.UTC(2026,11,1)-e*37%500*_-e%24*36e5),url:`data:text/plain,${encodeURIComponent(`A made-up file: ${r}`)}`}}function S(e,t){return new Promise((n,r)=>{let i=setTimeout(n,e);t?.addEventListener(`abort`,()=>{clearTimeout(i),r(t.reason)},{once:!0})})}var C=l();C.use(new c({bidiIsolation:`none`})).init({initAsync:!1,lng:document.documentElement.lang||`en-US`,fallbackLng:`en`,resources:{en:{uploadManager:p,dataTable:o,fileUpload:a,dialogs:e,toasts:s},de:{uploadManager:d,dataTable:t,fileUpload:n,dialogs:i,toasts:r}},interpolation:{escapeValue:!1}}),new MutationObserver(()=>void C.changeLanguage(document.documentElement.lang||`en-US`)).observe(document.documentElement,{attributes:!0,attributeFilter:[`lang`]});var w={currentLocale:()=>C.language,translate:(e,t,n)=>{let r=e??void 0;return C.exists(t,{ns:r})?String(C.t(t,{ns:r,...n})):null},onChange:e=>(C.on(`languageChanged`,e),()=>C.off(`languageChanged`,e))},T=`upload-manager`,E=class extends f({i18n:w}){};function D(){customElements.get(T)===void 0&&customElements.define(T,E)}var O=class extends HTMLElement{#e=!1;connectedCallback(){this.#e||(this.#e=!0,this.#t())}#t(){D(),this.innerHTML=`
  <div class="ui-stack">
    <h2 class="ui-heading">Upload manager</h2>
    <form class="ui-toolbar" data-switches>
      <label class="ui-field">Server
        <select class="ui-select" name="server">
          <option value="works">works</option>
          <option value="slow">slow</option>
          <option value="fails">fails</option>
        </select>
      </label>
      <label class="ui-field">Upload
        <select class="ui-select" name="uploadPosition">
          <option value="inline">inline</option>
          <option value="drawer">drawer</option>
        </select>
      </label>
    </form>
    <p class="ui-note">
      The attachments of a made-up place (120 files): search, filters, sorting and paging in the table; drop files
      on the dropzone below it, or in the drawer of the "Upload" action (Upload: drawer; a file of the same name
      replaces it); delete asks first.
    </p>
    <${T} class="upload-manager-demo__manager"></${T}>
  </div>
    `;let e=this.querySelector(`[data-switches]`),t=this.querySelector(T);if(e===null||t===null)return;let n=`works`;e.addEventListener(`change`,()=>{let r=new FormData(e),i=String(r.get(`server`)??``);n=y(i)?i:`works`,t.uploadPosition=r.get(`uploadPosition`)===`drawer`?`drawer`:`inline`,t.reload()}),t.service=b(()=>n)}};export{O as UploadManagerDemo};