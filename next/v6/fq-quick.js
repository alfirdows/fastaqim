/* Fastaqim quick open + lock screen (1 Dec 2026)  (c) Fastaqim, all rights reserved.
   - Direct links that open one thing straight away, ready to use, also without internet:
       #tasbih  the tasbih counter        #morning / #evening / #sleep  that adhkar set
   - While the tasbih is open the screen stays on (where the phone allows it).
   - More > "Lock screen & quick open": how to put a Tasbih button on the iPhone lock screen, the Action Button
     or Back Tap with Apple's free Shortcuts app (websites cannot add lock-screen widgets themselves).
   Uses the page's globals: S, $, $$, esc, T, L, toast, vib, openSheet, closeSheet, XB, go, zOpen, tasbihPlus. No images of beings, no music. */
(function(){'use strict';
if(typeof S!=='object'||window.FQQUICK)return;
const X=(e,a)=>T(e,a);
const BASE=location.origin+location.pathname.replace(/next\/v6\/.*$/,'').replace(/index\.html$/,'');
const LINKS=[['tasbih','ph-circles-three',X('Tasbih','التسبيح'),X('Counter, ready to tap','العدّاد جاهز للضغط')],
 ['morning','ph-sun-horizon',X('Morning adhkar','أذكار الصباح'),''],['evening','ph-moon-stars',X('Evening adhkar','أذكار المساء'),''],['sleep','ph-bed',X('Before sleep','أذكار النوم'),'']];
/* ---- open from a link ---- */
function openKey(k){try{
 if(k==='tasbih'){go('dhikr',false);setTimeout(()=>{if(typeof window.tasbihPlus==='function')window.tasbihPlus(null);else{const b=$('tsbBtn');if(b)b.click()}},60);return true}
 if(['morning','evening','sleep'].includes(k)&&typeof zOpen==='function'){go('dhikr',false);setTimeout(()=>zOpen(k),60);return true}}catch(e){}return false}
const h0=(window.__fqHash||'').replace(/^#/,'');
function boot(){if(LINKS.some(l=>l[0]===h0))setTimeout(()=>openKey(h0),250)}
addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(LINKS.some(l=>l[0]===k))openKey(k)});
/* ---- screen stays on while counting ---- */
let lock=null;
async function wake(on){try{if(on&&!lock&&navigator.wakeLock){lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>{lock=null})}else if(!on&&lock){await lock.release();lock=null}}catch(e){lock=null}}
new MutationObserver(()=>wake(document.documentElement.classList.contains('tbx-open'))).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&document.documentElement.classList.contains('tbx-open'))wake(true)});
/* ---- copy a link ---- */
async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch(e){try{const a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();const ok=document.execCommand('copy');a.remove();return ok}catch(e2){return false}}}
/* ---- the page ---- */
function step(n,t,s){return `<li><span class="fqq-n">${n}</span><span class="fqq-st"><b>${t}</b>${s?`<small>${s}</small>`:''}</span></li>`}
function sheet(){const url=BASE+'#tasbih';
 /* 8 Dec: much shorter. One result picture, 3 short steps, one honest line. Extras folded away. */
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${X('Tasbih on your lock screen','التسبيح على شاشة القفل')}</h1>${XB}</div>
 <div class="fqq-hero"><div class="fqq-ph" aria-hidden="true"><span class="fqq-tm">9:41</span><span class="fqq-dt">${esc(new Date().toLocaleDateString(L==='ar'?'ar':'en',{weekday:'long'}))}</span><span class="fqq-bt l"><i class="ph ph-circles-three"></i></span><span class="fqq-bt r"><i class="ph ph-camera"></i></span></div>
  <p><b>${X('One tap on the lock screen, and the counter is open.','ضغطة واحدة على شاشة القفل، فيفتح العدّاد.')}</b></p></div>
 <div class="fqq-card"><ol class="fqq-ol">
  ${step(1,X('Copy your Tasbih link','انسخ رابط التسبيح'),`<button class="fqq-btn" id="fqqCp"><i class="ph ph-copy"></i>${X('Copy link','نسخ الرابط')}</button>`)}
  ${step(2,X('In Shortcuts: + › Open URLs › paste › name it Tasbih','في الاختصارات: + › فتح عناوين URL › الصق › سمّه «تسبيح»'),`<a class="fqq-btn" href="shortcuts://create-shortcut"><i class="ph ph-arrow-square-out"></i>${X('Open Shortcuts','افتح الاختصارات')}</a>`)}
  ${step(3,X('Hold the lock screen › Customize › replace the torch with Tasbih','اضغط مطولًا على شاشة القفل › تخصيص › ضع «تسبيح» مكان المصباح'),'')}</ol></div>
 <p class="fqq-note">${X('Honest note: it opens Fastaqim straight on the counter, without the Home page. A real lock-screen widget is only possible for App Store apps, which cost a yearly fee, so this is the free way.','بصراحة: يفتح فاستقم مباشرة على العدّاد دون الصفحة الرئيسية. أدوات شاشة القفل الحقيقية متاحة لتطبيقات المتجر فقط وهي برسوم سنوية، لذلك هذه هي الطريقة المجانية.')}</p>
 <details class="fqq-more"><summary>${X('Other places: Action Button, Back Tap, adhkar links','أماكن أخرى: زر الإجراءات، النقر على الظهر، روابط الأذكار')}</summary>
  <p class="fqq-tx"><b>${X('Action Button','زر الإجراءات')}</b> · ${X('Settings › Action Button › Shortcut › Tasbih','الإعدادات › زر الإجراءات › اختصار › تسبيح')}</p>
  <p class="fqq-tx"><b>${X('Back Tap','النقر على الظهر')}</b> · ${X('Settings › Accessibility › Touch › Back Tap › Double Tap › Tasbih','الإعدادات › تسهيلات الاستخدام › اللمس › النقر على الظهر › نقر مزدوج › تسبيح')}</p>
  <div class="fqq-links">${LINKS.slice(1).map(l=>`<div class="fqq-lk"><i class="ph ${l[1]}"></i><span>${l[2]}</span><button data-cp="${esc(BASE+'#'+l[0])}" aria-label="${esc(X('Copy link','نسخ الرابط'))}"><i class="ph ph-copy"></i></button></div>`).join('')}</div></details>`);
 const sh=$('sh');
 const done=(b,ok)=>{vib&&vib(10);toast(ok?X('Link copied. Now open Shortcuts.','تم نسخ الرابط. افتح الاختصارات الآن.'):X('Press and hold to copy','اضغط مطولًا للنسخ'));if(ok){b.classList.add('ok');setTimeout(()=>b.classList.remove('ok'),1600)}};
 $('fqqCp').onclick=async e=>{const b=e.currentTarget;done(b,await copy(url))};
 sh.querySelectorAll('[data-cp]').forEach(b=>b.onclick=async()=>done(b,await copy(b.dataset.cp)))}
function moreRow(){const m=$('s-more');if(!m)return;if($('mQuick'))return;const after=$('mOff')||$('fqpGoSet');if(!after)return;
 const b=document.createElement('button');b.id='mQuick';b.innerHTML=`<span class="ic c-a"><i class="ph ph-lock-simple"></i></span><span>${X('Tasbih on lock screen','التسبيح على شاشة القفل')}</span><em></em><i class="ph ph-caret-right cv flip"></i>`;b.onclick=sheet;after.after(b)}
if(typeof window.go==='function'){const _go=window.go;window.go=function(s){const r=_go.apply(this,arguments);if(s==='more')try{moreRow()}catch(e){}return r}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{boot();moreRow()});else{boot();moreRow()}
window.FQQUICK={openKey,sheet};
})();
