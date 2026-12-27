/* Fastaqim adhkar reader (v7). (c) Fastaqim, all rights reserved.
   One surah or one dhikr at a time. Audio for each one repeats the number of times it should be said,
   counts each time by itself, then moves on. Tap anywhere to count. Tap a word (Word by word) to hear it,
   read it and see its meaning. Text size slider and pinch to zoom.
   Loaded last (defer). Replaces the older reader functions zOpen/zDraw/zNext/zIndex/zTap/zClose and draws into #zr. */
(function(){
'use strict';
if(typeof ZK!=='object'||!document.getElementById('zr'))return;
const ROOT=/\/next\/v6\//.test(location.pathname)?'../../':'';
const FT=(e,a,o,s)=>L==='ar'?a:LI===0?(o||e):LI===1?(s||e):e;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $=id=>document.getElementById(id);
const N=n=>AR(n);
const STORE='fqz';                                   // reader settings on this phone (+ S.zs for the shared ones)
const D={size:1,ar:1,tr:1,me:1,auto:1,rep:'n',rate:1,tapw:0};
const st=Object.assign({},D,store(STORE)||{});
if(!st.m2){st.rep='n';delete st.wbw;st.m2=1;store(STORE,st)}   // 24 Nov: 'As many times as needed' is everyone's default; whole-page word mode replaced by tap-a-word card
if(S.zs){['ar','tr','me','auto'].forEach(k=>{if(S.zs[k]!=null&&(store(STORE)||{})[k]==null)st[k]=S.zs[k]});if(S.zs.size&&!(store(STORE)||{}).size)st.size=S.zs.size}
if(!st.m3){st.tapw=1;st.m3=1;store(STORE,st)}   // 1 Dec: one tap on a word opens it (hear it, its meaning); tap anywhere else or the counter to count
const saveSt=()=>{store(STORE,st);S.zs=Object.assign(S.zs||{},{ar:st.ar,tr:st.tr,me:st.me,auto:st.auto,size:st.size});save()};

try{if((S.zkv||0)<2){Object.values(S.zk||{}).forEach(d=>['morning','evening'].forEach(k=>{const o=d&&d[k];if(!o)return;const n={};Object.keys(o).forEach(x=>{const m=/^(\d+)(\..+)?$/.exec(x);if(m)n[(+m[1]+1)+(m[2]||'')]=o[x];else n[x]=o[x]});d[k]=n}));S.zkv=2;save()}}catch(e){}
try{if((S.zkv||0)<3){Object.values(S.zk||{}).forEach(d=>['morning','evening'].forEach(k=>{const o=d&&d[k];if(!o)return;const n={};Object.keys(o).forEach(x=>{const m=/^(\d+)(\..+)?$/.exec(x);if(m&&+m[1]>=6)n[(+m[1]+2)+(m[2]||'')]=o[x];else n[x]=o[x]});d[k]=n}));S.zkv=3;save()}}catch(e){}
// Ayat al-Kursi after salah: its own one-card set, read again after every salah (the day's tick stays)
if(!ZK.kursi&&ZK.morning&&ZK.morning.items[0]&&ZK.morning.items[0]._qk&&ZK.morning.items[0]._qk[0]==='2:255')ZK.kursi={t:FT('Ayat al-Kursi after salah','آية الكرسي بعد الصلاة','Aayaat al-Kursii salaata booda','Aayatul Kursi salaadda kadib'),items:[Object.assign(Object.create(Object.getPrototypeOf(ZK.morning.items[0])),ZK.morning.items[0],{src:['Hisn al-Muslim 71 (an-Nasa\'i, sahih)','https://sunnah.com/hisn:71'],why:FT('Whoever recites Ayat al-Kursi after every prescribed salah, nothing stands between him and entering Paradise except death.','من قرأ آية الكرسي دبر كل صلاة مكتوبة لم يمنعه من دخول الجنة إلا أن يموت.')})],one:1};
/* ---------- data: words, timings, clips ---------- */
let W=null,WP=null;
function loadWords(){if(!WP)WP=fetch(ROOT+'data/adhkar/words.json').then(r=>r.json()).then(d=>{W=d;return d}).catch(()=>{W={q:{},h:{},c:{},g:{},dur:{}};return W});return WP}
loadWords();
// Qur'an recitation is played from EveryAyah.com, never stored in this project
const AYAH='https://everyayah.com/data/Ghamadi_40kbps/';
const srcOf=f=>/^https:/.test(f)?f:ROOT+f;
// how to say each Qur'an word and its meaning: asked live from Quran.com and kept only while the page is open
const QWL={};
function qLive(keys){keys.filter(k=>k!=='|'&&!QWL[k]).forEach(k=>{QWL[k]=1;
 fetch('https://api.quran.com/api/v4/verses/by_key/'+k+'?words=true&word_translation_language=en').then(r=>r.ok?r.json():null).then(j=>{const ws=((j&&j.verse&&j.verse.words)||[]).filter(w=>w.char_type_name==='word');const wd=W&&W.q[k]&&W.q[k].w;
  if(!wd||ws.length!==wd.length){QWL[k]=0;return}ws.forEach((w,i)=>{wd[i][1]=(w.transliteration&&w.transliteration.text)||'';wd[i][2]=(w.translation&&w.translation.text)||''});
  document.querySelectorAll('#fzT [data-tk="'+k+'"]').forEach(e=>{e.textContent=wd.map(w=>w[1]).join(' ');e.hidden=false})}) // only this line is filled in: redrawing the ayah would swallow a tap made at that moment
  .catch(()=>{QWL[k]=0})})}
// exact word times for every recording, and each recording cut to the dhikr only (tools/hisn-align)
let AL=null;const ALP=fetch(ROOT+'data/adhkar/align.json').then(r=>r.ok?r.json():{}).then(d=>AL=d||{}).catch(()=>AL={});

const SUR={1:['Al-Fatihah','الفاتحة'],2:['Al-Baqarah','البقرة'],3:['Al Imran','آل عمران'],21:['Al-Anbiya','الأنبياء'],112:['Al-Ikhlas','الإخلاص'],113:['Al-Falaq','الفلق'],114:['An-Nas','الناس']};
const QULS=['112:1','112:2','112:3','112:4','|','113:1','113:2','113:3','113:4','113:5','|','114:1','114:2','114:3','114:4','114:5','114:6'];
const ISTI='أَعُوذُ بِٱللَّهِ مِنَ ٱلشَّيۡطَٰنِ ٱلرَّجِيمِ';
// set -> item -> clip file in hisn/clips (male reader of the site's Hisn al-Muslim recording, cut at the dhikr's own words)
const CLIP={
 morning:{2:'m-asbahna',3:'m-bika-asbahna',4:'sayyid-istighfar',5:'bismillah-la-yadurr',8:'subhan-adada',9:'subhan-wabihamdih',10:'astaghfir-atub'},
 evening:{3:'e-bika-amsayna',4:'sayyid-istighfar',5:'bismillah-la-yadurr',8:'audhu-kalimat',9:'subhan-wabihamdih'},  // item 0 = Ayat al-Kursi (24 Nov); 6-7 = al-'afwa wal-'afiyah and radeetu (1 Dec)
 sleep:{3:'bismika-rabbi',4:'bismika-amutu',5:'subhanallah',6:'alhamdulillah',7:'allahu-akbar'},
 ruqyah:{5:'audhu-kalimat',8:'istiadha'}
};
// short names so everyone knows where they are
const NAME={
 'm-asbahna':['We have entered the morning','أصبحنا وأصبح الملك لله'],'e-amsayna':['We have entered the evening','أمسينا وأمسى الملك لله'],
 'm-bika-asbahna':['By You we enter the morning','اللهم بك أصبحنا'],'e-bika-amsayna':['By You we enter the evening','اللهم بك أمسينا'],
 'sayyid-istighfar':['The best way to ask forgiveness','سيد الاستغفار'],'bismillah-la-yadurr':['In the name of Allah, nothing harms','بسم الله الذي لا يضر'],
 'subhan-adada':['Glory be to Allah, as many as His creation','سبحان الله وبحمده عدد خلقه'],'subhan-wabihamdih':['Glory be to Allah and praise be to Him','سبحان الله وبحمده'],
 'astaghfir-atub':['I ask Allah to forgive me','أستغفر الله وأتوب إليه'],'audhu-kalimat':['The perfect words of Allah','أعوذ بكلمات الله التامات'],
 'bismika-rabbi':['In Your name, my Lord, I lie down','باسمك ربي وضعت جنبي'],'bismika-amutu':['In Your name I die and live','باسمك اللهم أموت وأحيا'],
 'subhanallah':['Glory be to Allah','سبحان الله'],'alhamdulillah':['All praise is for Allah','الحمد لله'],'allahu-akbar':['Allah is the Greatest','الله أكبر'],
 'istiadha':['Refuge from Shaytan','الاستعاذة'],'r-tammah':['From every devil and evil eye','أعوذ بكلمات الله التامة'],
 'r-bism3':['In the name of Allah','بسم الله'],'r-qudrah':['Allah and His power','أعوذ بالله وقدرته'],'r-arqik':['Ruqyah of Jibril','بسم الله أرقيك'],
 'd-hamm':['Worry and grief','اللهم إني أعوذ بك من الهم والحزن']
};
const HNAME={'evening:2':'e-amsayna','ruqyah:4':'r-tammah','ruqyah:7':'r-arqik','dua:0':'d-hamm'};

const strip=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/\(×\s*\d+\)/g,' ').replace(/۝/g,' ').replace(/\s+/g,' ').trim();
const nkey=w=>w.replace(/[،,.؛:!?«»"]/g,'');
// evening wording in the extra adhkar (the hadith gives it: "and in the evening he said amsayna...")
const EVE=[[/^اصبحنا$/,'أَمْسَيْنَا'],[/^اصبحت$/,'أَمْسَيْتُ'],[/^اصبح$/,'أَمْسَى']];
function eveWord(t){const m=/^([\s\S]*?)([،,.؛:]*)$/.exec(t);let core=m[1],pun=m[2];let pre='';let n=lo(nrm2(core));if(/^[وف]/.test(n)&&n.length>4){pre=n[0]==='و'?'وَ':'فَ';n=n.slice(1)}
 for(const [re,to] of EVE)if(re.test(n))return pre+to+pun;return null}
const isEve=()=>ZS&&ZS.set==='ex';
function shownWords(s){const ws=hWords(s.ar);if(isEve())ws.forEach(w=>{const r=eveWord(w.ar);if(r){w.ar=r;w.ev=1}});return ws}
function hWords(ar){return strip(ar).split(' ').filter(Boolean).map(w=>{const k=nkey(w),g=(W&&W.h[k])||['',''];return{ar:w,k,tr:g[0],en:g[1]}})}

/* ---------- steps: Qur'an items split per surah; ruqyah "bismillah x3 then ... x7" split in two ---------- */
const CACHE={};
function steps(set){if(CACHE[set])return CACHE[set];const z=ZK[set],out=[];
 z.items.forEach((it,j)=>{
  let qk=it._qk||(set==='sleep'&&j===2?QULS:null);
  if(!qk&&it.mt==='q'&&/class="an"/.test(it.ar))qk=QULS;
  if(qk){const groups=[];let g=[];qk.forEach(k=>{if(k==='|'){groups.push(g);g=[]}else g.push(k)});groups.push(g);
   groups.forEach((keys,k)=>out.push({j,k:groups.length>1?k:null,parts:groups.length,n:it.n,q:true,keys,pre:(it.pre==='isti'||(/^أَعُوذُ/.test(strip(it.ar))&&keys[0]==='2:255')||(k===0&&['112:1','2:285','3:190','1:1'].includes(keys[0]))),it,src:it.src,why:k===0||groups.length===1?it.why:''}));
   return}
  if(set==='ruqyah'&&/\(×\s*3\)/.test(it.ar)){const a='بِسْمِ اللَّهِ',b=strip(it.ar).replace(/^بِسْمِ اللَّهِ\s*/,'');
   out.push({j,k:0,parts:2,n:3,q:false,ar:a,tr:'Bismillāh',me:FT('In the name of Allah. Put your hand on the place that hurts and say it three times.','بسم الله، ضع يدك على الذي تألّم من جسدك وقلها ثلاثًا.'),it,src:it.src,name:'r-bism3'});
   out.push({j,k:1,parts:2,n:7,q:false,ar:b,tr:'Aʿūdhu billāhi wa qudratihi min sharri mā ajidu wa uḥādhir',me:FT('I seek refuge in Allah and His power from the evil of what I feel and what I fear. Say it seven times.','أعوذ بالله وقدرته من شر ما أجد وأحاذر، سبع مرات.'),it,src:it.src,name:'r-qudrah'});return}
  if(it.au||it.hn||it._ex){out.push({j,k:null,parts:1,n:it.n,q:false,ar:strip(it.ar),tr:it.tr,me:it._en?FT(it._en,''):null,it,src:it.src,why:it.why,au:it.au,ti:it.ti});return}
  const clip=(CLIP[set]||{})[j];const la=clip?null:libAu(it.ar);
  out.push({j,k:null,parts:1,n:it.n,q:false,ar:strip(it.ar),tr:it.tr,it,src:it.src,why:it.why,clip,name:clip||HNAME[set+':'+j],au:la&&la.f,mw:la&&la.mw})});
 /* 8 Dec: her own list: hidden items and her order (S.zc[set]={o:[keys],h:{key:1}}); counts stay as in the hadith */
 const C=(S.zc||{})[set];let res=out;if(C){const kk=s=>s.j+'.'+(s.k==null?'':s.k);res=out.filter(s=>!(C.h||{})[kk(s)]);if(C.o&&C.o.length){const pos={};C.o.forEach((k,i)=>pos[k]=i);res=res.map((s,i)=>[s,pos[kk(s)]!=null?pos[kk(s)]:1000+i]).sort((a,b)=>a[1]-b[1]).map(a=>a[0])}if(!res.length)res=out}
 return CACHE[set]=res}
const skey=s=>s.j+'.'+(s.k==null?'':s.k);
function allSteps(set){const keep=S.zc;S.zc=null;delete CACHE[set];const a=steps(set);S.zc=keep;delete CACHE[set];return a}
function listSheet(){const set=ZS.set;S.zc=S.zc||{};const C=S.zc[set]=S.zc[set]||{o:[],h:{}};C.h=C.h||{};
 const all=allSteps(set);const pos={};(C.o||[]).forEach((k,i)=>pos[k]=i);const ord=all.map((s,i)=>[s,pos[skey(s)]!=null?pos[skey(s)]:1000+i]).sort((a,b)=>a[1]-b[1]).map(a=>a[0]);
 const nm=s=>title(s)||strip(s.ar||'').split(' ').slice(0,5).join(' ')+'…';
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${esc(FT('My list','قائمتي','Tarree koo','Liiskayga'))}</h1>${XB}</div>
 <p class="note">${esc(FT('Drag ⋮⋮ to change the order. Tap the eye to hide or show one. The words and counts stay exactly as in the hadith.','اسحب ⋮⋮ لتغيير الترتيب، واضغط العين للإخفاء أو الإظهار. تبقى الألفاظ والأعداد كما في الحديث.','Tartiiba jijjiiruuf ⋮⋮ harkisi. Dhoksuuf ija tuqi. Jechoonni fi lakkoofsi akkuma hadiisaatti hafu.','⋮⋮ jiid si aad u beddesho kala horreynta. Il taabo si aad u qariso. Erayada iyo tirada sidooda ayay ahaanayaan.'))}</p>
 <div class="fzl-box" id="fzMl">${ord.map(s=>{const k=skey(s),hd=!!C.h[k];return `<div class="fzl-i${hd?' off':''}" data-mk="${k}"><button class="wk-grip" data-mg aria-label="${esc(FT('Drag to move','اسحب للتحريك'))}"><i class="ph ph-dots-six-vertical"></i></button><span><b dir="auto">${esc(nm(s))}</b><small>×${N(s.n)}</small></span><button class="fzl-eye" data-me aria-label="${esc(FT('Hide or show','إخفاء أو إظهار'))}"><i class="ph ph-${hd?'eye-slash':'eye'}"></i></button></div>`}).join('')}</div>
 <button class="fz-reset" id="fzMlR"><i class="ph ph-arrow-counter-clockwise"></i>${esc(FT('Back to the original list','العودة إلى القائمة الأصلية','Gara tarree jalqabaatti deebi\'i','Ku noqo liiska asalka ah'))}</button>`);
 const box=$('fzMl');const apply=()=>{C.o=[...box.children].map(r=>r.dataset.mk);delete CACHE[set];save();const n=steps(set).length;if(ZS.i>=n)ZS.i=n-1;try{paintSteps();card()}catch(e){}};
 box.querySelectorAll('[data-me]').forEach(b=>b.onclick=()=>{const r=b.closest('.fzl-i'),k=r.dataset.mk;const vis=[...box.children].filter(x=>!C.h[x.dataset.mk]).length;if(!C.h[k]&&vis<=1)return;if(C.h[k])delete C.h[k];else C.h[k]=1;r.classList.toggle('off',!!C.h[k]);b.innerHTML=`<i class="ph ph-${C.h[k]?'eye-slash':'eye'}"></i>`;vib(8);apply()});
 box.querySelectorAll('[data-mg]').forEach(h=>{h.style.touchAction='none';h.onpointerdown=e=>{e.preventDefault();const row=h.closest('.fzl-i'),rows=[...box.children],from=rows.indexOf(row),r0=row.getBoundingClientRect(),y0=e.clientY;let to=from;row.classList.add('drag');vib(10);try{h.setPointerCapture(e.pointerId)}catch(_){}
  const mids=rows.map(r=>{const b=r.getBoundingClientRect();return b.top+b.height/2});
  h.onpointermove=ev=>{const dy=ev.clientY-y0;row.style.transform=`translateY(${dy}px)`;const c=r0.top+r0.height/2+dy;let t=0;mids.forEach((m,i)=>{if(i!==from&&c>m)t++});if(t!==to){to=t;rows.forEach((r,i)=>{if(i===from)return;const sh=(i>from&&i<=to)?-r0.height:(i<from&&i>=to)?r0.height:0;r.style.transform=sh?`translateY(${sh}px)`:''});vib(6)}};
  h.onpointerup=h.onpointercancel=()=>{h.onpointermove=h.onpointerup=h.onpointercancel=null;rows.forEach(r=>r.style.transform='');row.classList.remove('drag');if(to!==from){const ref=rows.filter((_,i)=>i!==from)[to]||null;box.insertBefore(row,ref);apply()}}}});
 $('fzMlR').onclick=()=>{delete S.zc[set];delete CACHE[set];save();closeSheet();try{paintSteps();card()}catch(e){}toast(FT('Original list back','عادت القائمة الأصلية','Tarreen jalqabaa deebi\'eera','Liiskii asalka ahaa wuu soo noqday'))}}
function title(s){if(s.q){if(s.keys.length===1&&s.keys[0]==='2:255')return FT('Ayat al-Kursi','آية الكرسي','Aayaat al-Kursii','Aayatul Kursi');const su=+s.keys[0].split(':')[0],a=s.keys[0].split(':')[1],b=s.keys[s.keys.length-1].split(':')[1],nm=SUR[su]||['Surah '+su,'سورة '+su];
  const whole=su>=112||su===1;return whole?FT(nm[0],'سورة '+nm[1]):FT(nm[0]+' '+a+(b!==a?'–'+b:''),nm[1]+' '+N(a)+(b!==a?'–'+N(b):''))}
 const nm=NAME[s.name];if(nm)return FT(nm[0],nm[1]);if(s.ti)return FT(s.ti[0],s.ti[1]||s.ti[0]);return ''}

/* ---------- progress (kept in S.zk like before, so Home and Today's list stay right) ---------- */
function P(){const dk=dkey(NOW());S.zk[dk]=S.zk[dk]||{};return S.zk[dk][ZS.set]=S.zk[dk][ZS.set]||{}}
const ck=s=>s.k==null?String(s.j):s.j+'.'+s.k;
function cnt(s,p){p=p||zProg(ZS.set);if(s.k==null)return p[s.j]||0;const v=p[ck(s)];if(v!=null)return v;return (p[s.j]||0)>=s.it.n?s.n:0}
function sync(s,p){if(s.k==null)return;const all=steps(ZS.set).filter(x=>x.j===s.j);const done=all.every(x=>cnt(x,p)>=x.n);p[s.j]=done?s.it.n:Math.min(s.it.n-1,Math.min(...all.map(x=>Math.min(cnt(x,p),x.it.n))))}
const isDone=(s,p)=>cnt(s,p)>=s.n;

/* ---------- audio ---------- */
const A=new Audio();A.preload='auto';A.setAttribute('playsinline','');
const AU={q:[],qi:0,step:-1,on:false,word:null,gap:0,round:0};
function qFor(s){if(s.q){const L=[];const su=+s.keys[0].split(':')[0];
  if(s.keys[0].endsWith(':1')&&su!==1&&su!==9)L.push({f:AYAH+'001001.mp3',tm:'1:1',basm:1});
  s.keys.forEach(k=>{const [a,b]=k.split(':');L.push({f:AYAH+String(a).padStart(3,'0')+String(b).padStart(3,'0')+'.mp3',tm:k})});return L}
 if(s.au)return [{f:s.au}];
 return s.clip?[{f:'hisn/clips/'+s.clip+'.m4a',clip:s.clip}]:[]}
function segDur(x){const d=W&&W.dur&&W.dur[x.f];return d||(AU.q[AU.qi]===x&&isFinite(A.duration)?A.duration:0)}
function total(){return AU.q.reduce((t,x)=>t+segDur(x),0)}
function elapsed(){let t=0;for(let i=0;i<AU.qi;i++)t+=segDur(AU.q[i]);return t+(A.currentTime||0)}
function setRate(){A.defaultPlaybackRate=st.rate;A.playbackRate=st.rate;try{A.preservesPitch=true;A.webkitPreservesPitch=true}catch(e){}}
function loadSeg(i,t){AU.qi=i;const x=AU.q[i];const url=srcOf(x.f);if(!A.src.endsWith(x.f)){A.src=url}setRate();if(t){const go=()=>{try{A.currentTime=t}catch(e){}};if(A.readyState>0)go();else A.addEventListener('loadedmetadata',go,{once:true})}}
function play(){if(!AU.q.length)return;AU.word=null;AU.on=true;if(A.ended||!A.src)loadSeg(AU.qi||0);setRate();A.play().catch(()=>{AU.on=false;toast(FT('Audio could not play','تعذّر تشغيل الصوت','Sagaleen hin taphanne','Codka lama shidi karin'));paintPlayer()});paintPlayer();media()}
function pause(){AU.on=false;clearTimeout(AU.gap);A.pause();paintPlayer()}
function stop(){AU.on=false;clearTimeout(AU.gap);try{waStop()}catch(e){}try{A.pause()}catch(e){}AU.word=null;paintPlayer()}
function restart(){clearTimeout(AU.gap);loadSeg(0,0);try{A.currentTime=0}catch(e){}play()}
function seekTo(sec){let i=0;while(i<AU.q.length-1&&sec>segDur(AU.q[i])){sec-=segDur(AU.q[i]);i++}const was=AU.on;if(i!==AU.qi||!A.src.endsWith(AU.q[i].f))loadSeg(i,sec);else try{A.currentTime=Math.max(0,sec)}catch(e){}if(was)A.play().catch(()=>{});paint()}
function skip(d){seekTo(Math.max(0,Math.min(total()-.2,elapsed()+d)))}
A.addEventListener('ended',()=>{if(AU.word)return;if(AU.qi<AU.q.length-1){loadSeg(AU.qi+1,0);A.play().catch(()=>{});return}roundEnd()});
A.addEventListener('timeupdate',()=>{if(AU.word&&A.currentTime>=AU.word.e){A.pause();AU.word=null;hl(-1)}});
A.addEventListener('pause',()=>{if(!AU.word&&!A.ended&&AU.on&&document.hidden===false){}paintPlayer()});
A.addEventListener('play',paintPlayer);A.addEventListener('loadedmetadata',()=>paintTime());
function roundEnd(){const s=cur();if(!s){stop();return}AU.round++;
 if(st.rep==='loop'){bump(s,'audio',true);AU.gap=setTimeout(()=>{if(AU.on){loadSeg(0,0);A.play().catch(()=>{})}},600);return}
 const done=bump(s,'audio');
 if(st.rep==='n'&&!done){AU.gap=setTimeout(()=>{if(AU.on&&cur()===s){loadSeg(0,0);A.play().catch(()=>{})}},600);return}
 const nx=nextOpen();if(done&&nx>=0){TG.doneAt=Date.now();afterDone(s,AU.on);return}
 AU.on=false;loadSeg(0,0);paintPlayer()}
// highlight the word being read
let RAF=0;function tick(){cancelAnimationFrame(RAF);if(A.paused&&!AU.word){return}const x=AU.q[AU.qi];if(x&&!AU.word){hl(wordAt(x,A.currentTime))}paintTime();RAF=requestAnimationFrame(tick)}
A.addEventListener('playing',tick);A.addEventListener('seeked',()=>{const x=AU.q[AU.qi];if(x)hl(wordAt(x,A.currentTime));paintTime()});
// match the clip's aligned words to the words shown, so each shown word knows where it is in the audio
const nrm=w=>String(w).replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640،,.؛]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/^و(?=..)/,'').replace(/^ال/,'');
const MAPC={};
function clipTimes(clip){if(MAPC[clip])return MAPC[clip];const cw=W.c[clip];if(!cw||!cw.length)return null;const s=cur();if(!s)return null;const dw=hWords(s.ar);
 const sim=(a,b)=>{a=nrm(a);b=nrm(b);if(a===b)return 1;if(!a||!b)return 0;let m=0;for(const ch of a)if(b.includes(ch))m++;return m/Math.max(a.length,b.length)};
 const T=new Array(dw.length).fill(null);let j=0;
 dw.forEach((w,i)=>{let best=-1,bs=.55;for(let k=j;k<Math.min(cw.length,j+3);k++){const v=sim(w.ar,cw[k][2]);if(v>bs){bs=v;best=k}}if(best>=0){T[i]=[cw[best][0],cw[best][1]];j=best+1}});
 // fill gaps by sharing the time between known neighbours
 for(let i=0;i<T.length;i++){if(T[i])continue;let a=i;while(a<T.length&&!T[a])a++;const t0=i?T[i-1][1]:cw[0][0],t1=a<T.length?T[a][0]:cw[cw.length-1][1],n=a-i;for(let k=0;k<n;k++)T[i+k]=[t0+(t1-t0)*k/n,t0+(t1-t0)*(k+1)/n];i=a}
 return MAPC[clip]=T}
const nrm2=w=>String(w).replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').replace(/[^\u0621-\u064A]/g,'');
const lo=w=>w.replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
// the recording's aligned words matched to the words on screen; a word that differs (evening wording) gets no audio
function alTimes(f){const a=AL&&AL[f];const s=cur();if(!a||!a.w||!a.t||!s||s.q)return null;const ws=shownWords(s);const key=f+'|'+ws.map(w=>w.ar).join(' ');if(MAPC[key])return MAPC[key];
 const T=new Array(ws.length).fill(null);let j=0;ws.forEach((w,i)=>{if(w.ev)return;const n=lo(nrm2(w.ar));if(!n){return}for(let k=j;k<Math.min(a.t.length,j+4);k++){if(lo(a.t[k])===n){T[i]=a.w[k];j=k+1;return}}});
 return MAPC[key]=T}
function timesFor(x){if(!W)return null;if(x.f&&AL&&AL[x.f]&&!x.tm){const t=alTimes(x.f);if(t)return t}if(x.clip)return clipTimes(x.clip);const t=W.g[x.tm];return t?t.map(v=>[v[1]/1000,v[2]/1000]):null}
function wordAt(x,t){const T=timesFor(x);if(!T)return -1;for(let i=0;i<T.length;i++){if(T[i]&&t>=T[i][0]-.03&&t<T[i][1]+.04)return (x.off||0)+i}return -2}
let HL=-1;function hl(i){if(i===-2)return;if(i===HL)return;HL=i;const c=$('fzT');if(!c)return;c.querySelectorAll('.fzw.on').forEach(e=>e.classList.remove('on'));if(i<0)return;const seg=AU.qi;const e=c.querySelector(`.fzw[data-s="${seg}"][data-i="${i}"]`);if(e){e.classList.add('on');const r=e.getBoundingClientRect(),b=$('fzB').getBoundingClientRect();if(r.bottom>b.bottom-130||r.top<b.top+20)e.scrollIntoView({block:'center',behavior:'smooth'})}}
// play one word
// one word, cut exactly: the word is decoded once and played sample-accurately from its start to its end (no spill into the next word)
const WA={ctx:null,buf:{},src:null};
function waCtx(){if(!WA.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}WA.ctx=new C()}if(WA.ctx.state!=='running')WA.ctx.resume().catch(()=>{});return WA.ctx}
function waBuf(url){if(!WA.buf[url])WA.buf[url]=fetch(url).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(ab=>new Promise((ok,no)=>WA.ctx.decodeAudioData(ab,ok,no))).catch(e=>{delete WA.buf[url];throw e});return WA.buf[url]}
function waStop(){clearTimeout(WA.rt);if(WA.src){try{WA.src.onended=null;WA.src.stop()}catch(e){}WA.src=null}}
// slow without the deep voice: the word is stretched to twice its length keeping its pitch (WSOLA)
function stretch(ctx,b,a,d,rate){const sr=b.sampleRate,x0=b.getChannelData(0),s0=Math.max(0,Math.floor(a*sr)),n=Math.min(x0.length-s0,Math.floor(d*sr));const x=x0.subarray(s0,s0+n);
 const W=Math.round(sr*.04),H=W>>1,tol=Math.round(sr*.008),out=Math.ceil(n/rate)+W,y=new Float32Array(out),win=new Float32Array(W);for(let i=0;i<W;i++)win[i]=.5-.5*Math.cos(2*Math.PI*i/W);
 let prev=-1;for(let o=0;o+W<out;o+=H){let ia=Math.round(o*rate);if(prev>=0){const nat=prev+H;let best=0,bv=-Infinity;for(let dl=-tol;dl<=tol;dl+=2){const c=ia+dl;if(c<0||c+W>n||nat+W>n)continue;let v=0;for(let i=0;i<W;i+=4)v+=x[c+i]*x[nat+i];if(v>bv){bv=v;best=dl}}ia+=best}
  if(ia<0)ia=0;if(ia+W>n)break;for(let i=0;i<W;i++)y[o+i]+=x[ia+i]*win[i];prev=ia}
 const ob=ctx.createBuffer(1,out,sr);ob.getChannelData(0).set(y);return ob}
// play one word, normal or slow, as many times as chosen (st.wr: 1, 3, 5, or 0 = until you stop it)
function sayWord(seg,i,slow,left){const s=cur();if(!s)return;const x=AU.q[seg];const T=x&&timesFor(x);if(!T||!T[i])return false;
 clearTimeout(AU.gap);AU.on=false;try{A.pause()}catch(e){}waStop();const ctx=waCtx();if(!ctx)return false;
 if(left==null)left=st.wr||1;
 const a=Math.max(0,T[i][0]),d=Math.max(.08,T[i][1]-a);hl(i);paintPlayer();
 waBuf(srcOf(x.f)).then(b=>{waStop();const src=ctx.createBufferSource(),g=ctx.createGain();let off=a,len=d;
  if(slow){const k='s|'+x.f+'|'+a;WA.sb=WA.sb||{};if(!WA.sb[k])WA.sb[k]=stretch(ctx,b,a,d,.5);src.buffer=WA.sb[k];off=0;len=src.buffer.duration}else src.buffer=b;
  src.connect(g);g.connect(ctx.destination);
  const now=ctx.currentTime+.02;g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(1,now+.01);g.gain.setValueAtTime(1,Math.max(now+.01,now+len-.02));g.gain.linearRampToValueAtTime(0,now+len);
  src.start(now,off,len);src.onended=()=>{if(WA.src!==src)return;WA.src=null;const more=left===0||left>1;if(more){WA.rt=setTimeout(()=>sayWord(seg,i,slow,left===0?0:left-1),slow?500:350)}else hl(-1)};WA.src=src}).catch(()=>{ // the sound could not be opened for cutting: play it from the word's start and stop at its end
  if(AU.qi!==seg||!A.src)loadSeg(seg,a);AU.word={e:a+d};const go=()=>{try{A.currentTime=a}catch(e){}A.playbackRate=slow?.5:1;A.play().catch(()=>{AU.word=null;hl(-1)})};if(A.readyState>0)go();else{A.addEventListener('loadedmetadata',go,{once:true});A.load()}});
 return true}
function media(){try{if(!('mediaSession' in navigator))return;const s=cur();navigator.mediaSession.metadata=new MediaMetadata({title:title(s)||ZK[ZS.set].t,artist:'Fastaqim',album:ZK[ZS.set].t,artwork:[{src:ROOT+'icon-512.png',sizes:'512x512',type:'image/png'}]});
 navigator.mediaSession.setActionHandler('play',play);navigator.mediaSession.setActionHandler('pause',pause);
 navigator.mediaSession.setActionHandler('nexttrack',()=>go(ZS.i+1,AU.on));navigator.mediaSession.setActionHandler('previoustrack',()=>go(ZS.i-1,AU.on));
 navigator.mediaSession.setActionHandler('seekto',e=>seekTo(e.seekTime))}catch(e){}}

/* ---------- counting ---------- */
function hap(strong){try{if(window.__tbx&&window.__tbx.haptic){window.__tbx.haptic(strong);return}}catch(e){}vib(strong?[20,40,20]:10)}
// returns true when this step is now done
function bump(s,how,loop){const p=P();const c=cnt(s,p);if(c>=s.n&&!loop)return true;if(c<s.n){p[ck(s)]=c+1;if(s.k!=null)sync(s,p);else p[s.j]=c+1}
 dzAdd(1);save();const done=cnt(s,p)>=s.n;if(how!=='audio')hap(done);paintCount(true);if(isExtra(ZS.set)&&c<s.n)countCredit(s,c+1);
 if(done){paintSteps();if(isExtra(ZS.set)&&c<s.n){extraCredit(s);ZS.got=(ZS.got||0)+1}const all=steps(ZS.set).every(x=>isDone(x,p));if(all&&!loop){setTimeout(finish,700);return true}}
 return done}
// taps: an accidental double tap (under 0.09 s) counts once; taps while moving on are ignored, so nothing is skipped by accident
const TG={last:0,doneAt:0,mv:0};
function tapCount(){const s=cur();if(!s)return;const p=zProg(ZS.set);const now=Date.now();if(now-TG.last<90)return;TG.last=now;
 if(TG.mv)return;
 if(isDone(s,p)){if(now-TG.doneAt<1500)return;const nx=nextOpen();if(nx>=0)go(nx,false);return}
 const done=bump(s,'tap');
 if(done){TG.doneAt=now;const was=AU.on;if(AU.on){clearTimeout(AU.gap);A.pause()}afterDone(s,was)}}
// one finished: a short moment, then the next one (or the "2 more" choice in the extras)
function afterDone(s,was){const nx=nextOpen();if(nx<0){AU.on=false;paintPlayer();return}win();
 TG.mv=setTimeout(()=>{TG.mv=0;if(cur()!==s)return;if(ZS.goal&&(ZS.got||0)>=ZS.goal){moreChoice();return}go(nx,was&&st.auto)},1100)}
// the next one not yet finished: first after this one, then any skipped earlier
function nextOpen(){const ss=steps(ZS.set),p=zProg(ZS.set);for(let k=1;k<ss.length;k++){const i=(ZS.i+k)%ss.length;if(!isDone(ss[i],p))return i}return -1}
// a short moment that recognises the one just finished
function win(){const c=$('zCard');if(!c)return;c.classList.remove('win');void c.offsetWidth;c.classList.add('win');const a=c.querySelector('.fz-arc');if(a&&!a.querySelector('.fz-burst')){let h='';for(let k=0;k<10;k++){const t=k/10*Math.PI*2;h+=`<i style="--x:${Math.cos(t)*34}px;--y:${Math.sin(t)*34}px;--d:${k%2?.05:0}s"></i>`}a.insertAdjacentHTML('beforeend',`<span class="fz-burst">${h}</span>`)}
 const h=$('fzHint');if(h)h.innerHTML=`<span class="fz-ok"><i class="ph fz-b ph-check"></i>${esc(FT('Done. Moving to the next one','تمّ. الانتقال إلى التالي','Xumurame. Gara itti aanutti','Waa la dhammeeyey. U gudbaya kan xiga'))}</span>`}
function undo(){const s=cur();if(!s)return;if(TG.mv){clearTimeout(TG.mv);TG.mv=0;AU.on=false;try{A.pause()}catch(e){}paintPlayer()}const p=P();const c=cnt(s,p);if(!c)return;p[ck(s)]=c-1;if(s.k!=null)sync(s,p);else p[s.j]=c-1;save();hap(false);paintCount();paintSteps()}
function finish(){stop();try{const set=ZS.set;if(['morning','evening','sleep','kursi'].includes(set)){const dk=dkey(NOW());S.ci=S.ci||{};S.ci[dk]=S.ci[dk]||{};if(!S.ci[dk][set]){S.ci[dk][set]=true;const c=(typeof CI!=='undefined'?CI:[]).find(x=>x[0]===set);if(c)star('ci-'+set+'-'+dk,c[1]);save();if(typeof renderCI==='function'&&$('ci'))renderCI()}}}catch(e){}try{celebrate(ZS.set)}catch(e){}try{const h=document.querySelector('#cel h2');if(h&&ZS&&ZS.set!=='sleep')h.textContent=FT('All done. May Allah accept it.','تمّت كلها. تقبّل الله منك.','Hundi xumurameera. Rabbiin si irraa haa fudhatu.','Dhammaan waa la dhammeeyey. Alle ha kaa aqbalo.')}catch(e){}try{if(ZS&&XS[ZS.set])offerMore(ZS.set)}catch(e){}}

/* ---------- drawing ---------- */
const cur=()=>ZS&&steps(ZS.set)[ZS.i];
function build(){const zr=$('zr');zr.classList.add('fz');
 zr.innerHTML=`<div class="fz-hd"><button class="fz-ib" id="fzX" aria-label="${esc(FT('Close','إغلاق','Cufi','Xir'))}"><i class="ph ph-x"></i></button><button class="fz-tt" id="fzTi" aria-haspopup="true" aria-expanded="false"><span id="fzTitle"></span><i class="ph ph-caret-down"></i></button><button class="fz-ib" id="fzO" aria-label="${esc(FT('Reading and audio options','خيارات القراءة والصوت','Filannoo','Doorashooyin'))}"><i class="ph ph-sliders-horizontal"></i></button><button class="fz-ib" id="fzFlag" aria-label="${esc(FT('Report a problem','الإبلاغ عن مشكلة','Rakkoo gabaasi','Soo sheeg dhibaato'))}"><i class="ph ph-flag"></i></button></div>
 <div class="fz-nav"><button class="fz-ar" id="fzPv" aria-label="${esc(FT('Previous','السابق','Kan duraa','Kii hore'))}"><i class="ph ph-caret-left flip"></i></button><div class="fz-steps" id="fzS"></div><button class="fz-ar" id="fzNx" aria-label="${esc(FT('Next','التالي','Itti aanu','Xiga'))}"><i class="ph ph-caret-right flip"></i></button></div>
 <div class="fz-body" id="fzB"><article class="fz-card" id="zCard"></article><p class="fz-hint" id="fzHint"></p></div>
 <div class="fz-dock" id="fzD"></div>`;
 $('fzX').onclick=()=>zClose();$('fzPv').onclick=()=>go(ZS.i-1,false);$('fzNx').onclick=()=>go(ZS.i+1,false);$('fzO').onclick=options;$('fzFlag').onclick=e=>{e.stopPropagation();window.fqReport&&window.fqReport()};$('fzTi').onclick=e=>{e.stopPropagation();setMenu()};
 const B=$('fzB');
 // tap anywhere to count (not on buttons, links, words in Word by word, or the player)
 B.addEventListener('click',e=>{if(LP.fired){LP.fired=false;return}if(e.target.closest('a,button,input,label,.fz-dock'))return;if(PZ.moved){PZ.moved=false;return}
  const w=st.tapw&&e.target.closest('.fzw');if(w){wordPop(+w.dataset.s,+w.dataset.i);return}tapCount()});
 ['touchend','click'].forEach(t=>B.addEventListener(t,()=>{if(!WA.ctx)waCtx();else if(WA.ctx.state!=='running')WA.ctx.resume().catch(()=>{})},{passive:true}));
 holdWords(B);pinch(B);B.addEventListener('scroll',()=>popClose(),{passive:true})}
function paintSteps(){const ss=steps(ZS.set),p=zProg(ZS.set);$('fzS').innerHTML=`<div class="fz-path">${ss.map((s,i)=>`<button type="button" data-go="${i}" class="${isDone(s,p)?'dn':''} ${i===ZS.i?'cur':''}" aria-label="${esc(FT('Go to '+(i+1),'اذهب إلى '+N(i+1)))}"><i></i></button>`).join('')}</div>`;
 $('fzS').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go,false));
 const pv=$('fzPv'),nx=$('fzNx');if(pv)pv.disabled=ZS.i<=0;if(nx)nx.disabled=ZS.i>=ss.length-1}
function qText(s){let h='',segs=qFor(s),si=0;qLive(segs.map(x=>x.tm));
 if(s.pre)h+=`<div class="fz-pre"><small>${esc(FT('First say','قل أولًا','Dura jedhi','Marka hore dheh'))}</small><span lang="ar" dir="rtl">${ISTI}</span></div>`;
 segs.forEach((x,i)=>{const isB=!!x.basm;const key=x.tm;const wd=(W&&W.q[key]&&W.q[key].w)||null;
  const words=wd?qWords(key):(QD[key]?QD[key].a.split(' ').map(a=>({ar:a,tr:'',en:''})):[]);
  if(!words.length&&!isB){if(i===segs.findIndex(y=>!y.basm))h+=`<div class="fz-h" lang="ar" dir="rtl">${esc(strip(s.it.ar))}</div>`;return}
  if(!isB&&window.FQM&&FQM.tjWords){const th=FQM.tjWords(key,words.map(w=>w.ar));if(th)words.forEach((w,k)=>{w.h=th[k]})}
  h+=`<div class="fz-ay${isB?' b':''}" lang="ar" dir="rtl">${words.map((w,k)=>wcell(w,i,k,true)).join(' ')}${isB?'':` <span class="fz-ae" aria-label="${esc(FT('End of ayah '+key.split(':')[1],'نهاية الآية '+N(key.split(':')[1])))}">${ARD(key.split(':')[1])}</span>`}</div>`;
  if(st.tr&&!isB&&wd)h+=`<p class="fz-tr" data-tk="${key}"${wd.some(w=>w[1])?'':' hidden'}>${esc(wd.map(w=>w[1]).join(' '))}</p>`;
  if(st.me&&!isB&&L!=='ar')h+=`<p class="fz-me">${qEn(qMean(key))}</p>`});
 return h}
// older Quran.com text: join a stop sign to its word and use the font's own tanween forms, so nothing shows as a dotted circle
// words of an ayah, shown in the site's own Madinah-mushaf text (exactly what the Hafs font expects)
function qWords(key){const wd=(W&&W.q[key]&&W.q[key].w)||[];const hq=QD[key]&&QD[key].a?QD[key].a.split(' '):null;return wd.map((w,k)=>({ar:(hq&&hq.length===wd.length)?hq[k]:fixQ(w[0]),tr:w[1]||'',en:w[2]||''}))}
function fixQ(t){return String(t).replace(/\s+([\u06D6-\u06DC])/g,'$1').replace(/\u064C\u06ED/g,'\u064C').replace(/\u064B\u06ED/g,'\u064B').replace(/\u064D\u06ED/g,'\u064D').replace(/\u0652/g,'\u06E1')}
function qMean(k){try{if(LI>=0&&typeof QTR_ID!=='undefined'){const c=JSON.parse(localStorage.getItem('fq5.qtr.'+QTR_ID)||'{}');if(c[k])return c[k]}}catch(e){}return QD[k]?QD[k].en:''}
function wcell(w,seg,i,q){return `<span class="fzw${w.ev?' ev':''}" data-s="${seg}" data-i="${i}">${w.h||esc(w.ar)}</span>`}
function phrases(words,seg){// keep each phrase (up to a comma) together, so lines break at natural pauses
 const out=[];let cur=[];words.forEach((w,i)=>{cur.push(wcell(w,seg,i,false));if(/[،,]$/.test(w.ar)){out.push(cur);cur=[]}});if(cur.length)out.push(cur);
 return out.map(p=>`<span class="fz-ph">${p.join(' ')}</span>`).join(' ')}
function hText(s){const ws=shownWords(s);let h=`<div class="fz-h" lang="ar" dir="rtl">${phrases(ws,0)}</div>`;
 if(ws.some(w=>w.ev)||s.mw)h=`<p class="fz-eve"><i class="ph ph-sun-dim"></i><span>${esc(FT('Evening wording is shown in green. The recording says the morning words (aṣbaḥnā / aṣbaḥtu); you say the evening words: amsaynā / amsaytu.','كلمات المساء مكتوبة باللون الأخضر. التسجيل بلفظ الصباح (أصبحنا / أصبحتُ)، وأنت تقول لفظ المساء: أمسينا / أمسيتُ.','Jechoota galgalaa magariisaan barreeffaman. Sagaleen jecha ganamaa jedha; ati kan galgalaa jedhi.','Erayada fiidka waxaa lagu qoray cagaar. Codku wuxuu leeyahay erayada subaxa; adigu dheh kuwa fiidka.'))}</span></p>`+h;
 if(s.it&&s.it.hn===93&&ZS.set==='ex'&&tahlilAM())h=`<p class="fz-note"><i class="ph-fill ph-star"></i><span>${esc(FT('You said this 100 times this morning. Saying it again now is extra, with extra points and free play. "No one brings anything better than this, except someone who did more."','قلتها ١٠٠ مرة هذا الصباح. قولها الآن زيادة، ولك نقاط ولعب حر إضافي. «ولم يأتِ أحد بأفضل مما جاء به إلا أحد عمل أكثر من ذلك».','Ganama kana yeroo 100 jette. Amma irra deebi\'uun dabalataa dha.','Subaxnimadan 100 jeer ayaad tiri. Hadda inaad mar kale tiraahdo waa dheeri.'))} <a href="https://sunnah.com/bukhari:3293" target="_blank" rel="noopener">Bukhari 3293 ↗</a></span></p>`+h;
 if(st.tr&&s.tr)h+=`<p class="fz-tr">${esc(s.tr)}</p>`;
 const me=s.me!=null?s.me:s.it.me;if(st.me&&me&&L!=='ar')h+=`<p class="fz-me">${esc(me)}</p>`;return h}
function card(){const s=cur(),ss=steps(ZS.set),p=zProg(ZS.set),c=cnt(s,p);
 const src=s.q?`<a href="https://quran.com/${s.keys[0].split(':')[0]}/${s.keys[0].split(':')[1]}${s.keys.length>1?'-'+s.keys[s.keys.length-1].split(':')[1]:''}" target="_blank" rel="noopener">${esc(FT("Qur'an",'القرآن','Qur\'aana','Qur\'aanka'))} ${s.keys[0]}${s.keys.length>1?'–'+s.keys[s.keys.length-1].split(':')[1]:''} ↗</a>`:'';
 const hs=s.src?`<a href="${esc(s.src[1])}" target="_blank" rel="noopener">${esc(s.src[0])} ↗</a>`:'';
 const tt=title(s);
 $('zCard').className='fz-card'+(isDone(s,p)?' done':'');
 $('zCard').style.setProperty('--fz',st.size);
 $('zCard').innerHTML=`<header class="fz-top"><div class="fz-lbl"><small>${esc(FT((ZS.i+1)+' of '+ss.length,N(ZS.i+1)+' من '+N(ss.length),(ZS.i+1)+' keessaa '+ss.length,(ZS.i+1)+' ee '+ss.length))}</small>${tt?`<b>${esc(tt)}</b>`:''}</div>
  <div class="fz-cnt" id="fzC"></div></header>
  <div class="fz-aj" id="fzAj"></div>
  <div class="fz-txt" id="fzT">${s.q?qText(s):hText(s)}</div>
  ${s.why&&L!=='ar'?`<p class="fz-why">${esc(s.why)}</p>`:''}
  <footer class="fz-src">${[src,hs].filter(Boolean).join('<span>·</span>')}</footer>`;
 if(!st.ar)$('zCard').classList.add('noar');
 paintCount()}
// said today in this set, next to the good deeds it brings: at least ten for each one (Qur'an 6:160); the info sheet explains
function ajrFam(set){const XF={morning:'mx',evening:'ex',sleep:'sx'},b=Object.keys(XF).find(k=>k===set||XF[k]===set);return b?[b,XF[b]].filter(k=>ZK[k]):[set]}
function paintAjr(){const a=$('fzAj');if(!a)return;const fam=ajrFam(ZS.set),tot=fam.reduce((n,f)=>{const p=zProg(f);return n+steps(f).reduce((t,x)=>t+Math.min(cnt(x,p),x.n),0)},0);
 // a set and its "more" part are one section (report 67); the last number adds up the whole site today
 const part={morning:['Morning','الصباح','Ganama','Subaxda'],evening:['Evening','المساء','Galgala','Galabta'],sleep:['Sleep','النوم','Hirriba','Hurdada']}[fam[0]]||['Here','هنا','As','Halkan'],all=Math.max(tot*10,window.FQDEEDS?FQDEEDS.today():0);
 const cell=(l,v)=>`<span><small>${esc(l)}</small><b>${N(v)}</b></span>`;
 a.innerHTML=`<div class="fz-ajg"><em>${esc(FT('Good deeds, at least','حسنات، على الأقل','Hojii gaarii, xiqqaate','Xasanaad, ugu yaraan'))}</em><div>${cell(FT(...part),tot*10)}<i class="fz-ajd"></i>${cell(FT('All of today','كل اليوم','Guyyaa guutuu','Maanta oo dhan'),all)}</div></div><button type="button" class="fz-ai" id="fzAi" aria-label="${esc(FT('How this is counted: each time you say it is at least 10 good deeds','كيف تُحسب: كل مرة تقولها عشر حسنات على الأقل','Akkamitti akka lakkaa\'amu','Sida loo xisaabiyo'))}"><i class="ph ph-info"></i></button>`;
 $('fzAi').onclick=e=>{e.stopPropagation();ajrInfo()}}
function ajrInfo(){const q=(t,ref,url)=>`<blockquote class="fz-q"><p lang="ar" dir="rtl">${t}</p><a href="${url}" target="_blank" rel="noopener">${esc(ref)} ↗</a></blockquote>`;
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${esc(FT('How good deeds are counted','كيف تُحسب الحسنات','Akkaataa lakkoofsaa','Sida loo xisaabiyo'))}</h1>${XB}</div><div class="fz-opt fz-ajx">
 <p>${esc(FT('Each time you say a dhikr is one good deed, and Allah writes every good deed at least ten times. So the number shown is the minimum: said × 10. The first number is this whole section, with its “More” part. “All of today” adds everything you did on Fastaqim today: adhkar, tasbih, games and Qur\'an.','كل مرة تقول فيها الذكر حسنة، والله يكتب الحسنة بعشر أمثالها على الأقل. فالرقم المعروض هو الحد الأدنى: العدد × ١٠. الرقم الأول لهذا القسم كله مع «المزيد»، و«كل اليوم» يجمع كل ما فعلته في فاستقم اليوم: الأذكار والتسبيح والألعاب والقرآن.'))}</p>
 ${q('مَنْ جَاءَ بِالْحَسَنَةِ فَلَهُ عَشْرُ أَمْثَالِهَا',FT("Qur'an, Surah Al-An'am 6:160",'القرآن، سورة الأنعام ٦:١٦٠'),'https://quran.com/6/160')}
 <p>${esc(FT('Allah multiplies a good deed from ten up to seven hundred times, and many times more.','والله يضاعف الحسنة من عشر إلى سبعمائة ضعف، إلى أضعاف كثيرة.'))} <a href="https://sunnah.com/bukhari:6491" target="_blank" rel="noopener">Bukhari 6491 ↗</a></p>
 ${q('وَاللَّهُ يُضَاعِفُ لِمَنْ يَشَاءُ',FT("Qur'an, Surah Al-Baqarah 2:261",'القرآن، سورة البقرة ٢:٢٦١'),'https://quran.com/2/261')}
 <p>${esc(FT('The real reward is with Allah alone. People differ in it by their sincerity, and by Allah accepting it. Say it for Allah alone.','الأجر الحقيقي عند الله وحده، ويتفاوت الناس فيه بإخلاصهم وبقبول الله. قلها لله وحده.'))}</p>
 ${q('وَمَا أُمِرُوا إِلَّا لِيَعْبُدُوا اللَّهَ مُخْلِصِينَ لَهُ الدِّينَ',FT("Qur'an, Surah Al-Bayyinah 98:5",'القرآن، سورة البينة ٩٨:٥'),'https://quran.com/98/5')}</div>`)}
function paintCount(pop){const s=cur();if(!s)return;const p=zProg(ZS.set),c=Math.min(cnt(s,p),s.n),done=c>=s.n,el=$('fzC');if(!el)return;paintAjr();
 const arc=ring(c,s.n);
 el.innerHTML=`${c?`<button class="fz-un" id="fzU" aria-label="${esc(FT('Undo one','تراجع عن واحدة','Tokko deebisi','Mid ka noqo'))}"><i class="ph ph-arrow-counter-clockwise"></i></button>`:''}<button type="button" class="fz-arc${pop?' pop':''}" id="fzCB" aria-label="${esc(FT('Count one','عُدّ واحدة','Tokko lakkaa\'i','Mid tiri'))}">${arc}<span class="fz-num">${done?'<i class="ph-bold ph-check"></i>':`<b>${N(c)}</b><small>${esc(FT('of '+s.n,'من '+N(s.n),'keessaa '+s.n,'ee '+s.n))}</small>`}</span></button>`;
 const u=$('fzU');if(u)u.onclick=e=>{e.stopPropagation();undo()};const cb=$('fzCB');if(cb)cb.onclick=e=>{e.stopPropagation();tapCount()};
 $('zCard').classList.toggle('done',done);
 const last=ZS.i>=steps(ZS.set).length-1;
 $('fzHint').innerHTML=done?(last?'':(st.auto?`<span class="fz-mv">${esc(FT('Moving to the next one','الانتقال إلى التالي','Gara itti aanutti','U gudbaya kan xiga'))}</span>`:`<button class="fz-next" id="fzN">${esc(FT('Next','التالي','Itti aanu','Xiga'))} <i class="ph ph-arrow-right flip"></i></button>`))
  :`<button type="button" class="fz-tap" id="fzTap"><i class="ph-fill ph-hand-tap"></i>${esc(s.n>1?FT('Tap here to count · '+s.n+' times','اضغط هنا للعدّ · '+N(s.n)+(s.n>2&&s.n<11?' مرات':' مرة'),'Lakkaa\'uuf as tuqi · yeroo '+s.n,'Halkan taabo si aad u tiriso · '+s.n+' jeer'):FT('Tap here when you have said it','اضغط هنا بعد أن تقوله','Erga jettee booda as tuqi','Halkan taabo markaad tiraahdo'))}</button><small class="fz-lw"><i class="ph ph-hand-tap"></i>${esc(st.tapw?FT('Tap a word to hear it and see its meaning','اضغط على كلمة لتسمعها وترى معناها','Jecha tokko tuqii dhaggeeffadhu, hiika isaas argi','Eray taabo si aad u maqasho una aragto macnihiisa'):FT('Press and hold a word to hear it and see its meaning','اضغط مطوّلًا على كلمة لتسمعها وترى معناها','Jecha tokko qabadhuu dhaggeeffadhu, hiika isaas argi','Eray ku hay farta si aad u maqasho una aragto macnihiisa'))}</small>`;
 const tp=$('fzTap');if(tp)tp.onclick=e=>{e.stopPropagation();tapCount()};const n=$('fzN');if(n)n.onclick=e=>{e.stopPropagation();const nx=nextOpen();go(nx>=0?nx:ZS.i+1,false)}}
/* 8 Dec 2026: the counter is a thin ring with the number inside (no pill, no segments) */
function ring(c,n){const r=27,C=2*Math.PI*r,f=n?Math.min(1,c/n):0;return `<svg class="fz-ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${r}" class="tr"/><circle cx="32" cy="32" r="${r}" class="pg" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C*(1-f)).toFixed(1)}"/></svg>`}
const fmt=t=>{t=Math.max(0,Math.round(t||0));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const RATES=[.5,.75,1,1.25,1.5];
const REPS={n:['As many times as needed','بعدد المرات المطلوبة','Hamma barbaachisu','Inta loo baahdo'],one:['Play once','مرة واحدة','Yeroo tokko','Hal mar'],loop:['Keep repeating','كرّر دائمًا','Irra deebi\'i','Ku celi']};
function paintPlayer(){const d=$('fzD');if(!d||!ZS)return;const s=cur();const has=AU.q.length>0;
 if(!has){d.innerHTML=`<p class="fz-noau">${esc(FT('No recording for this one yet. Read it and tap to count.','لا يوجد تسجيل لهذا الذكر بعد. اقرأه واضغط للعدّ.','Kanaaf sagaleen hin jiru. Dubbisii tuqi.','Midkan cod weli uma laha. Akhri oo taabo.'))}</p>`;return}
 const on=AU.on&&!A.paused||AU.on;
 if(!d.querySelector('.fz-pl')){d.innerHTML=`<div class="fz-pl"><div class="fz-seek"><span id="fzE">0:00</span><input type="range" id="fzR" min="0" max="1000" value="0" aria-label="${esc(FT('Position','الموضع','Bakka','Meesha'))}"><span id="fzL">0:00</span></div>
  <div class="fz-ctl"><button id="fzRe" aria-label="${esc(FT('Start again','من البداية','Jalqabaa','Bilow'))}"><i class="ph ph-arrow-counter-clockwise"></i></button>
  <button id="fzBk" aria-label="-5"><i class="ph ph-rewind"></i><small>5</small></button>
  <button class="fz-pp" id="fzP" aria-label="Play"><i class="ph-fill ph-play"></i></button>
  <button id="fzFw" aria-label="+5"><i class="ph ph-fast-forward"></i><small>5</small></button>
  <button class="fz-sp" id="fzSp" aria-label="${esc(FT('Speed','السرعة','Saffisa','Xawaare'))}"></button>
  <button class="fz-rp" id="fzRp" aria-label="${esc(FT('Repeat','التكرار','Irra deebi\'uu','Ku celin'))}"></button></div></div>`;
  $('fzP').onclick=e=>{e.stopPropagation();if(AU.on&&!A.paused)pause();else play()};
  $('fzRe').onclick=e=>{e.stopPropagation();restart()};
  $('fzBk').onclick=e=>{e.stopPropagation();skip(-5)};$('fzFw').onclick=e=>{e.stopPropagation();skip(5)};
  $('fzSp').onclick=e=>{e.stopPropagation();st.rate=RATES[(RATES.indexOf(st.rate)+1)%RATES.length]||1;saveSt();setRate();paintPlayer();toast(FT('Speed ','السرعة ')+st.rate+'×')};
  $('fzRp').onclick=e=>{e.stopPropagation();const o=['n','one','loop'];st.rep=o[(o.indexOf(st.rep)+1)%3];saveSt();paintPlayer();toast(FT(...REPS[st.rep]))};
  const R=$('fzR');let drag=false;R.addEventListener('input',()=>{drag=true;$('fzE').textContent=fmt(R.value/1000*total())});
  R.addEventListener('change',()=>{drag=false;seekTo(R.value/1000*total())});R.addEventListener('pointerdown',e=>e.stopPropagation());R._drag=()=>drag}
 const pl=AU.on&&!A.paused;$('fzP').innerHTML=`<i class="ph-fill ${pl||AU.on?'ph-pause':'ph-play'}"></i>`;$('fzP').setAttribute('aria-label',pl?'Pause':'Play');
 $('fzSp').textContent=(st.rate===1?'1':String(st.rate))+'×';
 $('fzRp').innerHTML=`<i class="ph ${st.rep==='loop'?'ph-repeat':st.rep==='one'?'ph-number-circle-one':'ph-repeat-once'}"></i><small>${st.rep==='n'?'×'+N(s.n):st.rep==='one'?'1':'∞'}</small>`;
 $('fzRp').classList.toggle('on',st.rep!=='one');paintTime()}
function paintTime(){const R=$('fzR');if(!R)return;const T=total(),e=elapsed();if(R._drag&&R._drag())return;$('fzE').textContent=fmt(e);$('fzL').textContent=fmt(T);R.value=T?Math.round(e/T*1000):0;R.style.setProperty('--p',(T?e/T*100:0)+'%')}
function paint(){paintSteps();card();paintPlayer()}

/* ---------- moving between steps ---------- */
function go(i,autoplay){const ss=steps(ZS.set);if(i<0||i>=ss.length)return;if(TG.mv){clearTimeout(TG.mv);TG.mv=0}popClose();menuClose();stop();ZS.i=i;AU.q=qFor(ss[i]);AU.qi=0;AU.round=0;if(AU.q.length)loadSeg(0,0);HL=-1;paint();$('fzB').scrollTop=0;if(autoplay&&AU.q.length)play();else media()}

/* ---------- word sheet: hear it, read it, its meaning ---------- */
function wordList(){const s=cur();if(s.q){const segs=qFor(s);return segs.map((x,i)=>{const wd=W&&W.q[x.tm]&&W.q[x.tm].w;return (wd?qWords(x.tm):[]).map((w,k)=>({seg:i,i:k,ar:w.ar,tr:w.tr,en:w.en}))}).flat()}
 return shownWords(s).map((w,k)=>({seg:0,i:k,ar:w.ar,tr:w.ev?'':w.tr,en:w.ev?'':w.en}))}
const LP={t:0,fired:false,x:0,y:0};
function holdWords(B){const clr=()=>{clearTimeout(LP.t);LP.t=0};
 B.addEventListener('pointerdown',e=>{const w=e.target.closest('.fzw');if(!w||e.isPrimary===false)return;LP.x=e.clientX;LP.y=e.clientY;clr();LP.fired=false;
  LP.t=setTimeout(()=>{LP.t=0;if(PZ.d)return;LP.fired=true;hap(false);wordPop(+w.dataset.s,+w.dataset.i)},380)});
 B.addEventListener('pointermove',e=>{if(LP.t&&Math.hypot(e.clientX-LP.x,e.clientY-LP.y)>9)clr()});
 ['pointerup','pointercancel','pointerleave'].forEach(t=>B.addEventListener(t,clr));
 B.addEventListener('contextmenu',e=>{if(e.target.closest('.fzw'))e.preventDefault()})}
let POP=null;
function popClose(){if(!POP)return;POP.el.remove();document.removeEventListener('pointerdown',POP.out,true);document.querySelectorAll('.fzw.pk').forEach(x=>x.classList.remove('pk'));waStop();if(AU.word){AU.word=null;try{A.pause()}catch(e){}paintPlayer()}POP=null}
// a small card next to the word: the word, how to say it, its meaning, hear it (normal or slow), previous / next word
function wordPop(seg,i){const all=wordList();let at=all.findIndex(w=>w.seg===seg&&w.i===i);if(at<0)return;stop();popClose();
 const el=document.createElement('div');el.className='fz-pop';el.setAttribute('role','dialog');$('zr').appendChild(el);
 const out=e=>{if(!e.target.closest('.fz-pop')){e.stopPropagation();e.preventDefault();popClose();LP.fired=true;setTimeout(()=>LP.fired=false,450)}};
 POP={el,out};setTimeout(()=>{if(POP&&POP.el===el)document.addEventListener('pointerdown',out,true)},0);
 const draw=(say)=>{const w=all[at];const T=timesFor(AU.q[w.seg]||{});const can=!!(T&&T[w.i]);
  document.querySelectorAll('.fzw.pk').forEach(x=>x.classList.remove('pk'));const we=document.querySelector(`#zCard .fzw[data-s="${w.seg}"][data-i="${w.i}"]`);if(we)we.classList.add('pk');
  el.innerHTML=`<div class="fz-pt"><span>${N(at+1)} / ${N(all.length)}</span><button class="fz-px" aria-label="${esc(FT('Close','إغلاق','Cufi','Xir'))}"><i class="ph ph-x"></i></button></div>
  <div class="fz-wa" lang="ar" dir="rtl">${esc(w.ar.replace(/[،,]$/,''))}</div>${w.tr?`<div class="fz-wt" dir="ltr">${esc(w.tr)}</div>`:''}${w.en&&L!=='ar'?`<div class="fz-wm" dir="ltr">${esc(w.en)}</div>`:''}
  <div class="fz-pb"><button class="fz-pn" data-d="-1" ${at?'':'disabled'} aria-label="${esc(FT('Previous word','الكلمة السابقة'))}"><i class="ph ph-caret-left"></i></button>
  ${can?`<button class="fz-wp" data-sl="0"><i class="ph-fill ph-speaker-high"></i>${esc(FT('Hear','استمع','Dhaggeeffadhu','Dhageyso'))}</button><button class="fz-wp lt" data-sl="1" aria-label="${esc(FT('Hear slowly','استمع ببطء','Suuta dhaggeeffadhu','Si tartiib ah u dhageyso'))}"><i class="ph ph-gauge"></i>${esc(FT('Slow','ببطء','Suuta','Tartiib'))}</button><button class="fz-wp lt fz-wr" aria-label="${esc(FT('Times to repeat','عدد التكرار','Irra deebii','Ku celin'))}"><i class="ph ph-repeat"></i>${st.wr===0?'∞':'×'+N(st.wr||1)}</button>`:`<span class="fz-wn">${esc(FT('No recording of this word yet','لا يوجد تسجيل لهذه الكلمة بعد','Sagaleen jecha kanaa hin jiru','Erayga cod uma laha weli'))}</span>`}
  <button class="fz-pn" data-d="1" ${at<all.length-1?'':'disabled'} aria-label="${esc(FT('Next word','الكلمة التالية'))}"><i class="ph ph-caret-right"></i></button></div>`;
  el.querySelector('.fz-px').onclick=popClose;el.querySelectorAll('[data-sl]').forEach(b=>b.onclick=()=>sayWord(w.seg,w.i,b.dataset.sl==='1'));
  const wr=el.querySelector('.fz-wr');if(wr)wr.onclick=()=>{const o=[1,3,5,0];st.wr=o[(o.indexOf(st.wr==null?1:st.wr)+1)%4];saveSt();wr.innerHTML=`<i class="ph ph-repeat"></i>${st.wr===0?'∞':'×'+N(st.wr)}`;sayWord(w.seg,w.i,false)};
  el.querySelectorAll('.fz-pn').forEach(b=>b.onclick=()=>{const rtlNext=b.dataset.d==='1';at=Math.max(0,Math.min(all.length-1,at+(rtlNext?1:-1)));draw(true)});
  place(we);if(can&&say)sayWord(w.seg,w.i,false,1)};
 const place=we=>{const vw=innerWidth,vh=innerHeight,pw=Math.min(320,vw-24);el.style.width=pw+'px';
  const r=we?we.getBoundingClientRect():{left:vw/2,right:vw/2,top:vh/3,bottom:vh/3,width:0};const h=el.offsetHeight;
  let x=Math.max(12,Math.min(vw-pw-12,r.left+r.width/2-pw/2));const dock=$('fzD')?$('fzD').getBoundingClientRect().top:vh;
  let below=r.bottom+12+h<dock-8;let y=below?r.bottom+12:r.top-12-h;if(y<12){y=Math.max(12,Math.min(dock-h-8,r.bottom+12));}
  el.style.left=x+'px';el.style.top=y+'px';el.classList.toggle('up',!below);el.style.setProperty('--ax',Math.max(18,Math.min(pw-18,r.left+r.width/2-x))+'px');
  requestAnimationFrame(()=>el.classList.add('on'))};
 if(!W)loadWords().then(()=>draw(true));else draw(true)}
const wordSheet=wordPop;

/* ---------- choose another set: a panel that unfolds under the title ---------- */
const SETS=[['morning','ph-sun-horizon',['After Fajr','بعد الفجر','Fajrii booda','Fajarka kadib']],['evening','ph-sun-dim',['After Asr','بعد العصر','Asrii booda','Casarka kadib']],['sleep','ph-bed',['Before you sleep','قبل النوم','Hirriba dura','Hurdada ka hor']],['ruqyah','ph-shield-check',['Protection and healing','الحفظ والشفاء','Eegumsaa fi fayyina','Ilaalin iyo bogsiin']],['dua','ph-heart',['When worried','عند الهمّ','Yeroo yaaddoftu','Marka aad welwesho']],['h25','ph-list-checks',['After every salah','بعد كل صلاة','Salaata hundumaa booda','Salaad kasta kadib']]];
function stepTitle(s){const t=title(s);if(t)return t;if(s.ti)return FT(s.ti[0],s.ti[1]||s.ti[0]);const w=strip(s.ar||'').split(' ');return w.slice(0,5).join(' ')+(w.length>5?' …':'')}
function menuSets(){return SETS.filter(x=>ZK[x[0]]).concat(typeof HISN_SETS==='function'?HISN_SETS():[])}
function setMenu(){const zr=$('zr');let m=$('fzM');if(m){menuClose();return}
 const rows=menuSets().map(([k,ic,sub])=>{const ss=steps(k),p=zProg(k),d=ss.filter(s=>isDone(s,p)).length,f=d/ss.length;
  const go0=`<button class="fz-ms fz-go" data-set="${k}"><span class="fz-mn"><i class="ph-fill ph-play"></i></span><span class="fz-mtx">${esc(d===ss.length?FT('Open','افتح','Bani','Fur'):d?FT('Continue','أكمل','Itti fufi','Sii wad'):FT('Start','ابدأ','Jalqabi','Bilow'))}</span></button>`;
  const list=go0+ss.map((s,i)=>`<button class="fz-ms ${isDone(s,p)?'dn':''} ${k===ZS.set&&i===ZS.i?'cur':''}" data-set="${k}" data-i="${i}"><span class="fz-mn">${isDone(s,p)?'<i class="ph fz-b ph-check"></i>':N(i+1)}</span><span class="fz-mtx" ${s.q||!title(s)?'':''}>${esc(stepTitle(s))}</span>${s.n>1?`<span class="fz-mx">×${N(s.n)}</span>`:''}</button>`).join('');
  return `<div class="fz-mg ${k===ZS.set?'open':''}"><div class="fz-mrw"><button class="fz-mr ${k===ZS.set?'cur':''}" data-open><span class="fz-mi"><i class="ph ${ic}"></i></span><span class="fz-mt"><b>${esc(ZK[k].t)}</b><small>${esc(Array.isArray(sub)?FT(...sub):sub)}</small><em><u style="width:${Math.round(f*100)}%"></u></em></span><span class="fz-mc">${d===ss.length?`<i class="ph fz-b ph-check"></i>`:`${N(d)}<i>/</i>${N(ss.length)}`}</span></button><button class="fz-mo" data-open aria-label="${esc(FT('Show what is inside','عرض المحتوى','Keessa agarsiisi','Tus waxa ku jira'))}"><i class="ph ph-caret-down"></i></button></div><div class="fz-ml">${list}</div></div>`}).join('');
 const lib=LIB?`<div class="fz-mg ${ZK[ZS.set]&&ZK[ZS.set].hisn?'open':''}"><div class="fz-mrw"><button class="fz-mr" data-open><span class="fz-mi"><i class="ph ph-books"></i></span><span class="fz-mt"><b>${esc(FT('Hisn al-Muslim','حصن المسلم','Hisn al-Muslim','Xisnul Muslim'))}</b><small>${esc(FT('Every chapter of the book · '+LIB.cats.length,'كل أبواب الكتاب · '+N(LIB.cats.length),'Boqonnaa hunda · '+LIB.cats.length,'Cutubyada oo dhan · '+LIB.cats.length))}</small></span></button><button class="fz-mo" data-open aria-label="${esc(FT('Show chapters','عرض الأبواب'))}"><i class="ph ph-caret-down"></i></button></div>
  <div class="fz-ml"><button class="fz-ms fz-go" data-book><span class="fz-mn"><i class="ph ph-book-open-text"></i></span><span class="fz-mtx">${esc(FT('The book, page by page','الكتاب صفحة صفحة','Kitaaba, fuula fuulaan','Buugga, bog bog'))}</span></button>${LIB.cats.map(c=>{const k='h'+c.id;const ss=steps(k),p=zProg(k),d=ss.filter(x=>isDone(x,p)).length;return `<button class="fz-ms ${d===ss.length?'dn':''} ${k===ZS.set?'cur':''}" data-set="${k}"><span class="fz-mn">${d===ss.length?'<i class="ph fz-b ph-check"></i>':N(c.id)}</span><span class="fz-mtx">${esc(FT(c.en,c.ar))}</span><span class="fz-mx">${N(ss.length)}</span></button>`}).join('')}</div></div>`:'';
 m=document.createElement('div');m.id='fzM';m.className='fz-menu';m.innerHTML=`<div class="fz-mp" role="menu">${rows}${lib}</div>`;zr.appendChild(m);
 const hd=zr.querySelector('.fz-hd'),top=hd.getBoundingClientRect().bottom+4;m.style.top=top+'px';m.querySelector('.fz-mp').style.maxHeight=`calc(100% - 16px)`;$('fzTi').setAttribute('aria-expanded','true');$('fzTi').classList.add('open');
 requestAnimationFrame(()=>{m.classList.add('on');const c=m.querySelector('.fz-ms.cur');if(c)c.scrollIntoView({block:'center'})});
 m.onclick=e=>{if(e.target.closest('[data-book]')){menuClose();book();return}const o=e.target.closest('[data-open]');if(o){o.closest('.fz-mg').classList.toggle('open');return}
  const b=e.target.closest('[data-set]');if(!b){if(!e.target.closest('.fz-mp'))menuClose();return}const k=b.dataset.set,i=b.dataset.i;menuClose();
  if(k!==ZS.set){stop();window.zOpen(k,i!=null?+i:undefined)}else if(i!=null)go(+i,false)}}
function menuClose(){const m=$('fzM');if(!m)return;m.classList.remove('on');const t=$('fzTi');if(t){t.setAttribute('aria-expanded','false');t.classList.remove('open')}setTimeout(()=>m.remove(),200)}

/* ---------- options: text size slider, what to show, auto-next, audio ---------- */
function options(){const sw=(k,l,sub)=>`<label class="fz-row"><span><b>${esc(l)}</b>${sub?`<small>${esc(sub)}</small>`:''}</span><button class="sw ${st[k]?'on':''}" data-k="${k}" aria-label="${esc(l)}"></button></label>`;
 const seg=(k,vals,lab)=>`<div class="fz-seg" data-seg="${k}">${vals.map(v=>`<button data-v="${v}" class="${String(st[k])===String(v)?'on':''}">${esc(lab(v))}</button>`).join('')}</div>`;
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${esc(FT('Reading and audio','القراءة والصوت','Dubbisaa fi sagalee','Akhriska iyo codka'))}</h1>${XB}</div>
 <div class="fz-opt">
 <h3>${esc(FT('Text size','حجم الخط','Hamma barreeffamaa','Cabbirka qoraalka'))}</h3>
 <div class="fz-size"><span class="s">ع</span><input type="range" id="fzZ" min="80" max="220" step="5" value="${Math.round(st.size*100)}" aria-label="${esc(FT('Text size','حجم الخط'))}"><span class="l">ع</span></div>
 <p class="fz-sz" id="fzZv">${Math.round(st.size*100)}% · ${esc(FT('You can also pinch the text with two fingers','يمكنك أيضًا التكبير بإصبعين','Quba lamaan dabalchuu dandeessa','Labo farood ayaad ku weynayn kartaa'))}</p>
 <h3>${esc(FT('Show','إظهار','Agarsiisi','Tus'))}</h3><div class="fz-card2">
 ${sw('ar',FT('Arabic','العربية','Arabiffa','Carabi'))}${sw('tr',FT('How to say it','النطق بالحروف اللاتينية','Akkaataa itti jedhamu','Sida loo dhawaaqo'),FT('Transliteration','نطق','Qubee','Higgaad'))}${sw('me',FT('Meaning','المعنى','Hiika','Macnaha'))}${sw('tapw',FT('Open words with one tap','فتح الكلمة بضغطة واحدة','Jecha tuqii bani','Eray ku fur hal taabasho'),FT('Off: press and hold a word, and a tap anywhere counts. On: one tap on a word opens it.','مغلق: اضغط مطوّلًا على الكلمة، والضغط في أي مكان يعدّ. مفعّل: ضغطة على الكلمة تفتحها.','Cufaa: jecha qabadhu. Banaa: tuqa tokkoon bana.','Dansan: eraygii ku hay farta. Shidan: hal taabasho ayaa furta.'))}</div>
 <h3>${esc(FT('Audio','الصوت','Sagalee','Codka'))}</h3><div class="fz-card2">
 ${sw('auto',FT('Move on by itself','الانتقال تلقائيًا','Ofumaan itti fufi','Si toos ah u gudub'),FT('When one is finished, the next one starts','عند الانتهاء يبدأ التالي','Yeroo tokko xumuramu kan itti aanu jalqaba','Marka mid dhammaado kan xiga ayaa bilaabma'))}
 <div class="fz-row col"><b>${esc(FT('Repeat','التكرار','Irra deebi\'uu','Ku celin'))}</b>${seg('rep',['n','one','loop'],v=>FT(...REPS[v]))}</div>
 <div class="fz-row col"><b>${esc(FT('Speed','السرعة','Saffisa','Xawaare'))}</b>${seg('rate',RATES,v=>v+'×')}</div></div>
 <button class="fz-reset fz-ed" id="fzMy"><i class="ph ph-list-bullets"></i>${esc(FT('Edit my list: order, hide, show','عدّل قائمتي: الترتيب والإخفاء','Tarree koo gulaali','Wax ka beddel liiskayga'))}</button>
 <button class="fz-reset" id="fzRs"><i class="ph ph-arrow-counter-clockwise"></i>${esc(FT('Start this set again from the beginning','ابدأ هذه الأذكار من جديد','Kana jalqabarraa irra deebi\'ii jalqabi','Ka bilow mar kale bilowga'))}</button>
 </div>`);
 const z=$('fzZ');z.oninput=()=>{st.size=z.value/100;$('fzZv').firstChild.textContent=z.value+'% · ';const c=$('zCard');if(c)c.style.setProperty('--fz',st.size)};z.onchange=saveSt;
 document.querySelectorAll('#sh .fz-row .sw').forEach(b=>b.onclick=e=>{e.preventDefault();const k=b.dataset.k;st[k]=st[k]?0:1;if(!st.ar&&!st.tr&&!st.me)st.ar=1;saveSt();b.classList.toggle('on',!!st[k]);card()});
 document.querySelectorAll('#sh [data-seg]').forEach(g=>g.querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=g.dataset.seg;st[k]=k==='rate'?+b.dataset.v:b.dataset.v;saveSt();g.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));setRate();paintPlayer()}));
 $('fzMy').onclick=()=>listSheet();
 $('fzRs').onclick=()=>{const dk=dkey(NOW());if(S.zk[dk])delete S.zk[dk][ZS.set];save();closeSheet();go(0,false);toast(FT('Started again','بدأت من جديد','Irra deebi\'ee jalqabe','Mar kale ayaa la bilaabay'))}}

/* ---------- pinch to zoom the text ---------- */
const PZ={d:0,s:1,moved:false};
function pinch(el){const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 el.addEventListener('touchstart',e=>{if(e.touches.length===2){PZ.d=dist(e.touches);PZ.s=st.size;PZ.moved=true}},{passive:true});
 el.addEventListener('touchmove',e=>{if(e.touches.length===2&&PZ.d){e.preventDefault();st.size=Math.max(.8,Math.min(2.2,PZ.s*dist(e.touches)/PZ.d));const c=$('zCard');if(c)c.style.setProperty('--fz',st.size)}},{passive:false});
 el.addEventListener('touchend',e=>{if(PZ.d&&e.touches.length<2){PZ.d=0;saveSt();setTimeout(()=>PZ.moved=false,350)}});
 ['gesturestart','gesturechange'].forEach(t=>el.addEventListener(t,e=>e.preventDefault(),{passive:false}))}

/* ---------- every sheet: swipe down to close, shadow under the sticky title row ---------- */
(function(){const sh=$('sh');if(!sh||sh.dataset.sw)return;sh.dataset.sw=1;let y0=null,dy=0;
 sh.addEventListener('scroll',()=>sh.classList.toggle('scr',sh.scrollTop>4),{passive:true});
 // only the grab bar and the title row drag the sheet down, so reading and scrolling the text are never interrupted
 sh.addEventListener('touchstart',e=>{y0=null;if(e.touches.length!==1||!e.target.closest('.grab,.hd')||e.target.closest('button,a,input,select,textarea'))return;y0=e.touches[0].clientY;dy=0},{passive:true});
 sh.addEventListener('touchmove',e=>{if(y0==null)return;dy=e.touches[0].clientY-y0;if(dy>10){sh.classList.add('drag');sh.style.transform=`translateY(${dy-10}px)`;if(e.cancelable)e.preventDefault()}else if(dy<-6){y0=null;sh.classList.remove('drag');sh.style.transform=''}},{passive:false});
 const end=()=>{if(y0==null)return;y0=null;sh.classList.remove('drag');sh.style.transform='';if(dy>110)closeSheet();dy=0};
 sh.addEventListener('touchend',end);sh.addEventListener('touchcancel',()=>{y0=null;dy=0;sh.classList.remove('drag');sh.style.transform=''});
 let was=false;new MutationObserver(()=>{const on=sh.classList.contains('on');if(on===was)return;was=on;if(!on){sh.style.transform='';sh.classList.remove('scr')}}).observe(sh,{attributes:true,attributeFilter:['class']});
})();

/* ---------- Hisn al-Muslim: the whole book, and "keep going" after the daily essentials ---------- */
// data/hisn/lib.json: chapters of Hisn al-Muslim with only sahih/hasan adhkar (each with its sunnah.com/hisn page) and a male recording per dhikr
let LIB=null;const XS={morning:'mx',evening:'ex',sleep:'sx'};
const nar=t=>String(t||'').replace(/<[^>]+>/g,' ').replace(/[ً-ٰٟۖ-ۭـ]/g,'').replace(/[ٱأإآ]/g,'ا').replace(/[^ء-ي ]/g,' ').replace(/\s+/g,' ').trim();
const hAu=x=>x.na?'':x.clip?'hisn/clips/'+x.clip+'.m4a':'hisn/a/'+(x.a||x.n)+'.m4a';
function hItem(x){const src=['Hisn al-Muslim '+x.n,'https://sunnah.com/hisn:'+x.n];
 if(x.qk&&x.qk.length){const o={ar:x.ar,n:x.c||1,mt:'q',_qk:x.qk,hn:x.n,src,ti:x.ti||null,pre:/^\(?\s*أعوذ/.test(x.ar)?'isti':''};Object.defineProperty(o,'me',{get(){return x.en},enumerable:true});return o}
 return {ar:x.ar,tr:x.tr||'',n:x.c||1,mt:'h',au:hAu(x),hn:x.n,_en:x.en,ti:x.ti||null,src,why:x.ref?x.ref.replace(/\s*\|\s*/g,' '):''}}
function libSets(){if(!LIB)return;LIB.cats.forEach(c=>{const k='h'+c.id;if(!ZK[k])ZK[k]={t:FT(c.en,c.ar),items:c.items.map(hItem),hisn:c.id}});
 // "keep going": the rest of that chapter, without the ones already in the daily set
 [['morning',27],['evening',27],['sleep',28]].forEach(([set,cid])=>{const c=LIB.cats.find(x=>x.id===cid);if(!c||!ZK[set])return;
  const base=set==='sleep'?['sleep']:['morning','evening'];const its=base.flatMap(b=>ZK[b]?ZK[b].items:[]);
  const have=its.map(it=>nar(it.ar).split(' ').slice(0,4).join(' ')).filter(Boolean);
  const qk=its.flatMap(it=>it._qk||[]).concat(set==='sleep'?['112:1','2:285','2:255']:[]);
  let rest=c.items.filter(x=>{if(x.qk&&x.qk.filter(k=>k!=='|').every(k=>qk.includes(k)||/^11[234]:/.test(k)&&qk.includes('112:1')))return false;const h=nar(x.ar).split(' ').slice(0,4).join(' ');if(have.some(a=>a&&(h.startsWith(a)||a.startsWith(h))))return false;
   if(qk.includes('2:255')&&/الحي القيوم/.test(nar(x.ar)))return false;if(qk.some(k=>/^11[234]:/.test(k))&&/قل هو الله احد/.test(nar(x.ar)))return false;return true});
  if(set==='evening')rest=rest.filter(x=>x.n!==95&&x.n!==89);   // knowledge du'a and 'rabb al-alamin' wording are said in the morning
  ZK[XS[set]]={t:FT('More for the '+({morning:'morning',evening:'evening',sleep:'night'}[set]),{morning:'المزيد من أذكار الصباح',evening:'المزيد من أذكار المساء',sleep:'المزيد من أذكار النوم'}[set]),items:rest.map(hItem),extra:set}})}
/* 27 Dec: the two after-prayer extras that belong to ONE prayer each (hasan, Jami' at-Tirmidhi): Fajr 3474, Maghrib 3534. Added at the end of "After each salah" with the prayer named. */
function salahExtras(){const z=ZK.h25;if(!z||z._ex)return;z._ex=1;
 const ar='لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، يُحْيِي وَيُمِيتُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
  tr="Lā ilāha illallāhu waḥdahu lā sharīka lah, lahul-mulku wa lahul-ḥamd, yuḥyī wa yumīt, wa huwa ʿalā kulli shay'in qadīr.",
  en='There is no god but Allah alone, with no partner. The kingdom is His and the praise is His. He gives life and causes death, and He has power over all things.';
 [['Only after Fajr: ten times','فقط بعد الفجر: عشر مرات','tirmidhi:3474','Jami\' at-Tirmidhi 3474 · hasan','Say it ten times before you speak, while still sitting in the same place after Fajr.'],
  ['Only after Maghrib: ten times','فقط بعد المغرب: عشر مرات','tirmidhi:3534','Jami\' at-Tirmidhi 3534 · hasan','Say it ten times right after the Maghrib prayer.']].forEach(x=>{
  const la=libAu(ar),o={ar,tr,n:10,mt:'h',au:la?la.f:undefined,hn:null,_en:en,_ex:1,ti:[x[0],x[1]],src:[x[3],'https://sunnah.com/'+x[2]],why:x[4]};z.items.push(o)})}
function loadLib(){return fetch(ROOT+'data/hisn/lib.json').then(r=>r.ok?r.json():null).then(d=>{if(d&&d.cats){LIB=d;libSets();salahExtras()}return LIB}).catch(()=>null)}
loadLib();
window.HISN_SETS=function(){const out=[];Object.entries(XS).forEach(([set,k])=>{if(ZK[k]&&ZK[k].items.length)out.push([k,'ph-plus-circle',FT(ZK[k].items.length+' more from Hisn al-Muslim',N(ZK[k].items.length)+' ذكرًا إضافيًا من حصن المسلم')])});return out};
// a recording from Hisn al-Muslim for a dhikr that has none (same words); evening "amsaynā" uses the morning recording
function libAu(ar){if(!LIB||!ar)return null;const h=nar(ar).split(' ').slice(0,4).join(' ');if(!h)return null;
 if(/^امسينا وامسى الملك لله/.test(h))return {f:'hisn/a/77.m4a',mw:1};
 for(const c of LIB.cats)for(const x of c.items){if(x.qk||x.na)continue;if(nar(x.ar).split(' ').slice(0,4).join(' ')===h)return {f:hAu(x)}}return null}
function tahlilAM(){try{const z=ZK.mx;if(!z)return false;const j=z.items.findIndex(it=>it.hn===93);if(j<0)return false;return (zProg('mx')[j]||0)>=z.items[j].n}catch(e){return false}}
const isExtra=set=>!!(ZK[set]&&(ZK[set].extra||ZK[set].hisn));
// extra credit: +1 star per extra dhikr finished (once a day each) and +1 minute of game free play;
// and the more you say, the more you get: +2 seconds of free play every count, +1 star every 10 counts (free play capped at 30 extra minutes a day)
function playAdd(sec){try{const dk=dkey(NOW());const o=JSON.parse(localStorage.getItem('fastaqim.play')||'{}');o.xd=o.xd||{};const add=Math.max(0,Math.min(sec,1800-(o.xd[dk]||0)));if(!add)return;o.bank=(o.bank||0)+add;o.xd[dk]=(o.xd[dk]||0)+add;Object.keys(o.xd).forEach(k=>{if(k<dkey(new Date(NOW()-14*864e5)))delete o.xd[k]});localStorage.setItem('fastaqim.play',JSON.stringify(o))}catch(e){}}
function plus(txt){const c=$('fzCB');if(!c)return;const e=document.createElement('span');e.className='fz-plus';e.innerHTML=`<i class="ph-fill ph-star"></i>${esc(txt)}`;c.appendChild(e);setTimeout(()=>e.remove(),1300)}
function extraCredit(s){try{const dk=dkey(NOW());const got=star('zx-'+ZS.set+'-'+s.j+'-'+dk,FT('Extra dhikr','ذكر إضافي'));if(!got)return;playAdd(60);setTimeout(()=>plus('+1'),250)}catch(e){}}
function countCredit(s,c){try{playAdd(2);if(c%10===0){const dk=dkey(NOW());if(star('zc-'+ZS.set+'-'+s.j+'-'+dk+'-'+c,FT('Extra dhikr','ذكر إضافي')))plus('+1')}}catch(e){}}
// after 2 extra ones: choose 2 more, all the rest, or stop
function moreChoice(){const ss=steps(ZS.set),p=zProg(ZS.set),left=ss.filter(x=>!isDone(x,p)).length;if(!left){finish();return}stop();
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${esc(FT('Well done','أحسنت','Baay\'ee gaarii','Waa fiican tahay'))}</h1>${XB}</div><div class="fz-mc2">
 <p>${esc(FT('You said '+ZS.got+' more. Keep going?','قلت '+N(ZS.got)+' أذكار إضافية. هل تكمل؟','Dabalataan '+ZS.got+' jette. Itti fufta?','Waxaad tiri '+ZS.got+' dheeri ah. Ma sii wadaysaa?'))}</p>
 <button class="fz-keep" data-m="2">${esc(FT('2 more','ذكران آخران','2 dabalataa','2 kale'))}<i class="ph fz-b ph-arrow-right flip"></i></button>
 ${left>2?`<button class="fz-keep lt" data-m="all">${esc(FT('All the rest · '+left,'البقية كلها · '+N(left),'Kan hafe hunda · '+left,'Inta hartay oo dhan · '+left))}</button>`:''}
 <button class="fz-keep gh" data-m="0">${esc(FT('Done for now','يكفي الآن','Amma ga\'a','Hadda waa ku filan'))}</button></div>`);
 document.querySelectorAll('#sh [data-m]').forEach(b=>b.onclick=()=>{const m=b.dataset.m;closeSheet();if(m==='0'){zClose();return}ZS.goal=m==='all'?0:(ZS.got||0)+2;const nx=nextOpen();if(nx>=0)go(nx,false)})}
// after the daily essentials: offer the rest of the chapter on the celebration
function offerMore(set){const k=XS[set];if(!k||!ZK[k]||!ZK[k].items.length)return;const ss=steps(k),p=zProg(k),left=ss.filter(s=>!isDone(s,p)).length;if(!left)return;
 const c=$('cel');if(!c)return;const x=$('celX');if(!x||c.querySelector('#celMore'))return;
 x.insertAdjacentHTML('beforebegin',`<div class="fz-more"><p>${esc(FT('You did the daily essentials. Want a little more? Start with 2, then choose again.','أتممت الأذكار الأساسية. تريد المزيد؟ ابدأ بذكرين ثم اختر من جديد.','Kan guyyaa guyyaa xumurte. Kan hafe Hisn al-Muslim irraa tokko tokkoon itti fufi.','Waxaad dhammeysay kuwa aasaasiga ah. Sii wad inta kale ee Xisnul Muslim, mid mid.'))}</p><span class="fz-bon"><i class="ph-fill ph-star"></i>${esc(FT('+1 star and +1 min free play for each one, and more for every count','+١ نجمة و+١ دقيقة لعب حر لكل ذكر، وزيادة مع كل عدّة','Tokkoo tokkoon: +1 ★ fi tapha bilisaa daqiiqaa +1','Mid kasta: +1 ★ iyo +1 daqiiqo ciyaar xor ah'))}</span>
 <button id="celMore" class="fz-keep">${esc(FT('2 more','ذكران آخران','2 dabalataa','2 kale'))}<i class="ph fz-b ph-arrow-right flip"></i></button>${left>2?`<button id="celAll" class="fz-keep lt">${esc(FT('All the rest · '+left,'البقية كلها · '+N(left),'Kan hafe hunda · '+left,'Inta hartay oo dhan · '+left))}</button>`:''}</div>`);
 const h2=c.querySelector('h2');if(h2)h2.textContent=FT('Daily essentials done. May Allah accept it.','أتممت الأذكار الأساسية. تقبّل الله منك.','Kan guyyaa xumurte. Rabbiin si irraa haa fudhatu.','Kuwii aasaasiga ahaa waad dhammeysay. Alle ha kaa aqbalo.');
 x.textContent=FT('Done for now','يكفي الآن','Amma ga\'a','Hadda waa ku filan');x.classList.add('fz-lt');
 $('celMore').onclick=()=>{c.classList.remove('on');stop();window.zOpen(k);ZS.goal=2;ZS.got=0};const al=$('celAll');if(al)al.onclick=()=>{c.classList.remove('on');stop();window.zOpen(k)}}

/* ---------- the Hisn al-Muslim book inside the site, page by page (works offline once opened) ---------- */
const BOOK_N=163,pg=i=>ROOT+'hisn/pages/p-'+String(i).padStart(3,'0')+'.jpg';
function pre(list){try{const c=navigator.serviceWorker&&navigator.serviceWorker.controller;if(c)c.postMessage({fqPre:list})}catch(e){}}
function book(){popClose();stop();let z=+(localStorage.getItem('fq.bookz')||1);const el=document.createElement('div');el.className='fz-book';el.id='fzBk2';
 el.innerHTML=`<div class="fz-hd"><button class="fz-ib" data-bx aria-label="${esc(FT('Back','رجوع','Deebi\'i','Dib u noqo'))}"><i class="ph ph-arrow-left flip"></i></button><h1>${esc(FT('Hisn al-Muslim','حصن المسلم','Hisn al-Muslim','Xisnul Muslim'))}</h1><span class="fz-bz"><button class="fz-ib" data-z="-1" aria-label="${esc(FT('Smaller','أصغر','Xiqqeessi','Yaree'))}"><i class="ph ph-minus"></i></button><button class="fz-ib" data-z="1" aria-label="${esc(FT('Bigger','أكبر','Guddisi','Weyneey'))}"><i class="ph ph-plus"></i></button></span></div>
 <div class="fz-bs" id="fzBs">${Array.from({length:BOOK_N},(_,k)=>`<figure data-p="${k+1}"><img loading="lazy" decoding="async" src="${pg(k+1)}" alt="${esc(FT('Page '+(k+1),'صفحة '+N(k+1)))}" width="1003" height="1298"><figcaption>${N(k+1)}</figcaption></figure>`).join('')}</div>`;
 $('zr').appendChild(el);const bs=el.querySelector('#fzBs');const setZ=()=>{bs.style.setProperty('--bz',z);localStorage.setItem('fq.bookz',z)};setZ();
 const at=+(localStorage.getItem('fq.bookp')||1);requestAnimationFrame(()=>{el.classList.add('on');const f=bs.querySelector(`[data-p="${at}"]`);if(f&&at>1)bs.scrollTop=f.offsetTop-8});
 let t=0;bs.addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(()=>{const fs=[...bs.children];const y=bs.scrollTop+bs.clientHeight/3;const f=fs.find(x=>x.offsetTop+x.offsetHeight>y);if(f)localStorage.setItem('fq.bookp',f.dataset.p)},200)},{passive:true});
 el.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{const p=bs.scrollTop/Math.max(1,bs.scrollHeight);z=Math.max(1,Math.min(2.5,+(z+(+b.dataset.z)*.5).toFixed(1)));setZ();bs.scrollTop=p*bs.scrollHeight});
 el.querySelector('[data-bx]').onclick=()=>{el.classList.remove('on');setTimeout(()=>el.remove(),220)};
 pre(Array.from({length:BOOK_N},(_,k)=>pg(k+1)))}
// everything in a set is saved on the phone when it is opened, so it plays offline later
function preSet(set){try{const L=[];steps(set).forEach(s=>qFor(s).forEach(x=>L.push(srcOf(x.f))));pre([...new Set(L)])}catch(e){}}

/* ---------- take over the old reader ---------- */
const oldClose=window.zClose;
window.zOpen=function(set,at){const z=ZK[set];if(!z)return;if(z.one){const dk=dkey(NOW());if(S.zk[dk])delete S.zk[dk][set]}delete CACHE[set];ZS={set,i:0};setTimeout(()=>preSet(set),1500);const ss=steps(set),p=zProg(set);let i=ss.findIndex(s=>!isDone(s,p));if(i<0)i=0;if(at!=null&&at>=0&&at<ss.length)i=at;
 build();$('zr').classList.add('on');document.body.style.overflow='hidden';$('fzTitle').textContent=z.t;
 const start=()=>go(i,false);if(W)start();else{paint0();loadWords().then(()=>{if(ZS&&ZS.set===set)start()})}};
function paint0(){ZS.i=ZS.i||0;AU.q=qFor(cur());paint()}
window.zDraw=function(){if(!ZS)return;if(!$('fzB')){build();$('fzTitle').textContent=ZK[ZS.set].t}const ss=steps(ZS.set);if(ZS.i>=ss.length)ZS.i=ss.length-1;AU.q=qFor(cur());paint()};
window.zNext=function(){if(ZS)go(ZS.i+1,false)};
window.zTap=tapCount;window.zIndex=function(){};
window.zClose=function(){const bk=$('fzBk2');if(bk)bk.remove();if(TG.mv){clearTimeout(TG.mv);TG.mv=0}popClose();menuClose();stop();try{A.removeAttribute('src');A.load()}catch(e){}$('zr').classList.remove('fz');return oldClose.apply(this,arguments)};
window.FQZ={steps,go,st,A,AU,tapCount,wordSheet,options,cur,WA,sayWord,book,timesFor,get AL(){return AL},TG};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ZS&&$('fzD'))paintPlayer()});
// a reader already open (deep link) gets the new one
if(ZS&&$('zr').classList.contains('on')){const s=ZS.set;window.zOpen(s)}
})();
