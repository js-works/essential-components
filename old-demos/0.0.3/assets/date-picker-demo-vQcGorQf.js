import{t as e}from"./de--8ZFytE_.js";import{n as t,r as n,t as r}from"./main-DU40528t.js";var i=n({...e}),a=n({de:i}),o=null,s=new Set;function c(e){o=e;for(let e of s)e()}function l(){let e=document.documentElement,t=()=>o??(e.lang||`en-US`);return{currentLocale:t,translate:(e,n)=>e===`datePicker`?a[t().split(`-`)[0]??``]?.[n]??null:null,onChange:t=>{let n=new MutationObserver(t);return n.observe(e,{attributes:!0,attributeFilter:[`lang`]}),s.add(t),()=>{n.disconnect(),s.delete(t)}}}}var u=`<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
  <path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5zM1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4H1z"/>
</svg>`,d=4,f=0,p=class extends HTMLElement{#e=l();#t=``;#n;#r;#i;#a;get value(){return this.#t}set value(e){this.#t=e,this.#s()}connectedCallback(){this.#n===void 0&&this.#o(),this.#a=this.#e.onChange?.(()=>this.#s())}disconnectedCallback(){this.#a?.(),this.#a=void 0}#o(){let e=`date-picker-demo-date-field-${++f}`;this.className=`date-picker-demo-date-field`,this.innerHTML=`
      <input class="date-picker-demo-date-field__input" readonly aria-label="${this.getAttribute(`label`)??``}">
      <button class="date-picker-demo-date-field__button" type="button" popovertarget="${e}" aria-label="Choose a date">
        ${u}
      </button>
      <div class="date-picker-demo-date-field__popup" id="${e}" popover>
        <div class="date-picker-demo-date-field__picker" data-picker></div>
      </div>`,this.#n=this.querySelector(`input`),this.#r=this.querySelector(`[popover]`),this.#i=r({i18n:this.#e,onChange:e=>{this.#t=e,this.#s(),this.#r?.hidePopover(),this.dispatchEvent(new Event(`change`,{bubbles:!0}))}}),this.#i.render(this.querySelector(`[data-picker]`)),this.#n.addEventListener(`click`,()=>this.#r?.showPopover()),this.#r.addEventListener(`beforetoggle`,e=>{if(e.newState!==`open`)return;let t=this.getBoundingClientRect(),n=this.#r;n.style.left=`${t.left}px`,n.style.top=`${t.bottom+d}px`,requestAnimationFrame(()=>{t.bottom+d+n.offsetHeight>innerHeight&&(n.style.top=`${Math.max(0,t.top-d-n.offsetHeight)}px`)})}),this.#s()}#s(){if(this.#n===void 0||this.#i===void 0)return;let e=m(this.#t);this.#n.value=e===null?``:e.toLocaleString(this.#e.currentLocale(),{dateStyle:`medium`}),this.#i.value!==this.#t&&(this.#i.value=this.#t)}};function m(e){return/^\d{4}-\d{2}-\d{2}$/.test(e)?Temporal.PlainDate.from(e):null}var h=n([`date`,`dates`,`dateTime`,`dateRange`,`dateTimeRange`,`time`,`timeRange`,`week`,`weeks`,`weekRange`,`month`,`months`,`monthRange`,`quarter`,`quarters`,`quarterRange`,`year`,`years`,`yearRange`]),g=n([`date`,`dates`,`dateTime`,`dateRange`,`dateTimeRange`,`week`,`weeks`,`weekRange`]),_=n([[``,`like the page`],[`en-US`,`en-US`],[`en-GB`,`en-GB`],[`en-GB-u-hc-h12`,`en-GB-u-hc-h12`],[`es-ES`,`es-ES`],[`fr-FR`,`fr-FR`],[`de-DE`,`de-DE`],[`de-AT`,`de-AT`],[`de-CH`,`de-CH`],[`it-IT`,`it-IT`],[`ar-SA`,`ar-SA`]]),v=n([`ar-SA`]),y=n([[`default`,`default — show adjacent days/years/decades`],[`minimal`,`minimal — hide adjacent days/years/decades`],[`maximal`,`maximal — always show 42 days in month view`]]),b=n([[`1`,`1`],[`2`,`2`],[`3`,`3`]]),x=n([[`1`,`1 — every minute`],[`5`,`5`],[`10`,`10`],[`15`,`15 — quarter hours`],[`30`,`30`],[`60`,`60 — on the hour`]]),S=n([[`default`,`Default`],[`teal`,`Teal, square`]]),C=e=>e===`teal`?t({buttonBorderRadius:`0`,cellCurrentTextColor:`light-dark(#0c8599, #3bc9db)`,cellInRangeBackgroundColor:`color-mix(in srgb, light-dark(#0c8599, #3bc9db) 15%, transparent)`,cellSelectedBackgroundColor:`light-dark(#0c8599, #3bc9db)`,cellSelectedHoverBackgroundColor:`light-dark(#0b7285, #66d9e8)`,focusRingColor:`light-dark(#0c8599, #3bc9db)`,headerAccentuatedActiveBackgroundColor:`light-dark(#0b7285, #66d9e8)`,headerAccentuatedBackgroundColor:`light-dark(#0c8599, #3bc9db)`,headerAccentuatedHoverBackgroundColor:`light-dark(#0b7285, #66d9e8)`}):t(),w=n([[`accentuateHeader`,`accentuate header`,!1],[`highlightCurrent`,`highlight current`,!0],[`highlightWeekends`,`highlight weekends`,!0],[`disableWeekends`,`disable weekends`,!0],[`showWeekNumbers`,`show week numbers`,!0],[`enableCenturyView`,`enable century view`,!1]]),T=n([`accentuateHeader`,`highlightCurrent`,`highlightWeekends`,`showWeekNumbers`]),E=(e,t)=>e.map(([e,n])=>`<option value="${e}"${e===t?` selected`:``}>${n}</option>`).join(``),D=class extends HTMLElement{#e=!1;connectedCallback(){this.#e||(this.#e=!0,this.#t())}#t(){customElements.get(`date-picker-demo-date-field`)===void 0&&customElements.define(`date-picker-demo-date-field`,p),this.innerHTML=`
  <div class="date-picker-demo">
    <div class="date-picker-demo__main">
      <div class="date-picker-demo__picker" data-picker></div>
      <p class="date-picker-demo__selection"><code>value</code>: <strong data-value></strong></p>
    </div>
    <form class="date-picker-demo__controls" data-switches>
      <label class="ui-field ui-field--stacked">Locale
        <select class="ui-select" name="locale">${E(_,``)}</select>
      </label>
      <label class="ui-field ui-field--stacked">Theme
        <select class="ui-select" name="theme">${E(S,`default`)}</select>
      </label>
      <label class="ui-field ui-field--stacked">Selection mode
        <select class="ui-select" name="selectionMode">
          ${E(h.map(e=>[e,e]),`date`)}
        </select>
      </label>
      <label class="ui-field ui-field--stacked">Max. sheets
        <select class="ui-select" name="maxSheetCount">${E(b,`1`)}</select>
      </label>
      <label class="ui-field ui-field--stacked">Calendar size
        <select class="ui-select" name="calendarSize">${E(y,`default`)}</select>
      </label>
      <label class="ui-field ui-field--stacked">Minute step
        <select class="ui-select" name="minuteStep">${E(x,`15`)}</select>
      </label>
      ${w.map(([e,t,n])=>`
      <label class="ui-field"${n?` data-day-based`:``}>
        <input class="ui-checkbox" type="checkbox" name="${e}"${T.some(t=>t===e)?` checked`:``}> ${t}
      </label>`).join(``)}
      <!-- No <label> around a date field: a click in its popup would reach the label, which clicks the input again. -->
      <div class="date-picker-demo__range">
        <div class="ui-field ui-field--stacked">Min. date
          <date-picker-demo-date-field name="minDate" label="Min. date"></date-picker-demo-date-field>
        </div>
        <div class="ui-field ui-field--stacked">Max. date
          <date-picker-demo-date-field name="maxDate" label="Max. date"></date-picker-demo-date-field>
        </div>
      </div>
    </form>
  </div>`;let e=this.querySelector(`[data-switches]`),t=this.querySelector(`[data-picker]`),n=this.querySelector(`.date-picker-demo__main`),i=this.querySelector(`[data-value]`),a=l(),o=`default`,s=r({i18n:a,onChange:()=>u()}),u=()=>{i.textContent=s.value.replaceAll(`,`,`, `)||`(nothing selected)`},d=()=>{let i=new FormData(e),l=String(i.get(`locale`)),d=String(i.get(`selectionMode`)),f=t=>O(e.querySelector(`[name="${t}"]`).value);if(i.get(`theme`)!==o){let e=document.createElement(`div`);o=String(i.get(`theme`)),e.className=t.className,e.dataset.picker=``,s.destroy(),s=r({i18n:a,theme:C(o),value:s.value,onChange:()=>u()}),t.replaceWith(e),t=e,s.render(t)}c(l===``?null:l),n.dataset.maxSheetCount=String(i.get(`maxSheetCount`)),t.dir=v.some(e=>e===l)?`rtl`:`ltr`,s.update({selectionMode:d,maxSheetCount:Number(i.get(`maxSheetCount`)),calendarSize:String(i.get(`calendarSize`)),minuteStep:Number(i.get(`minuteStep`)),minDate:f(`minDate`),maxDate:f(`maxDate`),...Object.fromEntries(w.map(([e])=>[e,i.has(e)]))});for(let t of e.querySelectorAll(`[data-day-based]`))t.hidden=!g.includes(d);u()};e.addEventListener(`change`,d),d(),s.render(t)}};function O(e){return/^\d{4}-\d{2}-\d{2}$/.test(e)?Temporal.PlainDate.from(e):null}export{D as DatePickerDemo};