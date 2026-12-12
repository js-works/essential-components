import{i as e,n as t,s as n,t as r}from"./client-Ba5nQOjt.js";import{n as i,r as a,t as o}from"./create-system-banner-class-DHXl7jCU.js";import{n as s,r as c}from"./components-B5hOi7_m.js";import{Mt as l,Tt as u}from"./index-CJrdaQrm.js";var d=class{#e=[];#t=-1;#n;constructor(e){this.#n=e}get back(){return this.#e[this.#t-1]}get forward(){return this.#e[this.#t+1]}push(e){this.#e=[...this.#e.slice(0,this.#t+1),e],this.#t++,this.#n(e)}go(e){let t=this.#t+e;t>=0&&t<this.#e.length&&(this.#t=t,this.#n(this.#e[t]))}};function f(e,t,n){let{modules:r,records:i,switcher:a=[],onEvent:o=()=>{}}=n,s=r.flatMap(e=>`children`in e?e.children:[e]),c=e=>s.find(t=>t.id!==`/`&&(e===t.id||e.startsWith(`${t.id}/`))),l=e=>{let t=c(e);return t===void 0?void 0:i[t.id]?.[e.slice(t.id.length+1)]},u=e=>l(e)??c(e)?.label??`Home`,f=new d(n=>{let r=c(n),a=l(n),o=[...r===void 0?[]:[{label:r.label,href:r.href}],...a===void 0?[]:[{label:a}]],s=r===void 0||a!==void 0?void 0:i[r.id];e.activeModule=r?.id??(n===`/`?`/`:``),e.crumbs=o,e.back=f.back===void 0?null:{page:u(f.back)},e.forward=f.forward===void 0?null:{page:u(f.forward)},t.innerHTML=s===void 0?`<p>The page <code>${n}</code>.</p>`:`<p>${r.label}: ${Object.entries(s).map(([e,t])=>`<a href="${r.id}/${e}">${t}</a>`).join(`, `)}</p>`});e.addEventListener(`navigate`,t=>{let{href:n}=t.detail,r=e.switcher.find(e=>e.href===n);t.preventDefault(),o(`navigate ${n}`),r===void 0?f.push(n):(e.activeSwitcherItem=r.id,e.heading=r.label,e.icon=r.icon??e.icon)}),e.addEventListener(`back`,e=>{e.preventDefault(),o(`back`),f.go(-1)}),e.addEventListener(`collapse-change`,()=>o(`collapse-change ${e.collapsed}`)),e.addEventListener(`forward`,e=>{e.preventDefault(),o(`forward`),f.go(1)}),t.addEventListener(`click`,e=>{let t=e.target.closest(`a`);t!==null&&(e.preventDefault(),f.push(t.getAttribute(`href`)??`/`))}),e.homeHref=`/`,e.modules=r,e.switcher=a,f.push(`/`)}var p=n(e(),1),m=r(),h=t(),g=Object.freeze([{id:`overview`,title:`Overview`,href:`/overview`},{id:`projects`,title:`Projects`,href:`/projects`,group:`Work`},{id:`tasks`,title:`Tasks`,href:`/tasks`,group:`Work`},{id:`invoices`,title:`Invoices`,href:`/invoices`,group:`Finance`}]),_=s({useI18n:()=>u}),v=c({useI18n:()=>u});function y(){let[e,t]=(0,p.useState)(`projects`),[n,r]=(0,p.useState)(`empty`),i=g.find(t=>t.id===e)?.title??``;return(0,h.jsxs)(`div`,{className:`cockpit-demo__react`,children:[(0,h.jsx)(`nav`,{className:`cockpit-demo__tree`,"aria-label":`React demo navigation`,children:(0,h.jsx)(_,{"data-tree":!0,items:g,active:e,onNavigate:e=>{e.preventDefault(),t(e.detail.id)},top:(0,h.jsx)(`strong`,{className:`cockpit-demo__tree-top`,children:`React`})})}),(0,h.jsxs)(`div`,{className:`cockpit-demo__frame ui-stack`,children:[(0,h.jsxs)(`label`,{className:`ui-field`,children:[`Kind`,(0,h.jsxs)(`select`,{className:`ui-select`,value:n,onChange:e=>r(e.target.value),children:[(0,h.jsx)(`option`,{value:`empty`,children:`Empty`}),(0,h.jsx)(`option`,{value:`no-results`,children:`No results`}),(0,h.jsx)(`option`,{value:`forbidden`,children:`No access`})]})]}),(0,h.jsx)(v,{kind:n,heading:n===`empty`?`No ${i.toLowerCase()} yet`:``,actionLabel:`Add`})]})]})}function b(e){let t=(0,m.createRoot)(e);return t.render((0,h.jsx)(y,{})),()=>t.unmount()}var x=new Set,S=0;function C(e=document){let t=[...e.querySelectorAll(`.ui-tabs`)].filter(e=>![...x].some(t=>t.tablist===e)).map(w);return()=>{for(let e of t)e()}}function w(e){let t=[...e.querySelectorAll(`.ui-tabs__tab`)],n=[...e.parentElement?.children??[]].filter(e=>e instanceof HTMLElement&&e.classList.contains(`ui-tabs__panel`)),r=T(e),i=0;for(let t=e.parentElement;t!==null;t=t.parentElement)i+=t.classList.contains(`ui-tabs__panel`)||t.hasAttribute(`data-hash-segment`)?1:0;let a=e.classList.contains(`ui-tabs--vertical`);e.setAttribute(`role`,`tablist`),a&&e.setAttribute(`aria-orientation`,`vertical`);for(let[e,r]of t.entries()){let t=n[e],i=++S;r.id||=`ui-tab-${i}`,r.setAttribute(`role`,`tab`),r.dataset.label=(r.textContent??``).trim(),t!==void 0&&(t.id||=`ui-tabpanel-${i}`,t.setAttribute(`role`,`tabpanel`),t.setAttribute(`aria-labelledby`,r.id),r.setAttribute(`aria-controls`,t.id))}let o=e=>{for(let[r,i]of t.entries()){let t=i===e;i.setAttribute(`aria-selected`,String(t)),i.tabIndex=t?0:-1;let a=n[r];a!==void 0&&(a.hidden=!t)}},s={tablist:e,tabs:t,level:i,selected:()=>t.find(e=>e.getAttribute(`aria-selected`)===`true`),selectFromHash:()=>{let e=location.hash.slice(1).split(`/`)[i],n=t.find(t=>E(t)===e)??t[0];n!==void 0&&o(n)}};for(let[e,n]of t.entries())n.addEventListener(`click`,()=>{o(n),D()}),n.addEventListener(`keydown`,n=>{let r={[a?`ArrowDown`:`ArrowRight`]:t[(e+1)%t.length],[a?`ArrowUp`:`ArrowLeft`]:t[(e-1+t.length)%t.length],Home:t[0],End:t.at(-1)}[n.key];r!==void 0&&(n.preventDefault(),o(r),r.focus(),D())});let c=new MutationObserver(()=>{e.closest(`[hidden]`)===null&&D()});for(let e of r)c.observe(e,{attributes:!0,attributeFilter:[`hidden`]});return x.add(s),s.selectFromHash(),window.addEventListener(`hashchange`,s.selectFromHash),()=>{x.delete(s),c.disconnect(),window.removeEventListener(`hashchange`,s.selectFromHash)}}function T(e){let t=[];for(let n=e.parentElement;n!==null;n=n.parentElement)n.hasAttribute(`data-hash-segment`)&&t.push(n);return t}function E(e){return(e.textContent??``).trim().toLowerCase().replace(/[^a-z0-9]+/g,`-`).replace(/^-|-$/g,``)}function D(){let e=[];for(let{tablist:t,tabs:n,level:r,selected:i}of x){let a=i();if(a!==void 0&&t.isConnected&&t.closest(`[hidden]`)===null){e[r]={segment:E(a),first:a===n[0]};let i=r;for(let n=t.parentElement;n!==null;n=n.parentElement)if(n.classList.contains(`ui-tabs__panel`)||n.hasAttribute(`data-hash-segment`)){--i;let t=n.getAttribute(`data-hash-segment`);t!==null&&i>=0&&(e[i]={segment:t,first:!1})}}}for(;e.length>0&&(e.at(-1)?.first??!0);)e.pop();let t=e.length===0?``:`#${[...e].map(e=>e?.segment??``).join(`/`)}`;location.hash!==t&&history.replaceState(null,``,`${location.pathname}${location.search}${t}`)}var O=e=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${e}</svg>`,k=O(`<path d="M3 21l18 0"/><path d="M5 21v-14l8 -4v18"/><path d="M19 21v-10l-6 -4"/><path d="M9 9v.01"/>`),A=Object.freeze([{id:`projects`,label:`Projects`,description:`Projects, their tasks and the people on them`,href:`/apps/projects`,icon:k},{id:`invoices`,label:`Invoices`,description:`Invoices to customers, their payments and reminders`,href:`/apps/invoices`,icon:O(`<path d="M5 21v-16a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v16l-3 -2l-2 2l-2 -2l-2 2l-2 -2l-3 2"/>`)},{id:`contracts`,label:`Contracts`,description:`Contracts with suppliers, their terms and renewals`,href:`/apps/contracts`,icon:O(`<path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2"/>`)}]),j=Object.freeze([{id:`/`,label:`Overview`,href:`/`,icon:k},{id:`/projects`,label:`Projects`,href:`/projects`},{id:`team`,label:`Team`,children:[{id:`/people`,label:`People`,href:`/people`},{id:`/roles`,label:`Roles`,href:`/roles`}]}]),M=Object.freeze({p1:`Website relaunch`,p2:`New office`}),N=Object.freeze({accentColor:`#0f766e`,fontFamily:`Georgia, serif`,headerTabActiveBackgroundColor:`light-dark(#ccfbf1, #134e4a)`,headerBorderRadius:`999px`}),P=Object.freeze([{id:`dashboard`,title:`Dashboard`,href:`/dashboard`,icon:O(`<path d="M4 4h6v8h-6z"/><path d="M4 16h6v4h-6z"/><path d="M14 12h6v8h-6z"/><path d="M14 4h6v4h-6z"/>`)},{id:`projects`,title:`Projects`,href:`/projects`,icon:k,group:`Work`,description:`Projects and their tasks`},{id:`tasks`,title:`Tasks`,href:`/tasks`,group:`Work`,subgroup:`Planning`,badge:{text:`5`}},{id:`calendar`,title:`Calendar`,href:`/calendar`,group:`Work`,subgroup:`Planning`},{id:`timesheets`,title:`Timesheets`,href:`/timesheets`,group:`Work`,subgroup:`Planning`},{id:`invoices`,title:`Invoices`,href:`/invoices`,group:`Finance`,subgroup:`Billing`,badge:{text:`2`,tone:`danger`,label:`2 overdue`}},{id:`payments`,title:`Payments`,href:`/payments`,group:`Finance`,subgroup:`Billing`},{id:`reports`,title:`Reports`,href:`/reports`,group:`Finance`,badge:{text:`New`,tone:`info`}}]),F=Object.freeze([{name:`Finance`,subgroups:[{name:`Billing`,icon:O(`<path d="M3 5m0 3a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3z"/><path d="M3 10l18 0"/>`)}]}]),I=O(`<path d="M12 17.75l-6.172 3.245l1.179-6.873l-5-4.867l6.9-1l3.086-6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873z"/>`),L=O(`<path d="M12 5l0 14"/><path d="M5 12l14 0"/>`),R=(e,t,n=!1)=>[[...n?[{id:`new`,label:`New item`,icon:L,inline:!0,onSelect:()=>t(`menu: new item in ${e}`)}]:[],{id:`open-new-tab`,label:`Open in a new tab`,onSelect:()=>t(`menu: open ${e} in a new tab`)},{id:`copy-link`,label:`Copy link`,onSelect:()=>t(`menu: copy the link of ${e}`)}],[{id:`favorite`,label:`Add to favorites`,icon:I,inline:!0,onSelect:()=>t(`menu: add ${e} to the favorites`)}]];function z(e){let t=new Map;for(let{group:e,subgroup:n}of P)e!==void 0&&n!==void 0&&t.set(e,(t.get(e)??new Set).add(n));return[...t].map(([t,n])=>({name:t,subgroups:[...n].map(n=>({...F.find(e=>e.name===t)?.subgroups.find(e=>e.name===n),name:n,menu:R(n,e,!0)}))}))}var B=0,V=class extends HTMLElement{#e=!1;#t=[];connectedCallback(){this.#e||(this.#e=!0,this.#n()),this.#t=[C(this),b(this.querySelector(`[data-react]`))]}disconnectedCallback(){for(let e of this.#t)e();this.#t=[]}#n(){let e=H(),t=++B;this.innerHTML=`
  <div class="ui-stack">
    <nav class="ui-tabs" aria-label="Cockpit">
      <button class="ui-tabs__tab" type="button">App frame</button>
      <button class="ui-tabs__tab" type="button">Nav tree</button>
      <button class="ui-tabs__tab" type="button">Status view</button>
      <button class="ui-tabs__tab" type="button">System banner</button>
      <button class="ui-tabs__tab" type="button">React</button>
      <button class="ui-tabs__tab" type="button">Cockpit</button>
    </nav>
    <section class="ui-tabs__panel ui-stack">
      <p class="ui-note">The frame of an app (<code>createAppFrameClass()</code>): the title (here a switcher), the
        modules as tabs (a menu when narrow; "Team" a folder) or as a tree (<code>nav="tree"</code>, collapsible to a
        rail), the breadcrumb, Back and Forward, and the app's content in its default slot. It never changes the URL: it
        fires <code>navigate</code>, <code>back</code>, <code>forward</code> and <code>collapse-change</code>, which a
        router answers (here a made-up one). Its texts follow the page's language.</p>
      <form class="ui-toolbar" data-switches>
        <label class="ui-field"><input class="ui-checkbox" type="checkbox" name="tree"> Tree</label>
        <label class="ui-field"><input class="ui-checkbox" type="checkbox" name="switcher" checked> Switcher</label>
        <label class="ui-field"><input class="ui-checkbox" type="checkbox" name="descriptions" checked> Descriptions</label>
        <label class="ui-field">Width
          <select class="ui-select" name="width">
            <option value="">full</option>
            <option value="760px">760px (the tabs a menu)</option>
            <option value="560px">560px (no Back and Forward)</option>
          </select>
        </label>
      </form>
      <h2 class="ui-heading">Default look</h2>
      <div class="cockpit-demo__frame" data-frame>
        <${e.plain} data-header="${t}-plain"><div class="cockpit-demo__page" data-page></div></${e.plain}>
      </div>
      <h2 class="ui-heading">Own theme</h2>
      <div class="cockpit-demo__frame" data-frame>
        <${e.themed} data-header="${t}-themed"><div class="cockpit-demo__page" data-page></div></${e.themed}>
      </div>
      <h2 class="ui-heading">Events</h2>
      <output class="ui-result cockpit-demo__log" data-log></output>
    </section>
    <section class="ui-tabs__panel ui-stack" hidden>
      <p class="ui-note">The navigation tree of the cockpit's sidebar on its own (<code>createNavTreeClass()</code>): the
        groups as headings, the folders (collapsible), the items as links. A click fires
        <code>navigate</code>, which a router cancels to navigate itself (here: the item becomes the active one); a middle
        click opens a new tab. The host gives the width and wraps it in a <code>&lt;nav&gt;</code>; with a height (here
        420px), the list scrolls between the slots <code>top</code> and <code>bottom</code>.</p>
      <form class="ui-toolbar" data-tree-switches>
        <label class="ui-field">Groups
          <select class="ui-select" name="display">
            <option value="sections" selected>As sections</option>
            <option value="select">One at a time (a dropdown)</option>
          </select>
        </label>
        <label class="ui-field"><input class="ui-checkbox" type="checkbox" name="collapsible"> Collapsible groups</label>
        <label class="ui-field"><input class="ui-checkbox" type="checkbox" name="marked" checked> Marked items</label>
        <label class="ui-field"><input class="ui-checkbox" type="checkbox" name="slots" checked> Top and bottom</label>
        <label class="ui-field"><input class="ui-checkbox" type="checkbox" name="menus" checked> Menus</label>
        <label class="ui-field">Density
          <select class="ui-select" name="density">
            <option value="compact">Compact</option>
            <option value="normal" selected>Normal</option>
            <option value="comfortable">Comfortable</option>
          </select>
        </label>
      </form>
      <nav class="cockpit-demo__tree" aria-label="Demo navigation">
        <${e.tree} data-tree></${e.tree}>
      </nav>
      <h2 class="ui-heading">Events</h2>
      <output class="ui-result cockpit-demo__log" data-tree-log></output>
    </section>
    <section class="ui-tabs__panel ui-stack" hidden>
      <p class="ui-note">Why there is nothing (else) to show (<code>createStatusViewClass()</code>): inline in a page
        (an empty list, no results), or as a screen of its own (not found, no access, an error). Every part only when
        given: a kind's icon, heading and message (each replaceable), the brand, the button (it fires
        <code>action</code>), the footer, the hint. Its texts follow the page's language.</p>
      <form class="ui-toolbar" data-status-switches>
        <label class="ui-field">Layout
          <select class="ui-select" name="layout">
            <option value="inline" selected>Inline</option>
            <option value="screen">Screen (a frame of 560px)</option>
          </select>
        </label>
        <label class="ui-field">Kind
          <select class="ui-select" name="kind">
            <option value="default">Default (none)</option>
            <option value="empty" selected>Empty</option>
            <option value="no-results">No results</option>
            <option value="not-found">Not found</option>
            <option value="forbidden">No access</option>
            <option value="expired">Session expired</option>
            <option value="maintenance">Maintenance</option>
            <option value="error">Error</option>
          </select>
        </label>
        <label class="ui-field"><input class="ui-checkbox" type="checkbox" name="action" checked> Button</label>
        <label class="ui-field"><input class="ui-checkbox" type="checkbox" name="brand"> Brand</label>
        <label class="ui-field"><input class="ui-checkbox" type="checkbox" name="own"> Own texts and icon</label>
        <label class="ui-field"><input class="ui-checkbox" type="checkbox" name="extras"> Extras (slots)</label>
      </form>
      <div class="cockpit-demo__frame" data-status-frame>
        <${e.status} data-status></${e.status}>
      </div>
      <h2 class="ui-heading">Events</h2>
      <output class="ui-result cockpit-demo__log" data-status-log></output>
    </section>
    <section class="ui-tabs__panel ui-stack" hidden>
      <p class="ui-note">A strip for what every user must see (<code>createSystemBannerClass()</code>): maintenance, a
        test environment, acting as another user. In the cockpit its slot <code>banner</code>, above everything (the
        package's own demo shows one). The button fires <code>action</code>, the close button <code>dismiss</code>
        (not canceled, the banner hides itself; here it comes back after a second).</p>
      <form class="ui-toolbar" data-banner-switches>
        <label class="ui-field">Tone
          <select class="ui-select" name="tone">
            <option value="info" selected>Info</option>
            <option value="warning">Warning</option>
            <option value="danger">Danger</option>
            <option value="success">Success</option>
          </select>
        </label>
        <label class="ui-field"><input class="ui-checkbox" type="checkbox" name="action" checked> Button</label>
        <label class="ui-field"><input class="ui-checkbox" type="checkbox" name="dismissible" checked> Close button</label>
      </form>
      <div class="cockpit-demo__frame">
        <${e.banner} data-banner></${e.banner}>
        <div class="cockpit-demo__page">The page below the banner.</div>
      </div>
      <h2 class="ui-heading">Events</h2>
      <output class="ui-result cockpit-demo__log" data-banner-log></output>
    </section>
    <section class="ui-tabs__panel ui-stack" hidden>
      <p class="ui-note">The React components of <code>@local/cockpit/react</code>
        (<code>createNavTreeComponent()</code>, <code>createStatusViewComponent()</code>, …): the elements' properties
        as props, their slots as nodes (<code>top</code>), their events as callbacks (<code>onNavigate</code>), the
        texts through a hook (<code>useI18n</code>). A click on an item makes it the active one; the status view's
        heading follows it.</p>
      <div data-react></div>
    </section>
    <section class="ui-tabs__panel ui-stack" hidden>
      <p class="ui-note">The cockpit (<code>createCockpitClass()</code>) is this page: the navigation (sidebar, topbar,
        app switcher or bottom bar: the footer's "Navigation"), the search (Ctrl K), the taskbar, the start page. It owns
        the first segment of the URL hash, so it does not run a second time in here. Its own demo, with 3, 30 or 100
        made-up apps: <code>npm run dev</code> in <code>packages/universal/cockpit</code>.</p>
    </section>
  </div>`;let n=this.querySelector(`[data-log]`),r=e=>{n.textContent=`${e}\n${n.textContent??``}`.split(`
`).slice(0,8).join(`
`)},i=this.querySelector(`[data-switches]`),a=[...this.querySelectorAll(`[data-header]`)];for(let e of a)e.icon=k,e.heading=`Projects`,e.activeSwitcherItem=`projects`,f(e,e.querySelector(`[data-page]`),{modules:j,records:{"/projects":M},onEvent:r});let o=()=>{let e=new FormData(i),t=e.get(`descriptions`)!==null,n=e.get(`switcher`)===null?[]:A.map(e=>t?e:{...e,description:void 0});for(let t of a)t.switcher=n,t.nav=e.get(`tree`)===null?`tabs`:`tree`;for(let t of this.querySelectorAll(`[data-frame]`))t.style.maxWidth=String(e.get(`width`)??``)};i.addEventListener(`change`,o),o(),this.#a(),this.#i(),this.#r()}#r(){let e=this.querySelector(`[data-banner]`),t=this.querySelector(`[data-banner-log]`),n=this.querySelector(`[data-banner-switches]`),r=Object.freeze({info:`A new version is available. Reload to get it.`,warning:`Maintenance on Sunday, 8 to 10 am: the apps will not be available.`,danger:`You are acting as Jane Doe. Everything you do is done in her name.`,success:`All systems are running again.`}),i=e=>{t.textContent=`${e}\n${t.textContent??``}`.split(`
`).slice(0,8).join(`
`)};e.addEventListener(`action`,()=>i(`action (${e.tone})`)),e.addEventListener(`dismiss`,()=>{i(`dismiss (${e.tone})`),setTimeout(()=>{e.hidden=!1},1e3)});let a=()=>{let t=new FormData(n);e.tone=String(t.get(`tone`)),e.message=r[e.tone],e.actionLabel=t.get(`action`)===null?``:e.tone===`danger`?`Stop`:`Details`,e.dismissible=t.get(`dismissible`)!==null};n.addEventListener(`change`,a),a()}#i(){let e=this.querySelector(`[data-status]`),t=this.querySelector(`[data-status-frame]`),n=this.querySelector(`[data-status-log]`),r=this.querySelector(`[data-status-switches]`),i=Object.freeze({default:`New project`,empty:`New project`,"no-results":`Clear filters`,"not-found":`Back to start`,forbidden:`Request access`,expired:`Sign in again`,maintenance:`Try again`,error:`Try again`});e.addEventListener(`action`,()=>{n.textContent=`action (${e.kind})\n${n.textContent??``}`.split(`
`).slice(0,8).join(`
`)});let a=()=>{let n=new FormData(r),a=n.get(`own`)!==null,o=n.get(`extras`)!==null;e.layout=n.get(`layout`)===`screen`?`screen`:`inline`,e.kind=String(n.get(`kind`)),e.actionLabel=n.get(`action`)===null?``:i[e.kind],e.headline=n.get(`brand`)===null?``:`Back Office`,e.subheadline=n.get(`brand`)===null?``:`Acme Corporate`,e.heading=a?`No projects yet`:``,e.message=a?`Projects group the tasks and the people working on them.`:``,e.innerHTML=(a?k.replace(`<svg `,`<svg slot="icon" `):``)+(o?`<p class="cockpit-demo__status-id">Error id: 7f3a-91c2</p>
          <span slot="footer">Need help? <a href="mailto:support@example.com">Contact support</a></span>
          <span slot="hint">© Acme Corporate</span>`:``),t.classList.toggle(`cockpit-demo__status`,e.layout===`screen`)};r.addEventListener(`change`,a),a()}#a(){let e=this.querySelector(`[data-tree]`),t=this.querySelector(`[data-tree-log]`),n=this.querySelector(`[data-tree-switches]`);e.active=`projects`;let r=e=>{t.textContent=`${e}\n${t.textContent??``}`.split(`
`).slice(0,8).join(`
`)};e.addEventListener(`navigate`,t=>{let{id:n,href:i}=t.detail;t.preventDefault(),e.active=n,r(`navigate ${i} (canceled: the router's)`)});let i=()=>{let t=new FormData(n);e.groupDisplay=t.get(`display`)===`select`?`select`:`sections`,e.collapsibleGroups=t.get(`collapsible`)!==null,e.marked=t.get(`marked`)===null?[]:[`tasks`,`invoices`],e.density=String(t.get(`density`)),e.items=t.get(`menus`)===null?P:P.map(e=>({...e,menu:R(e.title,r)})),e.groups=t.get(`menus`)===null?F:z(r),e.innerHTML=t.get(`slots`)===null?``:`<strong slot="top" class="cockpit-demo__tree-top">Acme Projects</strong>
          <a slot="bottom" class="cockpit-demo__tree-bottom" href="mailto:support@example.com">Help and support</a>`};n.addEventListener(`change`,i),i()}};function H(){let e={plain:`cockpit-demo-header`,themed:`cockpit-demo-header-themed`,tree:`cockpit-demo-nav-tree`,status:`cockpit-demo-status-view`,banner:`cockpit-demo-system-banner`};return customElements.get(e.plain)===void 0&&(customElements.define(e.plain,a({i18n:u})),customElements.define(e.themed,a({theme:N,i18n:u})),customElements.define(e.tree,l({i18n:u})),customElements.define(e.status,i({i18n:u})),customElements.define(e.banner,o({i18n:u}))),e}export{V as CockpitDemo};