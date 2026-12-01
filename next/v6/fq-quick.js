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
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${X('Lock screen & quick open','شاشة القفل والفتح السريع')}</h1>${XB}</div>
 <div class="fqq-hero"><div class="fqq-ph" aria-hidden="true"><span class="fqq-tm">9:41</span><span class="fqq-dt">${esc(new Date().toLocaleDateString(L==='ar'?'ar':'en',{weekday:'long'}))}</span><span class="fqq-bt l"><i class="ph ph-circles-three"></i></span><span class="fqq-bt r"><i class="ph ph-camera"></i></span></div>
  <p>${X('Put a Tasbih button on your lock screen. Tap it, look at your phone, and the counter opens, also without internet.','ضع زر التسبيح على شاشة القفل. اضغطه وانظر إلى هاتفك فيفتح العدّاد، حتى بدون إنترنت.')}</p></div>
 <p class="glh">${X('1. Make the button (once)','١. اصنع الزر (مرة واحدة)')}</p>
 <div class="fqq-card"><p class="fqq-lab">${X('Your Tasbih link','رابط التسبيح')}</p><div class="fqq-copy"><code dir="ltr">${esc(url)}</code><button id="fqqCp"><i class="ph ph-copy"></i><span>${X('Copy','نسخ')}</span></button></div>
  <ol class="fqq-ol">${step(1,X('Open the Shortcuts app','افتح تطبيق الاختصارات'),`<a class="fqq-a" href="shortcuts://">${X('Open Shortcuts','افتح الاختصارات')} <i class="ph ph-arrow-up-right"></i></a>`)}
  ${step(2,X('Tap + then "Add Action"','اضغط + ثم «إضافة إجراء»'),X('Search for "Open URLs" and tap it.','ابحث عن «فتح عناوين URL» واضغطه.'))}
  ${step(3,X('Tap "URL" and paste the link','اضغط «URL» والصق الرابط'),X('Then tap the name at the top and call it Tasbih. Tap Done.','ثم اضغط الاسم في الأعلى وسمّه «تسبيح». اضغط تم.'))}</ol></div>
 <p class="glh">${X('2. Put it where you like','٢. ضعه حيث تحب')}</p>
 <div class="fqq-card"><p class="fqq-opt"><i class="ph ph-lock-simple"></i><b>${X('Lock screen','شاشة القفل')}</b><em>iOS 18+</em></p>
  <ol class="fqq-ol">${step(1,X('Press and hold the lock screen, tap Customize','اضغط مطولًا على شاشة القفل ثم «تخصيص»'),X('Then tap Lock Screen.','ثم اضغط «شاشة القفل».'))}
  ${step(2,X('Tap − on the torch (or camera) button','اضغط − على زر المصباح (أو الكاميرا)'),'')}
  ${step(3,X('Tap +, choose "Shortcut", then Tasbih','اضغط + واختر «اختصار» ثم «تسبيح»'),X('Tap Done. Press the button to open the tasbih.','اضغط تم. اضغط الزر لفتح التسبيح.'))}</ol></div>
 <div class="fqq-card"><p class="fqq-opt"><i class="ph ph-device-mobile"></i><b>${X('Action Button','زر الإجراءات')}</b><em>${X('iPhone 15 Pro and newer','آيفون ١٥ برو وأحدث')}</em></p>
  <p class="fqq-tx">${X('Settings → Action Button → swipe to Shortcut → choose Tasbih.','الإعدادات ← زر الإجراءات ← اسحب إلى «اختصار» ← اختر «تسبيح».')}</p></div>
 <div class="fqq-card"><p class="fqq-opt"><i class="ph ph-hand-tap"></i><b>${X('Back Tap','النقر على الظهر')}</b><em>${X('any recent iPhone','أي آيفون حديث')}</em></p>
  <p class="fqq-tx">${X('Settings → Accessibility → Touch → Back Tap → Double Tap → Tasbih. Then tap the back of your phone twice.','الإعدادات ← تسهيلات الاستخدام ← اللمس ← النقر على الظهر ← نقر مزدوج ← «تسبيح». ثم انقر على ظهر هاتفك مرتين.')}</p></div>
 <p class="glh">${X('Other quick links','روابط سريعة أخرى')}</p>
 <div class="fqq-card fqq-links">${LINKS.slice(1).map(l=>`<div class="fqq-lk"><i class="ph ${l[1]}"></i><span>${l[2]}</span><button data-cp="${esc(BASE+'#'+l[0])}" aria-label="${esc(X('Copy link','نسخ الرابط'))}"><i class="ph ph-copy"></i></button></div>`).join('')}</div>
 <p class="fqq-note">${X('Apple lets only App Store apps put widgets on the lock screen, so this uses Apple\'s own free Shortcuts app. Nothing is installed from anyone else.','تسمح Apple بأدوات شاشة القفل لتطبيقات المتجر فقط، لذلك نستخدم تطبيق الاختصارات المجاني من Apple نفسها. لا يُثبَّت شيء من جهة أخرى.')}</p>`);
 const sh=$('sh');
 const done=(b,ok)=>{vib&&vib(10);toast(ok?X('Link copied','تم نسخ الرابط'):X('Press and hold the link to copy it','اضغط مطولًا على الرابط لنسخه'));if(ok){b.classList.add('ok');setTimeout(()=>b.classList.remove('ok'),1600)}};
 $('fqqCp').onclick=async e=>{const b=e.currentTarget;done(b,await copy(url))};
 sh.querySelectorAll('[data-cp]').forEach(b=>b.onclick=async()=>done(b,await copy(b.dataset.cp)))}
function moreRow(){const m=$('s-more');if(!m)return;if($('mQuick'))return;const after=$('mOff')||$('fqpGoSet');if(!after)return;
 const b=document.createElement('button');b.id='mQuick';b.innerHTML=`<span class="ic c-a"><i class="ph ph-lock-simple"></i></span><span>${X('Lock screen & quick open','شاشة القفل والفتح السريع')}</span><em></em><i class="ph ph-caret-right cv flip"></i>`;b.onclick=sheet;after.after(b)}
if(typeof window.go==='function'){const _go=window.go;window.go=function(s){const r=_go.apply(this,arguments);if(s==='more')try{moreRow()}catch(e){}return r}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{boot();moreRow()});else{boot();moreRow()}
window.FQQUICK={openKey,sheet};
})();
