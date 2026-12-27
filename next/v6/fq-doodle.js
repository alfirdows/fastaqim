/* Fastaqim: a space to draw or make tally marks while you say a long dhikr (26 Dec 2026). (c) Fastaqim, all rights reserved.
   In the adhkar reader card: a small "Draw" button opens a drawing page. Drawing NEVER changes the count by itself.
   "Done: count 1" (or the normal count button) counts one and clears the page for the next round.
   Uses the page globals L, LI and the reader's own #zCard / #fzCB. Own code, no libraries, no images of beings. */
(function(){'use strict';
if(window.FQDOODLE)return;window.FQDOODLE=1;
const FT=(e,a,o,s)=>L==='ar'?a:LI===0?(o||e):LI===1?(s||e):e;
const KEY='fq.doodle';
const on=()=>{try{return localStorage.getItem(KEY)==='1'}catch(e){return false}};
const setOn=v=>{try{localStorage.setItem(KEY,v?'1':'0')}catch(e){}};
let strokes=[],tallies=0,label='',lastNum=null,cv=null,cx=null,W=0,H=0,cur=null;
const GROUP=5,MH=.5,COL='#2e6b32';
/* a tally mark is stored as a stroke in 0..1 coordinates: four lines, the fifth crosses them */
function tallyStroke(n){const g=Math.floor(n/GROUP),k=n%GROUP,perRow=Math.max(1,Math.floor(W/(GROUP*13+22))),row=Math.floor(g/perRow),col=g%perRow;
 const gw=GROUP*13+22,x0=14+col*gw,y0=18+row*50;const mk=(x1,y1,x2,y2)=>[[x1/W,y1/H],[x2/W,y2/H]];
 return k<4?mk(x0+k*13,y0,x0+k*13,y0+34):mk(x0-4,y0+30,x0+4*13+4,y0+4)}
function paint(){if(!cx)return;cx.clearRect(0,0,W,H);cx.lineCap='round';cx.lineJoin='round';cx.strokeStyle=COL;cx.lineWidth=3;
 for(const s of strokes.concat(cur?[cur]:[])){cx.beginPath();s.p.forEach((q,i)=>i?cx.lineTo(q[0]*W,q[1]*H):cx.moveTo(q[0]*W,q[1]*H));if(s.p.length===1)cx.lineTo(s.p[0][0]*W+.1,s.p[0][1]*H);cx.stroke()}
 const e=document.getElementById('fqdEmpty');if(e)e.hidden=!!(strokes.length||cur)}
function size(){if(!cv)return;const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=Math.round(W*d);cv.height=Math.round(H*d);cx=cv.getContext('2d');cx.setTransform(d,0,0,d,0,0);paint()}
function clearAll(){strokes=[];tallies=0;cur=null;paint()}
function build(card){
 const box=document.createElement('section');box.className='fqd';box.id='fqd';
 box.innerHTML=on()?open():closed();card.querySelector('.fz-txt').after(box);bind(box)}
function closed(){return `<button type="button" class="fqd-open" id="fqdOpen"><i class="ph ph-pencil-simple-line"></i><span>${FT('Draw or make marks','ارسم أو ضع علامات','Kaasi ykn mallattoo kaa\'i','Sawir ama calaamadee')}</span></button>`}
function open(){return `<div class="fqd-pg"><div class="fqd-top"><b>${FT('Draw while you say it','ارسم وأنت تقوله','Yeroo jettu kaasi','Sawir markaad leedahay')}</b><button type="button" class="fqd-x" id="fqdClose" aria-label="${FT('Close','إغلاق','Cufi','Xir')}"><i class="ph ph-x"></i></button></div>
 <div class="fqd-cvw"><canvas id="fqdCv" aria-label="${FT('Drawing page','صفحة الرسم','Fuula kaasaa','Bog sawir')}"></canvas><p class="fqd-em" id="fqdEmpty">${FT('Draw with your finger, or add tally marks.','ارسم بإصبعك أو أضف علامات العدّ.','Quba keetiin kaasi, ykn mallattoo lakkoofsaa itti dabali.','Farta ku sawir, ama ku dar calaamado tirinta.')}</p></div>
 <div class="fqd-tl"><button type="button" id="fqdMark"><i class="ph ph-plus"></i><span>${FT('Tally mark','علامة عدّ','Mallattoo','Calaamad')}</span></button><button type="button" id="fqdUndo" aria-label="${FT('Undo','تراجع','Deebisi','Ka noqo')}"><i class="ph ph-arrow-counter-clockwise"></i></button><button type="button" id="fqdClear" aria-label="${FT('Clear the page','امسح الصفحة','Fuula haqi','Tirtir bogga')}"><i class="ph ph-eraser"></i></button></div>
 <button type="button" class="fqd-done" id="fqdDone"><i class="ph-bold ph-check"></i><span>${FT('Done: count 1 and clear','تم: عُدّ واحدة وامسح','Xumurameera: tokko lakkaa\'i, haqi','Waa dhammaaday: mid tiri oo tirtir')}</span></button>
 <p class="fqd-n">${FT('Drawing never changes your count. The count button above also counts one and clears the page.','الرسم لا يغيّر عدّك أبدًا. زر العدّ أعلاه يعدّ واحدة ويمسح الصفحة أيضًا.','Kaasuun lakkoofsa kee hin jijjiiru. Qabduun lakkoofsaa olii tokko lakkaa\'ee fuula haqa.','Sawirku tirintaada marna ma beddelo. Badhanka tirinta ee sare ayaa mid tirinaya oo bogga tirtiraya.')}</p></div>`}
function bind(box){
 const o=box.querySelector('#fqdOpen');if(o)o.onclick=e=>{e.stopPropagation();setOn(true);box.innerHTML=open();bind(box)};
 const c=box.querySelector('#fqdClose');if(c)c.onclick=e=>{e.stopPropagation();setOn(false);cv=cx=null;box.innerHTML=closed();bind(box)};
 cv=box.querySelector('#fqdCv');if(!cv){cx=null;return}
 requestAnimationFrame(()=>{size();if(!strokes.length)paint()});
 const pt=e=>{const r=cv.getBoundingClientRect();return [Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))]};
 cv.style.touchAction='none';
 cv.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}cur={p:[pt(e)]};paint()});
 cv.addEventListener('pointermove',e=>{if(!cur)return;e.preventDefault();cur.p.push(pt(e));paint()});
 const end=e=>{if(!cur)return;strokes.push(cur);cur=null;paint()};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
 box.querySelector('#fqdMark').onclick=e=>{e.stopPropagation();strokes.push({p:tallyStroke(tallies),t:1});tallies++;paint();try{navigator.vibrate&&navigator.vibrate(6)}catch(_){}};
 box.querySelector('#fqdUndo').onclick=e=>{e.stopPropagation();const s=strokes.pop();if(s&&s.t)tallies=Math.max(0,tallies-1);paint()};
 box.querySelector('#fqdClear').onclick=e=>{e.stopPropagation();clearAll()};
 box.querySelector('#fqdDone').onclick=e=>{e.stopPropagation();const b=document.getElementById('fzCB')||document.getElementById('fzTap');if(b)b.click();else clearAll()};
 box.addEventListener('click',e=>e.stopPropagation())}
/* keep the box in the card, start fresh on a new dhikr, and clear after every count (a higher number) */
let q=0;function sync(){q=0;const card=document.getElementById('zCard');if(!card||!card.querySelector('.fz-txt'))return;
 const lb=(card.querySelector('.fz-lbl')||{}).textContent||'';
 if(!card.querySelector('#fqd')){if(lb!==label){label=lb;lastNum=null;strokes=[];tallies=0;cur=null}build(card)}
 const nEl=card.querySelector('.fz-num'),n=nEl?parseInt((nEl.textContent||'').replace(/\D/g,''),10):NaN;
 if(!isNaN(n)){if(lastNum!=null&&n>lastNum&&(strokes.length||cur))clearAll();lastNum=n}}
new MutationObserver(()=>{if(!q)q=requestAnimationFrame(sync)}).observe(document.body,{childList:true,subtree:true,characterData:true});
addEventListener('resize',()=>{if(cv&&document.body.contains(cv))size()});
})();
