/* Fastaqim salah reminders + silent Excused (8 Dec 2026)  (c) Fastaqim, all rights reserved.
   1) Every salah notification has the prayer's name in the title ("Maghrib · 4:47 PM") and one short authentic line
      in the body, a different one each day. Lines are Qur'an or sahih hadith only; Asr mixes the two warnings
      (Bukhari 552, 553), said calmly, with reward lines (Bukhari 527, Muslim 634).
   2) Excused, silent: one tap turns it on for every salah. It stays on, day after day, with no questions and no salah
      reminders, until any salah is marked as prayed. Then it turns itself off.
   Uses page globals: S, SAL, T, L, LI, AR, f12, save, dkey, NOW, $, $$, toast, vib, closeSheet, renderSalah, pushItems, pushSync. */
(function(){'use strict';
if(typeof S!=='object'||window.FQSP)return;
const X=(en,ar,om,so)=>L==='ar'?ar:(LI===0&&om)?om:(LI===1&&so)?so:en;
/* ---------- the lines (short, calm, sourced) ---------- */
const G=[
 ['The deed most beloved to Allah is prayer at its time.','أحبّ الأعمال إلى الله الصلاة على وقتها.','Bukhari 527'],
 ['Five prayers wash away sins, like bathing five times a day in a river at your door.','الصلوات الخمس يمحو الله بهن الخطايا، كنهرٍ ببابك تغتسل منه كل يوم خمسًا.','Bukhari 528'],
 ['The five prayers wipe out what is between them, as long as major sins are avoided.','الصلوات الخمس كفّارة لما بينهن ما اجتُنبت الكبائر.','Muslim 233'],
 ['"Seek help through patience and prayer."','﴿وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ﴾',"Qur'an 2:45"],
 ['"Establish prayer for My remembrance."','﴿وَأَقِمِ الصَّلَاةَ لِذِكْرِي﴾',"Qur'an 20:14"],
 ['"Indeed, prayer keeps one away from shameful and evil deeds."','﴿إِنَّ الصَّلَاةَ تَنْهَىٰ عَنِ الْفَحْشَاءِ وَالْمُنكَرِ﴾',"Qur'an 29:45"],
 ['"Successful indeed are the believers, who are humble in their prayers."','﴿قَدْ أَفْلَحَ الْمُؤْمِنُونَ ۝ الَّذِينَ هُمْ فِي صَلَاتِهِمْ خَاشِعُونَ﴾',"Qur'an 23:1-2"]];
const P={
 fajr:[['Whoever prays Fajr is under the protection of Allah.','من صلّى الصبح فهو في ذمّة الله.','Muslim 657'],
  ["No one who prays before sunrise and before sunset will enter the Fire.",'لن يلج النار أحدٌ صلّى قبل طلوع الشمس وقبل غروبها.','Muslim 634']],
 dhuhr:[['"Guard the prayers, and the middle prayer."','﴿حَافِظُوا عَلَى الصَّلَوَاتِ وَالصَّلَاةِ الْوُسْطَىٰ﴾',"Qur'an 2:238"]],
 asr:[['Asr is precious: missing it is like losing your family and wealth. Pray it now, calmly.','الذي تفوته صلاة العصر كأنما وُتر أهله وماله. صلِّها الآن بطمأنينة.','Bukhari 552'],
  ['Asr protects your deeds: whoever leaves it, their deeds are lost. A few minutes keeps them safe.','من ترك صلاة العصر فقد حبط عمله. دقائق قليلة تحفظ عملك.','Bukhari 553'],
  ["No one who prays before sunrise and before sunset will enter the Fire.",'لن يلج النار أحدٌ صلّى قبل طلوع الشمس وقبل غروبها.','Muslim 634'],
  ['The deed most beloved to Allah is prayer at its time.','أحبّ الأعمال إلى الله الصلاة على وقتها.','Bukhari 527']],
 maghrib:[['"Establish prayer at the two ends of the day and in the early night. Good deeds remove bad ones."','﴿وَأَقِمِ الصَّلَاةَ طَرَفَيِ النَّهَارِ وَزُلَفًا مِّنَ اللَّيْلِ ۚ إِنَّ الْحَسَنَاتِ يُذْهِبْنَ السَّيِّئَاتِ﴾',"Qur'an 11:114"]]};
const dayN=d=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);
function lineFor(k,d){const own=P[k]||[];const pool=k==='asr'?own:own.concat(G);const l=pool[(dayN(d)+SAL.findIndex(z=>z[0]===k)*3)%pool.length];
 return (L==='ar'?l[1]:l[0])+' · '+(L==='ar'?l[2].replace('Bukhari','البخاري').replace('Muslim','مسلم').replace("Qur'an",'القرآن'):l[2])}

/* ---------- silent Excused ---------- */
const EX=()=>S.excOn||null;
const PRAYED=v=>v==='on'||v==='mid'||v==='late';
function due(dk){const now=NOW(),tk=dkey(now),nm=now.getHours()*60+now.getMinutes();return SAL.filter(z=>{if(dk<tk)return true;const[h,m]=z[3].split(':').map(Number);return h*60+m<=nm}).map(z=>z[0])}
/* fill only empty prayers from the start day to now; never overwrite anything she marked */
function fill(){if(window.FQEXC)return false;const e=EX();if(!e)return false;let ch=false;const tk=dkey(NOW());const d=new Date(e.from+'T12:00');let guard=0;
 while(dkey(d)<=tk&&guard++<400){const dk=dkey(d);const day=S.salah[dk]=S.salah[dk]||{};due(dk).forEach(k=>{if(!day[k]){day[k]='exc';ch=true}});d.setDate(d.getDate()+1)}
 e.upto=tk;return ch}
function check(){if(window.FQEXC)return;const e=EX();if(!e)return;const tk=dkey(NOW());for(const dk in S.salah){if(dk<e.from||dk>tk)continue;const day=S.salah[dk]||{};if(Object.keys(day).some(k=>PRAYED(day[k])&&!(e.pre&&e.pre[dk+k]))){stop(true);return}}}
function start(){const dk=dkey(NOW()),pre={};const day=S.salah[dk]||{};Object.keys(day).forEach(k=>{if(PRAYED(day[k]))pre[dk+k]=1});
 S.excOn={from:dk,at:Date.now(),pre};fill();save();vib(12);try{renderSalah()}catch(e){}resync();mark();
 toast(X('Excused is on for every salah. It turns off by itself when you mark a salah as prayed.','العذر مفعّل لكل الصلوات، ويتوقف تلقائيًا عندما تسجّل صلاة.','Uzriin salaata hundaaf banameera. Yeroo salaata tokko mallatteessitu ofumaan dhaama.','Cudurdaarka waa daaran yahay salaad kasta. Wuu is damin doonaa markaad salaad calaamadiso.'))}
function stop(auto){if(!S.excOn)return;delete S.excOn;save();resync();mark();if(auto)toast(X('Welcome back. Salah reminders are on again.','مرحبًا بعودتك. تذكيرات الصلاة تعمل من جديد.','Baga deebite. Yaadachiisni salaataa deebi\'eera.','Ku soo dhowow. Xusuusinta salaadda way soo noqotay.'))}
function resync(){try{if(typeof pushSync==='function')pushSync()}catch(e){}}
function mark(){document.documentElement.classList.toggle('fq-exc',!!S.excOn)}
/* save() is a constant, so it can't be wrapped: when Excused is on, look every 1.5 s for a prayed mark (home button, week view, sheet) */
setInterval(()=>{if(S.excOn)check()},1500);
/* the salah sheet: one quiet row */
const _ss=window.salSheet;if(typeof _ss==='function'&&!_ss._sp){window.salSheet=function(k){const r=_ss.apply(this,arguments);try{row()}catch(e){}return r};window.salSheet._sp=1}
function row(){const sh=$('sh');if(!sh||sh.querySelector('#spEx'))return;const after=sh.querySelector('.fsi-lk')||sh.querySelector('.note');if(!after)return;const on=!!S.excOn;
 const d=on?new Date(S.excOn.from+'T12:00').toLocaleDateString(L==='ar'?'ar':'en-US',{weekday:'short',day:'numeric',month:'short'}):'';
 after.insertAdjacentHTML('afterend',`<div class="sp-ex${on?' on':''}" id="spEx"><span><b>${on?X('Excused since '+d,'بعذر منذ '+d,'Uzrii qabda '+d+' irraa','Cudurdaar tan iyo '+d):X('Excused for now','بعذر حاليًا','Amma uzrii qaba','Hadda cudurdaar')}</b><small>${on?X('Stays on every day until you end it. Tap any salah to unmark it.','يبقى كل يوم حتى تُنهيه. اضغط أي صلاة لإلغاء العذر عنها.','Yeroo salaata tokko mallatteessitu ofumaan dhaama.','Wuu is damiyaa markaad salaad calaamadiso.'):X('All salah, every day, until you pray again. No reminders, no questions.','كل الصلوات كل يوم حتى تعود للصلاة. بلا تذكيرات ولا أسئلة.','Salaata hunda, guyyaa guyyaan, hanga deebitee salaatutti. Yaadachiisni hin jiru.','Salaad kasta, maalin kasta, ilaa aad mar kale tukato. Xusuusin la\'aan.')}</small></span><button id="spExB">${on?X('Turn off','إيقاف','Dhaamsi','Dami'):X('Turn on','تفعيل','Banaa','Daar')}</button></div>`);
 $('spExB').onclick=()=>{closeSheet();if(window.FQEXC){if(S.excRun)FQEXC.askEnd();else{FQEXC.start(dkey(NOW()),'fajr');setTimeout(()=>{try{renderSalah()}catch(e){}},50);toast(X('Excused stays on every day until you end it. Tap any salah to unmark it.','يبقى العذر كل يوم حتى تُنهيه. اضغط أي صلاة لإلغاء العذر عنها.'))}}else if(S.excOn)stop(false);else start()}}
/* keep filling while on (new day, new prayer time) */
function tick(){if(!S.excOn)return;if(fill()){save();try{renderSalah()}catch(e){}}}
setInterval(tick,60000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')tick()});setTimeout(()=>{tick();mark()},800);

/* ---------- push: names + lines; nothing for salah while Excused ---------- */
const NM=k=>{const z=SAL.find(s=>s[0]===k);return z?X(z[1],z[2]):k};
function wrapPush(){const f=window.pushItems;if(typeof f!=='function'||f._sp)return false;
 const w=function(){let a=f.apply(this,arguments)||[];
  a=a.map(x=>{const m=/^sal-(fajr|dhuhr|asr|maghrib|isha)$/.exec(x.tag||'');if(!m)return x;
   const d=new Date(x.at);const hm=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
   return Object.assign({},x,{title:NM(m[1])+' · '+f12(hm),body:lineFor(m[1],d)})});
  if(S.excOn)a=a.filter(x=>!/^sal/.test(x.tag||''));return a};
 Object.keys(f).forEach(k=>{try{w[k]=f[k]}catch(e){}});w._sp=1;window.pushItems=w;return true}
wrapPush();addEventListener('load',()=>setTimeout(()=>{if(!window.pushItems._sp)wrapPush()},120));
window.FQSP={start,stop,fill,lineFor,on:()=>!!S.excOn};
})();
