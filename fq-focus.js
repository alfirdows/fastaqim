/* Fastaqim "Right now" focus card + visual sprint timer (25 Dec 2026)  (c) Fastaqim, all rights reserved.
   General coaching ideas (not treatment): one thing at a time, time you can SEE (a ring that empties), a tiny start
   (2 minutes), an if-then cue for what comes next, and rest counted as part of the plan. No images of beings, no music.
   Uses the page's globals: S, save, $, $$, T, L, LI, DICT, NOW, dkey, openSheet, closeSheet, XB, vib, esc, ciBurst, toast, FQWK. */
(function(){'use strict';
if(typeof S!=='object'||window.FQFOCUS)return;
const X=(en,ar,om,so)=>L==='ar'?ar:(LI===0&&om)?om:(LI===1&&so)?so:(LI>=0&&typeof DICT==='object'&&DICT[en])?DICT[en][LI]:en;
const IC=(n,s)=>`<i class="ph ph-${n}"${s?` style="font-size:${s}px"`:''} aria-hidden="true"></i>`;
const E=s=>typeof esc==='function'?esc(s):String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ls={get:(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
const nowMs=()=>NOW().getTime();
const fm=m=>{m=((Math.round(m)%1440)+1440)%1440;const h=Math.floor(m/60),mi=m%60,ap=h<12?X('AM','ص'):X('PM','م');return ((h%12)||12)+':'+String(mi).padStart(2,'0')+' '+ap};
const RR=44,C=2*Math.PI*RR;
const ring=(f,cls)=>`<svg class="fcz ${cls||''}" viewBox="0 0 100 100" aria-hidden="true"><circle class="fcz-tr" cx="50" cy="50" r="${RR}"/><circle class="fcz-pg" cx="50" cy="50" r="${RR}" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${(C*(1-Math.max(0,Math.min(1,f)))).toFixed(2)}" transform="rotate(-90 50 50)"/></svg>`;
function model(){const k=dkey(NOW()),n=NOW(),nm=n.getHours()*60+n.getMinutes();let l=[];try{l=FQWK.blocksOn(k)}catch(e){}
 l=l.filter(x=>!x.lay&&x.a<1440);const cur=l.filter(x=>x.a<=nm&&nm<x.b).sort((p,q)=>q.a-p.a)[0]||null,nxt=l.filter(x=>x.a>nm).sort((p,q)=>p.a-q.a)[0]||null;return{k,nm,cur,nxt}}
/* ---------- the Home card ---------- */
const hasPlan=()=>{try{return FQWK.LFs().length>0}catch(e){return true}};
function startCard(b){const row=(id,ic,t,d)=>`<button type="button" class="fcn-st" data-fs="${id}"><span class="fcn-si">${IC(ic,22)}</span><span><b>${t}</b><small>${d}</small></span>${IC(L==='ar'?'caret-left':'caret-right',16)}</button>`;
 b.innerHTML=`<div class="fcn-h"><small>${X('Your day','يومك','Guyyaa kee','Maalintaada')}</small><b>${X('Let’s build your day','لنبنِ يومك','Haa ijaarru guyyaa kee','Aan dhisno maalintaada')}</b></div>
 ${row('t','squares-four',X('Start from a ready day','ابدأ من يوم جاهز','Guyyaa qophaa’e irraa jalqabi','Ka bilow maalin diyaar ah'),X('Pick one, change anything after. Quickest.','اختر واحدًا وعدّل بعده. الأسرع.'))}
 ${row('q','chats-circle',X('Answer a few questions','أجب عن أسئلة قليلة','Gaaffilee muraasa deebisi','Ka jawaab su’aalo yar'),X('About 3 minutes. I build it for you.','نحو ٣ دقائق. أبنيه لك.'))}
 ${row('m','pencil-simple',X('Add it by hand','أضفه بيدك','Harkaan dabali','Gacanta ku dar'),X('Add your own blocks to the week.','أضف مواعيدك إلى الأسبوع.'))}`;
 $$('#fcNow [data-fs]').forEach(x=>x.onclick=()=>{vib(8);const v=x.dataset.fs;try{if(v==='t')FQPL.templates();else if(v==='q')FQCO.open();else FQWK.weekSheet()}catch(e){console.error(e)}})}
function mount(){const h=$('s-home');if(!h)return;let b=$('fcNow');if(!b){b=document.createElement('section');b.id='fcNow';b.className='fcn';const a=$('cmSal')||$('greet');if(a)a.insertAdjacentElement('afterend',b);else h.appendChild(b)}
 const sp=ls.get('fq.sprint',null);if(sp&&sp.end>nowMs()){b.innerHTML=`<button type="button" class="fcn-b" id="fcOpen">${ring((sp.end-nowMs())/sp.len,'md')}<span class="fcn-t"><small>${X('Sprint running','الجلسة جارية','Yeroon fiixaan jira','Wakhtiga firfircoon')}</small><b dir="auto">${E(sp.t)}</b></span>${IC(L==='ar'?'caret-left':'caret-right',16)}</button>`;$('fcOpen').onclick=()=>sprint(sp.t,sp.len/60000,true);return}
 if(!hasPlan()){startCard(b);return}
 const m=model();let h2;
 if(m.cur){const tot=m.cur.b-m.cur.a,left=m.cur.b-m.nm,nx=m.nxt;
  h2=`${ring(left/tot)}<span class="fcn-t"><small>${X('Right now','الآن','Amma','Hadda')}</small><b dir="auto">${E(m.cur.t)}</b><em>${(left>=60?Math.floor(left/60)+' '+X('h','س')+' ':'')+(left%60?left%60+' '+X('min','د')+' ':'')+X('left','متبقية')} · ${X('until','حتى')} ${fm(m.cur.b)}</em></span>`;
  b.innerHTML=`<div class="fcn-b2">${h2}</div>${nx?`<p class="fcn-if">${IC('arrow-bend-down-right',15)}<span>${X('When this ends, I start','عندما ينتهي هذا، أبدأ','Yeroo kun xumuramu, nan jalqaba','Marka tani dhammaato, waan bilaabayaa')}: <b dir="auto">${E(nx.t)}</b> · ${fm(nx.a)}</span></p>`:''}
  <div class="fcn-bt"><button type="button" class="fcn-go" data-sp="25">${IC('timer',16)}${X('Start a 25 min timer','ابدأ مؤقتًا ٢٥ دقيقة','Tikaa daqiiqaa 25 jalqabi','Bilow saacad 25 daqiiqo')}</button><button type="button" class="fcn-g2" data-sp="10">${X('10 min','١٠ د','10','10')}</button><button type="button" class="fcn-g2" data-sp="45">${X('45 min','٤٥ د','45','45')}</button></div>`;
  $$('#fcNow [data-sp]').forEach(x=>x.onclick=()=>{vib(8);sprint(m.cur.t,+x.dataset.sp,false)})}
 else{const nx=m.nxt;b.innerHTML=`<div class="fcn-b2"><span class="fcz md fcz-rest">${IC('leaf',26)}</span><span class="fcn-t"><small>${X('A breathing space','مساحة للراحة','Bakka boqonnaa','Meel nasasho')}</small><b>${X('Nothing is due right now','لا شيء مطلوب الآن','Amma wanti barbaachisu hin jiru','Hadda wax looga baahan ma jiro')}</b>${nx?`<em>${X('Next','التالي','Itti aanu','Xiga')}: ${E(nx.t)} · ${fm(nx.a)}</em>`:''}</span></div><p class="fcn-if">${IC('info',15)}<span>${X('Rest is part of the plan. You can also pick one small thing.','الراحة جزء من الخطة. ويمكنك اختيار شيء صغير.')}</span></p>`}}
/* ---------- the sprint timer: a ring that empties, finishes with motion + vibration ---------- */
let tick=null;
function sprint(title,min,resume){const len=Math.round(min*60000);let sp=ls.get('fq.sprint',null);if(!resume||!sp){sp={t:title,len,end:nowMs()+len};ls.set('fq.sprint',sp)}
 const paint=()=>{const left=Math.max(0,sp.end-nowMs()),f=1-left/sp.len,s=Math.ceil(left/1000);const r=$('fcRing');if(!r)return clearInterval(tick);
  r.innerHTML=ring(1-f,'lg')+`<span class="fc-big">${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}</span>`;
  if(left<=0){clearInterval(tick);ls.del('fq.sprint');done()}};
 const done=()=>{vib([20,60,20,60,40]);const b=$('fcBody');if(!b)return;b.innerHTML=`<div class="fc-ok"><span class="fc-okc">${IC('check',44)}</span><h2>${X('You did it','أحسنت','Hojjatteetta','Waad sameysay')}</h2><p dir="auto">${E(sp.t)} · ${Math.round(sp.len/60000)} ${X('min','د')}</p><p class="fc-sub">${X('Take a short break. Stand up, drink water.','خذ استراحة قصيرة. قف واشرب ماء.')}</p><div class="fcn-bt"><button type="button" class="fcn-go" id="fcMore">${X('Another 10 min','١٠ دقائق أخرى')}</button><button type="button" class="fcn-g2" id="fcEnd">${X('Done for now','انتهيت الآن')}</button></div></div>`;
  try{ciBurst($('fcBody'))}catch(e){}$('fcMore').onclick=()=>sprint(sp.t,10,false);$('fcEnd').onclick=()=>{closeSheet();mount()}};
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${X('Focus sprint','جلسة تركيز','Yeroo xiyyeeffannaa','Wakhtiga xooggan')}</h1>${XB}</div><div class="fc-sh" id="fcBody"><p class="fc-tt" dir="auto">${E(sp.t)}</p><div class="fc-rw" id="fcRing"></div><p class="fc-sub">${X('Only this. Anything else can wait until the ring is empty.','هذا فقط. أي شيء آخر ينتظر حتى تفرغ الحلقة.','Kanuma. Kan biraa hanga geengoon duwwaa ta’utti haa eegu.','Kan kaliya. Wax kale way sugi karaan ilaa goobada ay madhan tahay.')}</p><button type="button" class="fcn-g2" id="fcStop">${X('Stop','إيقاف','Dhaabi','Jooji')}</button></div>`);
 $('fcStop').onclick=()=>{clearInterval(tick);ls.del('fq.sprint');closeSheet();mount()};
 clearInterval(tick);paint();tick=setInterval(paint,500);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')paint()},{once:true})}
if(typeof window.R==='object'&&R.home){const _h=R.home;R.home=function(){const r=_h.apply(this,arguments);try{mount()}catch(e){console.error(e)}return r}}
if(window.FQWK&&FQWK.rer&&!FQWK.rer._fc){const _r=FQWK.rer;FQWK.rer=function(){const r=_r.apply(this,arguments);try{mount()}catch(e){}return r};FQWK.rer._fc=1}
setInterval(()=>{try{const h=$('s-home');if(document.visibilityState==='visible'&&h&&h.classList.contains('on')&&!$('sh').classList.contains('on'))mount()}catch(e){}},30000);
try{mount()}catch(e){console.error(e)}
window.FQFOCUS={mount,sprint};
})();
