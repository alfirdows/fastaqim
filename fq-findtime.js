/* Fastaqim "Find a time for everyone" (27 Dec 2026)  (c) Fastaqim, all rights reserved.
   In More > Family: pick people, a length and the days; Fastaqim lists times when none of them has anything scheduled
   and none is at salah. Uses only the schedule part of each profile (same as "View their schedule"), computes in the
   phone, stores nothing and needs no new database table. Gaps are called "Nothing scheduled", never "Free".
   Uses page globals: $, $$, L, LI, S, openSheet, closeSheet, XB, esc, AR, f12, dkey, NOW, FQA, vib, toast, famSheet, famSchedOf, FQPT, FQV, FQWK, FQC. */
(function(){'use strict';
if(window.FQFT||typeof famSheet!=='function'||typeof famSchedOf!=='function')return;
const X=(en,ar,om,so)=>L==='ar'?ar:(LI===0&&om)?om:(LI===1&&so)?so:en;
const pad=n=>String(n).padStart(2,'0'),hm=m=>pad(Math.floor(m/60))+':'+pad(m%60),fm=m=>f12(hm(m));
const loc=()=>L==='ar'?'ar':(typeof LX==='string'&&LX!=='en'?LX:'en-US');
const DAY0=7*60,DAY1=21*60+30,SALAH=30; /* waking hours; salah time kept clear for 30 minutes */
const dur=m=>{const h=Math.floor(m/60),n=m%60;return L==='ar'?[h?AR(h)+' س':'',n?AR(n)+' د':''].filter(Boolean).join(' '):[h?h+' h':'',n?n+' min':''].filter(Boolean).join(' ')};
let ST=null;
function dayKeys(n){const t=new Date(dkey(NOW())+'T12:00:00');return [...Array(n)].map((_,i)=>{const d=new Date(t);d.setDate(t.getDate()+i);return dkey(d)})}
function myBlocks(k){try{if(window.FQWK&&FQWK.blocksOn)return FQWK.blocksOn(k).map(x=>({a:x.a,b:x.b}))}catch(e){}return[]}
/* free stretches of one day: waking hours minus everybody's blocks and salah */
function slots(k,people,len){const busy=[];
 people.forEach(p=>{(p.me?myBlocks(k):window.FQPT.blocksFrom(p.sc,k)).forEach(b=>busy.push([b.a,b.b]))});
 try{const sl=window.FQV&&FQV.salFor?FQV.salFor(k):{};Object.keys(sl).forEach(s=>{if(sl[s]!=null)busy.push([sl[s]-5,sl[s]+SALAH])})}catch(e){}
 busy.sort((a,b)=>a[0]-b[0]);const out=[];let cur=DAY0;
 const now=k===dkey(NOW())?(NOW().getHours()*60+NOW().getMinutes()+15):0;
 const push=(a,b)=>{a=Math.max(a,now);if(b-a>=len)out.push({k,a,b})};
 busy.forEach(([a,b])=>{if(a>cur)push(cur,Math.min(a,DAY1));cur=Math.max(cur,b)});if(cur<DAY1)push(cur,DAY1);return out}
async function open(){
 const u=window.FQA&&FQA.user&&FQA.user();if(!u){toast(X('Finding a time with family needs a free account, so your family can see each other. Everything else works without one.','البحث عن وقت مع العائلة يحتاج حسابًا مجانيًا ليرى أفراد العائلة بعضهم. كل ما عداه يعمل بدون حساب.'));return}
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${X('Find a time','وقت مناسب')}</h1>${XB}</div><p class="rload">${X('Loading…','جارٍ التحميل…')}</p>`);
 let rows=[];try{const sb=await FQA.sb();const r=await sb.from('fastaqim_profiles').select('id,name').eq('owner',u.id).order('created_at');if(r.error)throw r.error;rows=r.data||[]}catch(e){toast(X("Couldn't connect. Check your internet.",'تعذّر الاتصال. تحقّق من الإنترنت.'));closeSheet();return}
 ST={rows,pick:new Set(['me',...rows.map(r=>r.id)]),len:60,days:7};draw()}
function draw(){const R=ST.rows;
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${X('Find a time','وقت مناسب')}</h1>${XB}</div>
 <p class="note">${X('Times when none of the people you tick has anything scheduled, away from salah. Only schedules are used. Nothing is saved.','أوقات لا يوجد فيها أي شيء مجدول لمن تختارهم، بعيدًا عن الصلاة. تُستخدم الجداول فقط. لا يُحفظ شيء.')}</p>
 <div class="gl">${[['me',X('Me','أنا')],...R.map(r=>[r.id,r.name])].map(([id,n])=>`<button data-ftp="${esc(id)}" aria-pressed="${ST.pick.has(id)}"><span class="ic c-a"><i class="ph ph-${ST.pick.has(id)?'check-square':'square'}"></i></span><span class="tx"><b dir="auto">${esc(n)}</b></span></button>`).join('')}</div>
 <p class="glh">${X('How long','المدة')}</p><div class="ft-ch">${[30,60,120].map(m=>`<button class="chip${ST.len===m?' on':''}" data-ftl="${m}">${dur(m)}</button>`).join('')}</div>
 <p class="glh">${X('Days','الأيام')}</p><div class="ft-ch">${[3,7,14].map(n=>`<button class="chip${ST.days===n?' on':''}" data-ftd="${n}">${L==='ar'?AR(n)+' أيام':n+' days'}</button>`).join('')}</div>
 <button class="big" id="ftGo"><i class="ph ph-magnifying-glass"></i> ${X('Find times','ابحث عن أوقات')}</button><div id="ftRes"></div>`);
 $$('#sh [data-ftp]').forEach(b=>b.onclick=()=>{const id=b.dataset.ftp;ST.pick.has(id)?ST.pick.delete(id):ST.pick.add(id);vib&&vib(6);draw()});
 $$('#sh [data-ftl]').forEach(b=>b.onclick=()=>{ST.len=+b.dataset.ftl;draw()});$$('#sh [data-ftd]').forEach(b=>b.onclick=()=>{ST.days=+b.dataset.ftd;draw()});
 $('ftGo').onclick=find}
async function find(){const res=$('ftRes');if(!res)return;if(ST.pick.size<1){res.innerHTML=`<p class="note">${X('Tick at least one person.','اختر شخصًا واحدًا على الأقل.')}</p>`;return}
 res.innerHTML=`<p class="rload">${X('Looking…','جارٍ البحث…')}</p>`;
 const people=[];try{const sb=await FQA.sb();if(ST.pick.has('me'))people.push({me:1,name:X('Me','أنا')});
  for(const r of ST.rows){if(!ST.pick.has(r.id))continue;const q=await sb.from('fastaqim_profiles').select('name,state').eq('id',r.id).maybeSingle();if(q.error||!q.data)throw q.error||new Error('no');people.push({name:q.data.name,sc:famSchedOf(q.data.state)})}}
 catch(e){res.innerHTML=`<p class="note">${X("Couldn't connect. Check your internet.",'تعذّر الاتصال. تحقّق من الإنترنت.')}</p>`;return}
 const all=[];dayKeys(ST.days).forEach(k=>slots(k,people,ST.len).forEach(s=>all.push(s)));
 if(!all.length){res.innerHTML=`<div class="pt-empty"><p>${X('No time found. Try a shorter time or more days.','لم يُوجد وقت. جرّب مدة أقصر أو أيامًا أكثر.')}</p></div>`;return}
 ST.found=all.slice(0,40);
 res.innerHTML=`<p class="glh">${X('Nothing scheduled for any of them','لا شيء مجدول لأي منهم')}</p><div class="gl">${ST.found.map((s,i)=>`<button data-fts="${i}"><span class="ic c-a"><i class="ph ph-calendar-dots"></i></span><span class="tx"><b>${esc(new Date(s.k+'T12:00:00').toLocaleDateString(loc(),{weekday:'long',day:'numeric',month:'short'}))}</b><small>${fm(s.a)} – ${fm(s.b)} · ${dur(s.b-s.a)}</small></span><i class="ph ph-caret-right cv flip"></i></button>`).join('')}</div>`;
 $$('#ftRes [data-fts]').forEach(b=>b.onclick=()=>pick(+b.dataset.fts))}
function pick(i){const s=ST.found[i];if(!s)return;const a=s.a,b=Math.min(s.b,a+ST.len);
 const day=new Date(s.k+'T12:00:00').toLocaleDateString(loc(),{weekday:'long',day:'numeric',month:'short'});
 const msg=X('Family time: '+day+', '+fm(a)+' to '+fm(b)+'. Does that work for you?','وقت للعائلة: '+day+'، من '+fm(a)+' إلى '+fm(b)+'. هل يناسبك؟');
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${X('Family time','وقت العائلة')}</h1>${XB}</div>
 <p class="note"><b>${esc(day)}</b><br>${fm(a)} – ${fm(b)}</p><p class="note">${esc(msg)}</p>
 <button class="big" id="ftCp"><i class="ph ph-copy"></i> ${X('Copy message','انسخ الرسالة')}</button>
 ${window.FQC&&FQC.addSheet?`<button class="ghost" id="ftAd"><i class="ph ph-calendar-plus"></i> ${X('Add to my schedule','أضف إلى جدولي')}</button>`:''}
 <button class="ghost" id="ftBk">${X('Back to the times','العودة إلى الأوقات')}</button>`);
 $('ftCp').onclick=async()=>{try{await navigator.clipboard.writeText(msg);toast(X('Copied','تم النسخ'))}catch(e){toast(msg)}};
 if($('ftAd'))$('ftAd').onclick=()=>{FQC.addSheet();const t=$('kaT');if(t)t.value=X('Family time','وقت العائلة')};
 $('ftBk').onclick=()=>{draw();find()}}
/* the button, inside the Family sheet (the sheet is drawn by famSheet; watch for it) */
function addBtn(){const sh=document.getElementById('sh');if(!sh)return;const a=sh.querySelector('#pfAdd');
 if(a&&!sh.querySelector('#ftOpen')&&sh.querySelector('[data-pf]')){a.insertAdjacentHTML('beforebegin',`<button class="ghost" id="ftOpen"><i class="ph ph-calendar-dots"></i> ${X('Find a time for everyone','وقت مناسب للجميع')}</button>`);$('ftOpen').onclick=open}}
try{new MutationObserver(()=>{try{addBtn()}catch(e){}}).observe(document.getElementById('sh'),{childList:true,subtree:true})}catch(e){}
window.FQFT={open,slots};
})();
