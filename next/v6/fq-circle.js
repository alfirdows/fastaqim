/* Fastaqim "Surah al-Baqarah khatm + family circle" (8 Dec 2026)  (c) Fastaqim, all rights reserved.
   1) My Baqarah khatm: its own khatm at any pace (daily, every 3 days, weekly or free). "Where I stopped" moves it on;
      reaching 286 finishes a round with an animated celebration. Virtue: Sahih Muslim 780 and 804 (sunnah.com).
   2) Family circle (private, joined with a 6-letter code; signed-in accounts and family PIN profiles):
      - whole-Qur'an khatm split by juz, and Surah al-Baqarah together, each part claimed, read, marked done
      - ranking by ayat read (all time and this week), with hasanat shown as letters x 10, the least promised
        (Jami' at-Tirmidhi 2910). The real reward is with Allah; the ranking only counts ayat.
      - members can leave and rejoin with the code; simple family messages
   Server: setup-14-circles.sql (fqc_* functions). Uses page globals: S, save, T, L, LI, AR, SU, NOW, dkey, $, $$, R, go, qOpen,
   openSheet, closeSheet, XB, toast, vib, FQA, ACT6, QMETA, qMeta, esc, star. No images of beings, no music. */
(function(){'use strict';
if(typeof S!=='object'||window.FQCIR)return;
const X=(en,ar,om,so)=>L==='ar'?ar:(LI===0&&om)?om:(LI===1&&so)?so:en;
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const N=n=>L==='ar'?AR(n):Number(n).toLocaleString('en-US');
const G=()=>(S.gn=S.gn||{},S.gn);
const ROOT='';
const SNL=r=>'https://sunnah.com/'+r;
/* ---------- letters of the ayat (for the hasanat line): Arabic letters only, no marks ---------- */
const QC={};async function qj(su){if(QC[su])return QC[su];const r=await fetch(ROOT+'q/'+su+'.json');QC[su]=await r.json();return QC[su]}
const letters=t=>(String(t).replace(/[ً-ٰٟۖ-ۭـ]/g,'').match(/[ء-غف-يٱ-ۓ]/g)||[]).length;
async function count(f,t){const[s1,a1]=f.split(':').map(Number),[s2,a2]=t.split(':').map(Number);let ay=0,le=0;
 for(let s=s1;s<=s2;s++){const d=await qj(s),from=s===s1?a1:1,to=s===s2?a2:d.v.length;for(let a=from;a<=to;a++){ay++;le+=letters(d.v[a-1][0])}}return{ay,le}}
/* ---------- parts ---------- */
async function juzParts(){const m=window.QMETA||(typeof qMeta==='function'?await qMeta():null);const js=m.juz;return js.map((st,i)=>{const nx=js[i+1];let e;
 if(!nx)e=[114,6];else if(nx[1]>1)e=[nx[0],nx[1]-1];else e=[nx[0]-1,SU[nx[0]-2][2]];return{l:X('Juz '+(i+1),'الجزء '+AR(i+1),'Juz '+(i+1),'Juz '+(i+1)),f:st[0]+':'+st[1],t:e[0]+':'+e[1]}})}
function bqParts(n){const out=[],per=286/n;for(let i=0;i<n;i++){const a=Math.round(i*per)+1,b=Math.round((i+1)*per);out.push({l:X('Ayat '+a+'–'+b,'الآيات '+AR(a)+'–'+AR(b)),f:'2:'+a,t:'2:'+b})}return out}

/* =================== 1) My Baqarah khatm =================== */
const BQ=()=>{const g=G();if(!g.bq)g.bq={at:0,pace:3,start:dkey(NOW()),rounds:0,days:{}};return g.bq};
/* her own reading so far (she wrote on 8 Dec: started today, stopped at ayah 62), only on her account */
function seedHers(){try{const u=window.FQA&&FQA.user&&FQA.user();if(u&&String(u.id).startsWith('959df6b8')&&!G().bq){G().bq={at:62,pace:3,start:'2026-12-08',rounds:0,days:{'2026-12-08':1},seeded:1};save();paint()}}catch(e){}}
const PACES=[[1,X('Every day','كل يوم','Guyyaa guyyaan','Maalin kasta')],[3,X('Every 3 days','كل ٣ أيام','Guyyaa 3 tokko','3 maalmood kasta')],[7,X('Every week','كل أسبوع','Torban tokko','Toddobaad kasta')],[0,X('My own pace','على راحتي','Akkuma danda\'e','Sida aan karo')]];
function share(b){if(!b.pace)return null;const d=Math.floor((new Date(dkey(NOW())+'T12:00')-new Date(b.start+'T12:00'))/864e5);const day=((d%b.pace)+b.pace)%b.pace;return Math.min(286,Math.ceil((day+1)*286/b.pace))}
function ring(p,sz){const r=(sz/2)-5,C=2*Math.PI*r;return `<svg viewBox="0 0 ${sz} ${sz}" class="cr-ring" aria-hidden="true"><circle cx="${sz/2}" cy="${sz/2}" r="${r}" class="tr"/><circle cx="${sz/2}" cy="${sz/2}" r="${r}" class="pg" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C*(1-Math.min(1,p))).toFixed(1)}"/></svg>`}
function bqCard(){const b=BQ(),sh=share(b),pct=b.at/286;
 return `<div class="cr-card" id="crBq"><div class="cr-top"><span class="cr-rw">${ring(pct,64)}<b>${N(b.at)}</b><small>/ ${N(286)}</small></span>
  <span class="cr-tt"><small>${E(X('My khatm','ختمتي','Khatmii koo','Khatmigayga'))}${b.rounds?' · '+E(X(b.rounds+' done','أتممتها '+AR(b.rounds),b.rounds+' xumurame',b.rounds+' la dhammeeyay')):''}</small><b>${E(X('Surah al-Baqarah','سورة البقرة','Suuraa al-Baqarah','Suuradda al-Baqarah'))}</b>
  <em>${b.at>=286?'':sh&&sh>b.at?E(X('Today: up to ayah '+sh,'اليوم: إلى الآية '+AR(sh),"Har'a: hanga aayaa "+sh,'Maanta: ilaa aayadda '+sh)):b.pace?E(X('On track','في موعدك','Karaa irra jirta','Waad ku socotaa')):E(X('At your own pace','على راحتك','Akkuma dandeessu','Sida aad karto'))}</em></span></div>
  <div class="cr-act"><button class="cr-go" id="crBqGo"><i class="ph ph-book-open-text"></i>${E(b.at?X('Continue from ayah '+(b.at+1),'تابع من الآية '+AR(b.at+1),'Aayaa '+(b.at+1)+' irraa itti fufi','Ka sii wad aayadda '+(b.at+1)):X('Start at ayah 1','ابدأ من الآية ١','Aayaa 1 irraa jalqabi','Ka bilow aayadda 1'))}</button>
  <button class="cr-sec" id="crBqAt"><i class="ph ph-flag-pennant"></i>${E(X('I stopped at…','توقفت عند…','Asitti dhaabadhe…','Halkan ayaan ku joogsaday…'))}</button></div>
  <a class="cr-vir" href="${SNL('muslim:804')}" target="_blank" rel="noopener"><span lang="ar" dir="rtl">اقْرَءُوا سُورَةَ الْبَقَرَةِ، فَإِنَّ أَخْذَهَا بَرَكَةٌ، وَتَرْكَهَا حَسْرَةٌ، وَلَا تَسْتَطِيعُهَا الْبَطَلَةُ</span><small>${E(X('"Recite Surah al-Baqarah, for taking it is a blessing, leaving it is a regret, and the sorcerers cannot withstand it." · Sahih Muslim 804','صحيح مسلم ٨٠٤','Sahiih Muslim 804','Saxiix Muslim 804'))} ↗</small></a>
  <a class="cr-vir" href="${SNL('muslim:780')}" target="_blank" rel="noopener"><span lang="ar" dir="rtl">إِنَّ الشَّيْطَانَ يَنْفِرُ مِنَ الْبَيْتِ الَّذِي تُقْرَأُ فِيهِ سُورَةُ الْبَقَرَةِ</span><small>${E(X('Shaytan flees from the house in which Surah al-Baqarah is recited. · Sahih Muslim 780','صحيح مسلم ٧٨٠','Sahiih Muslim 780','Saxiix Muslim 780'))} ↗</small></a>
  <button class="cr-l2" id="crBqL2"><span><b>${E(X('Last two ayat, every night','آخر آيتين، كل ليلة','Aayaa lamaan dhumaa, halkan hunda','Labada aayadood ee ugu dambeeya, habeen walba'))}</b><small>${E(X('Al-Baqarah 285–286 · "they will be enough for him"','البقرة ٢٨٥–٢٨٦ · «كفتاه»'))}${G().bqL2===dkey(NOW())?' · '+E(X('read tonight','قُرئت الليلة','har\'a dubbifame','caawa la akhriyay')):''}</small></span><i class="ph ${G().bqL2===dkey(NOW())?'ph-check-circle':'ph-book-open-text'}"></i></button><a class="cr-l2s" href="${SNL('bukhari:5009')}" target="_blank" rel="noopener">${E(X('Sahih al-Bukhari 5009','صحيح البخاري ٥٠٠٩'))} ↗</a>
 </div>`}
function atSheet(){const b=BQ();let v=Math.min(286,Math.max(1,b.at||1));
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${E(X('Where did you stop?','أين توقفت؟','Eessatti dhaabatte?','Halkee ayaad ku joogsatay?'))}</h1>${XB}</div>
 <p class="note">${E(X('The last ayah you read in Surah al-Baqarah.','آخر آية قرأتها من سورة البقرة.','Aayaa dhumaa dubbifte.','Aayadda ugu dambeysay ee aad akhriday.'))}</p>
 <div class="cr-st"><button data-d="-10">−10</button><button data-d="-1">−1</button><input id="crAtI" type="number" inputmode="numeric" min="1" max="286" value="${v}"><button data-d="1">+1</button><button data-d="10">+10</button></div>
 <div class="cr-pace"><p>${E(X('My pace','وتيرتي','Saffisa koo','Xawaarahayga'))}</p><div>${PACES.map(([p,l])=>`<button data-p="${p}" class="${b.pace===p?'on':''}">${E(l)}</button>`).join('')}</div></div>
 <button class="big" id="crAtS">${E(X('Save','حفظ','Olkaaʼi','Kaydi'))}</button>`);
 const I=$('crAtI');$$('#sh .cr-st [data-d]').forEach(x=>x.onclick=()=>{I.value=Math.min(286,Math.max(1,(+I.value||0)+(+x.dataset.d)));vib(6)});
 $$('#sh .cr-pace [data-p]').forEach(x=>x.onclick=()=>{b.pace=+x.dataset.p;if(b.pace)b.start=dkey(NOW());save();$$('#sh .cr-pace [data-p]').forEach(y=>y.classList.toggle('on',y===x));vib(6)});
 $('crAtS').onclick=()=>{const n=Math.round(+String(I.value).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)));if(!(n>=1&&n<=286))return;closeSheet();setAt(n)}}
async function setAt(n){const b=BQ(),was=b.at,dk=dkey(NOW());b.at=n;b.days=b.days||{};b.days[dk]=1;
 if(n>was){star('bq-'+dk,X('Surah al-Baqarah','سورة البقرة'));try{const c=await count('2:'+(was+1),'2:'+n);addRead(c.ay,c.le)}catch(e){}}
 if(n>=286){b.rounds=(b.rounds||0)+1;b.at=0;b.start=dk;save();paint();finish(X('Surah al-Baqarah complete','أتممت سورة البقرة','Suuraan al-Baqarah xumurame','Suuradda al-Baqarah waa dhammaatay'),X('Round '+b.rounds,'المرة '+AR(b.rounds),'Marsaa '+b.rounds,'Wareeg '+b.rounds));return}
 save();paint();toast(X('Saved: ayah '+n,'تم الحفظ: الآية '+AR(n),'Olkaaʼame: aayaa '+n,'La kaydiyay: aayadda '+n))}
function finish(t,s){const el=document.createElement('div');el.className='gn-cel';let ps='';for(let i=0;i<30;i++){const a=i/30*Math.PI*2,r=90+Math.random()*100;ps+=`<i style="--x:${(Math.cos(a)*r).toFixed(0)}px;--y:${(Math.sin(a)*r).toFixed(0)}px;animation-delay:${(Math.random()*.3).toFixed(2)}s"></i>`}
 el.innerHTML=`<div class="gn-cb"><span class="gn-halo"></span><span class="gn-sp">${ps}</span><b style="font-size:40px"><i class="ph-fill ph-book-open-text"></i></b><p>${E(t)}</p><em>${E(s)}</em><small>${E(X('May Allah accept it from you.','تقبّل الله منك.','Rabbiin sirraa haa fudhatu.','Alle ha kaa aqbalo.'))}</small></div>`;
 document.body.appendChild(el);try{vib([30,50,30,50,90])}catch(e){}requestAnimationFrame(()=>el.classList.add('on'));const x=()=>{el.classList.remove('on');setTimeout(()=>el.remove(),300)};el.onclick=x;setTimeout(()=>{if(el.isConnected)x()},4500)}

/* =================== 2) Family circle =================== */
const tok=()=>{try{return (typeof ACT6!=='undefined'&&ACT6&&ACT6.token)||null}catch(e){return null}};
const who=()=>{try{return tok()||(window.FQA&&FQA.user&&FQA.user())}catch(e){return null}};
const myName=()=>{try{return (typeof ACT6!=='undefined'&&ACT6&&ACT6.name)||S.name||''}catch(e){return S.name||''}};
async function rpc(fn,args){const sb=await FQA.sb();const {data,error}=await sb.rpc(fn,Object.assign({p_tok:tok()},args||{}));if(error)throw error;return data}
let LIST=null,CUR=null,TAB='khatm',POLL=0;
async function loadList(){try{LIST=await rpc('fqc_list');G().cl=LIST.map(c=>c.id);save()}catch(e){LIST=LIST||[]}return LIST}
async function addRead(ay,le){const ids=(G().cl||[]);for(const id of ids){try{await rpc('fqc_read_add',{p_circle:id,p_ayat:ay,p_letters:le})}catch(e){}}}
function circleCard(){const l=LIST||[];
 return `<div class="cr-card cr-fam" id="crFam"><div class="cr-top"><span class="cr-ic"><i class="ph ph-users-three"></i></span><span class="cr-tt"><small>${E(X('Together','معًا','Waliin','Wadajir'))}</small><b>${E(X('Family Qur\'an circle','حلقة القرآن العائلية','Marsaa Qur\'aanaa maatii','Xalqadda Qur\'aanka qoyska'))}</b>
 <em>${l.length?E(l.map(c=>c.name).join(' · ')):E(X('Khatm together, ranking and messages','ختمة معًا وترتيب ورسائل','Khatmii waliin, sadarkaa fi ergaa','Khatmi wadajir, kaalin iyo farriimo'))}</em></span><i class="ph ph-caret-right flip cr-cv"></i></div></div>`}
async function openCircles(){if(!who()){openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${E(X('Family Qur\'an circle','حلقة القرآن العائلية'))}</h1>${XB}</div><p class="note">${E(X('Sign in (or use your family profile) so your circle can reach everyone.','سجّل الدخول (أو استخدم ملفك العائلي) لتصل حلقتك إلى الجميع.'))}</p><button class="big" id="crIn">${E(X('Sign in','تسجيل الدخول'))}</button>`);$('crIn').onclick=()=>{closeSheet();try{acctSheet()}catch(e){}};return}
 await loadList();if(LIST.length===1)return openCircle(LIST[0].id);
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${E(X('Family Qur\'an circle','حلقة القرآن العائلية','Marsaa Qur\'aanaa maatii','Xalqadda Qur\'aanka qoyska'))}</h1>${XB}</div>
 ${LIST.length?`<div class="cr-ls">${LIST.map(c=>`<button data-c="${c.id}"><b>${E(c.name)}</b><small>${E(X(c.n+' members','الأعضاء: '+AR(c.n),'Miseensota '+c.n,c.n+' xubnood'))}</small><i class="ph ph-caret-right flip"></i></button>`).join('')}</div>`:`<p class="note">${E(X('A private circle for your family: read a khatm together, see who read how much, and send short messages. Only people with your code can join.','حلقة خاصة لعائلتك: اختموا معًا، واعرفوا كم قرأ كل واحد، وأرسلوا رسائل قصيرة. لا ينضم إلا من معه الرمز.'))}</p>`}
 <div class="cr-two"><button class="big" id="crNew"><i class="ph ph-plus"></i>${E(X('Start a circle','أنشئ حلقة','Marsaa jalqabi','Bilow xalqad'))}</button><button class="big ghost2" id="crJoin"><i class="ph ph-key"></i>${E(X('Join with a code','انضم برمز','Koodiin makami','Ku biir koodh'))}</button></div>`);
 $$('#sh [data-c]').forEach(b=>b.onclick=()=>openCircle(b.dataset.c));$('crNew').onclick=newSheet;$('crJoin').onclick=joinSheet}
function nameRow(){return `<label class="cr-f"><span>${E(X('Your name in the circle','اسمك في الحلقة','Maqaa kee','Magacaaga'))}</span><input id="crMe" class="inp" maxlength="30" value="${E(myName())}"></label>`}
function newSheet(){openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${E(X('Start a circle','أنشئ حلقة'))}</h1>${XB}</div>
 <label class="cr-f"><span>${E(X('Circle name','اسم الحلقة','Maqaa marsaa','Magaca xalqadda'))}</span><input id="crNm" class="inp" maxlength="40" placeholder="${E(X('Our family','عائلتنا','Maatii keenya','Qoyskayaga'))}"></label>${nameRow()}
 <button class="big" id="crNs">${E(X('Start','ابدأ','Jalqabi','Bilow'))}</button><p class="fqa-m" id="crM"></p>`);
 $('crNs').onclick=async()=>{$('crNs').disabled=true;try{const r=await rpc('fqc_create',{p_name:$('crNm').value,p_me:$('crMe').value});await loadList();vib([10,30,10]);openCircle(r.id,true)}catch(e){$('crNs').disabled=false;$('crM').textContent=X("Couldn't start it. Check your internet and try again.",'تعذّر الإنشاء. تحقق من الإنترنت.')}}}
function joinSheet(){openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${E(X('Join with a code','انضم برمز'))}</h1>${XB}</div>
 <label class="cr-f"><span>${E(X('Code from your family','الرمز من عائلتك','Koodii maatii irraa','Koodhka qoyskaaga'))}</span><input id="crCd" class="inp cr-code" maxlength="8" autocapitalize="characters" placeholder="ABC123"></label>${nameRow()}
 <button class="big" id="crJs">${E(X('Join','انضم','Makami','Ku biir'))}</button><p class="fqa-m" id="crM"></p>`);
 $('crJs').onclick=async()=>{$('crJs').disabled=true;try{const r=await rpc('fqc_join',{p_code:$('crCd').value,p_me:$('crMe').value});if(!r||!r.ok){$('crJs').disabled=false;$('crM').textContent=r&&r.err==='full'?X('This circle is full.','الحلقة ممتلئة.'):X('No circle has this code. Check the letters.','لا توجد حلقة بهذا الرمز. تحقق من الحروف.');return}await loadList();vib([10,30,10]);openCircle(r.id)}catch(e){$('crJs').disabled=false;$('crM').textContent=X("Couldn't join. Check your internet and try again.",'تعذّر الانضمام. تحقق من الإنترنت.')}}}
const mName=(id)=>{const m=(CUR.members||[]).find(x=>x.id===id);return m?m.name:X('Someone who left','عضو غادر')};
async function openCircle(id,fresh){try{CUR=await rpc('fqc_get',{p_circle:id})}catch(e){toast(X("Couldn't open the circle. Check your internet.",'تعذّر فتح الحلقة. تحقق من الإنترنت.'));return}if(!CUR){await loadList();return openCircles()}
 if(fresh)TAB='members';draw();clearInterval(POLL);POLL=setInterval(async()=>{if(!$('sh').classList.contains('on')||!$('crX')){clearInterval(POLL);return}if(TAB!=='msgs')return;try{const n=await rpc('fqc_get',{p_circle:id});if(n&&JSON.stringify(n.msgs)!==JSON.stringify(CUR.msgs)){CUR=n;drawBody()}}catch(e){}},8000)}
function draw(){const c=CUR.circle;
 openSheet(`<div class="hd sub" id="crX"><span style="width:44px"></span><h1>${E(c.name)}</h1>${XB}</div>
 <div class="cr-tabs wk-seg" role="tablist">${[['khatm','book-open-text',X('Khatm','الختمة','Khatmii','Khatmi')],['rank','ranking',X('Ranking','الترتيب','Sadarkaa','Kaalinta')],['msgs','chat-circle-text',X('Messages','الرسائل','Ergaa','Farriimo')],['members','users',X('Family','العائلة','Maatii','Qoyska')]].map(([k,ic,l])=>`<button data-tb="${k}" class="${TAB===k?'on':''}" role="tab" aria-selected="${TAB===k}"><i class="ph ph-${ic}"></i><span>${E(l)}</span></button>`).join('')}</div>
 <div id="crB"></div>`);
 $$('#sh [data-tb]').forEach(b=>b.onclick=()=>{TAB=b.dataset.tb;$$('#sh [data-tb]').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-selected',x===b)});drawBody()});drawBody()}
function drawBody(){const B=$('crB');if(!B)return;({khatm:dKhatm,rank:dRank,msgs:dMsgs,members:dMembers})[TAB](B)}
function dKhatm(B){const ks=CUR.khatms||[];
 B.innerHTML=(ks.length?ks.map(k=>{const st=k.st||[],dn=st.filter(x=>x.d).length,n=st.length;return `<div class="cr-k ${k.done_at?'done':''}"><div class="cr-kh"><span class="cr-rw sm">${ring(dn/n,48)}<b>${Math.round(dn/n*100)}%</b></span><span><b>${E(k.kind==='baqarah'?X('Surah al-Baqarah together','سورة البقرة معًا','Al-Baqarah waliin','Al-Baqarah wadajir'):X('Whole Qur\'an khatm','ختمة القرآن كاملًا','Khatmii Qur\'aana guutuu','Khatmiga Qur\'aanka oo dhan'))}</b><small>${E(k.done_at?X('Complete. May Allah accept it.','اكتملت. تقبّل الله.','Xumurame.','Waa dhammaatay.'):X(dn+' of '+n+' parts done','أُنجز '+AR(dn)+' من '+AR(n),dn+' / '+n,dn+' / '+n))}</small></span></div>
  <div class="cr-grid ${k.kind}">${k.parts.map((p,i)=>{const s=st[i]||{},mine=s.m===CUR.me;return `<button data-k="${k.id}" data-i="${i}" class="${s.d?'d':s.m?'c':''} ${mine?'me':''}" aria-label="${E(p.l)}"><b>${k.kind==='quran'?N(i+1):N(i+1)}</b><small>${s.m?E(mine?X('You','أنت','Ati','Adiga'):mName(s.m).split(' ')[0]):''}</small></button>`}).join('')}</div></div>`}).join('')
  :`<p class="note">${E(X('Start a khatm and everyone picks a part. When all parts are read, the khatm is complete.','ابدأ ختمة ويختار كل واحد جزءًا. إذا قُرئت الأجزاء كلها اكتملت الختمة.'))}</p>`)+
 `<div class="cr-two"><button class="big ghost2" id="crKq"><i class="ph ph-books"></i>${E(X('New Qur\'an khatm (30 juz)','ختمة جديدة (٣٠ جزءًا)','Khatmii haaraa (juz 30)','Khatmi cusub (30 juz)'))}</button><button class="big ghost2" id="crKb"><i class="ph ph-book-bookmark"></i>${E(X('Al-Baqarah together','البقرة معًا','Al-Baqarah waliin','Al-Baqarah wadajir'))}</button></div>`;
 $$('#crB [data-k]').forEach(b=>b.onclick=()=>partSheet(b.dataset.k,+b.dataset.i));
 $('crKq').onclick=async()=>{try{const ps=await juzParts();await rpc('fqc_khatm_start',{p_circle:CUR.circle.id,p_kind:'quran',p_parts:ps});vib(10);openCircle(CUR.circle.id)}catch(e){toast(X("Couldn't start. A circle can have 4 open khatms.",'تعذّر البدء. للحلقة ٤ ختمات مفتوحة كحد أقصى.'))}};
 $('crKb').onclick=async()=>{const n=Math.max(2,Math.min(10,(CUR.members||[]).length||5));try{await rpc('fqc_khatm_start',{p_circle:CUR.circle.id,p_kind:'baqarah',p_parts:bqParts(n)});vib(10);openCircle(CUR.circle.id)}catch(e){toast(X("Couldn't start. A circle can have 4 open khatms.",'تعذّر البدء.'))}}}
function partSheet(kid,i){const k=CUR.khatms.find(x=>x.id===kid),p=k.parts[i],s=(k.st||[])[i]||{},mine=s.m===CUR.me,free=!s.m;
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${E(p.l)}</h1>${XB}</div>
 <p class="note">${E(X('From '+p.f+' to '+p.t,'من '+p.f+' إلى '+p.t))}${s.m&&!mine?' · '+E(X('Taken by '+mName(s.m),'اختاره '+mName(s.m))):''}</p>
 <div class="cr-pa">${s.d?(mine?`<button class="big ghost2" data-a="undo"><i class="ph ph-arrow-counter-clockwise"></i>${E(X('Not done yet','لم أنتهِ بعد'))}</button>`:''):
  `${free||mine?`<button class="big" data-a="read"><i class="ph ph-book-open-text"></i>${E(X('Read it now','اقرأه الآن','Amma dubbisi','Hadda akhri'))}</button>`:''}
   ${free?`<button class="big ghost2" data-a="claim"><i class="ph ph-hand"></i>${E(X('I will read this','سأقرأ هذا','Kana nan dubbisa','Kan waan akhrin doonaa'))}</button>`:''}
   ${free||mine?`<button class="big ghost2" data-a="done"><i class="ph ph-check-circle"></i>${E(X('I finished it','أنهيته','Xumureera','Waan dhammeeyay'))}</button>`:''}
   ${mine?`<button class="cr-lk" data-a="unclaim">${E(X('Give it back','أرجعه','Deebisi','Celi'))}</button>`:''}`}</div>`);
 $$('#sh [data-a]').forEach(b=>b.onclick=async()=>{const a=b.dataset.a;if(a==='read'){if(free)try{await rpc('fqc_part_set',{p_khatm:kid,p_idx:i,p_act:'claim'})}catch(e){}closeSheet();qOpen(p.f);return}
  b.disabled=true;try{const ok=await rpc('fqc_part_set',{p_khatm:kid,p_idx:i,p_act:a});if(!ok){toast(X('Someone else took it first.','سبقك غيرك إليه.'));}
   else if(a==='done'||a==='undo'){try{const c=await count(p.f,p.t);await rpc('fqc_read_add',{p_circle:CUR.circle.id,p_ayat:a==='done'?c.ay:-c.ay,p_letters:a==='done'?c.le:-c.le})}catch(e){}
    if(a==='done'){vib([10,30,10]);star('fqc-'+kid+'-'+i,p.l)}}
   const before=k.done_at;await openCircle(CUR.circle.id);const k2=(CUR.khatms||[]).find(x=>x.id===kid);if(k2&&k2.done_at&&!before)finish(k.kind==='baqarah'?X('Surah al-Baqarah complete, together','اكتملت سورة البقرة معًا'):X('Khatm complete, together','اكتملت الختمة معًا'),CUR.circle.name)}
  catch(e){b.disabled=false;toast(X("Couldn't save. Check your internet.",'تعذّر الحفظ. تحقق من الإنترنت.'))}})}
function dRank(B){const bd=(CUR.board||[]).slice(),ms=CUR.members||[];ms.forEach(m=>{if(!bd.some(x=>x.m===m.id))bd.push({m:m.id,ayat:0,letters:0,wk:0})});bd.sort((a,b)=>b.ayat-a.ayat);
 const top=bd[0]&&bd[0].ayat||1;
 B.innerHTML=`<div class="cr-rk">${bd.map((r,i)=>`<div class="cr-r ${r.m===CUR.me?'me':''}"><span class="cr-n ${i<3&&r.ayat?'t'+i:''}">${N(i+1)}</span><span class="cr-rn"><b>${E(mName(r.m))}${r.m===CUR.me?' · '+E(X('you','أنت','ati','adiga')):''}</b><i class="cr-rb"><i style="width:${Math.round(r.ayat/top*100)}%"></i></i>
  <small>${E(X(N(r.wk)+' ayat this week','هذا الأسبوع: '+N(r.wk)+' آية',"Torban kana aayaa "+N(r.wk),'Toddobaadkan '+N(r.wk)+' aayadood'))} · ${E(X('at least '+N(r.letters*10)+' hasanat','حسنات: '+N(r.letters*10)+' على الأقل','yoo xiqqaate hasanaata '+N(r.letters*10),'ugu yaraan '+N(r.letters*10)+' xasanaad'))}</small></span><span class="cr-ra"><b>${N(r.ayat)}</b><small>${E(X('ayat','آية','aayaa','aayadood'))}</small></span></div>`).join('')}</div>
 <a class="cr-vir" href="${SNL('tirmidhi:2910')}" target="_blank" rel="noopener"><span lang="ar" dir="rtl">مَنْ قَرَأَ حَرْفًا مِنْ كِتَابِ اللَّهِ فَلَهُ بِهِ حَسَنَةٌ وَالْحَسَنَةُ بِعَشْرِ أَمْثَالِهَا</span><small>${E(X('Each letter read is a good deed, and a good deed is multiplied by ten. So the number is the least. The real reward is with Allah. · Jami\' at-Tirmidhi 2910','جامع الترمذي ٢٩١٠ · الرقم هو الأقل، والأجر الحقيقي عند الله.','Jaamiʼ at-Tirmidhii 2910','Jaamiʼ at-Tirmidhi 2910'))} ↗</small></a>
 <p class="stnote">${E(X('Counted from parts marked finished and your Surah al-Baqarah progress.','يُحسب من الأجزاء المنجزة ومن تقدّمك في سورة البقرة.'))}</p>`}
function dMsgs(B){const ms=CUR.msgs||[];
 B.innerHTML=`<div class="cr-msgs" id="crMs">${ms.length?ms.map(m=>{const me=m.m===CUR.me;return `<div class="cr-m ${me?'me':''}"><small>${E(me?X('You','أنت'):mName(m.m))} · ${new Date(m.t).toLocaleString(L==='ar'?'ar':'en-US',{weekday:'short',hour:'numeric',minute:'2-digit'})}</small><p dir="auto">${E(m.b)}</p>${me?`<button class="cr-del" data-del="${m.id}" aria-label="${E(X('Delete','حذف'))}"><i class="ph ph-trash"></i></button>`:''}</div>`}).join(''):`<p class="note">${E(X('No messages yet. Say salam.','لا رسائل بعد. ألقِ السلام.','Ergaan hin jiru. Salaam jedhi.','Farriin ma jirto. Salaan dheh.'))}</p>`}</div>
 <div class="cr-in"><textarea id="crT" rows="1" maxlength="1000" placeholder="${E(X('Write to your family…','اكتب لعائلتك…','Maatii keetiif barreessi…','U qor qoyskaaga…'))}"></textarea><button id="crSend" aria-label="${E(X('Send','إرسال'))}"><i class="ph-fill ph-paper-plane-right flip"></i></button></div>`;
 const box=$('crMs');box.scrollTop=box.scrollHeight;
 $('crSend').onclick=async()=>{const t=$('crT').value.trim();if(!t)return;$('crSend').disabled=true;try{const ok=await rpc('fqc_msg_add',{p_circle:CUR.circle.id,p_body:t});if(!ok)toast(X("This message can't be sent.",'لا يمكن إرسال هذه الرسالة.'));else{$('crT').value='';vib(8)}CUR=await rpc('fqc_get',{p_circle:CUR.circle.id});dMsgs(B)}catch(e){toast(X("Couldn't send. Check your internet.",'تعذّر الإرسال.'))}$('crSend')&&($('crSend').disabled=false)};
 $$('#crB [data-del]').forEach(b=>b.onclick=async()=>{try{await rpc('fqc_msg_del',{p_id:+b.dataset.del});CUR=await rpc('fqc_get',{p_circle:CUR.circle.id});dMsgs(B)}catch(e){}})}
function dMembers(B){const c=CUR.circle,ms=CUR.members||[];
 B.innerHTML=`<div class="cr-code"><small>${E(X('Invite your family with this code','ادعُ عائلتك بهذا الرمز','Koodii kanaan maatii kee affeeri','Koodhkan ku casuun qoyskaaga'))}</small><b>${E(c.code)}</b><button class="big" id="crSh"><i class="ph ph-share-network"></i>${E(X('Send the invite','أرسل الدعوة','Affeerraa ergi','Dir casuumaadda'))}</button></div>
 <div class="cr-mb">${ms.map(m=>`<div><span class="cr-av">${E((m.name||'?').trim().charAt(0).toUpperCase())}</span><b>${E(m.name)}${m.id===CUR.me?' · '+E(X('you','أنت','ati','adiga')):''}</b></div>`).join('')}</div>
 <button class="cr-lk cr-leave" id="crLv"><i class="ph ph-sign-out"></i>${E(X('Leave this circle','غادر الحلقة','Marsaa kana dhiisi','Ka bax xalqaddan'))}</button>
 <p class="stnote">${E(X('You can come back any time with the same code. Your ayat stay counted.','يمكنك العودة في أي وقت بالرمز نفسه، وتبقى آياتك محسوبة.'))}</p>`;
 const url=location.origin+location.pathname.replace(/index\.html$/,'').replace(/next\/v6\/$/,'');
 $('crSh').onclick=async()=>{const t=X('Join our family Qur\'an circle on Fastaqim. Code: ','انضم إلى حلقة القرآن العائلية في فاستقم. الرمز: ')+c.code+'\n'+url;try{if(navigator.share)await navigator.share({text:t});else{await navigator.clipboard.writeText(t);toast(X('Invite copied','نُسخت الدعوة'))}}catch(e){}};
 $('crLv').onclick=async()=>{if(!confirmLeave())return;try{await rpc('fqc_leave',{p_circle:c.id});await loadList();closeSheet();paint();toast(X('You left the circle. Rejoin any time with code '+c.code,'غادرت الحلقة. يمكنك العودة بالرمز '+c.code))}catch(e){}}}
let _lv=0;function confirmLeave(){if(Date.now()-_lv<4000)return true;_lv=Date.now();toast(X('Tap again to leave','اضغط مرة أخرى للمغادرة'));return false}

/* =================== mount on the Qur'an screen =================== */
function paint(){const q=$('s-quran');if(!q)return;let box=$('crBox');if(!box){const sec=q.querySelector('#qJs');const at=sec?sec.previousElementSibling:null;box=document.createElement('div');box.id='crBox';box.className='cr-box';if(at)at.before(box);else q.appendChild(box)}
 box.innerHTML=bqCard()+circleCard();$('crBqGo').onclick=()=>{const b=BQ();qOpen('2:'+Math.min(286,(b.at||0)+1))};$('crBqAt').onclick=atSheet;$('crFam').onclick=openCircles;
 $('crBqL2').onclick=()=>{const g=G(),dk=dkey(NOW());if(g.bqL2!==dk){g.bqL2=dk;g.bqL2n=(g.bqL2n||0)+1;save();try{star('bqL2-'+dk,X('Last two ayat of al-Baqarah','خواتيم البقرة'))}catch(e){}}qOpen('2:285');setTimeout(()=>{try{paint()}catch(e){}},400)}}
if(R&&R.quran&&!R.quran._cr){const o=R.quran;R.quran=function(){const r=o.apply(this,arguments);try{paint();if(LIST===null&&who())loadList().then(paint)}catch(e){console.error(e)}return r};R.quran._cr=1}
try{if(window.FQA&&FQA.on)FQA.on(u=>{if(u){seedHers();loadList().then(paint)}})}catch(e){}
setTimeout(seedHers,2500);try{paint()}catch(e){}
window.FQCIR={open:openCircles,paint,count,juzParts,bqParts,setAt,BQ};
})();
