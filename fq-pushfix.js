/* Reminders safety net (26 Dec 2026)  (c) Fastaqim, all rights reserved.
   Found 26 Dec: the server held 0 reminder subscriptions although reminders were queued. When Apple expires a phone's
   subscription the server deletes it, and the app only repaired a subscription that still existed. Now, every time the app
   opens: (1) if this phone already allowed notifications but lost its subscription, it subscribes again silently;
   (2) if that is not possible (or notifications were never allowed), a plain card on Home asks for ONE tap.
   Uses page globals: S, FQA, pushCan, pushOn, pushSyncNow, isIOS, isSA, PUSHFN, u8k, LX, T, vib, toast, $. */
(function(){'use strict';
if(window.FQPFX)return;window.FQPFX=1;
const ID='fqPushFix',K='fq5.pushFixAt';
const T2=(en,ar)=>(typeof L!=='undefined'&&L==='ar')?ar:en;
function can(){try{return pushCan()&&(!isIOS||isSA)&&window.FQA&&FQA.user()}catch(e){return false}}
function hide(){const c=document.getElementById(ID);if(c)c.remove()}
function show(){if(document.getElementById(ID))return;const g=document.getElementById('cmSal'),g2=document.getElementById('greet');if(!g&&!g2)return;
 (g||g2).insertAdjacentHTML(g?'beforebegin':'afterend',`<div id="${ID}" class="pfx" role="status"><span class="pfx-i"><i class="ph ph-bell-ringing"></i></span><span class="pfx-t"><b>${T2('Reminders are off on this phone','التذكيرات متوقفة على هذا الهاتف')}</b><small>${T2('Tap once so your prayer and schedule reminders arrive again.','اضغط مرة واحدة لتصل تذكيرات الصلاة والجدول من جديد.')}</small></span><button type="button" id="${ID}B">${T2('Turn on','تفعيل')}</button></div>`);
 document.getElementById(ID+'B').onclick=async()=>{try{if(typeof vib==='function')vib(8);await pushOn();await check(true)}catch(e){}}}
async function silent(){try{await SWR;const r=await navigator.serviceWorker.ready;let sub=await r.pushManager.getSubscription();
  if(!sub){const {key}=await (await fetch(PUSHFN+'?key=1')).json();sub=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8k(key)})}
  const sb=await FQA.sb(),u=FQA.user(),j=sub.toJSON();const {error}=await sb.from('push_subs').upsert({endpoint:j.endpoint,user_id:u.id,p256dh:j.keys.p256dh,auth:j.keys.auth,lang:LX});if(error)throw error;
  try{S.pushOn=1;if(typeof pushDevSet==='function')pushDevSet(1);save()}catch(e){}
  await pushSyncNow(true);return true}catch(e){console.warn('pushfix',e);return false}}
let busy=0;
async function check(force){if(busy)return;busy=1;try{if(!can()){hide();return}
  const p=Notification.permission;if(p==='denied'){hide();return}
  if(p==='granted'){
   let t=0;try{t=+localStorage.getItem(K)||0}catch(e){}
   if(!force&&Date.now()-t<6*36e5){/* confirmed recently */const r=await navigator.serviceWorker.ready;if(await r.pushManager.getSubscription()){hide();return}}
   if(await silent()){try{localStorage.setItem(K,String(Date.now()))}catch(e){}hide()}else show()}
  else show()}finally{busy=0}}
const run=()=>setTimeout(()=>check(false),3500);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')run()});
if(window.FQA){FQA.sb().then(run).catch(()=>{});FQA.on(u=>{if(u)run();else hide()})}
window.FQPFX={check};
})();
