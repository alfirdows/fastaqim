/* Fastaqim "Learn" corner (8 Dec 2026)  (c) Fastaqim, all rights reserved.
   Four short, sourced pages: the Names of Allah, the names of the Prophet ﷺ, the prophets named in the Qur'an,
   and his family and lineage. Qur'an → quran.com, hadith (sahih) → sunnah.com. Where something comes from the books of
   seerah rather than one hadith, it says so. Text only: no images of people. Uses page globals: S, L, LI, AR, openSheet, $, $$, XB, vib. */
(function(){'use strict';
if(typeof S!=='object'||window.FQLRN)return;
const X=(en,ar,om,so)=>L==='ar'?ar:(LI===0&&om)?om:(LI===1&&so)?so:en;
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const QL=r=>'https://quran.com/'+r.replace(':','/').replace(/-.*$/,''),SN=r=>'https://sunnah.com/'+r;
const SAW=h=>h.replace(/ﷺ/g,'<span class="saw">ﷺ</span>');
const src=(t,u)=>`<a class="ln-src" href="${u}" target="_blank" rel="noopener">${E(t)} ↗</a>`;
const NAMES_SITE='https://alfirdows.github.io/99-names-of-Allah/';
/* ---- names of the Prophet ﷺ (Bukhari 3532, Muslim 2355) ---- */
const PN=[['مُحَمَّد','Muhammad','The praised one','bukhari:3532'],['أَحْمَد','Ahmad','The most praising (of Allah)','bukhari:3532'],
 ['الْمَاحِي','Al-Mahi','Through whom Allah wipes out disbelief','bukhari:3532'],['الْحَاشِر','Al-Hashir','People are gathered after him','bukhari:3532'],
 ['الْعَاقِب','Al-ʿAqib','The last, no prophet after him','bukhari:3532'],['الْمُقَفِّي','Al-Muqaffi','The one who came after the prophets','muslim:2355'],
 ['نَبِيُّ التَّوْبَة','Nabiyy at-Tawbah','The Prophet of repentance','muslim:2355'],['نَبِيُّ الرَّحْمَة','Nabiyy ar-Rahmah','The Prophet of mercy','muslim:2355']];
/* ---- the 25 prophets named in the Qur'an, with one ayah each ---- */
const PR=[['آدَم','Adam','2:31'],['إِدْرِيس','Idris','19:56'],['نُوح','Nuh','71:1'],['هُود','Hud','11:50'],['صَالِح','Salih','11:61'],['إِبْرَاهِيم','Ibrahim','2:124'],
 ['لُوط','Lut','21:74'],['إِسْمَاعِيل','Ismaʿil','19:54'],['إِسْحَاق','Ishaq','37:112'],['يَعْقُوب','Yaʿqub','19:49'],['يُوسُف','Yusuf','12:4'],['أَيُّوب','Ayyub','21:83'],
 ['شُعَيْب','Shuʿayb','11:84'],['مُوسَى','Musa','19:51'],['هَارُون','Harun','19:53'],['ذُو الْكِفْل','Dhul-Kifl','21:85'],['دَاوُد','Dawud','38:17'],['سُلَيْمَان','Sulayman','27:15'],
 ['إِلْيَاس','Ilyas','37:123'],['الْيَسَع','Al-Yasaʿ','38:48'],['يُونُس','Yunus','37:139'],['زَكَرِيَّا','Zakariyya','19:2'],['يَحْيَى','Yahya','19:12'],['عِيسَى','ʿIsa','19:30'],['مُحَمَّد ﷺ','Muhammad ﷺ','33:40']];
/* ---- family (books of seerah; agreed by the scholars) ---- */
const WV=['Khadijah bint Khuwaylid','Sawdah bint Zamʿah','ʿAishah bint Abi Bakr','Hafsah bint ʿUmar','Zaynab bint Khuzaymah','Umm Salamah (Hind)','Zaynab bint Jahsh','Juwayriyah bint al-Harith','Umm Habibah (Ramlah)','Safiyyah bint Huyayy','Maymunah bint al-Harith'];
const CH=['Al-Qasim','Zaynab','Ruqayyah','Umm Kulthum','Fatimah','ʿAbdullah','Ibrahim'];
const TABS=[['names','ph-sparkle',X('Names of Allah','أسماء الله','Maqaa Rabbii','Magacyada Alle')],['nabi','ph-seal-check',X('His names ﷺ','أسماؤه ﷺ','Maqaa isaa ﷺ','Magacyadiisa ﷺ')],['prophets','ph-scroll',X('Prophets','الأنبياء','Nabiyyoota','Nebiyada')],['family','ph-tree-structure',X('Family','آله ونسبه','Maatii','Qoyska')]];
let TAB='names';
function body(){if(TAB==='names')return `<div class="ln-hero"><p lang="ar" dir="rtl">إِنَّ لِلَّهِ تِسْعَةً وَتِسْعِينَ اسْمًا، مِائَةً إِلَّا وَاحِدًا، مَنْ أَحْصَاهَا دَخَلَ الْجَنَّةَ</p>
  <small>${E(X('"Allah has ninety-nine names, one hundred minus one, and whoever knows them will go to Paradise."',''))}</small>${src(X('Sahih al-Bukhari 2736','صحيح البخاري ٢٧٣٦'),SN('bukhari:2736'))}
  <p class="ln-ay" lang="ar" dir="rtl">﴿وَلِلَّهِ الْأَسْمَاءُ الْحُسْنَىٰ فَادْعُوهُ بِهَا﴾</p><small>${E(X('"And to Allah belong the best names, so call upon Him by them."','وَلِلَّهِ الأسماء الحسنى فادعوه بها'))}</small>${src(X("Qur'an 7:180",'القرآن ٧:١٨٠'),QL('7:180'))}</div>
  <a class="big ln-go" href="${NAMES_SITE}"><i class="ph ph-sparkle"></i>${E(X('Learn the 99 Names','تعلّم الأسماء الحسنى','Maqaa 99 baradhu','Baro 99-ka Magac'))}</a>
  <p class="stnote">${E(X('Opens our own 99 Names site: meanings, audio and a memorising game.','يفتح موقعنا للأسماء الحسنى: المعاني والصوت ولعبة للحفظ.'))}</p>`;
 if(TAB==='nabi')return `<p class="note">${E(X('Names the Prophet ﷺ gave for himself, in sahih hadith.','أسماء ذكرها النبي ﷺ لنفسه في الأحاديث الصحيحة.'))}</p><div class="ln-list">${PN.map(n=>`<div class="ln-r"><b lang="ar" dir="rtl">${n[0]}</b><span><b>${E(n[1])}</b><small>${E(n[2])}</small></span>${src(n[3].startsWith('b')?'Bukhari 3532':'Muslim 2355',SN(n[3]))}</div>`).join('')}</div>
  <div class="ln-hero"><p class="ln-ay" lang="ar" dir="rtl">﴿مُّحَمَّدٌ رَّسُولُ اللَّهِ﴾</p><small>${E(X('"Muhammad is the Messenger of Allah."',''))}</small>${src("Qur'an 48:29",QL('48:29'))}</div>`;
 if(TAB==='prophets')return `<p class="note">${E(X('The 25 prophets named in the Qur\'an. Tap one to read an ayah about him.','الأنبياء الخمسة والعشرون المذكورون في القرآن. اضغط على أحدهم لقراءة آية عنه.'))}</p>
  <div class="ln-grid">${PR.map((p,i)=>`<a href="${QL(p[2])}" target="_blank" rel="noopener"><small>${AR(i+1)}</small><b lang="ar">${p[0]}</b><em>${E(p[1])}</em><span>${p[2]}</span></a>`).join('')}</div>
  <div class="ln-hero"><p class="ln-ay" lang="ar" dir="rtl">﴿لَا نُفَرِّقُ بَيْنَ أَحَدٍ مِّن رُّسُلِهِ﴾</p><small>${E(X('"We make no distinction between any of His messengers."',''))}</small>${src("Qur'an 2:285",QL('2:285'))}</div>`;
 return `<h3 class="ln-h">${E(X('His lineage','نسبه','Hidda isaa','Abtirsiinyihiisa'))}</h3>
  <div class="ln-chain">${[X('Ismaʿil, son of Ibrahim','إسماعيل بن إبراهيم'),X('Kinanah','كنانة'),X('Quraysh','قريش'),X('Banu Hashim','بنو هاشم'),X('ʿAbd al-Muttalib, his grandfather','عبد المطلب، جده'),X('ʿAbdullah, his father','عبد الله، أبوه'),'Muhammad ﷺ'].map((n,i,a)=>`<span class="${i===a.length-1?'me':''}">${E(n)}</span>`).join('<i class="ph ph-caret-down"></i>')}</div>
  <div class="ln-hero"><small>${E(X('"Allah granted eminence to Kinanah from the descendants of Ismaʿil, to Quraysh from Kinanah, to Banu Hashim from Quraysh, and to me from Banu Hashim."',''))}</small>${src('Sahih Muslim 2276',SN('muslim:2276'))}
  <small>${E(X('"I am the Prophet in truth. I am the son of ʿAbd al-Muttalib."',''))}</small>${src('Sahih al-Bukhari 2864',SN('bukhari:2864'))}</div>
  <h3 class="ln-h">${E(X('Mothers of the Believers','أمهات المؤمنين','Haadha Mu\'uminootaa','Hooyooyinka Mu\'miniinta'))}</h3>
  <div class="ln-hero"><p class="ln-ay" lang="ar" dir="rtl">﴿وَأَزْوَاجُهُ أُمَّهَاتُهُمْ﴾</p><small>${E(X('"And his wives are their mothers."',''))}</small>${src("Qur'an 33:6",QL('33:6'))}</div>
  <div class="ln-tags">${WV.map(n=>`<span>${E(n)}</span>`).join('')}</div>
  <h3 class="ln-h">${E(X('His children','أولاده','Ijoollee isaa','Carruurtiisa'))}</h3><div class="ln-tags">${CH.map(n=>`<span>${E(n)}</span>`).join('')}</div>
  <div class="ln-hero"><small>${E(X('"Fatimah is a part of me."',''))}</small>${src('Sahih al-Bukhari 3714',SN('bukhari:3714'))}</div>
  <p class="stnote">${E(X('Names of the wives and children are from the books of seerah, agreed upon by the scholars.','أسماء الزوجات والأولاد من كتب السيرة، باتفاق العلماء.'))}</p>`}
function open(t){if(t)TAB=t;openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${E(X('Learn','تعلّم','Baradhu','Baro'))}</h1>${XB}</div>
 <div class="cr-tabs wk-seg ln-tabs" role="tablist">${TABS.map(([k,ic,l])=>`<button data-ln="${k}" class="${TAB===k?'on':''}" role="tab"><i class="ph ${ic}"></i><span>${E(l)}</span></button>`).join('')}</div><div id="lnB">${SAW(body())}</div>`.replace(/(<span>[^<]*)ﷺ/g,'$1<span class="saw">ﷺ</span>'));
 $$('#sh [data-ln]').forEach(b=>b.onclick=()=>{TAB=b.dataset.ln;$$('#sh [data-ln]').forEach(x=>x.classList.toggle('on',x===b));$('lnB').innerHTML=SAW(body());vib(6)})}
/* also a card on the Qur'an screen, so Learn is always one tap away even when Home's grid is full */
function card(){const q=$('s-quran');if(!q)return;let c=$('lnCard');if(!c){c=document.createElement('button');c.id='lnCard';c.className='cr-card ln-card';const at=$('crBox');if(at)at.after(c);else{const j=q.querySelector('#qJs');if(j&&j.previousElementSibling)j.previousElementSibling.before(c);else q.appendChild(c)}}
 c.innerHTML=`<span class="cr-top"><span class="cr-ic"><i class="ph ph-graduation-cap"></i></span><span class="cr-tt"><small>${E(X('Learn','تعلّم','Baradhu','Baro'))}</small><b>${E(X('Names, prophets and his family ﷺ','الأسماء والأنبياء وآله ﷺ','Maqaa, nabiyyoota fi maatii isaa ﷺ','Magacyada, nebiyada iyo qoyskiisa ﷺ'))}</b></span><i class="ph ph-caret-right flip cr-cv"></i></span>`;c.onclick=()=>open()}
if(typeof R==='object'&&R.quran&&!R.quran._ln){const o=R.quran;R.quran=function(){const r=o.apply(this,arguments);try{card()}catch(e){}return r};R.quran._ln=1}
setTimeout(()=>{try{card()}catch(e){}},1500);
window.FQLRN={open};
})();
