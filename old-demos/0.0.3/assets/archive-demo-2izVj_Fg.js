import{n as e,r as t,t as n}from"./main-D-3Eclvm.js";var r=l({zip:{label:`ZIP`,extension:`zip`,create:e=>n(e)},"zip-store":{label:`ZIP, stored (no compression)`,extension:`zip`,create:e=>n(e,{compression:`store`})},tgz:{label:`TAR.GZ`,extension:`tar.gz`,create:t=>e(t,{gzip:!0})},tar:{label:`TAR`,extension:`tar`,create:t=>e(t)},gz:{label:`GZ (the first file only)`,extension:`gz`,create:e=>t(e[0]?.data??``)}}),i=class extends HTMLElement{#e=!1;connectedCallback(){this.#e||(this.#e=!0,this.#t())}#t(){this.innerHTML=`
  <div class="ui-stack">
    <h2 class="ui-heading">Archive</h2>
    <p class="ui-note">
      A ZIP, a TAR (also gzipped) or a gzipped file, made in the browser without dependencies: choose files (or take the
      sample files), the archive downloads.
    </p>
    <form class="ui-toolbar" data-form>
      <label class="ui-field">Format
        <select class="ui-select" name="format">
          ${Object.entries(r).map(([e,{label:t}])=>`<option value="${e}">${t}</option>`).join(``)}
        </select>
      </label>
      <label class="ui-field">Files
        <input type="file" name="files" multiple>
      </label>
      <button class="ui-button ui-button--primary" type="submit" name="chosen" disabled>Download</button>
      <button class="ui-button" type="submit" name="sample">Download the sample files</button>
    </form>
    <p class="ui-note" data-result role="status"></p>
  </div>
    `;let e=this.querySelector(`[data-form]`),t=this.querySelector(`[data-result]`),n=e?.querySelector(`input[name="files"]`),i=e?.querySelector(`button[name="chosen"]`);e!==null&&t!==null&&n!=null&&i!=null&&(n.addEventListener(`change`,()=>{i.disabled=(n.files?.length??0)===0}),e.addEventListener(`submit`,i=>{i.preventDefault();let s=new FormData(e).get(`format`),c=Object.keys(r).find(e=>e===s)??`zip`,l=i.submitter instanceof HTMLButtonElement&&i.submitter.name===`sample`;a(l?o():[...n.files??[]].map(e=>({name:e.name,data:e})),c,l?`sample`:`files`,t)}))}};async function a(e,t,n,i){let a=performance.now(),{create:o,extension:l}=r[t],u=`${n}.${l}`;try{let n=await o(e),r=(t===`gz`?e.slice(0,1):e).reduce((e,t)=>e+s(t.data),0),l=document.createElement(`a`);l.href=URL.createObjectURL(n),l.download=u,l.click(),setTimeout(()=>URL.revokeObjectURL(l.href),1e3),i.textContent=`${t===`gz`?1:e.length} files, ${c(r)} → ${c(n.size)} (${u}, ${Math.round(performance.now()-a)} ms)`}catch(e){i.textContent=`Failed: ${e instanceof Error?e.message:String(e)}`}}function o(){return[{name:`readme.txt`,data:`An archive made in the browser.
`.repeat(100)},{name:`notes/Übersicht.md`,data:`# Übersicht

Grüße aus dem Browser.
`},{name:`random.bin`,data:crypto.getRandomValues(new Uint8Array(2048))}]}function s(e){return typeof e==`string`?new TextEncoder().encode(e).length:e instanceof Blob?e.size:e.byteLength}function c(e){return`${new Intl.NumberFormat(`en-US`).format(e)} bytes`}function l(e){return typeof e==`object`&&e&&(Object.values(e).forEach(l),Object.freeze(e)),e}export{i as ArchiveDemo};