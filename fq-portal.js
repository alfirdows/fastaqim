/* Fastaqim "Family portals" (8 Dec 2026)  (c) Fastaqim, all rights reserved.
   Each family member signs in with the family code and their own PIN and sees only their own plan.
   Nobody sees anyone else's schedule. Two people may LOOK at one person's schedule, only when they tap:
   - the account owner (More › Family › a person › View their schedule), who can also lay her own plan on top to check fit;
   - a caregiver the owner chose (e.g. a parent), read only.
   The view shows only that one person's schedule, nothing of the viewer's unless "Compare with my plan" is ticked.
   It saves nothing and is gone when closed.
   Data: the database returns only the schedule part of a plan (weekly blocks + day changes) via fam_peek; never salah,
   notes, money or to-dos.
   Uses the page's globals: $, $$, T, L, LI, S, openSheet, closeSheet, XB, esc, AR, f12, dkey, NOW, FQA, vib. */
(function(){'use strict';
const X=(en,ar,om,so)=>L==='ar'?ar:(LI===0&&om)?om:(LI===1&&so)?so:(LI>=0&&typeof DICT==='object'&&DICT[en])?DICT[en][LI]:en;
const pad=n=>String(n).padStart(2,'0'),hm=m=>pad(Math.floor(((m%1440)+1440)%1440/60))+':'+pad(((m%60)+60)%60),toM=s=>{const[h,m]=String(s||'0:0').split(':').map(Number);return h*60+(m||0)};
const fm=m=>f12(hm(m)),dOf=k=>new Date(k+'T12:00:00');
const IC=(n,s)=>`<i class="ph ph-${n}"${s?` style="font-size:${s}px"`:''}></i>`;
const loc=()=>L==='ar'?'ar':(typeof LX==='string'&&LX!=='en'?LX:'en-US');
const cat=t=>window.FQV&&FQV.catOf?FQV.catOf(t):'other';
const dur=m=>{const h=Math.floor(m/60),n=m%60;return L==='ar'?[h?AR(h)+' س':'',n?AR(n)+' د':''].filter(Boolean).join(' '):[h?h+' h':'',n?n+' min':''].filter(Boolean).join(' ')};

/* ---------- one person's blocks on a day, from the schedule part only ---------- */
function blocksFrom(sc,k){if(!sc)return[];const sch=Array.isArray(sc.sch)?sc.sch:[],fam=Array.isArray(sc.fam)?sc.fam:[],wk=sc.wk||{},ov=(wk.ov&&wk.ov[k])||{},off=wk.off||{};
 const g=dOf(k).getDay(),isOff=off[k]!=null?!!off[k]:(g===0||g===6),out=[];
 const mine=x=>{const w=Array.isArray(x.who)?x.who:[];return !w.length||w.includes('me')||w.includes('all')||(sc.me&&w.includes(sc.me))||!fam.length};
 const on=x=>{const d=Array.isArray(x.d)?x.d:[];if(!mine(x))return false;
  if(x.wk==='work'){if(isOff)return false;if(d.length>=5&&!d.includes(g))return true}
  else if(x.wk==='off'){if(!isOff)return false;if(d.length>=2&&!d.includes(g))return true}
  return d.includes(g)};
 sch.forEach(x=>{if(!x||x.any||x.priv||!on(x))return;const o=ov[x.id];if(o==='x')return;let a=toM(x.s),b=toM(x.e);
  if(x.an&&window.FQV&&FQV.salFor){const t=FQV.salFor(k)[x.an];if(t!=null){const du=((b-a)%1440+1440)%1440||30;a=(t+(x.off||0))%1440;b=a+du}}
  if(o&&typeof o==='object'){a=o.s;b=o.e}if(b<=a)b+=1440;out.push({a,b,t:String(x.t||''),k:x.k||'fix'})});
 return out.sort((p,q)=>p.a-q.a||q.b-p.b)}
/* the viewer's own blocks (owner only, never stored anywhere) */
function myBlocks(k){try{if(window.FQWK&&FQWK.blocksOn)return FQWK.blocksOn(k).map(x=>({a:x.a,b:x.b,t:x.t,k:x.k}))}catch(e){}return[]}

/* ---------- the view ---------- */
let V=null;
function open(o){V={name:o.name,sc:o.sched,cmp:false,can:!!o.compare,edit:o.edit||null,carer:!!o.carer,k:dkey(NOW())};vib&&vib(6);draw()}
function days(){const t=dOf(dkey(NOW()));return [...Array(7)].map((_,i)=>{const d=new Date(t);d.setDate(t.getDate()+i);return d})}
function draw(){if(!V)return;const k=V.k,their=blocksFrom(V.sc,k),me=V.cmp?myBlocks(k):[];
 const sl=window.FQV&&FQV.salFor?FQV.salFor(k):{};const SN={fajr:X('Fajr','الفجر'),dhuhr:X('Dhuhr','الظهر'),asr:X('Asr','العصر'),maghrib:X('Maghrib','المغرب'),isha:X('Isha','العشاء')};
 const clash=x=>me.filter(m=>m.a<x.b&&x.a<m.b);let nClash=0;
 /* rows: their blocks, the gaps between them, salah lines, and (only if asked) the viewer's own blocks */
 const rows=[];their.forEach((x,i)=>{const c=clash(x);if(c.length)nClash++;rows.push({a:x.a,ty:'b',x,c});
  const nx=their[i+1];if(nx&&nx.a-x.b>=5)rows.push({a:x.b,ty:'g',b:nx.a})});
 Object.keys(sl).forEach(s=>{if(sl[s]!=null)rows.push({a:sl[s],ty:'s',t:SN[s]||s})});
 me.forEach(m=>rows.push({a:m.a,ty:'m',x:m}));
 rows.sort((p,q)=>p.a-q.a||({s:0,b:1,m:2,g:3}[p.ty]-{s:0,b:1,m:2,g:3}[q.ty]));
 const dd=days(),tk=dkey(NOW());
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1 dir="auto">${esc(V.name)}</h1>${XB}</div>
 <div class="pt">
  <p class="pt-who">${IC('lock-simple',15)}<span>${V.carer?X('Their schedule · view only','جدوله · للعرض فقط'):X('Their schedule only','جدوله فقط')}</span></p>
  <div class="pt-days" role="tablist">${dd.map(d=>{const dk=dkey(d);return `<button role="tab" aria-selected="${dk===k}" class="pt-d${dk===k?' on':''}" data-k="${dk}"><small>${dk===tk?X('Today','اليوم'):d.toLocaleDateString(loc(),{weekday:'short'})}</small><b>${L==='ar'?AR(d.getDate()):d.getDate()}</b><i class="pt-dot${blocksFrom(V.sc,dk).length?' on':''}"></i></button>`}).join('')}</div>
  ${V.can?`<button class="pt-cmp${V.cmp?' on':''}" id="ptCmp" aria-pressed="${V.cmp}"><span class="pt-box">${V.cmp?IC('check',16):''}</span><span class="pt-ct"><b>${X('Compare with my plan','قارن بخطتي')}</b><small>${V.cmp?(their.length?(nClash?X(nClash+(nClash>1?' of their blocks overlap with yours':' of their blocks overlaps with yours'),'يتداخل '+AR(nClash)+' من مواعيده مع خطتك'):X('Nothing overlaps with your plan this day','لا تداخل مع خطتك في هذا اليوم')):X('Your plan is shown with a dashed line','خطتك تظهر بخط متقطع')):X('Only while you look. Nothing is saved.','أثناء العرض فقط. لا يُحفظ شيء.')}</small></span></button>`:''}
  ${their.length?`<div class="pt-list">${rows.map(r=>r.ty==='s'?`<p class="pt-sal"><span>${esc(r.t)}</span><em>${fm(r.a)}</em></p>`
   :r.ty==='g'?`<p class="pt-gap">${X('Nothing scheduled','لا شيء مجدول')} · ${fm(r.a)}–${fm(r.b)} · ${dur(r.b-r.a)}</p>`
   :r.ty==='m'?`<div class="pt-it pt-me"><span class="pt-tm">${fm(r.x.a)}<br><small>${fm(r.x.b)}</small></span><span class="pt-bd"><small class="pt-tag">${X('You','أنت')}</small><b dir="auto">${esc(r.x.t)}</b></span></div>`
   :`<div class="pt-it c-${cat(r.x.t)}${r.c.length?' pt-cl':''}"><span class="pt-tm">${fm(r.x.a)}<br><small>${fm(r.x.b)}</small></span><span class="pt-bd"><b dir="auto">${esc(r.x.t)}</b>${r.c.length?`<small class="pt-ov">${IC('arrows-in-line-horizontal',14)}${X('Overlaps with','يتداخل مع')} ${esc(r.c.map(m=>m.t).slice(0,2).join(', '))}</small>`:''}</span></div>`).join('')}</div>`
  :`<div class="pt-empty">${IC('calendar-blank',30)}<p>${X('Nothing scheduled this day.','لا شيء مجدول في هذا اليوم.')}</p></div>`}
  ${V.edit?`<button class="big" id="ptEd">${IC('pencil-simple')} ${X('Edit their plan','عدّل خطته')}</button>`:''}
  <p class="pt-foot">${X('Only their weekly schedule is shown. Salah, notes and to-dos stay private.','يظهر جدوله الأسبوعي فقط. الصلاة والملاحظات والمهام تبقى خاصة.')}</p>
 </div>`);
 const sh=$('sh');sh.classList.add('pt-sh');
 $$('.pt-d',sh).forEach(b=>b.onclick=()=>{V.k=b.dataset.k;vib&&vib(5);draw()});
 if($('ptCmp'))$('ptCmp').onclick=()=>{V.cmp=!V.cmp;vib&&vib(8);draw()};
 if($('ptEd'))$('ptEd').onclick=()=>{const f=V.edit;V=null;f()};
 $$('[data-x]',sh).forEach(b=>b.onclick=close)}
function close(){V=null;closeSheet()}
/* the view is gone whenever the sheet closes another way (scrim, swipe, another sheet) */
const sc=$('scrim');if(sc)sc.addEventListener('click',()=>{V=null});
try{new MutationObserver(()=>{const sh=$('sh');if(sh&&!sh.querySelector('.pt')&&sh.classList.contains('pt-sh'))sh.classList.remove('pt-sh');if(sh&&!sh.classList.contains('on'))V=null}).observe($('sh'),{attributes:true,childList:true,attributeFilter:['class']})}catch(e){}

/* ---------- a caregiver's list of people ---------- */
async function carerList(token){openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${X('Family schedules','جداول العائلة')}</h1>${XB}</div><p class="rload">${X('Loading…','جارٍ التحميل…')}</p>`);
 let rows=[];try{const sb=await FQA.sb();const r=await sb.rpc('fam_people',{p_token:token});if(r.error)throw r.error;rows=r.data||[]}catch(e){toast(X("Couldn't connect. Check your internet.",'تعذّر الاتصال. تحقّق من الإنترنت.'));closeSheet();return}
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${X('Family schedules','جداول العائلة')}</h1>${XB}</div>
  <p class="note">${X('Tap a name to look at that person\'s schedule. View only, and it closes when you leave.','اضغط اسمًا لترى جدول ذلك الشخص. للعرض فقط، ويُغلق عند الخروج.')}</p>
  ${rows.length?`<div class="gl">${rows.map(r=>`<button data-pp="${esc(r.id)}"><span class="ic c-a">${IC('calendar-dots')}</span><span class="tx"><b dir="auto">${esc(r.name)}</b><small>${X('View schedule','اعرض الجدول')}</small></span><i class="ph ph-caret-right cv flip"></i></button>`).join('')}</div>`:`<p class="note">${X('No one else is in this family yet.','لا أحد غيرك في هذه العائلة بعد.')}</p>`}`);
 $$('#sh [data-pp]').forEach(b=>b.onclick=async()=>{try{const sb=await FQA.sb();const r=await sb.rpc('fam_peek',{p_token:token,p_id:b.dataset.pp});if(r.error||!r.data)throw r.error;open({name:r.data.name,sched:r.data.sched,carer:true})}catch(e){toast(X("Couldn't connect. Check your internet.",'تعذّر الاتصال. تحقّق من الإنترنت.'))}})}

window.FQPT={open,close,blocksFrom,carerList,_v:()=>V};
})();
