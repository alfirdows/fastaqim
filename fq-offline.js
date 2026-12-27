/* Fastaqim offline (1 Dec 2026)  (c) Fastaqim, all rights reserved.
   1. Updates: checks for a new version each time the app comes back to the screen. When one is ready, a small card at the
      top of the screen says "New version ready" with Refresh. If the app was away for a while and nothing is open, it
      refreshes by itself. Typing, an open sheet, the adhkar reader or playing audio are never interrupted.
   2. Sync: everything is saved on this phone first (it works in airplane mode and after a restart). Changes waiting to
      reach the account are counted ("3 waiting to sync"), sent when the internet is back, and merged item by item with
      changes from other devices (nothing is overwritten; if the same item changed on both, this phone's change is kept and
      the other is saved for 30 days in "fq5.syEarlier").
   3. Downloads: Essentials (Qur'an text, daily adhkar audio) are saved by themselves; full Hisn al-Muslim audio and
      Qur'an audio by surah are one tap each, with sizes, progress and Remove.
   Uses the page's globals: S, SY, SYK, syPack, store, FQA, $, $$, esc, T, L, LI, toast, vib, openSheet, closeSheet, XB, go,
   AU, SU, suName. No images, no music. */
(function(){'use strict';
if(typeof S!=='object'||typeof SY!=='object'||window.FQOFF)return;
const X=(e,a)=>T(e,a);
const ROOT=/\/next\/v6\//.test(location.pathname)?'../../':'';
const LSG=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},LSS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const J=v=>JSON.stringify(v===undefined?null:v),eq=(a,b)=>J(a)===J(b);
const isObj=v=>v&&typeof v==='object'&&!Array.isArray(v);
const idArr=v=>Array.isArray(v)&&v.every(x=>isObj(x)&&x.id!=null);
const busy=()=>{const a=document.activeElement;return !!(a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'||a.isContentEditable))||($('sh')&&$('sh').classList.contains('on'))||($('zr')&&$('zr').classList.contains('on'))||(typeof AU==='object'&&AU&&!AU.paused)||(navigator.mediaSession&&navigator.mediaSession.playbackState==='playing')};
const signedIn=()=>!!(window.FQA&&FQA.user&&FQA.user());

/* keep this phone's data: asks once that the phone does not clear it when space is low */
try{if(navigator.storage&&navigator.storage.persist&&!localStorage.getItem('fq5.persist'))navigator.storage.persist().then(ok=>{localStorage.setItem('fq5.persist',ok?'1':'0')}).catch(()=>{})}catch(e){}

/* ================= 2. sync ================= */
const BK='fq5.syBase';
const getBase=()=>LSG(BK),setBase=p=>LSS(BK,p);
/* how many separate changes are waiting: a task, an event, a day's check-in each count as one */
function diffN(b,c){if(eq(b,c))return 0;
 if((idArr(b)||b==null)&&idArr(c)||idArr(b)&&c==null){const bm=new Map((b||[]).map(x=>[String(x.id),x])),cm=new Map((c||[]).map(x=>[String(x.id),x]));let n=0;
  cm.forEach((v,k)=>{if(!bm.has(k)||!eq(bm.get(k),v))n++});bm.forEach((v,k)=>{if(!cm.has(k))n++});return n}
 if(isObj(b)&&isObj(c)){let n=0;new Set([...Object.keys(b),...Object.keys(c)]).forEach(k=>{if(k==='_at')return;if(!eq(b[k],c[k]))n++});return n}
 return 1}
function pendingN(){if(!signedIn()||FAM)return 0;const b=getBase();if(!b)return 0;const c=syPack();let n=0;
 SYK.forEach(k=>{const bk=b[k],ck=c[k];if(k==='state'&&isObj(bk)&&isObj(ck)){new Set([...Object.keys(bk),...Object.keys(ck)]).forEach(s=>{if(s==='_at')return;n+=diffN(bk[s],ck[s])})}else if(!eq(bk,ck))n++});return n}
/* three-way merge: base = last version both sides agreed on */
let CONF=0,PREF='l';
function m3(b,l,r){if(eq(l,r))return l;if(eq(l,b))return r;if(eq(r,b))return l;
 if((idArr(l)||l==null)&&(idArr(r)||r==null)&&(idArr(l)||idArr(r))&&(b==null||idArr(b)))return mArr(b||[],l||[],r||[]);
 if(isObj(l)&&isObj(r)){const o={},bb=isObj(b)?b:{};new Set([...Object.keys(l),...Object.keys(r)]).forEach(k=>{if(k==='_at')return;const v=m3(bb[k],l[k],r[k]);if(v!==undefined)o[k]=v});if(l._at||r._at)o._at=Math.max(l._at||0,r._at||0);return o}
 CONF++;return PREF==='r'?r:l}
function mArr(b,l,r){const bm=new Map(b.map(x=>[String(x.id),x])),lm=new Map(l.map(x=>[String(x.id),x])),rm=new Map(r.map(x=>[String(x.id),x]));const out=[];
 l.forEach(li=>{const k=String(li.id),ri=rm.get(k),bi=bm.get(k);if(ri){out.push(m3(bi,li,ri))}else if(bi){if(!eq(li,bi))out.push(li)}else out.push(li)});
 r.forEach((ri,i)=>{const k=String(ri.id);if(lm.has(k))return;const bi=bm.get(k);if(bi&&eq(ri,bi))return;/* deleted here */
  const prev=i>0?String(r[i-1].id):null;const at=prev==null?0:out.findIndex(x=>String(x.id)===prev)+1;out.splice(at>0?at:(prev==null?0:out.length),0,ri)});return out}
function keepEarlier(remote){const L0=(LSG('fq5.syEarlier')||[]).filter(x=>Date.now()-x.at<30*864e5);L0.unshift({at:Date.now(),v6:remote});LSS('fq5.syEarlier',L0.slice(0,3))}
/* write the merged copy to this phone AND to the open page at once, so the next save can never bring back an old copy */
function applyLocal(p){SYK.forEach(k=>{if(p[k]!==undefined&&p[k]!==null)localStorage.setItem('fq5.'+k,JSON.stringify(p[k]))});
 if(isObj(p.state)){Object.keys(S).forEach(k=>{delete S[k]});Object.assign(S,JSON.parse(JSON.stringify(p.state)))}}
function redraw(){try{const cur=$$('.scr.on')[0];const k=cur&&cur.id.slice(2);if(k&&R[k])R[k]();if(R.home&&k!=='home')R.home();if(typeof renderTab==='function'&&typeof TABOF==='object')renderTab(TABOF[k]||'home')}catch(e){}}
let again=false,applyPending=false;
async function syncNow(){const u=window.FQA&&FQA.user&&FQA.user();if(!u)return;if(SY.busy){again=true;return}
 if(navigator.onLine===false){SY.st='wait';chip();return}
 SY.busy=true;let reload=false;
 try{const c=await FQA.sb();const {data,error}=await c.from('fastaqim_state').select('state,v6,v6_at').eq('user_id',u.id).maybeSingle();if(error)throw error;
  let local=syPack();const base=getBase();let out=local;
  if(!data){const at=new Date().toISOString();const r=await c.from('fastaqim_state').insert({user_id:u.id,state:{},v6:local,v6_at:at});if(r.error)throw r.error;setBase(local)}
  else if(!data.v6){/* first sign-in on the new design: bring over the old app's data once */
   if(data.state&&typeof syImport==='function'&&syImport(data.state)){toast(X('Your data was brought over from Fastaqim','تم نقل بياناتك من Fastaqim'));local=out=syPack()}
   await put(c,u,out);setBase(out)}
  else{const remote=data.v6;
   if(eq(remote,local)){setBase(local)}
   else if(base&&eq(remote,base)){await put(c,u,local);setBase(local)}
   else if(base&&eq(local,base)){out=remote;applyLocal(remote);setBase(remote);reload=true}
   else{/* both changed (or this phone never synced with this version): merge item by item.
      Never synced here: everything from both sides is kept, and the account's copy wins where the same thing differs. */
    CONF=0;PREF=base?'l':'r';const m={};SYK.forEach(k=>{const v=m3(base?base[k]:undefined,local[k],remote[k]);m[k]=v===undefined?null:v});PREF='l';
    if(CONF&&base)keepEarlier(remote);out=m;if(!eq(m,local)){applyLocal(m);reload=true}if(!eq(m,remote))await put(c,u,m);setBase(m)}}
  SY.last=JSON.stringify(out);SY.st='ok';LSS('fq5.syAt',Date.now())}
 catch(e){SY.st=navigator.onLine===false?'wait':'err'}
 SY.busy=false;if(typeof syBadge==='function')try{syBadge()}catch(e){}
 if(reload)showNew();chip(true);
 if(again){again=false;setTimeout(syncNow,300)}}
async function put(c,u,p){const at=new Date().toISOString();const {data,error}=await c.from('fastaqim_state').update({v6:p,v6_at:at}).eq('user_id',u.id).select('user_id');if(error)throw error;
 if(!data||!data.length){const r=await c.from('fastaqim_state').insert({user_id:u.id,state:{},v6:p,v6_at:at});if(r.error)throw r.error}}
/* changes from another device are shown by a quick refresh when nothing is in progress */
/* changes from another device show at once; every part of the page is fully refreshed the next time Fastaqim comes back to the screen */
function showNew(){redraw();applyPending=true}
/* 26 Dec: no automatic reload any more. It threw away the place and any unsent report when she came back from another app; the screens are already redrawn by showNew(). */
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&applyPending){applyPending=false;try{redraw()}catch(e){}}});
/* family profiles keep their own saving (famPush), so sync is only taken over for the main account */
const FAM=typeof ACT6!=='undefined'&&!!ACT6;
if(!FAM){window.syPush=syncNow;window.syPull=()=>syncNow();
 /* a save made before this file loaded may have queued the old whole-copy push: replace it with the merging one */
 if(SY.t){clearTimeout(SY.t);SY.t=setTimeout(syncNow,1500)}}
if(!FAM){addEventListener('online',()=>{chip();setTimeout(syncNow,800)});
addEventListener('offline',()=>chip());
/* the account server stopped or started answering (fq-auth.js): keep working here, send waiting changes once it is back */
addEventListener('fq-server',e=>{chip();if(e.detail&&!e.detail.down&&signedIn())setTimeout(syncNow,600)});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){chip();if(signedIn())syncNow()}});
setInterval(()=>{if(signedIn()&&navigator.onLine!==false&&pendingN()>0&&!SY.busy)syncNow()},60000);
/* saving on this phone also refreshes the count */
window.syncSoon=function(){chip();if(!signedIn())return;clearTimeout(SY.t);SY.t=setTimeout(syncNow,1500)}}

/* family profiles: if a save could not reach the server, try again when the internet or the server is back, and every few minutes */
if(FAM&&typeof famPush==='function'){const famRetry=()=>{if(SY.st==='err'&&!SY.busy&&navigator.onLine!==false)famPush()};
 addEventListener('online',()=>setTimeout(famRetry,800));addEventListener('fq-server',e=>{if(e.detail&&!e.detail.down)setTimeout(famRetry,600)});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')famRetry()});setInterval(famRetry,3*60000)}

/* ---- the "waiting to sync" chip, inside each screen's top bar ---- */
let flashT=0;
/* 8 Dec: "1 waiting to sync" after every tap was noise. Saving to the account is quiet now; a calm note shows only
   when the phone is offline, or a change could not reach the account for 10 minutes. No "Synced" flash. */
let pendSince=0;
function chipHTML(){const n=pendingN(),off=navigator.onLine===false;
 if(!signedIn())return '';
 if(n>0){if(!pendSince)pendSince=Date.now();if(off||Date.now()-pendSince>10*60e3)return `<i class="ph ph-device-mobile"></i><span class="fqo-w">${X('Saved on this phone','محفوظ على هذا الهاتف','Bilbila kana irratti olkaa’ame','Waxaa lagu kaydiyey taleefankan')}</span>`;return ''}
 pendSince=0;return ''}
function chip(fresh){const was=$$('.fqo-chip.on').length>0;const n=pendingN();if(fresh&&was&&n===0&&SY.st==='ok')flashT=Date.now()+2200;
 const h=chipHTML(),had=$$('.fqo-chip.on').length;$$('.scr>.hd,.scr .fh').forEach(hd=>{let c=hd.querySelector('.fqo-chip');if(!c){c=document.createElement('button');c.className='fqo-chip';c.type='button';c.onclick=chipSheet;
   const h1=hd.querySelector('h1,.wm');if(h1&&h1.nextSibling)hd.insertBefore(c,h1.nextSibling);else hd.appendChild(c)}
  c.innerHTML=h;c.classList.toggle('on',!!h);c.classList.toggle('ok',!!h&&n===0);c.setAttribute('aria-label',h?((c.querySelector('.fqo-w')||c).textContent):'')});
 if(flashT>Date.now())setTimeout(()=>chip(),2300);if(had!==$$('.fqo-chip.on').length&&typeof fhFit==='function')try{fhFit()}catch(e){}}
function chipSheet(){const n=pendingN(),off=navigator.onLine===false,rest=!off&&!!(window.FQA&&FQA.down&&FQA.down());
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${X('Saved on this phone','محفوظ على هذا الهاتف')}</h1>${XB}</div>
 <div class="fqo-info"><i class="ph ph-device-mobile-camera"></i><p>${n?X(`${n} ${n===1?'change is':'changes are'} saved on this phone and will reach your account ${off?'when you are back online':rest?'automatically as soon as the account server answers again':'in a moment'}. You can keep using Fastaqim, and closing it or restarting the phone loses nothing.`,`${typeof AR==='function'?AR(n):n} من التغييرات محفوظة على هذا الهاتف وستصل إلى حسابك ${off?'عند عودة الاتصال':rest?'تلقائيًا فور عودة خادم الحساب':'خلال لحظات'}. يمكنك متابعة استخدام Fastaqim، وإغلاقه أو إعادة تشغيل الهاتف لا يضيّع شيئًا.`):X('Everything is saved on this phone and in your account.','كل شيء محفوظ على هذا الهاتف وفي حسابك.')}</p></div>
 ${off?'':`<button class="fqo-btn" id="fqoNow"><i class="ph ph-arrows-clockwise"></i>${X('Sync now','زامن الآن')}</button>`}`);
 const b=$('fqoNow');if(b)b.onclick=async()=>{b.disabled=true;await syncNow();closeSheet();toast(pendingN()?X('Still waiting. It will try again by itself.','ما زال بانتظار المزامنة. سيعيد المحاولة تلقائيًا.'):X('Synced','تمت المزامنة'))}}

/* ================= 1. updates ================= */
let hadCtl=!!(navigator.serviceWorker&&navigator.serviceWorker.controller),updReady=false,hiddenAt=0,lastCheck=Date.now();
function regP(){return navigator.serviceWorker&&navigator.serviceWorker.getRegistration?navigator.serviceWorker.getRegistration():Promise.resolve(null)}
function checkUpd(){if(navigator.onLine===false)return;lastCheck=Date.now();regP().then(r=>r&&r.update&&r.update()).catch(()=>{})}
if(navigator.serviceWorker){navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadCtl){updReady=true;updCard()}hadCtl=true})}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){hiddenAt=Date.now();return}
 /* 26 Dec: a new version never reloads the page by itself; the 'New version ready' card asks first */
 if(Date.now()-lastCheck>60e3)checkUpd()});
setInterval(()=>{if(document.visibilityState==='visible'&&Date.now()-lastCheck>30*60e3)checkUpd()},5*60e3);
function updCard(){$$('.fqo-upd').forEach(e=>e.remove());if(!updReady)return;const scr=$$('.scr.on')[0];if(!scr)return;
 const d=document.createElement('div');d.className='fqo-upd';d.setAttribute('role','status');
 d.innerHTML=`<span class="ic"><i class="ph ph-sparkle"></i></span><span class="tx"><b>${X('New version ready','نسخة جديدة جاهزة')}</b><small>${X('Your data stays as it is','بياناتك تبقى كما هي')}</small></span><button class="go">${X('Refresh','تحديث')}</button><button class="x" aria-label="${X('Later','لاحقًا')}"><i class="ph ph-x"></i></button>`;
 d.querySelector('.go').onclick=()=>{vib&&vib(8);location.reload()};d.querySelector('.x').onclick=()=>{d.remove();updDismiss=true};
 const hd=scr.querySelector('.hd,.fh');if(hd&&hd.parentNode===scr)hd.after(d);else scr.prepend(d)}
let updDismiss=false;
if(typeof window.go==='function'){const _go=window.go;window.go=function(){const r=_go.apply(this,arguments);try{chip();if(arguments[0]==='more'){moreRow();verLine()}if(updReady&&!updDismiss)updCard()}catch(e){}return r}}

/* version line at the bottom of More */
const BUILD=(document.querySelector('meta[name="fq-build"]')||{}).content||'preview';
function verLine(){const m=$('s-more');if(!m||$('fqoVer'))return;const p=document.createElement('p');p.id='fqoVer';p.className='fqo-ver';
 const d=/^(\d{4})-(\d\d)-(\d\d)/.exec(BUILD);let ds=BUILD;try{if(d)ds=new Date(+d[1],+d[2]-1,+d[3]).toLocaleDateString(L==='ar'?'ar':'en',{day:'numeric',month:'short',year:'numeric'})}catch(e){}
 p.textContent=X('Version','الإصدار')+' '+ds;m.appendChild(p)}

/* ================= 3. downloads ================= */
const AC=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
const DL=()=>LSG('fq5.dl')||{q:{}};const setDL=v=>LSS('fq5.dl',v);
let PK=null;const packs=()=>PK||(PK=fetch(ROOT+'data/offline-packs.json').then(r=>r.json()).then(p=>{['ess','hisn'].forEach(k=>{p[k].audio=p[k].audio.map(u=>/^https:/.test(u)?u:ROOT+u);p[k].data=p[k].data.map(u=>ROOT+u)});return p}).catch(()=>{PK=null;return null}));
const abs=u=>new URL(u,location.href).href;
const qUrl=(s,a)=>'https://everyayah.com/data/Ghamadi_40kbps/'+String(s).padStart(3,'0')+String(a).padStart(3,'0')+'.mp3';
let RUN=null;/* one download at a time */
async function getAll(list,store,onp,stop){const c=await caches.open(store);let done=0,bytes=0,fail=0;
 const H=LSG('fq5.dlh')||{};
 for(const u0 of list){if(stop&&stop.v)break;const full=abs(u0),qi=full.indexOf('?v='),u=qi>0?full.slice(0,qi):full,ver=qi>0?full.slice(qi+3):'';
  try{let hit=await c.match(u,{ignoreSearch:true});if(!hit||hit.type==='opaque'||(ver&&H[u]!==ver)){const r=await fetch(u,{mode:'cors',cache:'no-cache'});if(!r.ok)throw 0;await c.put(u,r.clone());hit=r;if(ver){H[u]=ver;LSS('fq5.dlh',H)}}}catch(e){fail++;if(e instanceof TypeError&&!u.startsWith(location.origin)&&done===0&&navigator.onLine!==false)return{done,fail,blocked:true}}
  done++;onp&&onp(done,list.length)}
 return{done,fail}}
async function essentials(force){if(typeof caches==='undefined')return;if(!force&&navigator.onLine===false)return;const p=await packs();if(!p)return;const dl=DL();if(!force&&dl.ess===p.ess.h)return;
 const r1=await getAll(p.ess.audio,'fq-audio2'),r2=await getAll(p.ess.data,'fq-data');
 if(!r1.fail&&!r2.fail){const d=DL();d.ess=p.ess.h;setDL(d)}}
async function removeList(list,store){const c=await caches.open(store);for(const u of list)try{await c.delete(abs(u),{ignoreSearch:true})}catch(e){}}
const mb=b=>(b/1048576<10?(b/1048576).toFixed(1):Math.round(b/1048576))+' MB';
async function dlSheet(){const p=await packs();const dl=DL();let est=null;try{est=navigator.storage&&navigator.storage.estimate?await navigator.storage.estimate():null}catch(e){}
 const name=n=>{try{return typeof suName==='function'?suName(n):('Surah '+n)}catch(e){return 'Surah '+n}};
 const row=(id,ic,t,s,on)=>`<div class="fqo-row" data-pk="${id}"><span class="ic"><i class="ph ${ic}"></i></span><span class="tx"><b>${t}</b><small>${s}</small><span class="bar"><i></i></span></span><button class="act ${on?'on':''}">${on?`<i class="ph ph-check"></i>${X('Saved','محفوظ')}`:`<i class="ph ph-download-simple"></i>${X('Download','تنزيل')}`}</button></div>`;
 const qOn=Object.keys(dl.q||{}).map(Number).sort((a,b)=>a-b);
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${X('Offline & downloads','بلا إنترنت والتنزيلات')}</h1>${XB}</div>
 <p class="note">${X('Fastaqim opens and saves without internet. Saved audio plays in airplane mode.','يفتح Fastaqim ويحفظ بلا إنترنت. الصوت المحفوظ يعمل في وضع الطيران.')}</p>
 ${est?`<p class="fqo-space">${X('Used by Fastaqim','مساحة Fastaqim')}: <b>${mb(est.usage||0)}</b></p>`:''}
 <div class="fqo-gl">${p?row('ess','ph-sun-horizon',X('Essentials','الأساسيات'),X(`Qur'an text and daily adhkar audio · ${mb(p.ess.bytes)} · saved by itself`,`نص القرآن وصوت الأذكار اليومية · ${mb(p.ess.bytes)} · يُحفظ تلقائيًا`),dl.ess===p.ess.h)
  +row('hisn','ph-books',X('Hisn al-Muslim audio','صوت حصن المسلم'),X(`All ${p.hisn.audio.length} adhkar · ${mb(p.hisn.bytes)}`,`كل الأذكار (${p.hisn.audio.length}) · ${mb(p.hisn.bytes)}`),dl.hisn===p.hisn.h):`<p class="note">${X('Connect to the internet once to see downloads.','اتصل بالإنترنت مرة واحدة لعرض التنزيلات.')}</p>`}</div>
 <p class="glh">${X("Qur'an audio · Saad al-Ghamdi","صوت القرآن · سعد الغامدي")}</p>
 <div class="fqo-gl">${qOn.map(n=>row('q'+n,'ph-book-open-text',(AR?AR(n):n)+'. '+esc(name(n)),X(AC[n-1]+' ayat','آيات: '+AC[n-1]),true)).join('')}
  <div class="fqo-row fqo-pick"><span class="ic"><i class="ph ph-plus"></i></span><span class="tx"><b>${X('Add a surah','أضف سورة')}</b><select id="fqoSu" aria-label="${X('Surah','السورة')}"><option value="">${X('Choose…','اختر…')}</option>${AC.map((c,i)=>(dl.q||{})[i+1]?'':`<option value="${i+1}">${i+1}. ${esc(name(i+1))}</option>`).join('')}</select></span></div></div>`);
 const sh=$('sh');
 sh.querySelectorAll('.fqo-row[data-pk] .act').forEach(b=>b.onclick=()=>pkTap(b.closest('.fqo-row'),p));
 const sel=$('fqoSu');if(sel)sel.onchange=()=>{const n=+sel.value;if(!n)return;const g=sh.querySelector('.fqo-pick');g.insertAdjacentHTML('beforebegin',row('q'+n,'ph-book-open-text',(AR?AR(n):n)+'. '+esc(name(n)),X(AC[n-1]+' ayat','آيات: '+AC[n-1]),false));sel.querySelector(`option[value="${n}"]`).remove();sel.value='';const r=g.previousElementSibling;r.querySelector('.act').onclick=()=>pkTap(r,p);pkTap(r,p)}}
function pkList(id,p){if(id==='ess')return[[p.ess.audio,'fq-audio2'],[p.ess.data,'fq-data']];if(id==='hisn')return[[p.hisn.audio,'fq-audio2'],[p.hisn.data,'fq-data']];
 const n=+id.slice(1);return[[Array.from({length:AC[n-1]},(_,i)=>qUrl(n,i+1)),'fq-audio2'],[[ROOT+'data/wbw/ghamdi/'+String(n).padStart(3,'0')+'.json',ROOT+'q/'+n+'.json'],'fq-data']]}
async function pkTap(row,p){if(typeof caches==='undefined'){toast(X('Downloads need the secure (https) site','التنزيل يحتاج الموقع الآمن (https)'));return}const id=row.dataset.pk,b=row.querySelector('.act'),bar=row.querySelector('.bar i');const dl=DL();
 const saved=id==='ess'?dl.ess===p.ess.h:id==='hisn'?dl.hisn===p.hisn.h:!!(dl.q||{})[id.slice(1)];
 if(RUN&&RUN.id!==id){toast(X('One download at a time','تنزيل واحد في كل مرة'));return}
 if(RUN&&RUN.id===id){RUN.stop.v=true;return}
 if(saved){if(id==='ess')return toast(X('Essentials stay saved','الأساسيات تبقى محفوظة'));for(const[l,s]of pkList(id,p))await removeList(l,s);const d=DL();if(id==='hisn')delete d.hisn;else delete d.q[id.slice(1)];setDL(d);
  b.classList.remove('on');b.innerHTML=`<i class="ph ph-download-simple"></i>${X('Download','تنزيل')}`;toast(X('Removed from this phone','حُذف من هذا الهاتف'));return}
 if(navigator.onLine===false){toast(X('Connect to the internet to download','اتصل بالإنترنت للتنزيل'));return}
 RUN={id,stop:{v:false}};row.classList.add('run');b.innerHTML=`<i class="ph ph-pause"></i>0%`;
 const L2=pkList(id,p),tot=L2.reduce((a,[l])=>a+l.length,0);let base=0,res={fail:0};
 for(const[l,s]of L2){const r=await getAll(l,s,(d)=>{const pc=Math.floor((base+d)/tot*100);bar.style.width=pc+'%';b.innerHTML=`<i class="ph ph-pause"></i>${pc}%`},RUN.stop);base+=l.length;res.fail+=r.fail;
  if(r.blocked){res.blocked=true;break}if(RUN.stop.v)break}
 const stopped=RUN.stop.v;RUN=null;row.classList.remove('run');
 if(res.blocked){bar.style.width='0';b.innerHTML=`<i class="ph ph-download-simple"></i>${X('Download','تنزيل')}`;toast(X("This audio can't be saved from its source yet. It still plays online.",'لا يمكن حفظ هذا الصوت من مصدره بعد. يعمل مع الإنترنت.'));return}
 if(stopped||res.fail){b.innerHTML=`<i class="ph ph-download-simple"></i>${X('Continue','متابعة')}`;if(res.fail&&!stopped)toast(X('Some files did not download. Tap Continue.','لم تُنزَّل بعض الملفات. اضغط متابعة.'));return}
 const d=DL();if(id==='ess')d.ess=p.ess.h;else if(id==='hisn')d.hisn=p.hisn.h;else{d.q=d.q||{};d.q[id.slice(1)]=Date.now()}setDL(d);
 bar.style.width='100%';b.classList.add('on');b.innerHTML=`<i class="ph ph-check"></i>${X('Saved','محفوظ')}`;vib&&vib([10,40,10]);toast(X('Saved for offline','حُفظ للاستخدام بلا إنترنت'))}

/* More: "Offline & downloads" row in Settings */
function moreRow(){const m=$('s-more');if(!m)return;const set=$('fqpGoSet'),old=$('mOff');
 if(old&&(!set||old.previousElementSibling===set))return;if(old)old.remove();
 const b=document.createElement('button');b.id='mOff';b.innerHTML=`<span class="ic c-a"><i class="ph ph-cloud-check"></i></span><span>${X('Offline & downloads','بلا إنترنت والتنزيلات')}</span><em></em><i class="ph ph-caret-right cv flip"></i>`;b.onclick=dlSheet;
 if(set)set.after(b);else{const g=$('mLang')&&$('mLang').closest('.gl');if(g)g.appendChild(b)}}

function boot(){moreRow();verLine();chip();if(navigator.serviceWorker)setTimeout(checkUpd,4000);setTimeout(()=>essentials(),9000)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.FQOFF={syncNow,pendingN,m3,diffN,essentials,dlSheet,chip,get updReady(){return updReady},set updReady(v){updReady=v;updCard()}};
/* recitation files and tafsir text that are no longer stored on the site are cleared from this phone once (26 Dec 2026) */
if(typeof caches!=='undefined'&&!localStorage.getItem('fq5.audClean'))caches.open('fq-audio2').then(async c=>{for(const r of await c.keys())if(new URL(r.url).origin===location.origin&&/\/audio\/g\//.test(new URL(r.url).pathname))await c.delete(r);const d=await caches.open('fq-data');for(const r of await d.keys())if(/\/data\/tafsir\//.test(r.url))await d.delete(r);localStorage.setItem('fq5.audClean','1')}).catch(()=>{});
})();
