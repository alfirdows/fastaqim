/* Daily English: Report a problem (button + gentle shake). Text in Oromo or English, picture of the screen added.
   Goes to the same Fastaqim reports inbox (fastaqim_feedback, as a visitor). Not sent? Kept on the phone and sent later. */
(function(){'use strict';
const URL_='https://xnxqibdjjrgjqpszvdbe.supabase.co/rest/v1/fastaqim_feedback',KEY_='sb_publishable_FEdG6lWjiGjEhwXEpUw77Q_YxFohEId',OB='daily-english-outbox';
let shot=null,busy=false;
async function snap(){try{if(!window.html2canvas)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='../vendor/h2c.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)});
 const W=innerWidth,H=innerHeight;const c=await Promise.race([html2canvas(document.body,{x:scrollX,y:scrollY,width:W,height:H,windowWidth:W,windowHeight:H,scale:Math.min(2,devicePixelRatio||1),logging:false,backgroundColor:'#f6f7f8'}),new Promise((_,no)=>setTimeout(()=>no(0),7000))]);
 let cv=c;if(c.width>900){cv=document.createElement('canvas');cv.width=900;cv.height=Math.round(c.height*900/c.width);cv.getContext('2d').drawImage(c,0,0,cv.width,cv.height)}
 let q=.8,d=cv.toDataURL('image/jpeg',q);while(d.length>560000&&q>.3){q-=.1;d=cv.toDataURL('image/jpeg',q)}return d.length<=600000?d:null}catch(e){return null}}
async function post(row){const r=await fetch(URL_,{method:'POST',headers:{apikey:KEY_,Authorization:'Bearer '+KEY_,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(row)});if(!r.ok)throw new Error(r.status)}
const obGet=()=>{try{return JSON.parse(localStorage.getItem(OB)||'[]')}catch(e){return[]}};
const obSet=a=>{try{localStorage.setItem(OB,JSON.stringify(a.slice(-5)))}catch(e){try{localStorage.setItem(OB,JSON.stringify(a.map(r=>Object.assign({},r,{shot:undefined})).slice(-5)))}catch(_){}}};
async function flush(){const a=obGet();if(!a.length||!navigator.onLine)return;const left=[];for(const r of a){try{await post(r)}catch(e){left.push(r)}}obSet(left)}
addEventListener('online',()=>setTimeout(flush,1500));setTimeout(flush,5000);
const motionNeedsAsk=typeof DeviceMotionEvent!=='undefined'&&typeof DeviceMotionEvent.requestPermission==='function';
const shakeOk=()=>localStorage.getItem('daily-english-shake')==='1';
async function open(){if(busy||document.querySelector('.sheet'))return;busy=true;try{navigator.vibrate&&navigator.vibrate([12,40,12])}catch(e){}
 shot=await snap();busy=false;
 const sh=document.createElement('div');sh.className='shade';sh.onclick=closeSheet;
 const s=document.createElement('div');s.className='sheet';s.setAttribute('role','dialog');
 s.innerHTML=`<button class="x" aria-label="${t('close')}" onclick="closeSheet()">${SV(IC.x,24,2.4)}</button>
 <div class="wd" style="font-size:30px">${t('report')}</div><p class="lab" style="text-align:left;margin-top:8px">${t('repSub')}</p>
 <textarea id="repT" rows="4" maxlength="1800" style="width:100%;font:inherit;font-size:21px;padding:14px;border-radius:18px;border:2px solid var(--line);outline:none"></textarea>
 ${shot?`<p class="note" style="text-align:left;margin:8px 2px">${SV(IC.chk,18,3)} ${t('shot')}</p>`:''}
 <button class="big" id="repS" style="margin-top:12px">${t('send')}</button><p class="fb" id="repM"></p>
 ${motionNeedsAsk&&!shakeOk()?`<button class="row" id="repSh" style="margin-top:6px"><span class="t"><b style="font-size:18px">${t('shake')}</b></span><span style="color:var(--ac);font-weight:650">${t('shakeOn')}</span></button>`:''}`;
 document.body.append(sh,s);
 const b=document.getElementById('repSh');if(b)b.onclick=()=>{DeviceMotionEvent.requestPermission().then(r=>{if(r==='granted'){localStorage.setItem('daily-english-shake','1');b.remove()}}).catch(()=>{})};
 document.getElementById('repS').onclick=async()=>{const body=document.getElementById('repT').value.trim(),M=document.getElementById('repM'),btn=document.getElementById('repS');
  if(body.length<2){M.className='fb no';M.textContent=t('write3');return}
  btn.disabled=true;M.className='fb';M.textContent=t('sending');
  const where=(typeof view==='object'&&view.s)||'home';
  const txt=body+'\n\n[Daily English #'+where+' · '+navigator.userAgent+' · '+innerWidth+'x'+innerHeight+((navigator.standalone||matchMedia('(display-mode: standalone)').matches)?' · Home Screen':'')+']';
  const row={name:'Daily English',kind:'problem',body:txt.slice(0,2000),lang:S.lang,area:('english-'+where).slice(0,20)};if(shot)row.shot=shot;
  try{await post(row).catch(async e=>{if(row.shot){const r2=Object.assign({},row);delete r2.shot;await post(r2)}else throw e});M.className='fb ok';M.textContent=t('sent');try{navigator.vibrate&&navigator.vibrate([10,30,10])}catch(e){}setTimeout(closeSheet,1400)}
  catch(e){const a=obGet();a.push(row);obSet(a);M.className='fb ok';M.textContent=t('later');setTimeout(closeSheet,2200)}}}
/* gentle shake: two firm shakes within a second */
let sh={t:0,n:0,last:0};
function onMotion(e){const now=Date.now();let f=0;const l=e.acceleration;
 if(l&&(l.x!=null||l.y!=null))f=Math.hypot(l.x||0,l.y||0,l.z||0);else{const a=e.accelerationIncludingGravity;if(!a)return;f=Math.abs(Math.hypot(a.x||0,a.y||0,a.z||0)-9.81)}
 if(f>6&&now-sh.t>110){if(now-sh.t>1100)sh.n=0;sh.n++;sh.t=now;if(sh.n>=2&&now-sh.last>4000){sh.last=now;sh.n=0;open()}}}
addEventListener('devicemotion',onMotion);
/* iPhone asks once (in the report sheet); after that, motion is turned back on silently at the first tap */
if(motionNeedsAsk&&shakeOk()){const once=()=>{removeEventListener('touchend',once,true);try{DeviceMotionEvent.requestPermission().catch(()=>{})}catch(e){}};addEventListener('touchend',once,true)}
window.openReport=open;
})();
