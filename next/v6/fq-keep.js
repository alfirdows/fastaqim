/* Keep my place (26 Dec 2026)  (c) Fastaqim, all rights reserved.
   Safari or iOS can reload a page while you are in another app. Nothing is lost now: the screen you were on, how far you had
   scrolled, and an unsent report are saved on this phone and come back, if you return within 30 minutes.
   Uses page globals: go, $, $$. */
(function(){'use strict';
if(window.FQKEEP)return;window.FQKEEP=1;
const K='fq5.keep',D='fq5.rdraft',MAXMIN=30,OK=new Set(['home','quran','dhikr','todo','more','cal','notif','qibla','tools','stars']);
const cur=()=>{const c=document.querySelector('.scr.on');return c?c.id.replace(/^s-/,''):null};
const sheetOn=()=>{const s=document.getElementById('sh');return !!(s&&s.classList.contains('on'))};
function save(){try{const sc=cur();if(!sc||!OK.has(sc))return;localStorage.setItem(K,JSON.stringify({sc,y:Math.round(scrollY||0),t:Date.now()}))}catch(e){}}
addEventListener('pagehide',save);addEventListener('beforeunload',save);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')save()});
setInterval(()=>{if(document.visibilityState==='visible')save()},3000);
addEventListener('scroll',()=>{clearTimeout(save._t);save._t=setTimeout(save,400)},{passive:true});
/* restore once, after the app has drawn Home */
function restore(){let v=null;try{v=JSON.parse(localStorage.getItem(K)||'null')}catch(e){}
 if(!v||!v.sc||Date.now()-v.t>MAXMIN*60e3)return;if(location.hash&&location.hash!=='#'&&location.hash!=='#home')return;try{if(typeof REM0!=='undefined'&&REM0)return}catch(e){}/* opened from a reminder: show that reminder, not the old place */
 if(cur()===v.sc)return;try{go(v.sc,false)}catch(e){return}
 const y=v.y||0;if(y>0)[300,900,1800].forEach(ms=>setTimeout(()=>{if(Math.abs((scrollY||0)-y)>40&&!sheetOn())scrollTo(0,y)},ms))}
const start=()=>setTimeout(restore,900);
if(document.readyState==='complete')start();else addEventListener('load',start);
/* unsent report text */
document.addEventListener('input',e=>{const t=e.target;if(t&&t.id==='fbT'){try{if(t.value.trim())localStorage.setItem(D,JSON.stringify({v:t.value,t:Date.now()}));else localStorage.removeItem(D)}catch(e){}}},true);
function fill(){const t=document.getElementById('fbT');if(!t||t.dataset.kept||t.value)return;t.dataset.kept='1';let d=null;try{d=JSON.parse(localStorage.getItem(D)||'null')}catch(e){}
 if(d&&d.v&&Date.now()-d.t<24*36e5){t.value=d.v;try{t.dispatchEvent(new Event('input',{bubbles:true}))}catch(e){}}}
new MutationObserver(()=>fill()).observe(document.body,{childList:true,subtree:true});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#fbS');if(!b)return;setTimeout(()=>{const t=document.getElementById('fbT');if(!t||!t.value.trim()){try{localStorage.removeItem(D)}catch(e){}}},3500)},true);
})();
