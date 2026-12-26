/* Game page: Refresh + Report a problem, also in the Home Screen app (8 Dec 2026)  (c) Fastaqim, all rights reserved.
   - Two small buttons in the top bar: Refresh (reloads this page) and Report (flag).
   - A gentle shake also opens Report, once motion is allowed (same setting as the main page: fq5.shakeOk / fq5.shake).
   - Report takes a picture of this screen when it can, then opens the main page's Report a problem with it. */
(function(){'use strict';
if(window.__fqGameRep)return;window.__fqGameRep=1;
const ls=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const lang=(()=>{try{return (JSON.parse(localStorage.getItem('fq5.state')||'{}').lang)||document.documentElement.lang||'en'}catch(e){return 'en'}})();
const AR=/^ar/.test(lang);
const SVG={rf:'<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>',
 fl:'<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/></svg>'};
function add(){const bar=document.querySelector('.bar'),back=document.getElementById('back');if(!bar||!back||document.getElementById('grf'))return false;
 const mk=(id,lab,svg,fn)=>{const b=document.createElement('button');b.type='button';b.className='pill ib';b.id=id;b.setAttribute('aria-label',lab);b.innerHTML=svg;b.style.pointerEvents='auto';b.onclick=fn;return b};
 const sp=bar.querySelector('.sp');
 const rf=mk('grf',AR?'تحديث':'Refresh',SVG.rf,()=>{try{navigator.vibrate&&navigator.vibrate(10)}catch(e){}rf.style.transition='transform .5s';rf.style.transform='rotate(360deg)';setTimeout(()=>location.reload(),300)});
 const fl=mk('grp',AR?'الإبلاغ عن مشكلة':'Report a problem',SVG.fl,report);
 if(sp){sp.after(rf);rf.after(fl)}else{bar.append(rf,fl)}return true}
let busy=false;
/* the 3D road is drawn by the graphics card and reads back black later, so draw one frame, copy it at once and photograph the copy */
function still(){try{const g=window.__r3,v=g&&g.R.domElement;if(!v||getComputedStyle(v).display==='none')return null;
 const b=v.getBoundingClientRect(),c=document.createElement('canvas');c.width=v.width;c.height=v.height;g.R.render(g.scene,g.cam);c.getContext('2d').drawImage(v,0,0);
 c.style.cssText='position:fixed;pointer-events:none;left:'+b.left+'px;top:'+b.top+'px;width:'+b.width+'px;height:'+b.height+'px;z-index:'+getComputedStyle(v).zIndex;
 v.after(c);return {v,c}}catch(e){return null}}
async function snap(){const s3=still();
 try{if(!window.html2canvas){await new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/h2c.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
  const W=innerWidth,H=innerHeight;const c=await Promise.race([html2canvas(document.body,{x:scrollX,y:scrollY,width:W,height:H,windowWidth:W,windowHeight:H,scale:Math.min(2,devicePixelRatio||1),useCORS:true,logging:false,backgroundColor:'#dfe6ee',ignoreElements:e=>!!s3&&e===s3.v}),new Promise((_,no)=>setTimeout(()=>no(new Error('slow')),7000))]);
  let cv=c;if(c.width>900){cv=document.createElement('canvas');cv.width=900;cv.height=Math.round(c.height*900/c.width);cv.getContext('2d').drawImage(c,0,0,cv.width,cv.height)}
  let q=.8,d=cv.toDataURL('image/jpeg',q);while(d.length>560000&&q>.3){q-=.1;d=cv.toDataURL('image/jpeg',q)}return d.length<=600000?d:null}catch(e){return null}finally{if(s3)s3.c.remove()}}
async function report(){if(busy)return;busy=true;try{navigator.vibrate&&navigator.vibrate([12,40,12])}catch(e){}
 const shot=await snap();try{if(shot)sessionStorage.setItem('fq5.gameShot',shot)}catch(e){}
 location.href='./?report=game#home'}
/* shake: same gentle shake as the main page */
let sh={t:0,n:0,last:0,got:false,armed:false};
function onMotion(e){sh.got=true;const now=Date.now();let f=0;const l=e.acceleration;
 if(l&&(l.x!=null||l.y!=null))f=Math.hypot(l.x||0,l.y||0,l.z||0);else{const a=e.accelerationIncludingGravity;if(!a)return;f=Math.abs(Math.hypot(a.x||0,a.y||0,a.z||0)-9.81)}
 if(f>6&&now-sh.t>110){if(now-sh.t>1100)sh.n=0;sh.n++;sh.t=now;if(sh.n>=2&&now-sh.last>4000){sh.last=now;sh.n=0;report()}}}
const on=()=>{const v=ls('fq5.shake');return v===null?true:!!v};
if(on()){addEventListener('devicemotion',onMotion);sh.armed=true;
 const need=typeof DeviceMotionEvent!=='undefined'&&typeof DeviceMotionEvent.requestPermission==='function';
 if(need&&ls('fq5.shakeOk')){let asking=false;const off=()=>{removeEventListener('touchend',once,true);removeEventListener('click',once,true)};
  const once=e=>{if(e&&e.isTrusted===false||asking)return;if(sh.got){off();return}let p;try{p=DeviceMotionEvent.requestPermission()}catch(err){return}asking=true;
   Promise.resolve(p).then(()=>off()).catch(()=>{}).then(()=>{asking=false})};
  addEventListener('touchend',once,true);addEventListener('click',once,true)}}
if(!add()){let n=0;const t=setInterval(()=>{if(add()||++n>40)clearInterval(t)},250)}
window.FQGREP={report,onMotion,sh};
})();
