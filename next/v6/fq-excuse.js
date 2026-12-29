/* Fastaqim "Excused stays on until you end it" (26 Dec 2026)  (c) Fastaqim, all rights reserved.
   Mark a salah Excused once. From that salah on, every salah of every day stays Excused by itself,
   and a card on Home and in "Salah this week" counts the days with one clear "End excused" button.
   A salah you mark differently inside the period is kept as you marked it. Ending keeps the past days.
   State: S.excRun {s:'YYYY-MM-DD', k:'fajr', a:[auto-filled 'day|salah'], o:[kept-as-marked 'day|salah']}, S.excHist [{s,e}]. */
(function(){'use strict';
if(typeof S!=='object'||window.FQEXC)return;
const X=(en,ar,om,so)=>L==='ar'?ar:(LI===0&&om)?om:(LI===1&&so)?so:(LI>=0&&typeof DICT==='object'&&DICT[en])?DICT[en][LI]:en;
const K=SAL.map(s=>s[0]);
const pd=dk=>{const[y,m,d]=dk.split('-').map(Number);return new Date(y,m-1,d,12)};
const mm=t=>{const[h,m]=t.split(':').map(Number);return h*60+m};
function mirror(){const r=S.excRun;if(r)S.excOn={from:r.s,at:S.excOn&&S.excOn.at||Date.now(),pre:{}};else delete S.excOn;try{if(typeof pushSync==='function')pushSync()}catch(e){}document.documentElement.classList.toggle('fq-exc',!!r)}
function days(run){const a=pd(run.s),b=NOW();b.setHours(12,0,0,0);return Math.max(1,Math.round((b-a)/864e5)+1)}
function sync(){const r=S.excRun;if(!r)return false;S.salah=S.salah||{};r.a=r.a||[];r.o=r.o||[];let ch=false;
 const end=NOW();end.setHours(12,0,0,0);
 for(let d=pd(r.s);d<=end;d.setDate(d.getDate()+1)){const dk=dkey(d),first=dk===r.s;
  K.forEach((k,i)=>{if(first&&i<K.indexOf(r.k))return;const id=dk+'|'+k,o=S.salah[dk]=S.salah[dk]||{};
   if(!o[k]&&r.o.indexOf(id)<0){o[k]='exc';if(r.a.indexOf(id)<0)r.a.push(id);ch=true}})}
 if(ch)save();return ch}
function start(dk,k){S.excRun={s:dk,k:k||'fajr',a:[],o:[]};sync();mirror();save()}
function end(revert){const r=S.excRun;if(!r)return null;const snap=JSON.parse(JSON.stringify({r:r,h:S.excHist||[],sal:S.salah}));
 const dk=dkey(NOW()),nm=NOW().getHours()*60+NOW().getMinutes();
 r.a.forEach(id=>{const[d,k]=id.split('|'),o=S.salah[d];if(!o||o[k]!=='exc')return;
  const s=SAL.find(x=>x[0]===k);if(revert||(d===dk&&mm(s[3])>nm))delete o[k]});
 if(!revert){S.excHist=(S.excHist||[]).concat([{s:r.s,e:dk}]).slice(-24)}
 if(revert&&S.salah[r.s]&&S.salah[r.s][r.k]==='exc')delete S.salah[r.s][r.k];
 S.excRun=null;mirror();save();return snap}
function restore(snap){S.excRun=snap.r;S.excHist=snap.h;S.salah=snap.sal;mirror();save();sync();ui()}
function ui(){try{if(typeof renderSalah==='function')renderSalah()}catch(e){}try{if(window.FQHUB&&FQHUB.draw)FQHUB.draw()}catch(e){}
 try{if(window.FQCALM&&FQCALM.strip)FQCALM.strip()}catch(e){}try{if(typeof renderHero==='function'&&$('hero'))renderHero()}catch(e){}
 try{if(R.more&&$('yp')&&$('yp').offsetParent)R.more()}catch(e){}paint()}
function ask(){const sn=end(false);ui();if(typeof undoToast==='function')undoToast(X('Excused ended. Past days are kept.','انتهى العذر. الأيام السابقة محفوظة.','Uzriin xumurameera. Guyyoonni darban ni kuufamu.','Cudurdaarkii waa dhammaaday. Maalmihii hore waa la keydiyay.'),()=>restore(sn));else toast(X('Excused ended','انتهى العذر','Uzriin xumurameera','Cudurdaarka waa la soo afjaray'))}

/* every route that marks a salah goes through fqSalMark (or calls fqExcNote) */
function note(dk,k,v,prev){const r=S.excRun,id=dk+'|'+k;
 if(!r){if(v==='exc'){start(dk,k);setTimeout(()=>{ui();if(typeof undoToast==='function')undoToast(X('Excused stays on every day until you end it.','يبقى العذر كل يوم حتى تُنهيه.','Uzriin guyyaa hundaa hanga ati xumurtutti itti fufa.','Cudurdaarku maalin kasta wuu sii socdaa ilaa aad soo afjarto.'),()=>{end(true);ui()})},80)}return}
 if(v==='exc')return;
 if(dk===r.s&&k===r.k){end(true);return}                       /* changing the first salah undoes the whole start */
 if(dk>=r.s&&r.o.indexOf(id)<0){r.o.push(id);save()}}
function hook(){const f=window.fqSalMark;if(typeof f!=='function'||f._x)return;
 const g=function(dk,k,v){const prev=((S.salah||{})[dk]||{})[k]||'';const out=f.apply(this,arguments);try{note(dk,k,v||'',prev);if(S.excRun)sync()}catch(e){}return out};g._x=1;window.fqSalMark=g}

/* the card */
const fmt=dk=>{try{return pd(dk).toLocaleDateString(L==='ar'?'ar':undefined,{month:'short',day:'numeric'})}catch(e){return dk}};
function cardHTML(r){const n=days(r);return `<i class="ph ph-shield-check fqx-i"></i><span class="fqx-t"><b>${X('Excused','بعذر','Uzrii qaba','Cudurdaar')} · ${X('day','اليوم','guyyaa','maalinta')} ${AR(n)}</b><small>${X('Since','منذ','Eegalee','Laga bilaabo')} ${AR(fmt(r.s))}. ${X('Every salah stays Excused until you end it.','تبقى كل صلاة بعذر حتى تُنهيه.','Salaanni hundi hanga ati xumurtutti uzrii qabaatti hafa.','Salaad kasta waxay ku jirtaa cudurdaar ilaa aad soo afjarto.')}</small></span><button type="button" class="fqx-b" data-fqx-end>${X('End excused','إنهاء العذر','Uzrii xumuri','Soo afjar cudurdaarka')}</button><button type="button" class="fqx-c" data-fqx-edit>${X('Change dates','تعديل الأيام','Guyyoota jijjiiri','Beddel maalmaha')}</button>`}
function paint(){const r=S.excRun;document.querySelectorAll('.fqx').forEach(e=>{if(!r)e.remove();else e.innerHTML=cardHTML(r)});
 const h=$('s-home');if(r&&h&&!h.querySelector(':scope>.fqx')){const c=document.createElement('div');c.className='fqx fqx-home';c.innerHTML=cardHTML(r);const a=$('cmSal')||$('fhSal')||$('greet');if(a)a.insertAdjacentElement('beforebegin',c);else h.prepend(c)}
 const w0=document.querySelector('#sh .fsh');if(w0&&!r&&!w0.querySelector('.fqx-lk')){const l=document.createElement('button');l.type='button';l.className='fsi-lk fqx-lk';l.setAttribute('data-fqx-edit','');l.innerHTML='<i class="ph ph-calendar-check"></i>'+X('Set excused days by hand','تحديد أيام العذر يدويًا','Guyyoota uzrii harkaan kaa\'i','Gacanta ku dhig maalmaha cudurdaarka');w0.appendChild(l)}
 if(!r)return;
 const w=document.querySelector('#sh .fsh');if(w&&!w.querySelector('.fqx')){const c=document.createElement('div');c.className='fqx';c.innerHTML=cardHTML(r);w.prepend(c)}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fqx-end]');if(!b)return;e.preventDefault();e.stopPropagation();vib&&vib(10);ask();
 const w=document.querySelector('#sh .fsh');if(w&&window.fqSalHist)window.fqSalHist()},true);

/* manual dates: start day, and either "still excused" or an end day */
const iso=d=>dkey(d);
function addDays(dk,n){const d=pd(dk);d.setDate(d.getDate()+n);return dkey(d)}
function editSheet(){const r=S.excRun,tk=dkey(NOW()),from=r?r.s:tk;
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${X('Excused days','أيام العذر','Guyyoota uzrii','Maalmaha cudurdaarka')}</h1>${XB}</div>
 <div class="fqx-ed"><label>${X('First excused day','أول يوم بعذر','Guyyaa uzriin itti jalqabe','Maalinta ugu horreysay')}<input type="date" id="fqxF" value="${from}" max="${tk}"></label>
 <label class="fqx-sw"><input type="checkbox" id="fqxS" ${r||true?'checked':''}><span>${X('Still excused (stays on until I end it)','لا أزال بعذر (يستمر حتى أنهيه)','Amma iyyuu uzrii qaba (hanga ani xumuru itti fufa)','Weli cudurdaar ayaan ku jiraa (wuu sii socdaa ilaa aan soo afjaro)')}</span></label>
 <label id="fqxEw" hidden>${X('Last excused day','آخر يوم بعذر','Guyyaa uzriin itti xumurame','Maalinta ugu dambeysay')}<input type="date" id="fqxE" value="${tk}" max="${tk}"></label>
 <p class="note">${X('Days you already marked as prayed stay as they are.','الأيام التي سجّلتها مصلّاة تبقى كما هي.','Guyyoonni salaatame jedhanii mallatteessite akkuma jiranitti hafu.','Maalmaha aad horey u calaamadday inay tukatay waa sidoodii.')}</p>
 <button class="opt on" id="fqxSave" style="justify-content:center"><b>${X('Save','حفظ','Olkaa\'i','Keydi')}</b></button></div>`);
 const st=$('fqxS'),ew=$('fqxEw');const sw=()=>{ew.hidden=st.checked};st.onchange=sw;sw();
 $('fqxSave').onclick=()=>{const f=$('fqxF').value,e=$('fqxE').value;if(!f||f>tk){toast(X('Pick a day up to today','اختر يومًا حتى اليوم','Guyyaa har\'a hanga','Dooro maalin ilaa maanta'));return}
  if(st.checked){const old=S.excRun;
   if(old&&f>old.s){old.a.filter(id=>id.split('|')[0]<f).forEach(id=>{const[d,k]=id.split('|');if(S.salah[d]&&S.salah[d][k]==='exc')delete S.salah[d][k]});old.a=old.a.filter(id=>id.split('|')[0]>=f)}
   if(old){old.s=f;old.k='fajr';old.o=old.o.filter(id=>id.split('|')[0]>=f)}else S.excRun={s:f,k:'fajr',a:[],o:[]};
   sync();mirror();save()}
  else{if(!e||e<f){toast(X('The last day must be after the first','يجب أن يكون آخر يوم بعد الأول','Guyyaan xumuraa kan jalqabaa booda ta\'uu qaba','Maalinta dhammaadku waa inay ka dambayso tan hore'));return}
   if(S.excRun){end(false)}
   S.salah=S.salah||{};for(let d=f;d<=e;d=addDays(d,1)){const o=S.salah[d]=S.salah[d]||{};K.forEach(k=>{if(!o[k])o[k]='exc'})}
   S.excHist=(S.excHist||[]).concat([{s:f,e:e}]).slice(-24);save()}
  closeSheet();ui();toast(X('Saved','تم الحفظ','Kuuphameera','Waa la keydiyay'))}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fqx-edit]');if(!b)return;e.preventDefault();e.stopPropagation();vib&&vib(8);editSheet()},true);
document.addEventListener('click',e=>{const d=e.target.closest&&e.target.closest('#sh .fsh-r:not(.fsh-h) .fsh-d');if(!d||!S.excRun)return;
 const row=d.parentElement,c=row.querySelector('[data-hd]');if(!c)return;const dk=c.dataset.hd,r=S.excRun;if(dk<r.s)return;
 const o=S.salah[dk]=S.salah[dk]||{},all=K.every(k=>o[k]==='exc');e.preventDefault();e.stopPropagation();vib&&vib(10);
 K.forEach(k=>{const id=dk+'|'+k;if(all){if(o[k]==='exc')delete o[k];if(r.o.indexOf(id)<0)r.o.push(id)}else{if(!o[k])o[k]='exc';r.o=r.o.filter(x=>x!==id)}});
 if(all&&dk===r.s&&K.every(k=>!o[k])){/* first day cleared: start moves forward */}
 save();ui();if(window.fqSalHist)window.fqSalHist()},true);
let q=0;function later(){if(q)return;q=requestAnimationFrame(()=>{q=0;paint()})}
function boot(){hook();if(!S.excRun&&S.excOn&&S.excOn.from){S.excRun={s:S.excOn.from,k:'fajr',a:[],o:[]};save()}if(S.excRun)mirror();if(S.excRun&&sync())ui();else paint();
 new MutationObserver(later).observe(document.body,{childList:true,subtree:true});
 setInterval(()=>{if(S.excRun&&sync())ui()},60000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.excRun&&sync())ui()})}
window.FQEXC={sync,start,end,note,edit:editSheet,askEnd:ask,days:()=>S.excRun?days(S.excRun):0};window.fqExcNote=(dk,k,v,prev)=>{try{note(dk,k,v||'',prev||'');if(S.excRun)sync()}catch(e){}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(boot,50));else setTimeout(boot,50);
})();
