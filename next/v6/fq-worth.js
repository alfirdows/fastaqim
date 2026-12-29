/* Fastaqim "Worth it" (2 Dec 2026)  (c) Fastaqim, all rights reserved.
   Makes each daily task feel worth it by showing its real reward, from sahih or hasan hadith only:
   - BEFORE: under each Daily checklist item, one short gold line with the reward and how long it takes.
   - AT THE MOMENT OF DOING IT: a big animated reward moment (light gate, gold dust, words appear one by one,
     the hadith in Arabic, the source with its sunnah.com link, a strong haptic).
   Fires when an item really turns on by the person's own tap (checklist, after-salah Ayat al-Kursi, salah marks,
   finishing a reader). Never on undo, never on data loaded from the cloud. Never invents or enlarges a reward.
   Uses the page's globals: S, save, dkey, NOW, SAL, $, $$, T, L, LI, vib, go.
   No images of beings, no music. */
(function(){'use strict';
if(typeof S!=='object'||window.FQWZ)return;
const X=(en,ar,om,so)=>L==='ar'?ar:(LI===0&&om)?om:(LI===1&&so)?so:en;
const SN=r=>'https://sunnah.com/'+r;
/* ---- the rewards (all checked on sunnah.com, 2 Dec 2026) ---- */
const RW={
 kursi:{h:['Nothing between you and Jannah but death','لا يمنعك من دخول الجنة إلا الموت','Ati fi Jannata gidduu duʼa malee homtuu hin jiru','Adiga iyo Jannada waxba idinma kala qabtaan geerida mooyee'],
  t:['Only death between you and Jannah','لا يحول بينك وبين الجنة إلا الموت','Duʼa qofatu si fi Jannata gidduu jira','Geerida oo keliya ayaa kaa xigta Jannada'],min:[ '40 sec','٤٠ ثانية','sekondii 40','40 ilbiriqsi'],
  ar:'مَنْ قَرَأَ آيَةَ الْكُرْسِيِّ دُبُرَ كُلِّ صَلَاةٍ مَكْتُوبَةٍ لَمْ يَمْنَعْهُ مِنْ دُخُولِ الْجَنَّةِ إِلَّا الْمَوْتُ',
  en:'Whoever recites Ayat al-Kursi after every obligatory salah, nothing prevents him from entering Jannah except death.',
  s:["an-Nasa'i, as-Sunan al-Kubra 9848 · sahih (al-Albani, as-Silsila as-Sahiha 972)",'النسائي، السنن الكبرى ٩٨٤٨ · صحيح (الألباني، السلسلة الصحيحة ٩٧٢)'],u:SN('virtues:13')},
 morning:{h:['Protected from sudden harm until evening','في حفظٍ من فجأة البلاء حتى تُمسي','Hamma galgalaatti balaa tasaa irraa eegamta','Waxaa lagaa ilaaliyaa belaayo kedis ah ilaa fiidka'],
  t:['Protection for your day','حفظٌ ليومك','Eegumsa guyyaa keetiif','Ilaalinta maalintaada'],min:['5 min','٥ دقائق','daqiiqaa 5','5 daqiiqo'],
  ar:'مَنْ قَالَهَا حِينَ يُصْبِحُ ثَلاَثَ مَرَّاتٍ لَمْ تُصِبْهُ فَجْأَةُ بَلاَءٍ حَتَّى يُمْسِيَ',
  en:'Bismillah alladhi la yadurru (in your morning adhkar): whoever says it three times in the morning will not be struck by a sudden affliction until the evening.',
  s:['Sunan Abi Dawud 5088 · sahih (al-Albani)','سنن أبي داود ٥٠٨٨ · صحيح (الألباني)'],u:SN('abudawud:5088')},
 evening:{h:['Protected from sudden harm until morning','في حفظٍ من فجأة البلاء حتى تُصبح','Hamma ganamaatti balaa tasaa irraa eegamta','Waxaa lagaa ilaaliyaa belaayo kedis ah ilaa subaxa'],
  t:['Protection for your night','حفظٌ لليلتك','Eegumsa halkan keetiif','Ilaalinta habeenkaaga'],min:['5 min','٥ دقائق','daqiiqaa 5','5 daqiiqo'],
  ar:'مَنْ قَالَ بِسْمِ اللَّهِ الَّذِي لاَ يَضُرُّ مَعَ اسْمِهِ شَىْءٌ فِي الأَرْضِ وَلاَ فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ ثَلاَثَ مَرَّاتٍ لَمْ تُصِبْهُ فَجْأَةُ بَلاَءٍ حَتَّى يُصْبِحَ',
  en:'Bismillah alladhi la yadurru (in your evening adhkar): whoever says it three times will not be struck by a sudden affliction until the morning.',
  s:['Sunan Abi Dawud 5088 · sahih (al-Albani)','سنن أبي داود ٥٠٨٨ · صحيح (الألباني)'],u:SN('abudawud:5088')},
 sleep:{h:['Guarded by Allah all night','في حفظ الله حتى تصبح','Halkan guutuu Rabbiin si eega','Allaah ayaa ku ilaalinaya habeenka oo dhan'],
  t:['A guardian from Allah until morning','حافظ من الله حتى تصبح','Eegduun Rabbii hanga ganamaatti','Ilaaliye xagga Allaah ah ilaa subaxa'],min:['3 min','٣ دقائق','daqiiqaa 3','3 daqiiqo'],
  ar:'إِذَا أَوَيْتَ إِلَى فِرَاشِكَ فَاقْرَأْ آيَةَ الْكُرْسِيِّ، لَنْ يَزَالَ عَلَيْكَ مِنَ اللَّهِ حَافِظٌ، وَلَا يَقْرَبُكَ شَيْطَانٌ حَتَّى تُصْبِحَ',
  en:'When you go to bed, recite Ayat al-Kursi: a guardian from Allah stays with you, and no devil comes near you until morning.',
  s:['Sahih al-Bukhari 2311','صحيح البخاري ٢٣١١'],u:SN('bukhari:2311')},
 duha:{h:['Charity for every joint of your body','صدقة عن كل مفصل في جسدك','Sadaqaa buusaa qaama kee hundaaf','Sadaqo xubin kasta oo jirkaaga ah'],
  t:['Pays the charity of every joint','تجزئ عن صدقة كل مفصل','Sadaqaa buusaa hundaa siif kaffala','Waxay kaa bixisaa sadaqada xubin kasta'],min:['3 min','٣ دقائق','daqiiqaa 3','3 daqiiqo'],
  ar:'يُصْبِحُ عَلَى كُلِّ سُلَامَى مِنْ أَحَدِكُمْ صَدَقَةٌ ... وَيُجْزِئُ مِنْ ذَلِكَ رَكْعَتَانِ يَرْكَعُهُمَا مِنَ الضُّحَى',
  en:'Every morning, charity is due for each joint of your body, and two rak\'ahs of Duha are enough for all of it.',
  s:['Sahih Muslim 720','صحيح مسلم ٧٢٠'],u:SN('muslim:720')},
 witr:{h:['Allah is Witr and loves the witr','إن الله وتر يحب الوتر','Rabbiin Witri, witrii jaallata','Allaah waa Witr, wuxuuna jecel yahay witriga'],
  t:['A prayer Allah loves','صلاة يحبها الله','Salaata Rabbiin jaallatu','Salaad Allaah jecel yahay'],min:['2 min','دقيقتان','daqiiqaa 2','2 daqiiqo'],
  ar:'إِنَّ اللَّهَ وِتْرٌ يُحِبُّ الْوِتْرَ، فَأَوْتِرُوا يَا أَهْلَ الْقُرْآنِ',
  en:'Allah is Witr (One) and loves the witr, so pray witr, O people of the Qur\'an.',
  s:['Sunan Abi Dawud 1416 · sahih (al-Albani)','سنن أبي داود ١٤١٦ · صحيح (الألباني)'],u:SN('abudawud:1416')},
 /* salah marks */
 s_fajr:{h:["Under Allah's protection",'في ذمّة الله','Eegumsa Rabbii jala jirta','Waxaad ku jirtaa magangalyada Allaah'],
  ar:'مَنْ صَلَّى الصُّبْحَ فَهُوَ فِي ذِمَّةِ اللَّهِ',en:'Whoever prays Fajr is under the protection of Allah.',s:['Sahih Muslim 657','صحيح مسلم ٦٥٧'],u:SN('muslim:657')},
 s_asr:{h:['Fajr and Asr: a promise of Jannah','الفجر والعصر: وعدٌ بالجنة','Fajrii fi Asrii: abdii Jannataa','Fajar iyo Casar: ballan Jannada ah'],
  ar:'مَنْ صَلَّى الْبَرْدَيْنِ دَخَلَ الْجَنَّةَ',en:'Whoever prays the two cool prayers (Fajr and Asr) will enter Jannah.',s:['Sahih al-Bukhari 574','صحيح البخاري ٥٧٤'],u:SN('bukhari:574')},
 s_on:{h:['The deed Allah loves most','أحبّ العمل إلى الله','Hojii Rabbiin caalaatti jaallatu','Camalka Allaah ugu jecel yahay'],
  ar:'الصَّلَاةُ عَلَى وَقْتِهَا',en:'Asked which deed Allah loves most, the Prophet ﷺ said: salah at its time.',s:['Sahih al-Bukhari 527','صحيح البخاري ٥٢٧'],u:SN('bukhari:527')},
 s_any:{h:['Sins washed away, like a river','تُمحى الخطايا كالنهر','Badiiwwan akka lageen dhiqaman','Dembiyada ayaa la maydhaa sida webi'],
  ar:'فَذَلِكَ مِثْلُ الصَّلَوَاتِ الْخَمْسِ، يَمْحُو اللَّهُ بِهِ الْخَطَايَا',en:'Like bathing in a river at your door five times a day: no dirt is left. So are the five prayers; Allah wipes away sins with them.',s:['Sahih al-Bukhari 528','صحيح البخاري ٥٢٨'],u:SN('bukhari:528')}
};
const pick=a=>X(a[0],a[1],a[2],a[3]);
/* ---- BEFORE: one gold line under each checklist item ---- */
function hook(root){if(!root)return;root.querySelectorAll('[data-ci],[data-dci]').forEach(b=>{const k=b.dataset.ci||b.dataset.dci,r=RW[k];if(!r||b.querySelector('.wz-t'))return;
 const lab=[...b.children].find(e=>e.tagName==='SPAN'&&!e.className&&e.textContent.trim())||b.querySelector('.tx,.dp-l,b');if(!lab)return;
 lab.classList.add('wz-l');const t=document.createElement('small');t.className='wz-t';t.innerHTML='<i class="ph-fill ph-sparkle" aria-hidden="true"></i>'+pick(r.t)+(r.min?' · '+pick(r.min):'');lab.appendChild(t)})}
/* ---- AT THE MOMENT: the reward ---- */
let busy=false;const Q=[];
function blocked(){const c=document.getElementById('cel'),cc=document.getElementById('cupCel'),sh=document.getElementById('sh');return (c&&c.classList.contains('on'))||(cc&&cc.offsetParent!==null)||(sh&&sh.classList.contains('on')&&sh.classList.contains('fqk-on'))}
/* automated tests of other features turn it off (navigator.webdriver); its own test turns it on with ?wz=1 */
const OFF=()=>navigator.webdriver&&!/[?&]wz=1/.test(location.search);
function show(key,extra){if(OFF())return;Q.push([key,extra]);if(!busy)next()}
function next(){const it=Q.shift();if(!it){busy=false;return}busy=true;let tries=0;
 const go2=()=>{if(blocked()&&tries++<60){setTimeout(go2,350);return}draw(it[0],it[1])};setTimeout(go2,420)}
function draw(key,extra){const r=RW[key];if(!r){next();return}
 let el=document.getElementById('wz');if(el)el.remove();el=document.createElement('div');el.id='wz';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
 const words=pick(r.h).split(' ');let dust='';for(let i=0;i<26;i++){const x=(Math.random()*2-1)*150,d=(.2+Math.random()*1.2).toFixed(2),s=(2+Math.random()*4).toFixed(1);dust+=`<i style="--x:${x.toFixed(0)}px;--d:${d}s;--s:${s}px;--h:${(120+Math.random()*160).toFixed(0)}px"></i>`}
 el.innerHTML=`<div class="wz-c">
  <div class="wz-art" aria-hidden="true"><span class="wz-rays"></span><span class="wz-glow"></span>
   <svg viewBox="0 0 160 190"><defs><linearGradient id="wzG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3e2b3"/><stop offset=".5" stop-color="#c9a35c"/><stop offset="1" stop-color="#8f6d33"/></linearGradient>
   <radialGradient id="wzL" cx=".5" cy=".75" r=".8"><stop offset="0" stop-color="#fffdf5"/><stop offset=".55" stop-color="#fbefcf"/><stop offset="1" stop-color="#f3dfaa" stop-opacity=".0"/></radialGradient></defs>
   <path class="wz-in" d="M30 182V86a50 50 0 0 1 100 0v96Z" fill="url(#wzL)"/>
   <path class="wz-door l" d="M33 180V87a47 47 0 0 1 47-47v140Z"/><path class="wz-door r" d="M127 180V87a47 47 0 0 0-47-47v140Z"/>
   <path class="wz-arch" d="M22 184V84a58 58 0 0 1 116 0v100" fill="none" stroke="url(#wzG)" stroke-width="5" stroke-linecap="round"/>
   <path class="wz-arch2" d="M10 184V82a70 70 0 0 1 140 0v102" fill="none" stroke="url(#wzG)" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>
   <path class="wz-step" d="M4 184h152" stroke="url(#wzG)" stroke-width="3" stroke-linecap="round"/></svg>
   <span class="wz-dust">${dust}</span></div>
  <small class="wz-e">${X('Your reward','أجرك','Mindaan kee','Abaalgudkaaga')}${extra?' · '+extra:''}</small>
  <h2 class="wz-h">${words.map((w,i)=>`<span style="--i:${i}">${w}</span>`).join(' ')}</h2>
  <p class="wz-ar" lang="ar" dir="rtl">${r.ar}</p>
  ${L==='ar'?'':`<p class="wz-en">${r.en}</p>`}
  <a class="wz-s" href="${r.u}" target="_blank" rel="noopener">${T(r.s[0],r.s[1])} ↗</a>
  <button class="wz-ok" type="button">${X('Alhamdulillah','الحمد لله','Alhamdulillah','Alxamdulillaah')}</button></div>`;
 document.body.appendChild(el);requestAnimationFrame(()=>el.classList.add('on'));
 try{vib([18,40,18,40,26,60,90])}catch(e){}
 const close=()=>{if(!el.isConnected)return;el.classList.remove('on');el.classList.add('off');setTimeout(()=>{el.remove();next()},320)};
 el.querySelector('.wz-ok').onclick=close;el.addEventListener('click',e=>{if(e.target===el)close()});
 el.querySelector('.wz-ok').focus({preventScroll:true})}
/* ---- watch real changes ---- */
let lastTap=0;['pointerdown','keydown','touchstart'].forEach(ev=>addEventListener(ev,()=>{lastTap=Date.now()},{capture:true,passive:true}));
function snap(){const dk=dkey(NOW()),o={},ci=(S.ci||{})[dk]||{},sa=(S.salah||{})[dk]||{},af=(S.aft||{})[dk]||{};
 Object.keys(ci).forEach(k=>{if(ci[k])o['ci.'+k]=1});Object.keys(sa).forEach(k=>{o['sa.'+k]=sa[k]});Object.keys(af).forEach(k=>{if(af[k]&&af[k].ky)o['ky.'+k]=1});return{dk,o}}
let prev=snap(),kyAt=0;
function kyN(){const af=(S.aft||{})[dkey(NOW())]||{};return Object.keys(af).filter(k=>af[k]&&af[k].ky).length}
function check(){const now=snap(),was=prev;prev=now;if(now.dk!==was.dk)return;
 if(Date.now()-lastTap>8000)return; /* only from the person's own taps (a reader finishing counts: it follows a tap) */
 const on=Object.keys(now.o).filter(k=>now.o[k]&&now.o[k]!==was.o[k]);if(!on.length||on.length>3)return;
 for(const k of on){const [t,id]=k.split('.');
  if(t==='ky'||(t==='ci'&&id==='kursi')){if(Date.now()-kyAt<90000)continue;kyAt=Date.now();const n=kyN();show('kursi',n?X(n+' of 5 today','‏'+n+' من ٥ اليوم',n+' keessaa 5 harʼa',n+' ka mid ah 5 maanta'):'');continue}
  if(t==='ci'&&RW[id]){show(id);continue}
  if(t==='sa'){const v=now.o[k];if(v==='exc'||v==='late')continue; /* made up: the gentle 'welcome back' card speaks instead */
   if(window.FQALIVE)continue; /* 29 Dec: the new per-salah card (fq-alive) speaks instead, so it is never the same words after every salah */
   show(id==='fajr'?'s_fajr':id==='asr'?'s_asr':(v==='on'||v==='mid')?'s_on':'s_any')}}}
/* every save writes 'fq5.state' (page's save() is a const, so we listen at the storage write) */
const _set=Storage.prototype.setItem;let pend=0;
Storage.prototype.setItem=function(k,v){const r=_set.apply(this,arguments);if(k==='fq5.state'&&!pend){pend=1;Promise.resolve().then(()=>{pend=0;try{check()}catch(e){}})}return r};
/* hook rows after each render */
function rehook(){hook(document.getElementById('ci'));hook(document.getElementById('dayP'))}
const mo=new MutationObserver(()=>{mo.disconnect();try{rehook()}finally{obs()}});
function obs(){['ci','dayP','s-home'].forEach(id=>{const e=document.getElementById(id);if(e)mo.observe(e,{childList:true,subtree:id!=='s-home'})})}
rehook();obs();
window.FQWZ={show,RW};
})();
