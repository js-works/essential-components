function e(t){if(typeof t==`object`&&t){for(let n of Object.values(t))e(n);Object.freeze(t)}return t}function t(e){return Object.fromEntries(Object.entries(e).filter(([,e])=>e!==void 0))}function n(e){return String(e).padStart(2,`0`)}var r=new Map,i=new Map,a=new Map,o=class{#e;constructor(e){this.#e=e}get locale(){return this.#e()}formatDate(e,t){return this.#n(t).format(e)}formatDateRange(e,t,n){return this.#n(n).formatRange(e,t)}formatNumber(e){let t=this.locale,n=i.get(t);return n===void 0&&(n=new Intl.NumberFormat(t),i.set(t,n)),n.format(e)}formatDay(e){return this.formatDate(s(1970,1,e),{day:`numeric`})}formatYear(e){return this.formatDate(s(e,1,1),{year:`numeric`})}formatDecade(e){let t=Math.floor(e/10)*10;return this.formatDateRange(s(t,1,1),s(t+9,1,1),{year:`numeric`})}formatCentury(e){let t=Math.floor(e/100)*100;return this.formatDateRange(s(t,1,1),s(t+99,1,1),{year:`numeric`})}getMonthName(e,t){return this.formatDate(s(1970,e,1),{month:t})}getQuarterName(e){return`${new Intl.DisplayNames(this.locale,{type:`dateTimeField`}).of(`quarter`)} ${this.formatNumber(e)}`}getWeekdayNames(e){let t=this.getFirstDayOfWeek();return Array.from({length:7},(n,r)=>this.formatDate(s(2e3,1,(r+t)%7+2),{weekday:e}))}getFirstDayOfWeek(){return this.#t().firstDay}getWeekendDays(){return this.#t().weekend}#t(){let t=this.locale,n=a.get(t);if(n===void 0){let{firstDay:r,weekend:i}=new Intl.Locale(t).getWeekInfo();n=e({firstDay:r%7,weekend:i.map(e=>e%7)}),a.set(t,n)}return n}#n(e){let t=`${this.locale}|${JSON.stringify(e??null)}`,n=r.get(t);return n===void 0&&(n=new Intl.DateTimeFormat(this.locale,e),r.set(t,n)),n}};function s(e,t,n){return Temporal.PlainDate.from({year:e,month:t,day:n})}var c=42,l=class{#e;constructor(e){this.#e=new o(e)}today(){return Temporal.Now.plainDateISO()}formatDate(e){return this.#e.formatDate(e,{year:`numeric`,month:`short`,day:`numeric`})}formatTime(e){return this.#e.formatDate(Temporal.PlainTime.from({hour:e.hours,minute:e.minutes}),{hour:`2-digit`,minute:`2-digit`})}getMonthSheet(e){let{year:t,month:n,minDate:r,maxDate:i}=e,a=this.#e.getFirstDayOfWeek(),o=this.#e.getWeekendDays(),s=Temporal.PlainYearMonth.from({year:t,month:n}),l=s.toPlainDate({day:1}),u=this.today(),m=(l.dayOfWeek%7-a+7)%7,h=c;e.calendarSize!==`maximal`&&(h=l.daysInMonth+m,h%7>0&&(h+=7-h%7));let g=[],_=l.subtract({days:m}),v=e=>d(_.add({days:e*7+(4-a+7)%7}));for(let t=0;t<h;++t){let n=_.add({days:t}),a=o.includes(n.dayOfWeek%7),s=!p(n,r,i),c=e.selectWeeks?v(Math.floor(t/7)):null;g.push({type:`day`,year:n.year,month:n.month,day:n.day,...c===null?null:{weekYear:c.year,weekNumber:c.week},name:this.#e.formatDay(n.day),label:this.#e.formatDate(n,{weekday:`long`,year:`numeric`,month:`long`,day:`numeric`}),disabled:e.disableWeekends&&a||s,outOfMinMaxRange:s,current:n.equals(u),highlighted:e.highlightWeekends&&a,adjacent:n.month!==l.month})}let y=s.subtract({months:1}),b=s.add({months:1}),x=e.showWeekNumbers?Array.from({length:g.length/7},(e,t)=>this.#e.formatNumber(v(t).week)):null;return{type:`month`,name:this.#e.formatDate(l,{year:`numeric`,month:`long`}),items:g,columnCount:7,highlightedColumns:e.highlightWeekends?o.map(e=>(e-a+7)%7):null,columnNames:this.#e.getWeekdayNames(`short`),columnLabels:this.#e.getWeekdayNames(`long`),rowNames:x,previous:y.year>=2&&f(y,r,null)?{year:y.year,month:y.month}:null,next:f(b,null,i)?{year:b.year,month:b.month}:null}}getYearSheet(e){let{year:t,minDate:n,maxDate:r,selectQuarters:i}=e,a=this.today(),o=i?3:1,c=[];for(let e=1;e<=12;e+=o){let l=Temporal.PlainYearMonth.from({year:t,month:e}),u=this.#e.getQuarterName((e-1)/3+1),d=!f(l.add({months:o-1}),n,null)||!f(l,null,r);c.push({type:`month`,year:t,month:e,name:i?u:this.#e.getMonthName(e,`short`),label:i?`${u} ${this.#e.formatYear(t)}`:this.#e.formatDate(s(t,e,1),{year:`numeric`,month:`long`}),current:t===a.year&&e<=a.month&&a.month<e+o,adjacent:!1,highlighted:!1,outOfMinMaxRange:d,disabled:d})}return{type:`year`,name:this.#e.formatYear(t),columnCount:i?2:4,highlightedColumns:null,columnNames:null,columnLabels:null,rowNames:null,...u(t,1,0,e),items:c}}getDecadeSheet(e){let{year:t}=e;return{type:`decade`,name:this.#e.formatDecade(t),columnCount:4,columnNames:null,columnLabels:null,rowNames:null,highlightedColumns:null,...u(t,10,10,e),items:this.#t(t-t%10-1,1,e).map(e=>({...e,type:`year`,name:this.#e.formatYear(e.year),label:this.#e.formatYear(e.year)}))}}getCenturySheet(e){let{year:t}=e;return{type:`century`,name:this.#e.formatCentury(t),columnCount:4,columnNames:null,columnLabels:null,highlightedColumns:null,rowNames:null,...u(t,100,300,e),items:this.#t(t-t%100-10,10,e).map(e=>({...e,type:`decade`,name:this.#e.formatDecade(e.year).replaceAll(`–`,`–​`),label:this.#e.formatDecade(e.year)}))}}#t(e,t,{minDate:n,maxDate:r}){let i=this.today().year;return Array.from({length:12},(a,o)=>{let s=e+o*t,c=!m(s+t-1,n?.year??null,null)||!m(s,null,r?.year??null);return{year:s,current:s<=i&&i<s+t,adjacent:o===0||o===11,highlighted:!1,outOfMinMaxRange:c,disabled:c}})}};function u(e,t,n,{minDate:r,maxDate:i}){let a=Math.floor(e/t),o=r===null?null:Math.floor(r.year/t),s=i===null?null:Math.floor(i.year/t);return{previous:e>n&&m(a-1,o,null)?{year:e-t}:null,next:m(a+1,null,s)?{year:e+t}:null}}function d(e){return{year:e.yearOfWeek,week:e.weekOfYear}}function f(e,t,n){return(t===null||Temporal.PlainYearMonth.compare(e,t.toPlainYearMonth())>=0)&&(n===null||Temporal.PlainYearMonth.compare(e,n.toPlainYearMonth())<=0)}function p(e,t,n){return(t===null||Temporal.PlainDate.compare(e,t)>=0)&&(n===null||Temporal.PlainDate.compare(e,n)<=0)}function m(e,t,n){return(t===null||e>=t)&&(n===null||e<=n)}var h=e([`month`,`year`,`decade`,`century`]),g=e({date:{selectType:`single`,initialView:`month`,kind:`calendar`,unit:`day`},dates:{selectType:`multi`,initialView:`month`,kind:`calendar`,unit:`day`},dateRange:{selectType:`range`,initialView:`month`,kind:`calendar`,unit:`day`},dateTime:{selectType:`single`,initialView:`month`,kind:`calendar+time`,unit:`day`},dateTimeRange:{selectType:`range`,initialView:`month`,kind:`calendar+time`,unit:`day`},time:{selectType:`single`,initialView:`time`,kind:`time`,unit:null},timeRange:{selectType:`range`,initialView:`time`,kind:`time`,unit:null},week:{selectType:`single`,initialView:`month`,kind:`calendar`,unit:`week`},weeks:{selectType:`multi`,initialView:`month`,kind:`calendar`,unit:`week`},weekRange:{selectType:`range`,initialView:`month`,kind:`calendar`,unit:`week`},month:{selectType:`single`,initialView:`year`,kind:`calendar`,unit:`month`},months:{selectType:`multi`,initialView:`year`,kind:`calendar`,unit:`month`},monthRange:{selectType:`range`,initialView:`year`,kind:`calendar`,unit:`month`},quarter:{selectType:`single`,initialView:`year`,kind:`calendar`,unit:`quarter`},quarters:{selectType:`multi`,initialView:`year`,kind:`calendar`,unit:`quarter`},quarterRange:{selectType:`range`,initialView:`year`,kind:`calendar`,unit:`quarter`},year:{selectType:`single`,initialView:`decade`,kind:`calendar`,unit:`year`},years:{selectType:`multi`,initialView:`decade`,kind:`calendar`,unit:`year`},yearRange:{selectType:`range`,initialView:`decade`,kind:`calendar`,unit:`year`}}),_={timeFrom:()=>`From`,timeTo:()=>`To`,time:()=>`Time`,timeHour:()=>`Hour`,timeMinute:()=>`Minute`,timeMeridiem:()=>`AM/PM`,navPreviousMonth:()=>`Previous month`,navNextMonth:()=>`Next month`,navPreviousYear:()=>`Previous year`,navNextYear:()=>`Next year`,navPreviousDecade:()=>`Previous decade`,navNextDecade:()=>`Next decade`,navPreviousCentury:()=>`Previous century`,navNextCentury:()=>`Next century`,weekNumberHeader:()=>`Week`},v=`en-US`;function y(e){let t=b(e?.currentLocale()??`en-US`);return{locale:t,text:n=>e?.translate(`datePicker`,n,null,t)??_[n]()}}function b(e){try{return new Intl.Locale(e).toString()}catch{return v}}var x=`light-dark(#1a1a1a, #f0f0f0)`,S=`light-dark(#fff, #111)`,C=`light-dark(#f5f5f5, #1d1d1d)`,ee=`light-dark(#666, #bbb)`,w=e({backgroundColor:`transparent`,borderColor:`light-dark(#dee2e6, #424242)`,buttonBorderRadius:`5px`,cellAdjacentDisabledTextColor:`light-dark(#ced4da, #424242)`,cellAdjacentTextColor:ee,cellCurrentTextColor:x,cellDisabledTextColor:`light-dark(#adb5bd, #5c5f66)`,cellHighlightedBackgroundColor:`light-dark(#f7f7f7, #1a1a1a)`,cellHoverBackgroundColor:C,cellHoverTextColor:`CanvasText`,cellInRangeBackgroundColor:`color-mix(in srgb, ${x} 15%, transparent)`,cellSelectedBackgroundColor:x,cellSelectedHoverBackgroundColor:`color-mix(in srgb, ${x} 85%, light-dark(#000, #fff))`,cellSelectedTextColor:S,focusRingColor:x,fontFamily:`inherit`,fontSize:`0.875rem`,headerAccentuatedActiveBackgroundColor:`color-mix(in srgb, ${x} 70%, light-dark(#000, #fff))`,headerAccentuatedActiveTextColor:S,headerAccentuatedBackgroundColor:x,headerAccentuatedHoverBackgroundColor:`color-mix(in srgb, ${x} 85%, light-dark(#000, #fff))`,headerAccentuatedHoverTextColor:S,headerAccentuatedTextColor:S,headerActiveBackgroundColor:`light-dark(#e9ecef, #262626)`,headerActiveTextColor:`CanvasText`,headerBackgroundColor:`transparent`,headerHoverBackgroundColor:C,headerHoverTextColor:`CanvasText`,headerTextColor:ee,textColor:`inherit`});function te(e={}){return{...w,...t(e)}}var ne=e({day:/^(\d{4})-(\d{2})-(\d{2})$/,week:/^(\d{4})-W(\d{2})$/,month:/^(\d{4})-(\d{2})$/,quarter:/^(\d{4})-Q([1-4])$/,year:/^(\d{4})$/}),re=/^(\d{1,2}):(\d{2})$/;function ie(e,t){let{kind:n,selectType:r,unit:i}=g[e],a=r===`single`?1:r===`range`?2:1/0,o=t===``?[]:t.split(`,`).map(e=>e.trim()),s=[],c=[];for(let e of o){if(s.length>=a||c.length>=a)break;if(n===`time`){let t=T(e);if(t===null)break;c.push(t)}else{let[t=``,r]=n===`calendar+time`?e.split(`T`):[e],a=r===void 0?null:T(r);if(i===null||!ae(i,t)||n===`calendar+time`&&a===null)break;s.push(t),a!==null&&c.push(a)}}return r===`range`&&s.length===2&&s[0]>s[1]&&(s.reverse(),c.reverse()),{keys:r===`range`?s:[...new Set(s)].sort(),times:c}}function ae(e,t){let n=ne[e].exec(t);if(n===null)return!1;let r=Number(n[1]),i=Number(n[2]);switch(e){case`day`:{let e=Number(n[3]);return i>=1&&i<=12&&e>=1&&e<=Temporal.PlainYearMonth.from({year:r,month:i}).daysInMonth}case`week`:return i>=1&&i<=53;case`month`:return i>=1&&i<=12;default:return!0}}function T(e){let t=re.exec(e.trim());if(t===null)return null;let n=Number(t[1]),r=Number(t[2]);return n>23||r>59?null:{hours:n,minutes:r}}function E(e){return`${n(e.hours)}:${n(e.minutes)}`}function oe(e,t){let r=String(e.year).padStart(4,`0`);return e.type===`day`?e.weekNumber===void 0?`${r}-${n(e.month)}-${n(e.day)}`:`${String(e.weekYear).padStart(4,`0`)}-W${n(e.weekNumber)}`:e.type===`month`?t===`quarter`?`${r}-Q${Math.floor((e.month-1)/3)+1}`:`${r}-${n(e.month)}`:r}function se(e){let t=Number(e.slice(0,4)),n=/^\d{4}-(\d{2})(?:-|$)/.exec(e)?.[1],r=/^\d{4}-Q(\d)$/.exec(e)?.[1],i=/^\d{4}-W(\d{2})$/.exec(e)?.[1];return n===void 0?r===void 0?i===void 0?{year:t}:{year:t,month:Temporal.PlainDate.from({year:t,month:1,day:4}).add({weeks:Number(i)-1}).month}:{year:t,month:(Number(r)-1)*3+1}:{year:t,month:Number(n)}}function ce(e,t){let n=e.getRootNode().activeElement;if(!(n instanceof HTMLElement)||!e.contains(n))return null;let r=n.getAttribute(`role`)===`gridcell`?`cell`:n.dataset.focus,i=n instanceof HTMLInputElement?n:null;return r===void 0?null:{key:r,value:i!==null&&t===r?i.value:null,selectionStart:i?.selectionStart??null,selectionEnd:i?.selectionEnd??null}}function le(e,t){let n=t===null?null:e.querySelector(`[data-focus="${t.key}"]`);t!==null&&n!==null&&(n instanceof HTMLInputElement&&t.value!==null&&(n.value=t.value),n.focus(),n instanceof HTMLInputElement&&n.setSelectionRange(t.selectionStart,t.selectionEnd))}var D=class{text;constructor(e){this.text=e}toString(){return this.text}},ue=e({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`});function O(e,...t){let n=e[0]??``;return t.forEach((t,r)=>{n+=A(t)+(e[r+1]??``)}),new D(n)}function k(e,t){return new D(t==null||t===!1?``:t===!0?` ${e}`:` ${e}="${j(String(t))}"`)}function A(e){return e==null||e===!1||e===!0?``:e instanceof D?e.text:Array.isArray(e)?e.map(A).join(``):j(String(e))}function j(e){return e.replace(/[&<>"']/g,e=>ue[e]??e)}function M(e){return Object.keys(e).filter(t=>e[t]).join(` `)}function N(e){return e.flatMap(e=>e.items)}function P({type:e,year:t,month:r,day:i}){return[e,String(t).padStart(4,`0`),n(r??0),n(i??0)].join(`:`)}function F(e,t,n){if(e.type===`day`)return I(L(e).add({days:t}));if(e.type===`month`){let{year:r,month:i}=Temporal.PlainYearMonth.from({year:e.year,month:e.month??1}).add({months:t*(n?3:1)});return{type:`month`,year:r,month:i}}return{type:e.type,year:e.year+t*(e.type===`decade`?10:1)}}function de(e,t,n){return e.type===`day`?I(L(e).add({months:t*(n?12:1)})):e.type===`month`?{type:`month`,year:e.year+t,month:e.month??1}:{type:e.type,year:e.year+t*(e.type===`decade`?100:10)}}function I(e){return{type:`day`,year:e.year,month:e.month,day:e.day}}function L({year:e,month:t,day:n}){return Temporal.PlainDate.from({year:e,month:t??1,day:n??1})}var fe=400;function pe(e,t,n,r,i){let a=t.items[n];if(a===void 0)return;let o=t.columnCount,s=r?-1:1,c=n-n%o,l=t.items.slice(c,c+o).filter(e=>i.isShown(e)&&!e.disabled),u=e=>R(F(a,e,i.quarters),e,i),d=t=>R(de(a,t,e.shiftKey),-t,i);return{ArrowLeft:()=>u(-s),ArrowRight:()=>u(s),ArrowUp:()=>u(-o),ArrowDown:()=>u(o),Home:()=>l[0],End:()=>l.at(-1),PageUp:()=>d(-1),PageDown:()=>d(1)}[e.key]?.()}function R(e,t,n){let r=new Map,i=e;for(let e=0;e<fe;e++){let e=`${i.year}:${i.month??1}`;r.has(e)||r.set(e,n.sheetAt(i.year,i.month??1));let a=P(i),o=r.get(e)?.items.find(e=>!e.adjacent&&P(e)===a);if(o!==void 0&&!o.disabled)return i;i=F(i,t,n.quarters)}}var z={hours:0,minutes:0},me=class{#e;#t=new Set;#n=!1;#r={time1:z,time2:z};constructor(e){this.#e=e}get mode(){return this.#e}setMode(e){return e!==this.#e&&(this.#e=e,this.#t.clear(),this.#n=!1,this.#r={time1:z,time2:z},!0)}has(e){return this.#t.has(e)}get keys(){return[...this.#t].sort()}getTime(e){return this.#r[e]}setTime(e,t){this.#r[e]=t}keyOfTime(e){return e===`time1`?this.keys[0]:this.#n?this.keys.at(-1):void 0}getValue(){let{kind:e,selectType:t}=g[this.#e],n=this.keys,{time1:r,time2:i}=this.#r;if(e===`time`)return t===`single`?E(r):`${E(r)},${E(i)}`;if(n.length===0)return``;if(e===`calendar+time`){let e=`${n[0]}T${E(r)}`;return this.#n?`${e},${n.at(-1)}T${E(i)}`:e}return this.#n&&n.length===1?`${n[0]},${n[0]}`:n.join(`,`)}setValue(e){let{kind:t,selectType:n}=g[this.#e],{keys:r,times:i}=ie(this.#e,e);this.#t.clear();for(let e of r)this.#t.add(e);t!==`calendar`&&(this.#r={time1:i[0]??z,time2:i[1]??z}),this.#n=n===`range`&&r.length===2}toggle(e){let{selectType:t}=g[this.#e],n=this.#t.has(e);if(t===`single`)this.#t.clear(),n||this.#t.add(e);else if(t===`multi`)n?this.#t.delete(e):this.#t.add(e);else if(this.#n){let t=n&&this.#t.size===1;this.#t.clear(),this.#n=!1,t||this.#t.add(e)}else this.#n=this.#t.size>0,this.#t.add(e)}ranges(e){let[t,n=t]=this.keys;if(g[this.#e].selectType!==`range`||t===void 0||n===void 0)return{selected:null,pending:null};let r=this.#n||e===null?null:e<t?{start:e,end:t}:{start:t,end:e};return{selected:{start:t,end:n},pending:r}}};function B(e,t){return t!==null&&e>=t.start&&e<=t.end}var V=e=>O`<svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="${e}"></path></svg>`,H=V(`M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8z`),U=V(`M1 8a.5.5 0 0 1 .5-.5h11.793l-3.147-3.146a.5.5 0 0 1 .708-.708l4 4a.5.5 0 0 1 0 .708l-4 4a.5.5 0 0 1-.708-.708L13.293 8.5H1.5A.5.5 0 0 1 1 8z`),he=e({month:[`navPreviousMonth`,`navNextMonth`],year:[`navPreviousYear`,`navNextYear`],decade:[`navPreviousDecade`,`navNextDecade`],century:[`navPreviousCentury`,`navNextCentury`]});function ge(e,t){return O`<div class="cal-panes">${e.map((n,r)=>O`<div class="cal-pane">${_e(n,r,e.length,t)}${ve(n,r,t)}</div>`)}</div>`}function _e(e,t,n,r){let{getText:i,parentViewDisabled:a}=r,[o,s]=he[e.type],c=t===0,l=t===n-1,u=c&&!!e.previous,d=l&&!!e.next,f=M({"cal-prev":!0,"cal-prev--disabled":!u}),p=M({"cal-next":!0,"cal-next--disabled":!d}),m=(e,n,r,i,a)=>O`<button type="button" class="${e}" data-focus="${n===`parent`?`parent:${t}`:n}"${k(`data-action`,r?n:null)}${k(`aria-disabled`,r?null:`true`)}${k(`aria-label`,i)}${k(`id`,n===`parent`?`cal-title-${t}`:null)} data-sheet="${t}">${a}</button>`,h=(e,t)=>O`<span class="${e}" aria-hidden="true">${t}</span>`;return O`<div class="${M({"cal-header":!0,"cal-header--accentuated":r.accentuateHeader})}">${c?m(f,`previous`,u,i(o),H):h(f,H)}${m(M({"cal-title":!0,"cal-title--disabled":a}),`parent`,!a,null,e.name)}${l?m(p,`next`,d,i(s),U):h(p,U)}</div>`}function ve(e,t,n){let r=e.rowNames??[],i=`${r.length>0?`min-content `:``}repeat(${e.columnCount}, 1fr)`,a=e.items.map(e=>n.isShown(e)&&n.cellState(e).filled),o=[];for(let i=0;i<e.items.length;i+=e.columnCount){let s=r[i/e.columnCount],c=e.items.slice(i,i+e.columnCount).map((r,o)=>be(r,e,t,i+o,a,n));o.push(O`<div class="cal-row" role="row">${s===void 0?null:O`<div class="cal-meta-cell cal-row-name" role="rowheader">${s}</div>`}${c}</div>`)}return O`<div class="cal-sheet" role="grid" aria-labelledby="cal-title-${t}"${k(`aria-multiselectable`,n.multiselectable?`true`:null)} style="grid-template-columns: ${i};">${ye(e,n)}${o}</div>`}function ye(e,t){return e.columnNames?.length?O`<div class="cal-row" role="row">${e.rowNames?.length?O`<div class="cal-meta-cell" role="columnheader" aria-label="${t.getText(`weekNumberHeader`)}"></div>`:null}${e.columnNames.map((t,n)=>O`<div class="${M({"cal-meta-cell":!0,"cal-column-name":!0,"cal-column-name--highlighted":e.highlightedColumns?.includes(n)})}" role="columnheader"${k(`aria-label`,e.columnLabels?.[n])}>${t}</div>`)}</div>`:null}function be(e,t,n,r,i,a){if(!a.isShown(e)){let e=t.highlightedColumns?.includes(r%t.columnCount);return O`<div role="gridcell"${k(`class`,e?`cal-cell--highlighted`:null)}></div>`}let{selected:o,inRange:s,inPendingRange:c}=a.cellState(e),l=a.isTabStop(e);return O`<div class="${M({"cal-cell":!0,"cal-cell--current":a.highlightCurrent&&e.current,"cal-cell--disabled":e.disabled,"cal-cell--adjacent":e.adjacent,"cal-cell--highlighted":e.highlighted,"cal-cell--selected":o,"cal-cell--in-selection-range":s,"cal-cell--in-pending-range":c,...xe(t.columnCount,r,i)})}" role="gridcell" tabindex="${l?0:-1}" aria-label="${e.label}" aria-selected="${String(o||s)}"${k(`aria-disabled`,e.disabled?`true`:null)}${k(`aria-current`,e.current?`date`:null)}${k(`data-focus`,l?`cell`:null)} data-sheet="${n}" data-index="${r}"${k(`data-action`,e.disabled?null:`item`)}><div class="cal-cell-text">${e.type===`month`?O`<div class="cal-cell-year">${t.name}</div>`:null}${e.name}</div></div>`}function xe(e,t,n){if(!n[t])return{};let r=t%e;return{"cal-cell--joined-inline-start":r>0&&!!n[t-1],"cal-cell--joined-inline-end":r<e-1&&!!n[t+1],"cal-cell--joined-block-start":!!n[t-e],"cal-cell--joined-block-end":!!n[t+e]}}var Se=50,Ce=e([1,40,800]),W=new Map,G=new Map,we=class{#e;#t=null;#n=0;constructor(e){this.#e=e}get draft(){return this.#t}render(){let{selection:e,getText:t,getDateOfTime:n}=this.#e,{kind:r,selectType:i}=g[e.mode],a=r===`calendar+time`&&i===`range`,o=(e,t,r)=>O`<div class="cal-time-row" role="group"${k(`aria-label`,t)}>${t===null||!r?null:O`<div class="cal-time-label">${t}</div>`}${this.#r(e)}${a?O`<div class="cal-time-date">${n(e)??t}</div>`:null}</div>`;return O`<div class="${M({"cal-time-rows":!0,"cal-time-rows--compact":r===`calendar+time`,"cal-time-rows--side-by-side":a})}">${i===`range`?[o(`time1`,t(`timeFrom`),!a),a?O`<div class="cal-time-range-dash" aria-hidden="true">–</div>`:null,o(`time2`,t(`timeTo`),!a)]:o(`time1`,r===`calendar+time`?t(`time`):null,!0)}</div>`}listen(e){e.addEventListener(`click`,e=>{let t=e.target instanceof Element?e.target.closest(`[data-action="meridiem"]`):null;if(t!==null){let e=q(t),{hours:n,minutes:r}=this.#e.selection.getTime(e);this.#o(e,n%12+Number(t.dataset.index)*12,r)}}),e.addEventListener(`focusin`,e=>K(e)?.select()),e.addEventListener(`beforeinput`,e=>{let t=e.data??e.dataTransfer?.getData(`text/plain`)??``;K(e)!==null&&/\D/.test(t)&&e.preventDefault()}),e.addEventListener(`input`,e=>{this.#t=K(e)?.dataset.focus??this.#t}),e.addEventListener(`change`,e=>{let t=K(e);if(t!==null){let e=t.value.trim(),n=/^\d{1,2}$/.test(e)?this.#i(q(t),J(t),Number(e)):null;this.#t=null,t.value=n??t.defaultValue}}),e.addEventListener(`keydown`,e=>{let t=K(e),{key:n,altKey:r,ctrlKey:i,metaKey:a}=e;t!==null&&(n===`ArrowUp`||n===`ArrowDown`)&&!r&&!i&&!a&&(e.preventDefault(),this.#a(q(t),J(t),n===`ArrowUp`?1:-1))}),e.addEventListener(`wheel`,e=>{let t=K(e);t===null||!t.matches(`:focus`)?this.#n=0:(e.preventDefault(),this.#n+=e.deltaY*(Ce[e.deltaMode]??1),Math.abs(this.#n)>=Se&&(this.#a(q(t),J(t),this.#n<0?1:-1),this.#n=0))},{passive:!1})}#r(e){let{selection:t,getLocale:r,getText:i}=this.#e,{hours:a,minutes:o}=t.getTime(e),s=X(r()),c=(t,n,r)=>O`<input class="cal-time-digits" type="text" inputmode="numeric" maxlength="2" autocomplete="off" aria-label="${n}" value="${r}" data-slot="${e}" data-part="${t}" data-focus="${e}:${t}">`,l=s?O`<div class="cal-time-meridiem" role="group" aria-label="${i(`timeMeridiem`)}">${Te(r()).map((t,n)=>{let r=+(a>=12)===n;return O`<button type="button" class="${M({"cal-time-meridiem-option":!0,"cal-time-meridiem-option--selected":r})}" aria-pressed="${String(r)}"${k(`data-action`,r?null:`meridiem`)} data-slot="${e}" data-index="${n}" data-focus="${e}:meridiem:${n}">${t}</button>`})}</div>`:null;return O`<div class="cal-time-selector">${c(`hours`,i(`timeHour`),Y(a,s))}<div class="cal-time-separator">:</div>${c(`minutes`,i(`timeMinute`),n(o))}${l}</div>`}#i(e,t,r){let i=this.#e.selection.getTime(e),a=X(this.#e.getLocale());if(t===`minutes`)return r>59?null:(this.#o(e,i.hours,r),n(r));let o=a?r>=1&&r<=12?r%12+(i.hours>=12?12:0):null:r<=23?r:null;return o===null?null:(this.#o(e,o,i.minutes),Y(o,a))}#a(e,t,n){let{hours:r,minutes:i}=this.#e.selection.getTime(e);if(t===`hours`){this.#o(e,(r+n+24)%24,i);return}let a=this.#e.getMinuteStep(),o=n>0?(Math.floor(i/a)+1)*a:(Math.ceil(i/a)-1)*a;this.#o(e,r,o>=60?0:o<0?Math.floor(59/a)*a:o)}#o(e,t,n){this.#t=null,this.#e.selection.setTime(e,{hours:t,minutes:n}),this.#e.onChange()}};function K(e){return e.target instanceof HTMLInputElement&&e.target.dataset.part!==void 0?e.target:null}function q(e){return e.dataset.slot===`time2`?`time2`:`time1`}function J(e){return e.dataset.part===`minutes`?`minutes`:`hours`}function Y(e,t){return n(t?e%12==0?12:e%12:e)}function X(e){let t=W.get(e);if(t===void 0){let{hourCycle:n}=new Intl.DateTimeFormat(e,{hour:`numeric`}).resolvedOptions();t=n===`h11`||n===`h12`,W.set(e,t)}return t}function Te(t){let n=G.get(t);if(n===void 0){let r=new Intl.DateTimeFormat(t,{hour:`numeric`,hourCycle:`h12`}),i=e=>r.formatToParts(Temporal.PlainTime.from({hour:e})).find(e=>e.type===`dayPeriod`)?.value??(e<12?`AM`:`PM`);n=e([i(9),i(21)]),G.set(t,n)}return n}var Ee=class{#e;#t;#n;#r;#i;#a;#o;#s=0;#c=1;#l=`month`;#u=[];#d=new WeakSet;#f=null;#p=null;#m=new WeakSet;constructor(e){this.#e=e.calendar,this.#t=e.getText,this.#n=e.getProps,this.#r=e.requestUpdate,this.#i=e.onChange,this.#a=new me(this.#n().selectionMode),this.#l=g[this.#a.mode].initialView,this.#o=new we({selection:this.#a,getLocale:e.getLocale,getText:e.getText,getMinuteStep:()=>this.#n().minuteStep,getDateOfTime:e=>{let t=this.#a.keyOfTime(e);return t===void 0||!/^\d{4}-\d{2}-\d{2}$/.test(t)?null:this.#e.formatDate(Temporal.PlainDate.from(t))},onChange:()=>this.#b()}),this.#_()}render(e){this.#z(e);let t=ce(e,this.#o.draft),n=this.#x(),[r,i]=e.children;!r?.classList.contains(`cal-content`)||!i?.classList.contains(`cal-live`)?e.innerHTML=this.#h(n).text:(r.innerHTML=n.text,i.textContent!==this.#g()&&(i.textContent=this.#g())),le(e,t)}renderToString(){return this.#h(this.#x()).text}getValue(){return this.#v(),this.#a.getValue()}setValue(e){this.#v(),this.#a.setValue(e);let t=this.#a.keys[0];if(t!==void 0){let{year:e,month:n}=se(t);this.#s=e,this.#c=n??this.#c}this.#r()}resetView(){this.#_(),this.#k(g[this.#a.mode].initialView)}#h(e){return O`<div class="cal-content">${e}</div><div class="cal-live" aria-live="polite" aria-atomic="true">${this.#g()}</div>`}#g(){return this.#u.map(e=>e.name).join(`, `)}#_(){let e=this.#e.today();this.#s=e.year,this.#c=e.month}#v(){let e=this.#n().selectionMode;this.#a.setMode(e)&&(this.#f=null,this.#l=g[e].initialView)}#y(e){return oe(e,g[this.#a.mode].unit)}#b(){this.#r(),this.#i()}#x(){this.#v();let e=this.#n();if(this.#u=Array.from({length:e.sheetCount},(e,t)=>{let{year:n,month:r}=this.#C(t);return this.#S(n,r)}).filter(e=>e!==null),this.#w(e),this.#l===`time`)return O`<div class="cal-base cal-view--time">${this.#o.render()}</div>`;let{kind:t,selectType:n}=g[this.#a.mode],r=this.#E(),i=this.#O();return O`<div class="cal-base cal-view--${this.#l}">${ge(this.#u,{getText:this.#t,accentuateHeader:e.accentuateHeader,highlightCurrent:e.highlightCurrent,multiselectable:n!==`single`,parentViewDisabled:this.#l===`century`||this.#l===`decade`&&!e.enableCenturyView,isTabStop:e=>P(e)===r,isShown:e=>this.#T(e),cellState:i})}${t===`calendar`?null:this.#o.render()}</div>`}#S(e,t){let n=this.#n(),{unit:r}=g[n.selectionMode],i={year:e,minDate:n.minDate,maxDate:n.maxDate};switch(this.#l){case`month`:return this.#e.getMonthSheet({...i,month:t,showWeekNumbers:n.showWeekNumbers,highlightWeekends:n.highlightWeekends,disableWeekends:n.disableWeekends,selectWeeks:r===`week`,calendarSize:n.calendarSize});case`year`:return this.#e.getYearSheet({...i,selectQuarters:r===`quarter`});case`decade`:return this.#e.getDecadeSheet(i);case`century`:return this.#e.getCenturySheet(i);default:return null}}#C(e){if(this.#l===`month`){let{year:t,month:n}=Temporal.PlainYearMonth.from({year:this.#s,month:this.#c}).add({months:e});return{year:t,month:n}}let t=this.#l===`decade`?10:this.#l===`century`?100:1;return{year:this.#s+e*t,month:this.#c}}#w(e){this.#d=new WeakSet,this.#u.forEach((t,n)=>{let r=t.items.find(e=>!e.adjacent);for(let i of t.items){let t=r!==void 0&&P(i)<P(r)?n>0:n<this.#u.length-1;i.adjacent&&(e.calendarSize===`minimal`||t)&&this.#d.add(i)}})}#T(e){return!this.#d.has(e)}#E(){let e=N(this.#u).filter(e=>this.#T(e)),t=e.filter(e=>!e.disabled),n=t.find(e=>P(e)===this.#p)??t.find(e=>this.#a.has(this.#y(e)))??t.find(e=>this.#D(e))??t.find(e=>e.current)??t[0]??e[0];return n===void 0?null:P(n)}#D(e){let t=g[this.#a.mode].unit===`quarter`?3:1;return e.type===`month`?e.year===this.#s&&e.month<=this.#c&&this.#c<e.month+t:e.type===`year`?e.year===this.#s:e.type===`decade`&&e.year<=this.#s&&this.#s<e.year+10}#O(){let e=N(this.#u).find(e=>P(e)===this.#f&&!e.disabled),t=this.#a.ranges(e===void 0?null:this.#y(e));return n=>{let r=this.#y(n),i=this.#a.has(r),a=B(r,t.selected),o=B(r,t.pending);return{selected:i,inRange:a,inPendingRange:o,filled:n===e||i||a||o}}}#k(e){this.#f=null,this.#l=e,this.#r()}#A(e){e&&(this.#s=e.year,this.#c=e.month??this.#c,this.#k(this.#l))}#j(){this.#A(this.#u.at(-1)?.next?this.#u[0]?.next:null)}#M(){this.#A(this.#u[0]?.previous)}#N(e){let t=h.indexOf(this.#l),n=t<0?void 0:h[t+1];n!==void 0&&(this.#P(e),this.#k(n))}#P(e){let{year:t,month:n}=this.#C(e);this.#s=t,this.#c=n}#F(e){if(this.#l!==g[this.#a.mode].initialView){let t=h[h.indexOf(this.#l)-1];t!==void 0&&(this.#s=e.year,this.#c=e.type===`day`||e.type===`month`?e.month:this.#c,this.#k(t))}else this.#a.toggle(this.#y(e)),this.#b()}#I(e){this.#f!==e&&(this.#f=e,this.#r())}#L(e,t){let n=this.#u[Number(t.dataset.sheet)],r=Number(t.dataset.index),i=n?.items[r];if(n===void 0||i===void 0||e.altKey||e.ctrlKey||e.metaKey)return;let a=pe(e,n,r,getComputedStyle(t).direction===`rtl`,{isShown:e=>this.#T(e),sheetAt:(e,t)=>this.#S(e,t),quarters:g[this.#a.mode].unit===`quarter`});a===void 0?(e.key===`Enter`||e.key===` `)&&!i.disabled&&(e.preventDefault(),this.#F(i)):(e.preventDefault(),this.#R(a))}#R(e){let t=P(e),n=N(this.#u);if(!n.some(e=>this.#T(e)&&P(e)===t)){let r=n.find(e=>!e.adjacent)??n[0],i=r!==void 0&&t<P(r);if((i?this.#u[0]?.previous:this.#u.at(-1)?.next)==null)return;this.#s=e.year,this.#c=e.month??this.#c,i||this.#P(1-this.#u.length),this.#f=null}this.#p=t,this.#r()}#z(e){this.#m.has(e)||(this.#m.add(e),this.#o.listen(e),e.addEventListener(`click`,e=>{let t=Z(e,`[data-action]`),n=t?.dataset.action;if(n===`previous`)this.#M();else if(n===`next`)this.#j();else if(n===`parent`)this.#N(Number(t?.dataset.sheet));else if(n===`item`){let e=this.#B(t);e!==void 0&&this.#F(e)}}),e.addEventListener(`mouseover`,e=>{let t=this.#B(Z(e,`[data-action="item"]`));this.#I(t===void 0?null:P(t))}),e.addEventListener(`mouseleave`,()=>this.#I(null)),e.addEventListener(`focusin`,t=>{let n=Z(t,`[role="gridcell"][data-index]`),r=this.#B(n);if(n!==null&&r!==void 0&&P(r)!==this.#p){this.#p=P(r);for(let t of e.querySelectorAll(`[role="gridcell"][tabindex="0"]`))t.tabIndex=-1,delete t.dataset.focus;n.tabIndex=0,n.dataset.focus=`cell`}}),e.addEventListener(`keydown`,e=>{let t=Z(e,`[role="gridcell"][data-index]`);t!==null&&this.#L(e,t)}))}#B(e){return e==null?void 0:this.#u[Number(e.dataset.sheet)]?.items[Number(e.dataset.index)]}};function Z(e,t){return e.target instanceof Element?e.target.closest(t):null}var Q=17.5;function De(e,t){let n=Ae.replace(/var\(--param-([a-z-]+)\)/g,(t,n)=>e[n.replace(/-([a-z])/g,(e,t)=>t.toUpperCase())]);return t===``?n:`${n}\n${t}`}var Oe=new Map;function ke(e,t){let n=De(e,t),r=Oe.get(n);return r===void 0&&(r=new CSSStyleSheet,r.replaceSync(n),Oe.set(n,r)),r}var Ae=`
  :host {
    display: inline-block;
  }

  :host([hidden]) {
    display: none;
  }

  .cal-base {
    display: flex;
    flex-direction: column;
    color: var(--param-text-color);
    background-color: var(--param-background-color);
    font-family: var(--param-font-family);
    font-size: var(--param-font-size);
    user-select: none;
    min-width: ${Q}em;
    min-height: 14.5em;
  }
  
  .cal-base * {
    box-sizing: border-box;
  }

  /* The sheets side by side without a gap, as many as fit (the picker measures; see SHEET_WIDTH_EM). */
  .cal-panes {
    display: flex;
    flex-grow: 1;
    /* Clips the line before the first sheet (see .cal-pane). */
    overflow: hidden;
  }

  /* A thin line between the sheets: at each sheet's start, which is moved out by the line's width, so the first sheet
     has its line outside, clipped. The line lies on the last pixel of the sheet before:
     a layer of its own above that sheet's cells, which are positioned and would cover it where they have a
     background (the weekend, a selection). */
  .cal-pane {
    position: relative;
    display: flex;
    flex-direction: column;
    flex: 1 1 ${Q}em;
    /* So a picker without a width of its own (in a popover) is as wide as its sheets, which the measuring then keeps.
       The 1px makes up for the margin. */
    min-width: calc(${Q}em + 1px);
    margin-inline-start: -1px;
  }

  .cal-pane::before {
    content: '';
    position: absolute;
    z-index: 1;
    inset-block: 0;
    inset-inline-start: 0;
    border-inline-start: 1px solid var(--param-border-color);
    pointer-events: none;
  }

  .cal-view--month .cal-sheet {
    min-height: 10em;
  }

  .cal-view--year .cal-sheet,
  .cal-view--decade .cal-sheet {
    min-height: 7em;
  }

  .cal-view--century .cal-sheet {
    min-height: 10em;
  }

  /* calendar sheet and sheet header */

  .cal-header {
    display: grid;
    grid-template-columns: min-content auto min-content;
    align-items: stretch;
    color: var(--param-header-text-color);
    background-color: var(--param-header-background-color);
  }

  .cal-header--accentuated {
    position: relative;
    color: var(--param-header-accentuated-text-color);
    background-color: var(--param-header-accentuated-background-color);
  }

  /* The line between the sheets (see .cal-pane) across an accentuated header: tone in tone, a darker accent, not the
     light border color. Clipped before the first sheet of a row, like the line itself. */
  .cal-header--accentuated::before {
    content: '';
    position: absolute;
    z-index: 2;
    inset-block: 0;
    inset-inline-start: 0;
    border-inline-start: 1px solid var(--param-header-accentuated-active-background-color);
    pointer-events: none;
  }

  .cal-title:not(.cal-title--disabled),
  .cal-prev:not(.cal-prev--disabled),
  .cal-next:not(.cal-next--disabled) {
    cursor: pointer;
  }

  /* The picker's usual radius, so the hover and pressed fills below read as
     rounded chips like everything else here rather than square blocks. Set
     unconditionally rather than inside :hover — a radius with no background is
     invisible, and this way it covers the pressed state too, including the
     touch and keyboard cases where :active fires without :hover.
     Only the non-accentuated header: there the fills sit on a plain background,
     whereas an accentuated header is itself a filled bar edge to edge. */
  .cal-header:not(.cal-header--accentuated)
    > :where(
      .cal-title:not(.cal-title--disabled),
      .cal-prev:not(.cal-prev--disabled),
      .cal-next:not(.cal-next--disabled)
    ) {
    border-radius: var(--param-button-border-radius);
  }

  .cal-header:not(.cal-header--accentuated)
    > :where(
      .cal-title:not(.cal-title--disabled),
      .cal-prev:not(.cal-prev--disabled),
      .cal-next:not(.cal-next--disabled)
    ):hover {
    color: var(--param-header-hover-text-color);
    background-color: var(--param-header-hover-background-color);
  }
  
  .cal-header:not(.cal-header--accentuated)
    > :where(
      .cal-title:not(.cal-title--disabled),
      .cal-prev:not(.cal-prev--disabled),
      .cal-next:not(.cal-next--disabled)
    ):active {
    color: var(--param-header-active-text-color);
    background-color: var(--param-header-active-background-color);
  }


  .cal-header--accentuated
    > :where(
      .cal-title:not(.cal-title--disabled),
      .cal-prev:not(.cal-prev--disabled),
      .cal-next:not(.cal-next--disabled)
    ):hover {
    color: var(--param-header-accentuated-hover-text-color);
    background-color: var(--param-header-accentuated-hover-background-color);
  }

  .cal-header--accentuated
    > :where(
      .cal-title:not(.cal-title--disabled),
      .cal-prev:not(.cal-prev--disabled),
      .cal-next:not(.cal-next--disabled)
    ):active {
    color: var(--param-header-accentuated-active-text-color);
    background-color: var(--param-header-accentuated-active-background-color);
  }

  .cal-title {
    text-align: center;
    text-transform: capitalize;
  }

  /* Buttons without a look of their own: the header's. */
  .cal-title,
  .cal-prev,
  .cal-next {
    margin: 0;
    border: none;
    background: none;
    color: inherit;
    font: inherit;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 0.15em 0.5em;
  }

  .cal-prev--disabled,
  .cal-next--disabled {
    visibility: hidden;
  }

  /* The wrappers of the markup and the rows of the grid (for assistive tech) take no room: the sheet stays one CSS
     grid. */
  .cal-content,
  .cal-row {
    display: contents;
  }

  /* Read by screen readers, not seen. */
  .cal-live {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .cal-title:focus-visible,
  .cal-prev:focus-visible,
  .cal-next:focus-visible,
  .cal-cell:focus-visible {
    outline: 2px solid var(--param-focus-ring-color);
    outline-offset: -2px;
  }

  .cal-sheet {
    display: grid;
    grid-template-rows: auto;
    align-items: stretch;
    flex-grow: 1;
  }

  .cal-column-name {
    text-align: center;
    padding: 0.3em 0.25em;
    font-size: 90%;
    text-transform: capitalize;
  }

  .cal-column-name--highlighted {
    background-color: var(--param-cell-highlighted-background-color);
  }

  .cal-row-name {
    align-self: center;
    text-align: center;
    min-width: 2em;
    font-size: 75%;
    padding: 0.125em;
  }

  .cal-cell--highlighted {
    background-color: var(--param-cell-highlighted-background-color);
  }

  .cal-cell {
    /* Positioning context for the fill layer below. */
    position: relative;
    display: flex;
    flex-grow: 1;
    justify-content: center;
    align-items: center;
    justify-items: stretch;
    padding: 0.1em 0.45em;
    text-transform: capitalize;
    hyphens: auto;
  }

  /* Rounded to match the selected cell below — the two sit directly against
     each other in the grid, so a square hover next to a rounded selection reads
     as two different shape languages. The weekend and selection-range tints are
     deliberately left square: those are column and row *bands*, not cells, and
     the range already rounds its own outer ends. */
  .cal-cell:not(.cal-cell--disabled):not(.cal-cell--selected):hover {
    color: var(--param-cell-hover-text-color);
  }

  .cal-cell:not(.cal-cell--disabled):not(.cal-cell--selected):hover::before {
    background-color: var(--param-cell-hover-background-color);
  }

  /* The selection/hover fill is painted by this layer rather than by the cell's
     own background, because the two need different shapes: the weekend column
     tint is a full-bleed square that must run edge to edge, while the fill is a
     rounded chip. One element can't do both — border-radius clips every one of
     an element's background layers identically — so the tint stays on the cell
     and the fill sits on top of it here.
     The weekend tint on the cell stays square. Only this layer is rounded, and
     the joined-edge rules below square its corners. */
  .cal-cell::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: var(--param-button-border-radius);
  }

  /* Above the fill layer. Both are positioned with z-index auto, so paint order
     is DOM order and ::before comes first — but the text needs a position for
     that to apply to it at all. */
  /* Centred, also the two lines of a month with its year above. */
  .cal-cell-text {
    position: relative;
    text-align: center;
  }

  /* The year above a month in the year view: small and lighter. */
  .cal-cell-year {
    font-size: 70%;
    line-height: 1;
    opacity: 60%;
  }

  .cal-cell:not(.cal-cell--disabled) {
    cursor: pointer;
  }

  .cal-cell--selected:not(.cal-cell--disabled) {
    color: var(--param-cell-selected-text-color);
  }

  .cal-cell--selected:not(.cal-cell--disabled)::before {
    background-color: var(--param-cell-selected-background-color);
  }

  .cal-cell--selected:not(.cal-cell--disabled):hover::before {
    background-color: var(--param-cell-selected-hover-background-color);
  }

  .cal-cell--disabled {
    cursor: not-allowed;
    color: var(--param-cell-disabled-text-color);
  }

  .cal-cell--disabled.cal-cell--adjacent > .cal-cell-text {
    opacity: 10%;
  }

  .cal-cell--adjacent:not(.cal-cell--disabled):not(.cal-cell--selected) {
    color: var(--param-cell-adjacent-text-color);
  }

  .cal-cell--adjacent.cal-cell--disabled {
    color: var(--param-cell-adjacent-disabled-text-color);
  }

  .cal-cell--current {
    font-weight: 600;
  }
  
  .cal-cell--current:not(.cal-cell--selected):not(.cal-cell--disabled) {
    color: var(--param-cell-current-text-color);
  }

  /* Ink follows the fill, not the cell's other roles. Anything wearing the light
     fill — selection range, the range being proposed, or hover — takes the dark
     text colour, and anything wearing the dark fill takes the light one (see
     .cal-cell--selected above, the only rule that colours a selected cell).
     Four selector units deep so these outrank the adjacent and current rules
     above, which are three, rather than depending on source order to break a
     tie. Disabled cells are deliberately excluded: their low contrast is what
     marks them unavailable, and a disabled day can legitimately sit inside a
     range (disable-weekends plus a range spanning a weekend). */
  .cal-cell.cal-cell--in-selection-range:not(.cal-cell--selected):not(.cal-cell--disabled),
  .cal-cell.cal-cell--in-pending-range:not(.cal-cell--selected):not(.cal-cell--disabled),
  .cal-cell:not(.cal-cell--selected):not(.cal-cell--disabled):hover {
    color: var(--param-cell-hover-text-color);
  }

  .cal-cell--in-selection-range:not(.cal-cell--selected)::before,
  .cal-cell--in-pending-range:not(.cal-cell--selected)::before {
    background-color: var(--param-cell-in-range-background-color);
  }

  /* Where a filled cell touches another one, the shared edge is squared off, so
     a run of them reads as a single region instead of a row of rounded tiles
     with notches between them. Both axes: horizontally along a week, and
     vertically between the same weekday in consecutive weeks. Applies to every
     fill — selected, selection range, and hover.
     They follow the rule that rounds the layer, so they win at the same specificity.
     Logical corners (start-start = top-left in LTR, top-right in RTL) so this
     holds in an RTL sheet, where the previous item in reading order sits to the
     visual right. */
  .cal-cell--joined-inline-start::before {
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }

  .cal-cell--joined-inline-end::before {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
  }

  .cal-cell--joined-block-start::before {
    border-start-start-radius: 0;
    border-start-end-radius: 0;
  }

  .cal-cell--joined-block-end::before {
    border-end-start-radius: 0;
    border-end-end-radius: 0;
  }

  /* time rows: under the sheet (a mode with a date and a time), or alone (a time mode) */

  .cal-time-rows {
    display: flex;
    flex-direction: column;
    gap: 0.25em;
    margin-block-start: 0.5em;
    padding-block-start: 0.5em;
    border-block-start: 1px solid var(--param-border-color);
  }

  .cal-view--time {
    min-height: auto;
  }

  .cal-view--time .cal-time-rows {
    margin: 0;
    padding: 0.5em;
    border: none;
  }

  .cal-time-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.75em;
  }

  .cal-time-label {
    min-width: 3em;
    opacity: 0.75;
  }

  .cal-time-rows--side-by-side {
    flex-direction: row;
    justify-content: center;
    align-items: center;
    gap: 0.4em;
  }

  .cal-time-rows--side-by-side .cal-time-row {
    flex-direction: column;
    gap: 0.15em;
  }

  /* The dash in line with the boxes, not with the dates below them. */
  .cal-time-range-dash {
    align-self: flex-start;
    margin-block-start: 0.35em;
    opacity: 0.5;
  }

  .cal-time-date {
    font-size: 0.8em;
    opacity: 0.75;
    white-space: nowrap;
  }

  .cal-time-rows--compact :is(.cal-time-digits, .cal-time-separator) {
    font-size: 1.25em;
  }

  .cal-time-rows--compact .cal-time-selector {
    gap: 0.2em;
  }

  .cal-time-rows--compact .cal-time-meridiem {
    flex-direction: row;
    margin-inline-start: 0.2em;
  }

  .cal-time-rows--compact .cal-time-meridiem-option {
    padding: 0.1em 0.3em;
    font-size: 0.75em;
  }

  .cal-time-rows--compact .cal-time-meridiem-option + .cal-time-meridiem-option {
    border-block-start: none;
    border-inline-start: 1px solid var(--param-border-color);
  }

  /* time selector: two digit boxes (hour, minute) and an AM/PM switch, see #renderTimeSelector; larger in a time mode */

  .cal-time-selector {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 0.4em;
  }

  /* A box with a tinted fill, the accent's when it has the focus. */
  .cal-time-digits {
    box-sizing: border-box;
    width: 2.2em;
    padding: 0.1em 0;
    border: none;
    border-radius: var(--param-button-border-radius);
    background-color: var(--param-cell-highlighted-background-color);
    color: inherit;
    font: inherit;
    font-size: 1.5em;
    font-variant-numeric: tabular-nums;
    text-align: center;
    caret-color: var(--param-focus-ring-color);
  }

  .cal-time-digits:hover {
    background-color: var(--param-cell-hover-background-color);
  }

  .cal-time-digits:focus {
    background-color: var(--param-cell-in-range-background-color);
  }

  .cal-time-digits:focus-visible {
    outline: 2px solid var(--param-focus-ring-color);
    outline-offset: 1px;
  }

  .cal-time-separator {
    font-size: 1.5em;
    opacity: 0.5;
  }

  .cal-view--time :is(.cal-time-digits, .cal-time-separator) {
    font-size: 2.25em;
  }

  .cal-time-meridiem {
    display: flex;
    flex-direction: column;
    margin-inline-start: 0.4em;
    border: 1px solid var(--param-border-color);
    border-radius: var(--param-button-border-radius);
    overflow: hidden;
  }

  .cal-time-meridiem-option {
    padding: 0.1em 0.5em;
    border: none;
    background: none;
    color: inherit;
    font: inherit;
    font-size: 0.85em;
    cursor: pointer;
  }

  .cal-time-meridiem-option + .cal-time-meridiem-option {
    border-block-start: 1px solid var(--param-border-color);
  }

  .cal-time-meridiem-option:hover {
    background-color: var(--param-cell-hover-background-color);
  }

  .cal-time-meridiem-option--selected,
  .cal-time-meridiem-option--selected:hover {
    background-color: var(--param-cell-selected-background-color);
    color: var(--param-cell-selected-text-color);
    cursor: default;
  }

  .cal-time-meridiem-option:focus-visible {
    outline: 2px solid var(--param-focus-ring-color);
    outline-offset: -2px;
  }

  /* Room between the header and the sheet below it. */
  .cal-header {
    margin-block-end: 0.0625em;
  }
`,je=e([`default`,`minimal`,`maximal`]),Me=3,Ne=e({selectionMode:`date`,maxSheetCount:1,calendarSize:`minimal`,accentuateHeader:!1,showWeekNumbers:!1,highlightCurrent:!1,highlightWeekends:!1,disableWeekends:!1,enableCenturyView:!1,minuteStep:1,minDate:null,maxDate:null}),Pe=`base`,Fe=16;function Ie(e={}){let{i18n:t,onChange:n}=e,r=e.styles??``,i=e.theme??w,a=Le({...Ne,...$(e)}),o=y(t),s=e.value??``,c=null,u=!1,d,f=1/0,p,m=_(),h=new Ee({calendar:new l(()=>o.locale),getLocale:()=>o.locale,getText:e=>o.text(e),getProps:()=>m,requestUpdate:()=>g(),onChange:()=>{s=h.getValue(),n?.(s)}});h.setValue(s);function g(){u||c===null||(u=!0,queueMicrotask(()=>{u=!1,c!==null&&b(c)}))}function _(){let{maxSheetCount:e,...t}=a;return{...t,sheetCount:Math.max(1,Math.min(e,f))}}function v(e){p?.disconnect(),p=typeof ResizeObserver>`u`?void 0:new ResizeObserver(([t])=>{let n=Number.parseFloat(getComputedStyle(e).fontSize)||Fe,r=Math.floor(((t?.contentRect.width??0)+.5)/(Q*n));r!==f&&(f=r,m=_(),g())}),p?.observe(e)}function b(e){o=y(t),h.render(e)}return{get value(){return h.getValue()},set value(e){s=String(e),h.setValue(s)},update:e=>{let t=a;a=Le({...a,...$(e)}),m=_(),a.selectionMode===t.selectionMode?g():h.setValue(s)},resetView:()=>h.resetView(),render:e=>{let n=e.shadowRoot??e.attachShadow({mode:`open`}),a=document.createElement(`div`);a.className=Pe,n.adoptedStyleSheets=[ke(i,r)],n.replaceChildren(a),c=a,d?.(),d=t?.onChange?.(()=>g()),v(a),b(a)},renderToString:()=>(o=y(t),`<template shadowrootmode="open"><style>${De(i,r)}</style><div class="${Pe}">${h.renderToString()}</div></template>`),destroy:()=>{d?.(),d=void 0,p?.disconnect(),p=void 0,c=null}}}function Le(e){let{selectionMode:t,maxSheetCount:n,calendarSize:r,minuteStep:i,minDate:a,maxDate:o}=e;if(!Object.hasOwn(g,t))throw RangeError(`Invalid selection mode: ${String(t)}`);if(!Number.isInteger(n)||n<1||n>Me)throw RangeError(`The max. sheet count must be a whole number from 1 to ${Me}: ${String(n)}`);if(!je.includes(r))throw RangeError(`Invalid calendar size: ${String(r)}`);if(!Number.isInteger(i)||i<1||i>60)throw RangeError(`The minute step must be a whole number from 1 to 60: ${String(i)}`);for(let e of[a,o])if(e!==null&&!(e instanceof Temporal.PlainDate))throw RangeError(`minDate and maxDate must be a Temporal.PlainDate or null`);return e}function $(e){let n=t(e);return Object.fromEntries(Object.entries(n).filter(([e])=>Object.hasOwn(Ne,e)))}export{te as n,e as r,Ie as t};