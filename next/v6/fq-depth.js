/* Fastaqim "Depth" (25 Nov 2026), the small script behind fq-depth.css:
   - gold-metal gradients for the countdown ring
   - salah beads show how each salah was marked (gold = in its time, silver = made up, soft ring = excused)
   - an ⓘ beside "Stars" and "Days in a row" (Home cup page and the Stars page) that explains exactly
     how each star is earned and what keeps or restarts the days in a row, so nothing looks made up
   - Home cards arrive softly the first time Home opens
   (c) Fastaqim, all rights reserved. */
(function(){'use strict';
if(typeof S!=='object')return;
const X=(en,ar,om,so)=>L==='ar'?ar:(LI===0&&om)?om:(LI===1&&so)?so:en;
const N=n=>typeof AR==='function'?AR(n):n;
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- metal gradients (one hidden SVG, used by the ring) ---------- */
if(!document.getElementById('fdDefs')){const d=document.createElement('div');d.id='fdDefs';d.setAttribute('aria-hidden','true');d.style.cssText='position:absolute;width:0;height:0;overflow:hidden';
 d.innerHTML='<svg width="0" height="0"><defs><linearGradient id="fdGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8f6a30"/><stop offset=".28" stop-color="#e9cf8f"/><stop offset=".5" stop-color="#b8955a"/><stop offset=".72" stop-color="#f6e3b0"/><stop offset="1" stop-color="#9a7537"/></linearGradient><linearGradient id="fdGroove" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e4dccb"/><stop offset="1" stop-color="#f3eee4"/></linearGradient></defs></svg>';
 document.body.appendChild(d)}

/* ---------- salah beads: show how each one was marked ---------- */
if(typeof window.dayLine==='function'){const _dl=window.dayLine;window.dayLine=function(now){let h=_dl.apply(this,arguments);try{const day=S.salah[dkey(now)]||{};let i=0;
 h=h.replace(/<span class="mk ([^"]*)"/g,(m,c)=>{const z=SAL[i++],v=z&&day[z[0]];const x=v==='late'?' fd-late':v==='exc'?' fd-exc':'';return `<span class="mk ${c}${x}"`})}catch(e){}return h}}

/* ---------- numbers ---------- */
const dk=i=>{const x=NOW();x.setDate(x.getDate()-i);return dkey(x)};
const counted=k=>Object.keys(S.salah[k]||{}).length+Object.values((S.ci||{})[k]||{}).filter(Boolean).length>0;
const streak=()=>typeof ciStreak==='function'?ciStreak():0;
function starsOn(k){let n=0;for(const key in S.starLog||{})if(key.includes(k))n++;return n}
const wk=()=>{let n=0;for(let i=0;i<7;i++)n+=starsOn(dk(i));return n};

/* ---------- the two explanation pages ---------- */
const BACK=back=>back?`<button class="ib" data-fdback aria-label="${E(X('Back','رجوع',"Deebi'i",'Dib u noqo'))}"><i class="ph ph-caret-left flip"></i></button>`:'<span style="width:44px"></span>';
const HAD=`<div class="fd-q"><p class="ar">«أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ»</p><p>${E(X('“The most beloved deeds to Allah are the most regular, even if little.”','','“Hojiiwwan Rabbiitti jaallatamoon kanneen itti fufiinsaan hojjetamani, yoo xiqqaatanis.”','“Camalka Alle ugu jecel yahay waa kan joogtada ah, xitaa haddii uu yar yahay.”'))}</p><a href="https://sunnah.com/bukhari:6464" target="_blank" rel="noopener">${E(X('Sahih al-Bukhari 6464','صحيح البخاري ٦٤٦٤','Sahih al-Bukhari 6464','Saxiix al-Bukhaari 6464'))} ↗</a></div>`;
function wire(back){const sh=document.getElementById('sh');if(sh){sh.scrollTop=0;requestAnimationFrame(()=>sh.scrollTop=0)}const b=sh&&sh.querySelector('[data-fdback]');if(b)b.onclick=()=>{try{window.FQCUP.sheet()}catch(e){closeSheet()}};
 const g=sh&&sh.querySelector('[data-fdgo]');if(g)g.onclick=()=>{closeSheet();go(g.dataset.fdgo)};
 const o=sh&&sh.querySelector('[data-fdother]');if(o)o.onclick=()=>(o.dataset.fdother==='stars'?starsInfo:streakInfo)(back)}

function starsInfo(back){
 const R=(ic,t,s)=>`<div class="fd-row"><i class="ph ${ic}"></i><span>${E(t)}${s?`<small>${E(s)}</small>`:''}</span><em>+${N(1)}</em></div>`;
 openSheet(`<div class="hd sub">${BACK(back)}<h1>${E(X('Your stars','نجومك','Urjiiwwan kee','Xiddigahaaga'))}</h1>${XB}</div><div class="fd-sh">
 <div class="fd-hero"><div class="fd-med"><b>${N(S.stars||0)}</b></div><h2>${E(X('Stars earned','النجوم المكتسبة','Urjiiwwan argamte','Xiddigaha la helay'))}</h2>
 <p>${E(X('Every star is something you really did. Opening or looking at a page never gives a star.','كل نجمة عملٌ قمت به فعلًا. فتح صفحة أو النظر إليها لا يعطي نجمة أبدًا.','Urjiin hundi waan ati dhugumaan hojjatte dha. Fuula banuun ykn ilaaluun urjii hin kennu.','Xiddig kastaa waa wax aad runtii samaysay. Furidda ama eegidda bog xiddig ma keento.'))}</p></div>
 <div class="fd-kp"><div><b>${N(starsOn(dk(0)))}</b><small>${E(X('Today','اليوم',"Har'a",'Maanta'))}</small></div><div><b>${N(wk())}</b><small>${E(X('Last 7 days','آخر ٧ أيام','Guyyoota 7 darban','7-dii maalmood ee u dambeeyay'))}</small></div><div><b>${N(streak())}</b><small>${E(X('Days in a row','أيام متتالية','Guyyoota walitti aanan','Maalmo isku xiga'))}</small></div></div>
 <div class="fd-sec"><h3>${E(X('How each star is earned','كيف تُكسب كل نجمة','Urjiin akkamitti argama','Sida xiddig kasta loo helo'))}</h3>
  ${R('ph-clock',X('Salah marked On time or Later in its time','صلاة سُجّلت في وقتها أو متأخرة في وقتها','Salaata yeroo isaatti ykn yeroo isaa keessatti booda mallatteeffame','Salaad loo calaamadeeyey Waqtigeeda ama Goor dambe waqtigeeda'),X('Up to 5 a day','حتى ٥ في اليوم','Guyyaatti hanga 5','Ilaa 5 maalintii'))}
  ${R('ph-list-checks',X('Each Daily checklist item','كل بند في قائمة اليوم','Wanta tarree guyyaa tokkoon tokkoon','Shay kasta oo liiska maalinlaha'),X('Ayat al-Kursi, morning and evening adhkar, Duha, Witr, before-sleep adhkar','آية الكرسي، أذكار الصباح والمساء، الضحى، الوتر، أذكار النوم','Aayatal-Kursii, azkaara ganamaa fi galgalaa, Duhaa, Witrii, azkaara hirriibaa dura','Aayatul-Kursi, adkaarta subaxa iyo fiidka, Duxaa, Witir, adkaarta hurdada kahor'))}
  ${R('ph-book-open',X('Finishing a set of adhkar in the reader','إتمام مجموعة أذكار في القارئ','Azkaara guutuu dubbisaa keessatti xumuruu','Dhammaystirka koox adkaar ah oo akhristaha ku jira'))}
  ${R('ph-sparkle',X('Each extra dhikr from Hisn al‑Muslim','كل ذكر إضافي من حصن المسلم','Zikrii dabalataa Hisnul-Muslim irraa tokkoon tokkoon','Dikri kasta oo dheeraad ah oo Xisnul-Muslim ah'),X('Also adds 1 minute of game time (up to 15 a day)','ويضيف دقيقة لعب واحدة (حتى ١٥ في اليوم)','Akkasumas yeroo tapha daqiiqaa 1 ni dabala (guyyaatti hanga 15)','Sidoo kale wuxuu ku daraa 1 daqiiqo ciyaar (ilaa 15 maalintii)'))}
  ${R('ph-book-open-text',X('Reading the ayah of the day','قراءة آية اليوم','Aayata guyyaa dubbisuu','Akhriska aayadda maanta'))}
  ${R('ph-book-bookmark',X("Today's khatmah portion",'ورد الختمة اليوم',"Qooda khatmii har'aa",'Qaybta khatmiga maanta'))}
  ${R('ph-check-square',X('Each to-do you finish','كل مهمة تنجزها','Hojii xumurte tokkoon tokkoon','Hawl kasta oo aad dhammayso'))}</div>
 <div class="fd-sec"><h3>${E(X('Kept honest','عدد صادق','Dhugaan eegama','Daacad ayuu ahaanayaa'))}</h3>
  <p class="fd-p">${E(X('Each thing counts once a day.','كل عمل يُحسب مرة واحدة في اليوم.','Wanti hundi guyyaatti al tokko qofa lakkaa\'ama.','Shay kasta hal mar oo keliya ayuu maalintii xisaabmaa.'))}</p>
  <p class="fd-p">${E(X('Undo takes the star back.','التراجع يُرجع النجمة.','Deebisuun urjii ni fudhata.','Ka noqoshadu xiddigta way celisaa.'))}</p>
  <p class="fd-p">${E(X('Made up and Excused salah are saved without a star. Nothing is taken away for them.','صلاة القضاء وصلاة العذر تُحفظان بلا نجمة، ولا يُنقص بسببهما شيء.','Salaanni qadaa fi kan sababaa urjii malee galmeeffamu. Isaaniif homtuu hin hir\'atu.','Salaadda la qadeeyey iyo tan Cudurdaarka xiddig la\'aan ayaa loo kaydiyaa. Waxba lagaama jarayo.'))}</p></div>
 <div class="fd-sec"><h3>${E(X('How to grow them','كيف تزيدها','Akkamitti guddisuu dandeessa','Sida loo kordhiyo'))}</h3>
  <p class="fd-p">${E(X('Mark each salah right after you pray it.','سجّل كل صلاة بعد أدائها مباشرة.','Salaata hunda erga salaatteen booda battalumatti mallatteessi.','Calaamadee salaad kasta isla markaad tukato kadib.'))}</p>
  <p class="fd-p">${E(X('Tick the Daily checklist as you go through the day.','علّم قائمة اليوم أولًا بأول.','Tarree guyyaa akkuma hojjattuun mallatteessi.','Calaamadee liiska maalinlaha intaad maalinta socoto.'))}</p>
  <p class="fd-p">${E(X("Start a khatmah plan: each day's portion is +1.",'ابدأ خطة ختمة: كل ورد يومي +١.','Karoora khatmii jalqabi: qoodni guyyaa hundi +1 dha.','Bilow qorshe khatmi: qayb kasta oo maalinle ah waa +1.'))}</p></div>
 ${HAD}
 <button class="fd-btn" data-fdother="streak"><i class="ph ph-calendar-check"></i>${E(X('What is “days in a row”?','ما معنى «أيام متتالية»؟','“Guyyoota walitti aanan” jechuun maali?','Waa maxay “maalmo isku xiga”?'))}</button>
 <button class="fd-btn" data-fdgo="stars"><i class="ph ph-chart-bar"></i>${E(X('See the last 14 days','اعرض آخر ١٤ يومًا','Guyyoota 14 darban ilaali','Eeg 14-ka maalmood ee u dambeeyay'))}</button></div>`);
 wire(back)}

function streakInfo(back){
 const n=streak(),loc=L==='ar'?'ar':'en';let cells='';for(let i=13;i>=0;i--){const k=dk(i),c=counted(k);cells+=`<i class="${c?'c':''} ${i===0?'t':''}" title="${E(k)}"></i>`}
 const P=(t)=>`<p class="fd-p">${E(t)}</p>`;
 openSheet(`<div class="hd sub">${BACK(back)}<h1>${E(X('Days in a row','أيام متتالية','Guyyoota walitti aanan','Maalmo isku xiga'))}</h1>${XB}</div><div class="fd-sh">
 <div class="fd-hero"><div class="fd-med em"><b>${N(n)}</b></div><h2>${E(n===1?X('1 day in a row','يوم واحد','Guyyaa 1','1 maalin'):X(n+' days in a row',N(n)+' أيام متتالية','Guyyoota '+n+' walitti aanan',n+' maalmood oo isku xiga'))}</h2>
 <p>${E(X('How many days, one after another, you marked something. It is your own honest record.','عدد الأيام المتتالية التي سجّلت فيها شيئًا. سجلّك الصادق.','Guyyoota walitti aanan meeqa waan tokko mallatteessite. Galmee kee isa dhugaa ti.','Inta maalmood oo isku xiga ee aad wax calaamadeysay. Waa diiwaankaaga daacadda ah.'))}</p></div>
 <div class="fd-sec"><h3>${E(X('Last 14 days','آخر ١٤ يومًا','Guyyoota 14 darban','14-ka maalmood ee u dambeeyay'))}</h3><div class="fd-days">${cells}</div>
  <div class="fd-lg"><span><i></i>${E(X('Counted','حُسب','Lakkaa\'ame','La xisaabiyey'))}</span><span><i class="o"></i>${E(X('Nothing marked','لا تسجيل','Homtuu hin mallatteeffamne','Waxba lama calaamadeyn'))}</span><span><i class="t"></i>${E(X('Today, still open','اليوم، ما زال مفتوحًا',"Har'a, ammallee banaa",'Maanta, weli furan'))}</span></div></div>
 <div class="fd-sec"><h3>${E(X('What counts','ما الذي يُحسب','Maaltu lakkaa\'ama','Waxa la xisaabiyo'))}</h3>
  ${P(X('A day counts when you mark at least one salah (any mark, Excused too) or tick at least one Daily checklist item.','يُحسب اليوم إذا سجّلت صلاة واحدة على الأقل (بأي حالة، حتى بعذر) أو علّمت بندًا واحدًا على الأقل من قائمة اليوم.','Guyyaan ni lakkaa\'ama yoo xiqqaate salaata tokko mallatteessite (mallattoo kamiinuu, kan sababaas) ykn xiqqaate wanta tarree guyyaa tokko mallatteessite.','Maalintu waa la xisaabiyaa haddii aad calaamadayso ugu yaraan hal salaad (calaamad kasta, xitaa Cudurdaar) ama aad saxdo ugu yaraan hal shay oo liiska maalinlaha ah.'))}</div>
 <div class="fd-sec"><h3>${E(X('What keeps it going','ما الذي يحافظ عليه','Maaltu itti fufsiisa','Waxa sii wada'))}</h3>
  ${P(X('Do one of those every day. Today stays open until midnight, so the count never drops during the day.','افعل واحدًا منها كل يوم. يبقى اليوم مفتوحًا حتى منتصف الليل، فلا ينقص العدد أثناء النهار.','Guyyaa guyyaan isaan keessaa tokko hojjedhu. Har\'i hanga walakkaa halkanii banaa ta\'a, kanaaf lakkoofsi guyyaa keessa hin gadi bu\'u.','Samee mid ka mid ah maalin kasta. Maanta way furan tahay ilaa saqda dhexe, markaa tiradu ma dhacdo maalinta dhexdeeda.'))}</div>
 <div class="fd-sec"><h3>${E(X('What starts it again','ما الذي يعيده من البداية','Maaltu irra deebi\'ee jalqabsiisa','Waxa dib u bilaaba'))}</h3>
  ${P(X('A whole day with nothing marked. The next day you mark something, it starts again from 1.','يوم كامل بلا أي تسجيل. وفي اليوم الذي تسجّل فيه بعده، يبدأ من ١ من جديد.','Guyyaa guutuu homtuu osoo hin mallatteeffamin. Guyyaa itti aanu waan tokko yommuu mallatteessitu, 1 irraa irra deebi\'ee jalqaba.','Maalin dhan oo aan waxba la calaamadeyn. Maalinta xigta ee aad wax calaamadeyso, mar kale ayuu ka bilaabmaa 1.'))}</div>
 <div class="fd-sec"><h3>${E(X('Forgot to mark a day?','نسيت التسجيل يومًا؟','Guyyaa tokko mallatteessuu irraanfatte?','Ma ilowday inaad maalin calaamadeyso?'))}</h3>
  ${P(X('Open Salah this week and mark that day’s salah. If you really prayed, the days come back.','افتح «صلوات الأسبوع» وسجّل صلاة ذلك اليوم. إن كنت صلّيت فعلًا، تعود الأيام.','“Salaata torban kanaa” banii salaata guyyaa sanaa mallatteessi. Yoo dhugumaan salaatte, guyyoonni ni deebi\'u.','Fur “Salaadda toddobaadkan” oo calaamadee salaadda maalintaas. Haddii aad runtii tukatay, maalmuhu way soo noqdaan.'))}</div>
 <div class="fd-sec"><h3>${E(X('Excused days','أيام العذر','Guyyoota sababaa','Maalmaha cudurdaarka'))}</h3>
  ${P(X('Mark the salah as Excused. That day still counts, so your days in a row continue.','سجّل الصلاة «بعذر». يُحسب ذلك اليوم، فتستمر أيامك المتتالية.','Salaata “Dhimma qaba” jedhii mallatteessi. Guyyaan sun ni lakkaa\'ama, kanaaf guyyoonni kee walitti aanan itti fufu.','Salaadda u calaamadee “Cudurdaar”. Maalintaasi waa la xisaabiyaa, markaa maalmahaaga isku xiga way sii socdaan.'))}</div>
 ${HAD}
 <button class="fd-btn" data-fdother="stars"><i class="ph ph-info"></i>${E(X('How are stars earned?','كيف تُكسب النجوم؟','Urjiin akkamitti argama?','Sidee xiddigaha loo helaa?'))}</button></div>`);
 wire(back)}
window.FQINFO={stars:starsInfo,streak:streakInfo};

/* ---------- put an ⓘ where the numbers are ---------- */
const IB=(k,lab)=>`<button type="button" class="fd-ib" data-fdinfo="${k}" aria-label="${E(lab)}"><i class="ph ph-info"></i></button>`;
function addIcons(){const sh=document.getElementById('sh');
 // cup page (Home, tap the cup): spans = stars, days in a row, full cups in a row
 const ft=sh&&sh.querySelector('.cupft');if(ft&&!ft.querySelector('.fd-ib')){const sp=ft.children;
  if(sp[0])sp[0].querySelector('small').insertAdjacentHTML('beforeend',IB('stars',X('How stars are earned','كيف تُكسب النجوم','Urjiin akkamitti argama','Sida xiddigaha loo helo')));
  if(sp[1])sp[1].querySelector('small').insertAdjacentHTML('beforeend',IB('streak',X('What days in a row means','معنى أيام متتالية','Guyyoota walitti aanan jechuun','Macnaha maalmo isku xiga')))}
 // Stars page
 const sb=document.getElementById('stB');if(sb){const a=sb.querySelector('.sth small'),b=sb.querySelector('.stg>div small');
  if(a&&!a.querySelector('.fd-ib'))a.insertAdjacentHTML('beforeend',IB('stars',X('How stars are earned','كيف تُكسب النجوم','Urjiin akkamitti argama','Sida xiddigaha loo helo')));
  if(b&&!b.querySelector('.fd-ib'))b.insertAdjacentHTML('beforeend',IB('streak',X('What days in a row means','معنى أيام متتالية','Guyyoota walitti aanan jechuun','Macnaha maalmo isku xiga')))}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fdinfo]');if(!b)return;e.preventDefault();e.stopPropagation();
 const inCup=!!b.closest('.cupft');(b.dataset.fdinfo==='stars'?starsInfo:streakInfo)(inCup&&window.FQCUP)},true);
new MutationObserver(addIcons).observe(document.body,{childList:true,subtree:true});addIcons();


/* ---------- Daily checklist: tap the box to tick, tap the words to open it (same place as the small open button) ---------- */
function ciMarks(){document.querySelectorAll('#ci .cir2[data-ci]').forEach(b=>{const g=b.querySelector('.ci-go');if(!g){b.classList.remove('fd-op');return}b.classList.add('fd-op');
 const ck=b.querySelector('.ck3');if(ck){ck.setAttribute('role','checkbox');ck.setAttribute('aria-checked',b.classList.contains('on')?'true':'false')}})}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#ci .cir2.fd-op[data-ci]');if(!b||e.target.closest('.ci-go'))return;
 const r=b.getBoundingClientRect(),rtl=getComputedStyle(b).direction==='rtl',x=rtl?r.right-e.clientX:e.clientX-r.left;
 if(e.target.closest('.ck3')||x<58)return; // the tick box keeps ticking (a wide area, easy for everyone)
 const g=b.querySelector('.ci-go');if(!g)return;e.preventDefault();e.stopPropagation();g.click()},true);
new MutationObserver(ciMarks).observe(document.body,{childList:true,subtree:true});ciMarks();


/* ---------- the logo at the top: the same calligraphy as the Home Screen icon (was a plain green square) ---------- */
(function(){const ic=(/\/next\/v6\//.test(location.pathname)?'../../':'')+'icon-180.png';
 document.documentElement.style.setProperty('--fd-logo',`url("${ic}")`)})();




/* ---------- Today's cup: each line shows where its light came from; tap an item to open it and finish it ---------- */
function cupSrc(){const sh=document.getElementById('sh'),ls=sh&&sh.querySelector('.cupls');if(!ls||ls.dataset.fd)return;ls.dataset.fd='1';
 const dk0=dkey(NOW()),st=window.FQCUP&&FQCUP.stat?FQCUP.stat(dk0,true):{tT:0,hT:0},kinds=['sal','ci'];if(st.tT)kinds.push('td');if(st.hT)kinds.push('hb');
 const OK='<i class="ph-fill ph-check-circle fd-ok"></i>',NO='<i class="ph ph-circle fd-no"></i>',GO='<i class="ph ph-caret-right flip fd-gt"></i>';
 const it=(done,label,act,note)=>`<button type="button" class="fd-si ${done?'d':''}" data-fdsrc="${E(act)}">${done?OK:NO}<span>${E(label)}${note?`<small>${E(note)}</small>`:''}</span>${GO}</button>`;
 const sal=()=>{const day=S.salah[dk0]||{},W={on:X('On time','في وقتها','Yeroo isheetti','Waqtigeeda'),mid:X('Later in its time','متأخرة في وقتها','Booda yeroo ishee keessa','Goor dambe waqtigeeda'),late:X('Made up','قضاء','Qadaa','La qadeeyey'),exc:X('Excused','بعذر','Uzrii qaba','Cudurdaar')};
  return SAL.filter(z=>z[0]!=='sunrise').map(z=>{const v=day[z[0]];return it(v&&v!=='exc',T(z[1],z[2]),'sal:'+z[0],v?W[v]:X('Tap to mark','اضغط للتسجيل','Mallatteessuuf tuqi','Taabo si aad u calaamadiso'))}).join('')};
 const ci=()=>{const o=(S.ci||{})[dk0]||{};return CI.map(c=>it(!!o[c[0]],c[1],'ci:'+c[0])).join('')};
 const td=()=>{const ids=(S.cupT||{})[dk0]||[],done=(S.done||[]).filter(t=>ids.includes(t.id)&&S.starLog['task-'+t.id]).slice(0,3),open=(S.tasks||[]).slice(0,Math.max(0,3-done.length));
  return done.map(t=>it(true,t.t||t.text||'','todo')).join('')+open.map(t=>it(false,t.t||t.text||'','todo')).join('')};
 const hb=()=>{const h=(S.tl||{}).habits||{},d=(h.d||{})[dk0]||{};return (h.items||[]).filter(x=>x&&x.id!=null).map(x=>{const v=d[x.id];return it(x.k==='stop'?v==='k':v===true,x.t||x.name||'','habits')}).join('')};
 const F={sal,ci,td,hb};
 ls.querySelectorAll('.cupln').forEach((row,i)=>{const k=kinds[i];if(!k)return;row.classList.add('fd-cr');row.setAttribute('role','button');row.setAttribute('tabindex','0');row.setAttribute('aria-expanded','false');
  row.insertAdjacentHTML('beforeend','<i class="ph ph-caret-down fd-cv" aria-hidden="true"></i>');
  const box=document.createElement('div');box.className='fd-sl';box.hidden=true;box.innerHTML=F[k]();row.after(box);
  row.onclick=()=>{const o=box.hidden;box.hidden=!o;row.setAttribute('aria-expanded',String(o));row.classList.toggle('open',o);try{vib&&vib(6)}catch(e){}}})}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fdsrc]');if(!b)return;e.preventDefault();e.stopPropagation();const [k,v]=b.dataset.fdsrc.split(':');
 const run={sal:()=>salSheet(v),ci:()=>{closeSheet();const A={kursi:()=>(typeof ZK==='object'&&ZK.kursi)?zOpen('kursi'):qOpen('2:255'),morning:()=>zOpen('morning'),evening:()=>zOpen('evening'),sleep:()=>zOpen('sleep')};if(A[v])A[v]();else go('guide')},
  todo:()=>{closeSheet();go('todo')},habits:()=>{closeSheet();openTool('habits')}};
 try{run[k]()}catch(err){console.warn(err)}},true);
new MutationObserver(cupSrc).observe(document.body,{childList:true,subtree:true});

/* the header pill: say both numbers clearly to screen readers */
function pillLabel(){const p=document.getElementById('hStars');if(p)p.setAttribute('aria-label',X(`${S.stars||0} stars, ${streak()} days in a row. Tap for details`,`${N(S.stars||0)} نجمة، ${N(streak())} أيام متتالية. اضغط للتفاصيل`))}

/* ---------- Home arrives softly, once per visit ---------- */
let first=true;
if(typeof R==='object'&&R.home){const _h=R.home;R.home=function(){const r=_h.apply(this,arguments);try{pillLabel();if(first&&!RM){first=false;document.documentElement.classList.add('fd-in');setTimeout(()=>document.documentElement.classList.remove('fd-in'),1100)}}catch(e){}return r}}
try{if(typeof renderHero==='function'&&document.getElementById('s-home').classList.contains('on'))renderHero()}catch(e){}
})();
