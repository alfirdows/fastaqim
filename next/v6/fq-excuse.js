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
function days(run){const a=pd(run.s),b=NOW();b.setHours(12,0,0,0);return Math.max(1,Math.round((b-a)/864e5)+1)}
function sync(){const r=S.excRun;if(!r)return false;S.salah=S.salah||{};r.a=r.a||[];r.o=r.o||[];let ch=false;
 const end=NOW();end.setHours(12,0,0,0);
 for(let d=pd(r.s);d<=end;d.setDate(d.getDate()+1)){const dk=dkey(d),first=dk===r.s;
  K.forEach((k,i)=>{if(first&&i<K.indexOf(r.k))return;const id=dk+'|'+k,o=S.salah[dk]=S.salah[dk]||{};
   if(!o[k]&&r.o.indexOf(id)<0){o[k]='exc';if(r.a.indexOf(id)<0)r.a.push(id);ch=true}})}
 if(ch)save();return ch}
function start(dk,k){S.excRun={s:dk,k:k,a:[],o:[]};sync();save()}
function end(revert){const r=S.excRun;if(!r)return null;const snap=JSON.parse(JSON.stringify({r:r,h:S.excHist||[],sal:S.salah}));
 const dk=dkey(NOW()),nm=NOW().getHours()*60+NOW().getMinutes();
 r.a.forEach(id=>{const[d,k]=id.split('|'),o=S.salah[d];if(!o||o[k]!=='exc')return;
  const s=SAL.find(x=>x[0]===k);if(revert||(d===dk&&mm(s[3])>nm))delete o[k]});
 if(!revert){S.excHist=(S.excHist||[]).concat([{s:r.s,e:dk}]).slice(-24)}
 if(revert&&S.salah[r.s]&&S.salah[r.s][r.k]==='exc')delete S.salah[r.s][r.k];
 S.excRun=null;save();return snap}
function restore(snap){S.excRun=snap.r;S.excHist=snap.h;S.salah=snap.sal;save();sync();ui()}
function ui(){try{if(typeof renderSalah==='function')renderSalah()}catch(e){}try{if(window.FQHUB&&FQHUB.draw)FQHUB.draw()}catch(e){}
 try{if(window.FQCALM&&FQCALM.strip)FQCALM.strip()}catch(e){}try{if(typeof renderHero==='function'&&$('hero'))renderHero()}catch(e){}
 try{if(R.more&&$('yp')&&$('yp').offsetParent)R.more()}catch(e){}paint()}
function ask(){const sn=end(false);ui();if(typeof undoToast==='function')undoToast(X('Excused ended. Past days are kept.','انتهى العذر. الأيام السابقة محفوظة.','Uzriin xumurameera. Guyyoonni darban ni kuufamu.','Cudurdaarkii waa dhammaaday. Maalmihii hore waa la keydiyay.'),()=>restore(sn));else toast(X('Excused ended','انتهى العذر','Uzriin xumurameera','Cudurdaarka waa la soo afjaray'))}

/* every route that marks a salah goes through fqSalMark (or calls fqExcNote) */
function note(dk,k,v,prev){const r=S.excRun,id=dk+'|'+k;
 if(!r){if(v==='exc'&&prev!=='exc'){start(dk,k);setTimeout(()=>{ui();if(typeof undoToast==='function')undoToast(X('Excused stays on every day until you end it.','يبقى العذر كل يوم حتى تُنهيه.','Uzriin guyyaa hundaa hanga ati xumurtutti itti fufa.','Cudurdaarku maalin kasta wuu sii socdaa ilaa aad soo afjarto.'),()=>{end(true);ui()})},80)}return}
 if(v==='exc')return;
 if(dk===r.s&&k===r.k){end(true);return}                       /* changing the first salah undoes the whole start */
 if(dk>=r.s&&r.o.indexOf(id)<0){r.o.push(id);save()}}
function hook(){const f=window.fqSalMark;if(typeof f!=='function'||f._x)return;
 const g=function(dk,k,v){const prev=((S.salah||{})[dk]||{})[k]||'';const out=f.apply(this,arguments);try{note(dk,k,v||'',prev);if(S.excRun)sync()}catch(e){}return out};g._x=1;window.fqSalMark=g}

/* the card */
const fmt=dk=>{try{return pd(dk).toLocaleDateString(L==='ar'?'ar':undefined,{month:'short',day:'numeric'})}catch(e){return dk}};
function cardHTML(r){const n=days(r);return `<i class="ph ph-shield-check fqx-i"></i><span class="fqx-t"><b>${X('Excused','بعذر','Uzrii qaba','Cudurdaar')} · ${X('day','اليوم','guyyaa','maalinta')} ${AR(n)}</b><small>${X('Since','منذ','Eegalee','Laga bilaabo')} ${AR(fmt(r.s))}. ${X('Every salah stays Excused until you end it.','تبقى كل صلاة بعذر حتى تُنهيه.','Salaanni hundi hanga ati xumurtutti uzrii qabaatti hafa.','Salaad kasta waxay ku jirtaa cudurdaar ilaa aad soo afjarto.')}</small></span><button type="button" class="fqx-b" data-fqx-end>${X('End excused','إنهاء العذر','Uzrii xumuri','Soo afjar cudurdaarka')}</button>`}
function paint(){const r=S.excRun;document.querySelectorAll('.fqx').forEach(e=>{if(!r)e.remove();else e.innerHTML=cardHTML(r)});
 if(!r)return;
 const h=$('s-home');if(h&&!h.querySelector(':scope>.fqx')){const c=document.createElement('div');c.className='fqx fqx-home';c.innerHTML=cardHTML(r);const a=$('cmSal')||$('fhSal')||$('greet');if(a)a.insertAdjacentElement('beforebegin',c);else h.prepend(c)}
 const w=document.querySelector('#sh .fsh');if(w&&!w.querySelector('.fqx')){const c=document.createElement('div');c.className='fqx';c.innerHTML=cardHTML(r);w.prepend(c)}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fqx-end]');if(!b)return;e.preventDefault();e.stopPropagation();vib&&vib(10);ask();
 const w=document.querySelector('#sh .fsh');if(w&&window.fqSalHist)window.fqSalHist()},true);
let q=0;function later(){if(q)return;q=requestAnimationFrame(()=>{q=0;paint()})}
function boot(){hook();if(S.excRun&&sync())ui();else paint();
 new MutationObserver(later).observe(document.body,{childList:true,subtree:true});
 setInterval(()=>{if(S.excRun&&sync())ui()},60000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.excRun&&sync())ui()})}
window.FQEXC={sync,start,end,note,days:()=>S.excRun?days(S.excRun):0};window.fqExcNote=(dk,k,v,prev)=>{try{note(dk,k,v||'',prev||'');if(S.excRun)sync()}catch(e){}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(boot,50));else setTimeout(boot,50);
})();
