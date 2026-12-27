/* Fastaqim calm Home + fewer choices (8 Dec 2026)  (c) Fastaqim, all rights reserved.
   - Home shows only what matters now: a small salah strip (next salah + countdown, five times on one line, one-tap Prayed),
     the next 3 things from your schedule, your pinned places, and "Tired? One small thing".
     Everything else (full plan, daily checklist, coach, all places, Ramadan, my reason) folds into rows that open on tap.
   - "One small thing": an ADHD-friendly start for tired days. Body first, seated first, one step at a time, no clock.
   - To-do: "Done today" really means today; older ones fold into "Done earlier". The energy row is gone.
   - Sheets: scrolling inside a sheet never drags the page behind; the title row stays visible.
   - Home Screen app: pull down at the top to refresh; Menu has Refresh. The game page sends its report here.
   Uses the page's globals: S, save, R, SAL, $, $$, T, L, LI, DICT, AR, f12, dkey, NOW, at, openSheet, closeSheet, XB, go,
   openTool, toast, undoToast, vib, esc, TI, toolOf, tName, taskRow, bindTasks, ciBurst, fqSalMark. No images of beings, no music. */
(function(){'use strict';
if(typeof S!=='object'||window.FQCALM)return;
const X=(en,ar,om,so)=>L==='ar'?ar:(LI===0&&om)?om:(LI===1&&so)?so:(LI>=0&&typeof DICT==='object'&&DICT[en])?DICT[en][LI]:en;
const IC=(n,s)=>`<i class="ph ph-${n}"${s?` style="font-size:${s}px"`:''} aria-hidden="true"></i>`;
const E=s=>typeof esc==='function'?esc(s):String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mm=t=>{const[h,m]=t.split(':').map(Number);return h*60+m};
const nowM=()=>{const n=NOW();return n.getHours()*60+n.getMinutes()};
const tdy=()=>dkey(NOW());
const ls={get:(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const phone=()=>innerWidth<700;
const homeOn=()=>{const h=$('s-home');return h&&h.classList.contains('on')};
document.documentElement.classList.add('fqcm');
const SA=!!(navigator.standalone||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches));

/* =============== 1. salah strip =============== */
const sName=s=>T(s[1],s[2]);
function salState(){const day=(S.salah||{})[tdy()]||{},n=nowM();
 return SAL.map((s,i)=>{const st=mm(s[3]),en=i===0?st+70:i<4?mm(SAL[i+1][3]):1440; /* Fajr's time ends at sunrise, about 70 min after Fajr */return{s,i,k:s[0],v:day[s[0]]||'',st,due:st<=n,inT:st<=n&&n<en}})}
function left(min){const h=Math.floor(min/60),m=min%60;
 if(L==='ar')return 'بعد '+(h?AR(h)+' س'+(m?' و'+AR(m)+' د':''):AR(Math.max(1,m))+' د');
 return h?X('in '+h+' h'+(m?' '+m+' min':''),'','sa’aatii '+h+(m?' fi daq '+m:'')+' keessatti',h+' saac'+(m?' iyo '+m+' daq':'')+' kadib'):X('in '+Math.max(1,m)+' min','','daq '+Math.max(1,m)+' keessatti',Math.max(1,m)+' daq kadib')}
function markSal(x){const dk=tdy(),pv=x.v;
 if(typeof window.fqSalMark==='function')fqSalMark(dk,x.k,'on');else{S.salah[dk]=S.salah[dk]||{};S.salah[dk][x.k]='on';save()}
 vib([14,30,14]);try{const b=$('cmSalP');if(b&&window.ciBurst)ciBurst(b)}catch(e){}strip();try{if(window.FQHUB)FQHUB.draw()}catch(e){}
 setTimeout(()=>undoToast(sName(x.s)+' · '+X('On time','في وقتها','Yeroo isaatti','Waqtigeedii'),()=>{if(window.fqSalMark)fqSalMark(dk,x.k,pv);else{S.salah[dk][x.k]=pv;save()}strip()}),60)}
function strip(){const h=$('s-home'),g=$('greet');if(!h||!g)return;let b=$('cmSal');
 if(!b){b=document.createElement('div');b.id='cmSal';b.className='cms';h.appendChild(b)}
 const L5=salState(),n=nowM(),due=L5.filter(x=>x.due&&!x.v).pop();
 let nx=L5.find(x=>!x.due),mins;if(nx)mins=nx.st-n;else{nx=L5[0];mins=1440-n+nx.st}
 /* where "now" sits on the line: from Fajr (0%) to an hour after Isha (100%) */
 const a=L5[0].st,z=L5[4].st+60,pos=Math.max(0,Math.min(100,(n-a)/(z-a)*100)),px=x=>Math.max(0,Math.min(100,(x.st-a)/(z-a)*100));
 b.classList.toggle('due',!!due);
 b.innerHTML=`<button type="button" class="cms-top" id="cmSalO" aria-label="${X("Today's salah",'صلوات اليوم','Salaata harʼaa','Salaadaha maanta')}">
  <span class="cms-l">${due?`<small>${due.inT?X('Now','الآن','Amma','Hadda'):X('Not marked yet','لم تُسجَّل بعد','Hin galmoofne','Lama calaamadin')}</small><b>${sName(due.s)}</b>`
   :`<small>${X('Next salah','الصلاة التالية','Salaata itti aanu','Salaadda xigta')}</small><b>${sName(nx.s)} <span class="cms-tm">${f12(nx.s[3])}</span></b>`}</span>
  ${due?'':`<span class="cms-cd">${left(mins)}</span>`}</button>
  ${due?`<button type="button" class="cms-p" id="cmSalP">${IC('check',16)}${X('Prayed','صلّيت','Salaateera','Waan tukaday')}</button>`:''}
  <div class="cms-line" aria-hidden="true"><span class="cms-rail"><i style="width:${pos}%"></i></span><span class="cms-sun" style="inset-inline-start:${pos}%"></span>
   ${L5.map(x=>`<span class="cms-k ${x.v?(x.v==='exc'?'ex':'ok'):x.due?'due':''}${x===nx&&!due?' nx':''}" style="inset-inline-start:${px(x)}%"></span>`).join('')}</div>
  <div class="cms-names" aria-hidden="true">${L5.map(x=>`<span class="${x===nx&&!due?'nx':''}${x===due?' du':''}"><b>${sName(x.s)}</b>${f12(x.s[3]).replace(/ ?[AP]M$/i,'')}</span>`).join('')}</div>
  <button type="button" class="cms-q" id="cmQ"><span class="cms-qi">${IC('compass',20)}</span><span class="cms-qt"><b>${X('Qibla','القبلة','Qiblaa','Qiblada')}</b><small>${X('Find the direction to the Kaaba','اعرف اتجاه الكعبة','Gara Qiblaa argadhu','Hel jihada Qiblada')}</small></span>${IC(L==='ar'?'caret-left':'caret-right',16)}</button>`;
 $('cmQ').onclick=()=>{vib(6);go('qibla')};
 $('cmSalO').onclick=()=>{vib(6);if(window.FQHUB&&FQHUB.sheet)FQHUB.sheet();else if(typeof salSheet==='function')salSheet()};
 const p=$('cmSalP');if(p)p.onclick=()=>markSal(due)}

/* =============== 2. next 3 from the schedule =============== */
function nextRows(){if(!window.FQWK||!FQWK.dayModel)return{rows:[],m:null};const m=FQWK.dayModel(),nm=m.nm;
 const timed=[].concat(...m.ps.map(p=>p.rows)).filter(r=>!r.done&&!r.lay&&r.kind!=='sal'&&r.kind!=='ci'&&r.a!=null&&(r.b?r.b>nm:r.a>=nm)).sort((p,q)=>p.a-q.a);
 const any=m.any.filter(r=>!r.done&&!timed.some(t=>t.kind===r.kind&&(t.id===r.id&&r.id!=null||t.sid===r.sid&&r.sid!=null)));
 return{rows:timed.concat(any).slice(0,3),m}}
function nextCard(){const h=$('s-home');if(!h)return;let b=$('cmNx');if(!b){b=document.createElement('section');b.id='cmNx';b.className='cmn';h.appendChild(b)}
 const {rows,m}=nextRows();const nm=m?m.nm:nowM();
 b.innerHTML=`<div class="cmn-h"><b>${X('Next up','التالي','Kan itti aanu','Waxa xiga')}</b><button type="button" class="cmn-lk" id="cmDay">${X('My whole day','يومي كاملًا','Guyyaa koo guutuu','Maalintayda oo dhan')}${IC(L==='ar'?'caret-left':'caret-right',14)}</button></div>
  ${rows.length?`<div class="dp cmn-l">${rows.map(r=>FQWK.rowHTML(r,nm)).join('')}</div>`
   :`<div class="cmn-e"><p>${X('Nothing planned next.','لا شيء مخطط بعد الآن.','Wanti itti aanee karoorfame hin jiru.','Wax xiga lama qorsheyn.')}</p><button type="button" class="cmn-add" id="cmPlan">${IC('plus',16)}${X('Add to my day','أضف إلى يومي','Guyyaa koottan dabaluu','Ku dar maalintayda')}</button></div>`}
  <button type="button" class="cmn-t" id="cmTired"><span class="cmn-ti">${IC('battery-low',18)}</span><span><b>${X('Tired? Start with one small thing','متعب؟ ابدأ بشيء صغير واحد','Dadhabdee? Waan xiqqoo tokkoon jalqabi','Ma daalan tahay? Ku bilow hal shay oo yar')}</b></span>${IC(L==='ar'?'caret-left':'caret-right',15)}</button>`;
 if(rows.length&&FQWK.bindPlan)FQWK.bindPlan('#cmNx',()=>{try{nextCard()}catch(e){}try{if(FQWK.dayPlan)FQWK.dayPlan()}catch(e){}});
 $('cmDay').onclick=()=>{vib(6);openAcc('plan',true)};
 if($('cmPlan'))$('cmPlan').onclick=()=>{vib(6);if(window.FQPL&&FQPL.hub)FQPL.hub();else go('todo')};
 $('cmTired').onclick=()=>{vib(6);tired()}}

/* =============== 3. pinned places =============== */
const PLACES=()=>[
 ['quran','book-open-text',X("Qur'an",'القرآن',"Qur'aana","Qur'aanka"),()=>go('quran')],
 ['dhikr','sun-horizon',X('Adhkar','الأذكار','Azkaara','Adkaarta'),()=>go('dhikr')],
 ['tasbih','circles-three',X('Tasbih','التسبيح','Tasbiiha','Tasbiixda'),()=>{go('dhikr',false);setTimeout(()=>{if(typeof window.tasbihPlus==='function')tasbihPlus(null);else{const b=$('tsbBtn');if(b)b.click()}},80)}],
 ['todo','list-checks',X('To-do','المهام','Hojii','Hawlaha'),()=>go('todo')],
 ['cal','calendar-dots',X('Calendar','التقويم','Kaalaandara','Jadwalka'),()=>go('cal')],
 ['plan','calendar-check',X('My week','أسبوعي','Torbee koo','Toddobaadkayga'),()=>{if(window.FQWK&&FQWK.weekSheet)FQWK.weekSheet();else go('cal')}],
 ['coach','signpost',X('Coach','المدرّب','Gorsaa','Tababbare'),()=>{if(window.FQPL)FQPL.hub();else if(window.FQCO)FQCO.open()}],
 ['qibla','compass',X('Qibla','القبلة','Qiblaa','Qiblada'),()=>go('qibla')]];
function placeOf(id){const p=PLACES().find(x=>x[0]===id);if(p)return{id,ic:IC(p[1],23),n:p[2],f:p[3]};
 try{const t=toolOf(id);if(t)return{id,ic:TI(t.ic,23),n:tName(t),f:()=>openTool(id)}}catch(e){}return null}
function pinsOf(){if(!Array.isArray(S.hpin)){S.hpin=['quran','dhikr','tasbih','todo'].concat((S.pins||[]).filter(x=>x!=='todo')).slice(0,8)}
 return S.hpin.map(placeOf).filter(Boolean).slice(0,8)}
function pinCard(){const h=$('s-home');if(!h)return;let b=$('cmPin');if(!b){b=document.createElement('section');b.id='cmPin';b.className='cmp';h.appendChild(b)}
 const P=pinsOf();
 b.innerHTML=`<div class="cmn-h"><b>${X('Pinned','المثبّتة','Kan qabsiifame','Kuwa la dhejiyey')}</b><button type="button" class="cmn-lk" id="cmPinE">${IC('push-pin',14)}${X('Edit','تعديل','Gulaali','Wax ka beddel')}</button></div>
  <div class="cmp-g">${P.map(p=>`<button type="button" class="cmp-t" data-cmp="${E(p.id)}"><span class="cmp-i">${p.ic}</span><b>${E(p.n)}</b></button>`).join('')}</div>`;
 $$('#cmPin [data-cmp]').forEach(x=>x.onclick=()=>{vib(6);const p=P.find(q=>q.id===x.dataset.cmp);if(p)p.f()});
 $('cmPinE').onclick=()=>{vib(6);pinSheet()}}
function pinSheet(){const all=PLACES().map(p=>p[0]).concat((typeof TOOLS!=='undefined'?TOOLS:[]).map(t=>t.id),(S.lists||[]).map(l=>l.id)).filter((v,i,a)=>a.indexOf(v)===i);
 const cur=(S.hpin||[]).slice();
 const draw=()=>{openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${X('Pinned on Home','المثبّتة في الرئيسية','Mana irratti kan qabsiifame','Kuwa ku dhejisan Hoyga')}</h1>${XB}</div>
  <p class="note">${X('Tap to pin or unpin. Up to 8.','اضغط للتثبيت أو الإزالة. حتى ٨.','Qabsiisuuf ykn kaasuuf tuqi. Hanga 8.','Taabo si aad u dhejiso ama uga saarto. Ilaa 8.')}</p>
  <div class="cmp-ed">${all.map(placeOf).filter(Boolean).map(p=>{const on=cur.includes(p.id);return `<button type="button" class="cmp-r${on?' on':''}" data-cpe="${E(p.id)}" aria-pressed="${on}"><span class="cmp-i">${p.ic}</span><b>${E(p.n)}</b><span class="cmp-ck">${on?IC('check',15):''}</span></button>`}).join('')}</div>`);
  $$('#sh [data-cpe]').forEach(b=>b.onclick=()=>{const id=b.dataset.cpe,i=cur.indexOf(id);if(i>=0)cur.splice(i,1);else{if(cur.length>=8){toast(X('Home holds 8. Unpin one first.','الرئيسية تتسع لـ ٨. أزل واحدة أولًا.'));return}cur.push(id)}
   vib(8);S.hpin=cur.slice();save();pinCard();const sc=$('sh').scrollTop;draw();$('sh').scrollTop=sc})};draw()}

/* =============== 4. everything else folds away =============== */
const ACC=()=>[
 ['plan','dayP','calendar-check',X('My whole day','يومي كاملًا','Guyyaa koo guutuu','Maalintayda oo dhan'),()=>{try{const m=FQWK.dayModel();return L==='ar'?'تم '+AR(m.dn)+' من '+AR(m.tot):X(m.dn+' of '+m.tot+' done','',m.dn+' / '+m.tot,m.dn+' / '+m.tot)}catch(e){return ''}}],
 ['ci','ci','list-checks',X('Daily checklist','قائمة اليوم','Tarree guyyaa','Liiska maalinta'),()=>{const t=$('ci')&&$('ci').querySelector('.cih small,.ci-h small,small');return t?t.textContent.trim().slice(0,26):''}],
 ['coach','plC','signpost',X('Your coach','مدرّبك','Gorsaa kee','Tababbarahaaga'),()=>''],
 ['hub','fhHub','squares-four',X('Everything in one place','كل شيء في مكان واحد','Wanti hundi bakka tokkotti','Wax walba hal meel'),()=>''],
 ['rm','fqmH','calendar-star',X('Blessed days','الأيام الفاضلة','Guyyoota eebbifamoo','Maalmaha barakaysan'),()=>{const t=$('fqmH')&&$('fqmH').querySelector('b,h3,strong');return t?t.textContent.trim().slice(0,48):''}],
 ['why','fqWhy','heart',X('My reasons','أسبابي','Sababoota koo','Sababahayga'),()=>'']];
let OPEN=ls.get('fq5.cmOpen',{});
function openAcc(k,force){OPEN[k]=force===true?true:!OPEN[k];ls.set('fq5.cmOpen',OPEN);accs();todoFolds();if(OPEN[k]){const el=$('cmA-'+k);if(el)setTimeout(()=>el.scrollIntoView({behavior:'smooth',block:'start'}),60)}}
function folds(scr,list,o){const h=$(scr);if(!h)return;
 list.forEach(([k,id,ic,t,sub])=>{const el=$(id);let a=$('cmA-'+k);
  if(!el){if(a)a.hidden=true;return}
  if(!a){a=document.createElement('button');a.type='button';a.id='cmA-'+k;a.className='cma';h.appendChild(a);a.onclick=()=>{vib(6);openAcc(k)}}
  a.hidden=false;const on=!!OPEN[k],s=on?'':sub();
  a.innerHTML=`<span class="cma-i">${IC(ic,18)}</span><b>${t}</b>${s?`<small>${E(s)}</small>`:''}${IC('caret-down',15)}`;a.classList.toggle('open',on);a.setAttribute('aria-expanded',on);
  a.style.order=o;el.style.order=o+1;el.classList.toggle('cm-shut',!on);el.classList.add('cm-in');if(k==='rm'){const q=$('fqmQ');if(q){q.style.order=o+1;q.classList.toggle('cm-shut',!on)}}
  o+=2});
 /* the first and last folded rows get rounded ends, so they read as one calm list */
 const vis=list.map(x=>$('cmA-'+x[0])).filter(a=>a&&!a.hidden);vis.forEach((a,i)=>{a.classList.toggle('first',i===0);a.classList.toggle('last',i===vis.length-1)})}
function accs(){folds('s-home',ACC(),20)}
const TACC=()=>[
 ['sty','wkSty','chart-line-up',X('Small steps add up','الخطوات الصغيرة تتراكم','Tarkaanfiin xiqqaan walitti dabalama','Tallaabooyinka yaryar way isku darmaan'),()=>''],
 ['vday','vpBox','clock',X('My day on a timeline','يومي على خط زمني','Guyyaa koo sararaan','Maalintayda oo xariiq ah'),()=>'']];
function todoFolds(){if(phone())folds('s-todo',TACC(),20)}
/* =============== Home Screen app: open the full website in Safari =============== */
function webBtn(){const h=$('s-home');if(!h||!SA)return;let b=$('cmWeb');
 if(!b){b=document.createElement('button');b.type='button';b.id='cmWeb';b.className='cmw';h.appendChild(b);b.onclick=openSafari}
 b.innerHTML=`<span class="cmw-i">${IC('compass',18)}</span><span><b>${X('Open in Safari','افتح في Safari','Safari keessatti bani','Ku fur Safari')}</b><small>${X('The full website, with Safari’s refresh and share','الموقع كاملًا مع تحديث Safari والمشاركة','Weebsaayitii guutuu','Websaydka oo dhan')}</small></span>${IC('arrow-up-right',15)}`}
function openSafari(){vib(8);const u=location.origin+location.pathname.replace(/index\.html$/,'')+'?from=app#home';
 /* iPhone: x-safari-https opens Safari itself (iOS 17+); older iPhones get a normal new-window link */
 const t=Date.now();try{location.href='x-safari-'+u}catch(e){}
 setTimeout(()=>{if(document.visibilityState==='visible'&&Date.now()-t<2500){const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove()}},900)}
function home(){if(!$('s-home'))return;try{webBtn()}catch(e){}
 try{strip()}catch(e){console.error(e)}try{nextCard()}catch(e){console.error(e)}try{pinCard()}catch(e){console.error(e)}try{accs()}catch(e){console.error(e)}}

/* =============== 5. one small thing (tired days) =============== */
const SMALL=()=>[
 ['armchair',X('Sit up where you are and take three slow breaths.','اعتدل في مكانك وخذ ثلاثة أنفاس هادئة.','Achuma jirtutti ol taa’i, si suuta hafuura sadii baafadhu.','Meesha aad joogto toos u fadhiiso, saddex neef oo tartiib ah qaado.')],
 ['drop-half',X('Take a few sips of water.','اشرب رشفات من الماء.','Bishaan muraasa dhugi.','Cab dhowr qurub oo biyo ah.')],
 ['circles-three',X('Say SubhanAllah 10 times, right where you are.','قل سبحان الله ١٠ مرات وأنت في مكانك.','Achuma jirtutti SubhanAllah si 10 jedhi.','Meesha aad joogto, dheh SubhanAllah 10 jeer.')],
 ['hand-arrow-up',X('Stretch your arms up high, then let them drop.','مدّ ذراعيك إلى الأعلى ثم أرخهما.','Harka kee ol diriirsi, achiis gadi lakkisi.','Gacmahaaga kor u fidi, kadibna hoos u sii daa.')],
 ['lightbulb',X('Turn on a light or open the curtain.','أشعل الضوء أو افتح الستارة.','Ibsaa qabsiisi ykn golgaa bani.','Shid nalka ama fur daaha.')],
 ['footprints',X('Put both feet on the floor and stand up once.','ضع قدميك على الأرض وقف مرة واحدة.','Miilla lamaan lafa irra kaa’ii al tokko ka’i.','Labada cagood dhulka dhig oo hal mar istaag.')],
 ['drop',X('Wash your face with cool water.','اغسل وجهك بماء بارد.','Fuula kee bishaan qorraa’aan dhiqadhu.','Wejigaaga ku dhaq biyo qabow.')]];
let TI_=0,TDONE=0;
function firstStep(){try{const {rows}=nextRows();const r=rows[0];if(!r)return null;
  if(r.kind==='blk'&&FQWK.blk){const b=FQWK.blk(r.sid),sd=(((S.wk||{}).sd||{})[tdy()]||{})[r.sid]||[];const st=(b&&b.st||[]).find(s=>!sd.includes(s.id));if(st&&st.t)return{t:st.t,of:r.t,r}}
  if(r.kind==='task'){const t=(S.tasks||[]).find(x=>x.id===r.id);const st=t&&(t.st||[]).find(s=>!s.d);if(st&&st.t)return{t:st.t,of:r.t,r};return{t:X('Only look at “'+r.t+'”. Nothing else yet.','انظر فقط إلى «'+r.t+'». لا شيء غيره الآن.'),of:r.t,r}}
  return{t:X('Only look at “'+r.t+'”. Nothing else yet.','انظر فقط إلى «'+r.t+'». لا شيء غيره الآن.'),of:r.t,r}}catch(e){return null}}
function tired(){TI_=0;TDONE=0;tDraw()}
function tDraw(){const L7=SMALL(),fs=firstStep();
 /* first the body (seated), then, once one small thing is done, the first step of what is next */
 const useStep=TDONE>0&&fs&&TI_%3===0;const it=useStep?['arrow-right',fs.t]:L7[TI_%L7.length];
 openSheet(`<div class="hd sub cmt-hd"><span style="width:44px"></span><h1>${X('One small thing','شيء صغير واحد','Waan xiqqoo tokko','Hal shay oo yar')}</h1>${XB}</div>
 <div class="cmt">
  <p class="cmt-k">${TDONE?X('That counts. Here is the next one.','هذا يُحسب لك. وهذه التالية.','Sun ni lakkaa’ama. Kunoo kan itti aanu.','Taasi waa la tiriyey. Kan xiga waa kan.'):X('No need to do it all. Just this one.','لا داعي لفعل كل شيء. هذه فقط.','Hunda gochuun hin barbaachisu. Kana qofa.','Looma baahna inaad wax walba qabato. Kan keliya.')}</p>
  <div class="cmt-c" id="cmtC"><span class="cmt-i">${IC(it[0],26)}</span><b dir="auto">${E(it[1])}</b>${useStep?`<small dir="auto">${X('First step of','أول خطوة من','Tarkaanfii jalqabaa','Tallaabada koowaad ee')} ${E(fs.of)}</small>`:''}</div>
  ${TDONE?`<div class="cmt-dots" aria-hidden="true">${Array.from({length:Math.min(TDONE,8)},()=>'<i></i>').join('')}</div>`:''}
  <button type="button" class="cmt-ok" id="cmtOk">${IC('check',18)}${X('I did it','فعلتها','Nan godhe','Waan sameeyey')}</button>
  <button type="button" class="cmt-an" id="cmtAn">${IC('arrows-clockwise',16)}${X('Something else','شيء آخر','Waan biraa','Wax kale')}</button>
  <a class="cmt-ln" href="https://sunnah.com/bukhari:6464"><span class="ar" lang="ar" dir="rtl">وَأَنَّ أَحَبَّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ</span>${L==='ar'?'':`<span>“${X('The most beloved deeds to Allah are the most regular, even if little.','')}”</span>`}<small>${X('Sahih al-Bukhari 6464','صحيح البخاري ٦٤٦٤')} ${IC('arrow-up-right',11)}</small></a>
  ${window.FQPL&&FQPL.stuck?`<button type="button" class="cmt-co" id="cmtCo">${IC('lifebuoy',16)}${X('Talk it through with my coach','تحدّث مع مدرّبي','Gorsaa koo waliin dubbadhu','La hadal tababbarahayga')}</button>`:''}
 </div>`);
 $('cmtOk').onclick=()=>{TDONE++;TI_++;vib([12,30,12]);try{if(window.ciBurst)ciBurst($('cmtC'))}catch(e){}const c=$('cmtC');if(c)c.classList.add('cmt-yes');
  setTimeout(()=>{if($('cmtOk')&&$('sh').classList.contains('on'))tDraw()},650)};
 $('cmtAn').onclick=()=>{TI_++;vib(6);const c=$('cmtC');if(c){c.classList.add('cmt-out');setTimeout(tDraw,180)}else tDraw()};
 if($('cmtCo'))$('cmtCo').onclick=()=>{closeSheet();setTimeout(()=>FQPL.stuck(),260)}}

/* =============== 6. To-do: done today means today =============== */
/* each finished task gets the day it was finished (dn). Ones finished before this update count as earlier.
   A task we saw in the open list a moment ago and now find finished was finished today. */
let OPENIDS=null;
function stampDone(){let ch=0;const k=tdy(),was=OPENIDS||new Set();(S.done||[]).forEach(t=>{if(t&&t.dn==null){t.dn=was.has(t.id)?k:'';ch++}});(S.tasks||[]).forEach(t=>{if(t&&t.dn!=null){delete t.dn;ch++}});OPENIDS=new Set((S.tasks||[]).map(t=>t.id));return ch}
stampDone();
function todoFix(){const sc=$('s-todo');if(!sc)return;if(stampDone())try{save()}catch(e){}
 if(S.energy){S.energy='';try{save()}catch(e){}}
 const k=tdy(),seen=new Set(),td=[],old=[];(S.done||[]).forEach(t=>{const key=(t.t||'').trim().toLowerCase();if(t.dn===k){if(seen.has(key))return;seen.add(key);td.push(t)}else old.push(t)});
 const box=$('tDone');if(!box)return;
 box.innerHTML=(td.length?td.map(t=>taskRow(t,1)).join(''):`<p class="empty">${X('Finished tasks show here','تظهر هنا المهام المنجزة','Hojiin xumurame asitti mul’ata','Hawlaha la dhammeeyey halkan ayay ka muuqdaan')}</p>`)
  +(old.length?`<button type="button" class="cmd-old${OPEN.done?' open':''}" id="cmdOld" aria-expanded="${!!OPEN.done}">${X('Done earlier','أُنجز سابقًا','Kanaan dura xumurame','Hore loo dhammeeyey')} <em>${L==='ar'?AR(old.length):old.length}</em>${IC('caret-down',14)}</button>${OPEN.done?`<div class="cmd-ol">${old.slice(0,30).map(t=>taskRow(t,1)).join('')}</div>`:''}`:'');
 try{bindTasks(box)}catch(e){}
 const b=$('cmdOld');if(b)b.onclick=()=>{OPEN.done=!OPEN.done;ls.set('fq5.cmOpen',OPEN);vib(6);todoFix()};
 /* the energy row becomes one gentle way in for tired days */
 const en=$('en');if(en&&!$('cmTd')){en.insertAdjacentHTML('afterend',`<button type="button" class="cmn-t solo" id="cmTd"><span class="cmn-ti">${IC('battery-low',18)}</span><span><b>${X('Tired? Start with one small thing','متعب؟ ابدأ بشيء صغير واحد','Dadhabdee? Waan xiqqoo tokkoon jalqabi','Ma daalan tahay? Ku bilow hal shay oo yar')}</b></span>${IC(L==='ar'?'caret-left':'caret-right',15)}</button>`);$('cmTd').onclick=()=>{vib(6);tired()}}}
setInterval(()=>{if(stampDone()){try{save()}catch(e){}if($('s-todo')&&$('s-todo').classList.contains('on'))todoFix()}},3000);

/* =============== 7. sheets: no page drag behind, title row stays =============== */
{const sh=$('sh');if(sh){const sync=()=>document.documentElement.classList.toggle('cm-lock',sh.classList.contains('on'));new MutationObserver(sync).observe(sh,{attributes:true,attributeFilter:['class']});sync()}}

/* =============== 8. refresh: pull down at the top (Home Screen app) + Menu row =============== */
function doRefresh(){vib(10);const p=$('cmPull');if(p){p.classList.add('go')}try{sessionStorage.setItem('fq5.refresh','1')}catch(e){}setTimeout(()=>location.reload(),280)}
if(SA){let y0=null,dy=0,pl=null;const PULL=78;
 const ok=e=>!document.documentElement.classList.contains('cm-lock')&&(scrollY||document.documentElement.scrollTop)<=0&&!e.target.closest('input,textarea,select,.sh,#zr,.tbw,.gmo,.mq,[data-noswipe]');
 addEventListener('touchstart',e=>{y0=null;if(e.touches.length!==1||!ok(e))return;y0=e.touches[0].clientY;dy=0},{passive:true});
 addEventListener('touchmove',e=>{if(y0==null)return;dy=e.touches[0].clientY-y0;if(dy<=0||(scrollY||0)>0){if(pl)pl.style.opacity=0;return}
  if(!pl){pl=document.createElement('div');pl.id='cmPull';pl.className='cmpl';pl.innerHTML=IC('arrow-clockwise',20);document.body.appendChild(pl)}
  const f=Math.min(1,dy/PULL);pl.style.opacity=f;pl.style.transform=`translate(-50%,${Math.min(dy*.45,46)}px) rotate(${f*270}deg)`;pl.classList.toggle('ready',f>=1)},{passive:true});
 addEventListener('touchend',()=>{if(y0==null)return;const go_=dy>=PULL&&(scrollY||0)<=0;y0=null;if(go_){doRefresh();return}if(pl){pl.style.opacity=0;pl.style.transform='translate(-50%,0)'}},{passive:true})}
if((()=>{try{return sessionStorage.getItem('fq5.refresh')}catch(e){return null}})()){try{sessionStorage.removeItem('fq5.refresh')}catch(e){}setTimeout(()=>toast(X('Refreshed','تم التحديث','Haaromfameera','Waa la cusbooneysiiyey')),900)}
/* Menu (⋯ on Home) gets a Refresh row, so the Home Screen app always has one */
{const sh=$('sh');if(sh)new MutationObserver(()=>{const s=$('fhmS');if(s&&!$('cmRf')){s.insertAdjacentHTML('beforebegin',`<button type="button" class="fhm-r" id="cmRf"><span class="fhm-i"><i class="ph ph-arrow-clockwise"></i></span><span>${X('Refresh','تحديث','Haaromsi','Cusboonaysii')}</span><i class="ph ph-caret-right flip fhm-c"></i></button>`);$('cmRf').onclick=()=>{closeSheet();doRefresh()}}}).observe(sh,{childList:true})}

/* =============== 9. a report sent from the game page =============== */
{const q=new URLSearchParams(location.search);if(q.get('report')==='game'){let shot=null;try{shot=sessionStorage.getItem('fq5.gameShot');sessionStorage.removeItem('fq5.gameShot')}catch(e){}
 try{history.replaceState(null,'',location.pathname+location.hash)}catch(e){}
 const t0=Date.now(),tryOpen=()=>{if(typeof window.FQREPORT==='function'){FQREPORT(shot||null,'game')}else if(Date.now()-t0<8000)setTimeout(tryOpen,300)};setTimeout(tryOpen,900)}}

/* =============== wiring =============== */
if(R&&R.home){const _h=R.home;R.home=function(){if(stampDone())try{save()}catch(e){}const r=_h.apply(this,arguments);if(phone())home();return r}}
if(R&&R.todo){const _t=R.todo;R.todo=function(){const r=_t.apply(this,arguments);try{todoFix()}catch(e){console.error(e)}setTimeout(()=>{try{todoFolds()}catch(e){}},0);return r}}
if(window.FQWK&&FQWK.rer){const _r=FQWK.rer;FQWK.rer=function(){const r=_r.apply(this,arguments);try{if(phone()&&homeOn())home()}catch(e){}return r}}
setInterval(()=>{if(phone()&&homeOn()&&document.visibilityState==='visible')try{strip();accs()}catch(e){}},30000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&phone()&&homeOn())home()});
addEventListener('resize',()=>{document.documentElement.classList.toggle('cm-ph',phone());if(phone()&&homeOn())home()});
document.documentElement.classList.toggle('cm-ph',phone());
if(phone())home();try{if($('s-todo')&&$('s-todo').classList.contains('on'))todoFix()}catch(e){}
setTimeout(()=>{if(phone()&&homeOn())home()},1500);
window.FQCALM={home,tired,strip,nextCard,pinSheet,openAcc,todoFix,doRefresh};
})();
