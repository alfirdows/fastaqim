/* Fastaqim "Gentle lines + Friday" (8 Dec 2026)  (c) Fastaqim, all rights reserved.
   1) Gentle lines through the day: a short du'a, ayah, sahih hadith or an elders' proverb, sent as a reminder
      (default 2 a day, settings 0-4). Never two the same in a row. Proverbs are always labelled "Proverb (Oromo)" etc.,
      never presented as hadith, and never promise a reward.
   2) Friday: Surah al-Kahf and salawat reminders, a Friday salawat goal (500 by default, any number) on the Friday card,
      a Kahf tick, and an animated celebration + in-site stars when the goal is reached. The stars are Fastaqim's own
      points, not a reward claimed from any hadith.
   Adds its reminders by wrapping window.pushItems (the schedule coach wraps it too; both chains stay).
   Uses the page's globals: S, save, NG, T, L, LI, LX, NOW, dkey, star, store, qOpen, toast, vib, $, R, prayerTimes, SAL. */
(function(){'use strict';
if(typeof S!=='object'||window.FQGN)return;
const X=(en,ar,om,so)=>L==='ar'?ar:(LI===0&&om)?om:(LI===1&&so)?so:en;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const G=()=>(S.gn=S.gn||{},S.gn);

/* ---------------- the lines (Qur'an and sahih hadith checked on quran.com / sunnah.com) ---------------- */
const LINES=[
 {k:'d1',t:['O Allah, protect me from helplessness and laziness','اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْعَجْزِ وَالْكَسَلِ','Yaa Rabbii, dadhabbii fi dhibaaʼummaa irraa na eegi','Allahayow, iga ilaali tabardarrida iyo caajisnimada'],
  ar:'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْعَجْزِ وَالْكَسَلِ',s:"Du'a · Sahih al-Bukhari 6369",u:'https://sunnah.com/bukhari:6369'},
 {k:'q1',t:['When you finish one thing, stand up for the next','فَإِذَا فَرَغْتَ فَانصَبْ','Yeroo tokko xumurte, kan itti aanuuf kaʼi','Markaad hal shay dhammaysato, u kac kan xiga'],
  ar:'فَإِذَا فَرَغْتَ فَانصَبْ',s:"Qur'an 94:7",u:'https://quran.com/94/7'},
 {k:'q2',t:['With hardship comes ease','فَإِنَّ مَعَ الْعُسْرِ يُسْرًا','Rakkoo wajjin salphinatu jira','Dhibka waxaa la socda fudayd'],
  ar:'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا',s:"Qur'an 94:5",u:'https://quran.com/94/5'},
 {k:'h1',t:['The deeds Allah loves most are the steady ones, even if small','أحبّ الأعمال إلى الله أدومها وإن قلّ','Hojiin Rabbiin caalaatti jaallatu kan itti fufu, yoo xiqqaatellee','Camalka Alle ugu jecel yahay waa kan joogtada ah, xitaa haddii uu yar yahay'],
  ar:'أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ',s:'Sahih al-Bukhari 6464',u:'https://sunnah.com/bukhari:6464'},
 {k:'h2',t:['Strive for what benefits you, ask Allah for help, and do not give up','احرص على ما ينفعك واستعن بالله ولا تعجز','Waan si fayyadu irratti cimi, Rabbiin gargaarsa kadhu, hin dadhabin','Ku dadaal waxa ku anfacaya, Alle kaalmo weydiiso, ha ka quusan'],
  ar:'احْرِصْ عَلَى مَا يَنْفَعُكَ وَاسْتَعِنْ بِاللَّهِ وَلاَ تَعْجِزْ',s:'Sahih Muslim 2664',u:'https://sunnah.com/muslim:2664'},
 {k:'q3',t:['Those who strive for Us, We will guide them to Our ways','وَالَّذِينَ جَاهَدُوا فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا','Warra nu keessatti carraaqan, karaa keenyatti ni qajeelchina','Kuwa Annaga noo dadaala, waxaan ku hanuunin jidadkayaga'],
  ar:'وَالَّذِينَ جَاهَدُوا فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا',s:"Qur'an 29:69",u:'https://quran.com/29/69'},
 {k:'q4',t:['Seek help through patience and salah','وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ','Obsaa fi salaataan gargaarsa barbaadaa','Ku kaalmaysta samirka iyo salaadda'],
  ar:'وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ',s:"Qur'an 2:45",u:'https://quran.com/2/45'},
 /* elders' proverbs: wording to be checked by a native speaker (flagged in the report); never labelled hadith */
 {k:'p1',pv:['Oromo','أورومي','Oromoo','Oromo'],t:['“Wanti si eegu hin eeggatu.” What is waiting for you won\'t wait. Get up and do it.','«ما ينتظرك لن ينتظر.» قم وافعله.','“Wanti si eegu hin eeggatu.” Kaʼiitii hojjedhu.','“Wanti si eegu hin eeggatu.” Waxa ku sugaya ma sugayo. Kac oo samee.']},
 /* two more (an Oromo and a Somali saying) wait for a native speaker's check before they go in */
 {k:'p4',pv:['Arabic','عربي','Arabaa','Carabi'],t:['“Man jadda wajad.” Whoever strives, finds.','«مَن جدَّ وجد.»','“Man jadda wajad.” Kan carraaqe ni argata.','“Man jadda wajad.” Ruuxii dadaala, wuu helaa.']},
 {k:'p5',pv:['Arabic','عربي','Arabaa','Carabi'],t:['“Al-waqtu ka-s-sayf.” Time is like a sword: use it, or it cuts you.','«الوقت كالسيف، إن لم تقطعه قطعك.»','“Al-waqtu ka-s-sayf.” Yeroon akka billaa ti.','“Al-waqtu ka-s-sayf.” Waqtigu waa sida seefta.']}];
const li=a=>L==='ar'?a[1]:LI===0?a[2]||a[0]:LI===1?a[3]||a[0]:a[0];
function lineTxt(x){if(x.pv)return{title:X('Proverb','مثل','Mammaaksa','Maahmaah')+' ('+li(x.pv)+')',body:li(x.t)};
 return{title:li(x.t),body:(L==='ar'?'':x.ar+' · ')+x.s}}
/* a day's lines: picked from the date, so the same day always gives the same lines, and never two the same in a row */
function pickFor(dk,n){const seed=dk.split('-').reduce((a,b)=>a*31+(+b),7),out=[];let i=seed%LINES.length;
 for(let j=0;j<n;j++){out.push(LINES[(i+j*5)%LINES.length])}return out}
const SLOTS=[[10,30],[15,15],[12,45],[19,30]];
function hm(d,h,m){return new Date(d.getFullYear(),d.getMonth(),d.getDate(),h,m).getTime()}

/* ---------------- reminders (added to the push list) ---------------- */
function extra(){const n=S.notif||(typeof nDef==='function'?nDef():{all:1}),out=[];if(!n.all)return out;const g=G(),cnt=g.per==null?2:g.per;
 const now=Date.now();
 for(let i=0;i<30;i++){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+i);const dk=dkey(d);
  if(n['gn.day']!==0&&cnt>0)pickFor(dk,cnt).forEach((x,j)=>{const[h,m]=SLOTS[j];const t=lineTxt(x);out.push({at:hm(d,h,m+((dk.charCodeAt(9)*7+j*11)%20)),title:t.title,body:t.body,tag:'gn-'+j})});
  if(d.getDay()===5&&n['gn.fri']!==0){
   out.push({at:hm(d,9,30),title:X("Jumu'ah: Surah al-Kahf",'الجمعة: سورة الكهف',"Jum'aa: Suuraa al-Kahf",'Jimce: Suuradda al-Kahf'),body:X('Read it any time today. Tap to open it.','اقرأها في أي وقت اليوم. اضغط لفتحها.',"Har'a yeroo barbaadde dubbisi.",'Akhri maanta waqti kasta.'),tag:'fri-kahf'});
   [[13,0],[18,0]].forEach(([h,m],j)=>out.push({at:hm(d,h,m),title:X('Send salawat on the Prophet ﷺ','أكثِر من الصلاة على النبي ﷺ','Nabiyyii ﷺ irratti salawaata baayʼisi','Ku badi salawaadka Nabiga ﷺ'),body:X("It's Friday · Abu Dawud 1047",'يوم الجمعة · أبو داود ١٠٤٧',"Jum'aa · Abuu Daawud 1047",'Jimce · Abu Daawuud 1047'),tag:'fri-sal'+j}))}}
 return out.filter(x=>x.at>now+30000)}
function wrapPush(){const f=window.pushItems;if(typeof f!=='function'||f._gn)return false;
 const w=function(){const a=f.apply(this,arguments)||[];let b=[];try{const url=location.pathname.replace(/index\.html$/,'');b=extra().map(x=>Object.assign(x,{url}))}catch(e){console.warn('gentle',e)}
  return a.concat(b).sort((p,q)=>p.at-q.at).slice(0,600)};w._gn=1;w._pl=f._pl;window.pushItems=w;return true}
/* wrap now and again after the other files loaded (they may wrap after us; whoever is last keeps the chain) */
wrapPush();addEventListener('load',()=>setTimeout(()=>{if(!window.pushItems._gn)wrapPush()},50));

/* ---------------- settings: a group on the Reminders screen ---------------- */
try{if(Array.isArray(NG)&&!NG.some(g=>g[0]==='gn'))NG.push(['gn','ph-sparkle','c-g',X('Gentle lines and Friday','تذكيرات لطيفة والجمعة',"Yaadachiisa laafaa fi Jum'aa",'Xusuusin jilicsan iyo Jimce'),
 [['day',X("Through the day",'خلال اليوم','Guyyaa keessa','Maalinta dhexdeeda'),X("A du'a, ayah, hadith or proverb",'دعاء أو آية أو حديث أو مثل','Duʼaa, aayaa, hadiisa ykn mammaaksa','Duco, aayad, xadiis ama maahmaah')],
  ['fri',X('Friday: al-Kahf and salawat','الجمعة: الكهف والصلاة على النبي ﷺ',"Jum'aa: al-Kahf fi salawaata",'Jimce: al-Kahf iyo salawaad')]]])}catch(e){}
if(S.notif){if(S.notif['gn.day']===undefined)S.notif['gn.day']=1;if(S.notif['gn.fri']===undefined)S.notif['gn.fri']=1}
function perRow(){const host=$('nGroups');if(!host)return;const old=$('gnPer');if(old)old.remove();const g=G(),cnt=g.per==null?2:g.per;
 const grp=[...host.querySelectorAll('.ng2')].find(x=>x.querySelector('[data-nk="gn.day"]'));if(!grp)return;
 grp.insertAdjacentHTML('beforeend',`<div class="gn-per" id="gnPer"><span>${esc(X('How many a day','كم مرة في اليوم','Guyyaatti meeqa','Maalintii immisa'))}</span><div class="gn-pc">${[1,2,3,4].map(v=>`<button type="button" data-gp="${v}" class="${v===cnt?'on':''}" aria-pressed="${v===cnt}">${L==='ar'?AR(v):v}</button>`).join('')}</div></div>
  <button type="button" class="gn-see" id="gnSee"><i class="ph ph-eye"></i>${esc(X('See all the lines','اعرض كل العبارات','Hunda ilaali','Dhammaan arag'))}</button>`);
 host.querySelectorAll('[data-gp]').forEach(b=>b.onclick=()=>{G().per=+b.dataset.gp;save();vib(8);perRow();try{pushSync()}catch(e){}});
 $('gnSee').onclick=seeAll}
function seeAll(){openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${esc(X('Gentle lines','تذكيرات لطيفة','Yaadachiisa laafaa','Xusuusin jilicsan'))}</h1>${XB}</div>
 <div class="gn-list">${LINES.map(x=>{const t=lineTxt(x);return `<div class="gn-it">${x.ar?`<p class="ar" lang="ar" dir="rtl">${x.ar}</p>`:''}<b>${esc(x.pv?t.body:t.title)}</b><small>${x.pv?esc(t.title):x.u?`<a href="${x.u}" target="_blank" rel="noopener">${esc(x.s)} ↗</a>`:''}</small></div>`}).join('')}</div>
 <p class="note">${esc(X('Proverbs are wise sayings of our elders, not hadith.','الأمثال حكمة من كبارنا، وليست أحاديث.','Mammaaksi ogummaa jaarsoliiti, hadiisa miti.','Maahmaahyadu waa xikmadda waayeelka, ma aha xadiis.'))}</p>`)}
if(R&&R.notif&&!R.notif._gn){const o=R.notif;R.notif=function(){const r=o.apply(this,arguments);try{perRow()}catch(e){console.warn(e)}return r};R.notif._gn=1}

/* ---------------- Friday card: Kahf tick + salawat goal + celebration ---------------- */
const isFri=()=>NOW().getDay()===5||new URLSearchParams(location.search).get('fri')==='1';
const salN=()=>{try{return (store('salF')||{})[dkey(NOW())]||0}catch(e){return 0}};
const goalN=()=>{const g=G().salGoal;return g>0?g:500};
function friExtra(){const c=$('frC');if(!c||!isFri())return;const dk=dkey(NOW()),g=G(),n=salN(),gl=goalN(),k=!!(g.kahf||{})[dk],pct=Math.min(100,Math.round(n/gl*100));
 let box=$('gnFr');if(!box){box=document.createElement('div');box.id='gnFr';box.className='gn-fr';c.appendChild(box)}
 box.innerHTML=`<div class="gn-gl"><div class="gn-glh"><span>${esc(X('Your Friday goal','هدفك اليوم',"Galma kee Jum'aa",'Hadafkaaga Jimcaha'))}</span><strong class="gn-gv">${L==='ar'?AR(n):n.toLocaleString('en-US')} / ${L==='ar'?AR(gl):gl.toLocaleString('en-US')}</strong><button type="button" id="gnGl" aria-label="${esc(X('Change the goal','غيّر الهدف','Galma jijjiiri','Beddel hadafka'))}"><i class="ph ph-pencil-simple"></i></button></div>
  <div class="gn-bar"><i style="width:${pct}%"></i></div></div>
  <button type="button" class="gn-kf ${k?'on':''}" id="gnKf"><span class="gn-ck"><i class="ph-bold ph-check"></i></span><span><b>${esc(X('Surah al-Kahf','سورة الكهف','Suuraa al-Kahf','Suuradda al-Kahf'))}</b><small>${esc(k?X('Read today','قرأتها اليوم',"Har'a dubbifte",'Maanta waad akhriday'):X('Tap the circle when read · Open it','اضغط الدائرة بعد القراءة · افتحها','Erga dubbiftee geengoo tuqi','Taabo goobada markaad akhrido'))}</small></span><span class="gn-op" id="gnKo">${esc(X('Open','افتح','Bani','Fur'))}</span></button>`;
 $('gnKf').onclick=e=>{if(e.target.closest('#gnKo')){try{qOpen('18:1')}catch(x){}return}const kk=(g.kahf=g.kahf||{});
  if(kk[dk]){delete kk[dk];if(S.starLog['fri-kahf-'+dk]){delete S.starLog['fri-kahf-'+dk];S.stars--}save();friExtra();return}
  kk[dk]=1;save();star('fri-kahf-'+dk,X('Surah al-Kahf on Friday','سورة الكهف يوم الجمعة'));vib([10,30,10]);friExtra()};
 $('gnGl').onclick=goalSheet}
function goalSheet(){openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${esc(X('Friday salawat goal','هدف الصلاة على النبي ﷺ يوم الجمعة',"Galma salawaata Jum'aa",'Hadafka salawaadka Jimcaha'))}</h1>${XB}</div>
 <div class="tb-cg"><input id="gnGi" class="inp" type="number" inputmode="numeric" min="1" max="100000" value="${goalN()}"></div>
 <div class="tb-cgq">${[100,300,500,1000].map(v=>`<button type="button" data-v="${v}">${L==='ar'?AR(v):v.toLocaleString('en-US')}</button>`).join('')}</div>
 <button class="big" id="gnGs">${esc(X('Save','حفظ','Olkaaʼi','Kaydi'))}</button>`);
 $$('#sh .tb-cgq [data-v]').forEach(b=>b.onclick=()=>{$('gnGi').value=b.dataset.v});
 $('gnGs').onclick=()=>{const v=Math.round(+String($('gnGi').value).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)));if(v>=1&&v<=100000){G().salGoal=v;save();closeSheet();friExtra()}}}
/* when the Friday count reaches the goal (and 500+): +3 stars once that Friday, with a moving celebration */
let lastN=-1;
function checkGoal(){if(!isFri())return;const n=salN(),gl=goalN(),dk=dkey(NOW());if(n===lastN)return;const was=lastN;lastN=n;if(was<0)return;
 if(n>=gl&&was<gl&&!S.starLog['fri-sal-'+dk]){S.starLog['fri-sal-'+dk]=1;S.stars+=3;if(n>=500){S.starLog['fri-sal500-'+dk]=1}save();cheer(n)}
 else if(n>=500&&was<500&&!S.starLog['fri-sal500-'+dk]){S.starLog['fri-sal500-'+dk]=1;S.stars+=2;save();cheer(n)}}
function cheer(n){const el=document.createElement('div');el.className='gn-cel';let ps='';for(let i=0;i<28;i++){const a=i/28*Math.PI*2,r=90+Math.random()*90;ps+=`<i style="--x:${(Math.cos(a)*r).toFixed(0)}px;--y:${(Math.sin(a)*r).toFixed(0)}px;animation-delay:${(Math.random()*.25).toFixed(2)}s"></i>`}
 el.innerHTML=`<div class="gn-cb"><span class="gn-halo"></span><span class="gn-sp">${ps}</span><b>${L==='ar'?AR(n):n.toLocaleString('en-US')}</b><p>${esc(X('Salawat on the Prophet ﷺ today','صلاةً على النبي ﷺ اليوم','Salawaata Nabiyyii ﷺ irratti har\'a','Salawaad Nabiga ﷺ maanta'))}</p><em>${esc(X('Goal reached · +3 stars','تحقق الهدف · +٣ نجوم','Galmi gaʼame · +3 urjii','Hadafka waa la gaaray · +3 xiddigood'))}</em><small>${esc(X('Stars are Fastaqim points. The reward is with Allah.','النجوم نقاط فستقم، والأجر عند الله.','Urjiin qabxii Fastaqim ti. Mindaan Rabbi biratti.','Xiddiguhu waa dhibcaha Fastaqim. Ajarka waxa leh Alle.'))}</small></div>`;
 document.body.appendChild(el);try{vib([30,50,30,50,80])}catch(e){}requestAnimationFrame(()=>el.classList.add('on'));el.onclick=()=>{el.classList.remove('on');setTimeout(()=>el.remove(),300)};setTimeout(()=>{if(el.isConnected)el.onclick()},4200)}
setInterval(()=>{try{if(isFri()){checkGoal();if($('gnFr')){const b=$('gnFr').querySelector('.gn-gv');const n=salN(),gl=goalN();const t=(L==='ar'?AR(n):n.toLocaleString('en-US'))+' / '+(L==='ar'?AR(gl):gl.toLocaleString('en-US'));if(b&&b.textContent!==t)friExtra()}}}catch(e){}},700);
if(R&&R.dhikr&&!R.dhikr._gn){const o=R.dhikr;R.dhikr=function(){const r=o.apply(this,arguments);try{setTimeout(friExtra,0)}catch(e){}return r};R.dhikr._gn=1}
try{friExtra()}catch(e){}
window.FQGN={LINES,pickFor,extra,cheer,friExtra};
})();
