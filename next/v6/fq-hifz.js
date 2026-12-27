/* Fastaqim "Hifz" (30 Nov 2026)  (c) Fastaqim, all rights reserved.
   A personal hifz and muraja'a plan, made for Fastaqim:
   - The reader chooses what is already memorized, the order to go in, the size of a new lesson, the days for new lessons,
     how many recent lessons to keep reviewing, and how much long review to do each day.
   - Every day shows three things: New lesson, Recent review, Long review. Tick each one (+1 star, untick to undo).
     Nothing piles up: a missed day simply waits, the plan moves when you do.
   - Teacher tests (every 3 juz and every 5 juz): what the next test covers, a date if you add one, and practice for it.
   - Practice games: Carry on (the teacher reads the start, you continue), What comes next, Which surah, Missing word,
     and Teacher test practice. Points for each answer, +1 star per finished round (once a day per game),
     +1 minute of game free play (shared daily cap), and ayat to strengthen are kept for later practice.
   - Listen and repeat: any ayah or lesson, each ayah repeated as many times as wanted, slower speeds; tap any word
     to hear just that word, slowly, as many times as wanted. Shared player: window.FQW (same settings site-wide).
   Uses the page's globals: S, save, star, T, L, LI, AR, SU, RQ, qJ, qMeta, qOpen, go, R, TABOF, $, $$, esc, toast, vib,
   openSheet, closeSheet, XB, NOW, dkey, aUrl, AU, suName, STAR. No images, no beings with souls, no music. */
(function(){'use strict';
if(typeof S!=='object'||typeof SU==='undefined'||typeof qJ!=='function')return;
const X=(e,a,o,s)=>L==='ar'?a:(LI===0&&o)?o:(LI===1&&s)?s:T(e,a);
const N=n=>AR(n);
const ROOT=/\/next\/v6\//.test(location.pathname)?'../../':'';
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const IC=(n,c)=>`<i class="ph${c?'-'+c:''} ph-${n}"></i>`;
const sN=su=>L==='ar'?SU[su-1][1]:SU[su-1][0];
const DK=()=>dkey(NOW());
const unstar=k=>{if(S.starLog[k]){delete S.starLog[k];S.stars=Math.max(0,S.stars-1)}};

/* ================= the Qur'an as one line of 6,236 ayat ================= */
const CUM=[0,0];for(let i=1;i<=114;i++)CUM[i+1]=CUM[i]+SU[i-1][2];
const TOT=CUM[115];
const gOf=(su,a)=>CUM[su]+a-1;
function suOf(g){let lo=1,hi=114;while(lo<hi){const m=(lo+hi+1)>>1;if(CUM[m]<=g)lo=m;else hi=m-1}return lo}
const ayOf=g=>{const su=suOf(g);return[su,g-CUM[su]+1]};
const keyOf=g=>{const[s,a]=ayOf(g);return s+':'+a};
let JS=null,PG=null; /* starts of each juz and each page, as line positions */
function ub(arr,g){let lo=0,hi=arr.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(arr[m]<=g)lo=m;else hi=m-1}return lo}
const juzOf=g=>ub(JS,g)+1,pageOf=g=>ub(PG,g)+1;
const juzEnd=j=>j<30?JS[j]-1:TOT-1;
const pageEnd=p=>p<604?PG[p]-1:TOT-1;
async function meta(){if(JS)return true;const m=await qMeta();if(!m||!m.juz||!m.page)return false;JS=m.juz.map(([s,a])=>gOf(s,a));PG=m.page.map(([s,a])=>gOf(s,a));return true}

/* ================= the plan ================= */
const DEF={v:1,dir:'jb',from:0,rl:[],rld:[],wj:[],fq:0,u:'ay',n:5,days:[0,1,2,3,4,6],rc:7,far:10,t3:1,t5:1,d3:'',d5:'',m:[],log:[],dy:{},fp:1,pts:0,wk:{}};
const P=()=>S.hz;
let MEM=null;
function memLoad(){MEM=new Uint8Array(TOT);(P()&&P().m||[]).forEach(([a,b])=>{for(let g=a;g<=b&&g<TOT;g++)MEM[g]=1})}
function memSave(){const r=[];let a=-1;for(let g=0;g<=TOT;g++){if(g<TOT&&MEM[g]){if(a<0)a=g}else if(a>=0){r.push([a,g-1]);a=-1}}P().m=r}
const memCount=()=>{let n=0;for(let g=0;g<TOT;g++)n+=MEM[g];return n};
let ORDER=null,POS=null,ODIR='';
function order(){const d=P().dir;if(ORDER&&ODIR===d)return ORDER;const o=[];
 if(d==='fw')for(let g=0;g<TOT;g++)o.push(g);
 else if(d==='sb')for(let su=114;su>=1;su--)for(let g=CUM[su];g<CUM[su+1];g++)o.push(g);
 else for(let j=30;j>=1;j--)for(let g=JS[j-1];g<=juzEnd(j);g++)o.push(g);
 ORDER=o;ODIR=d;POS=new Int32Array(TOT);o.forEach((g,i)=>POS[g]=i);return o}
const JORDER=()=>P().dir==='fw'?[...Array(30)].map((_,i)=>i+1):[...Array(30)].map((_,i)=>30-i);
function firstOpen(){const o=order();for(let k=0;k<TOT;k++){const i=(P().from+k)%TOT;if(!MEM[o[i]])return i}return -1}
/* ranges in mushaf order, split by surah: [{su,a,b}] */
function segs(gs){const s=[...new Set(gs)].sort((x,y)=>x-y),out=[];s.forEach(g=>{const[su,a]=ayOf(g),l=out[out.length-1];if(l&&l.su===su&&l.b===a-1)l.b=a;else out.push({su,a,b:a})});return out}
const segTxt=x=>sN(x.su)+' '+N(x.a)+(x.b>x.a?'–'+N(x.b):'');
function segsTxt(ss,max=2){if(!ss.length)return '';const t=ss.slice(0,max).map(segTxt).join(L==='ar'?'، ':' · ');return ss.length>max?t+' '+X('+'+(ss.length-max)+' more','+'+N(ss.length-max),'+'+(ss.length-max),'+'+(ss.length-max)):t}
async function chars(gs){const sus=[...new Set(gs.map(suOf))];await Promise.all(sus.map(s=>qJ(s).catch(()=>null)));return g=>{const[su,a]=ayOf(g),d=RQ.c[su];return d?d.v[a-1][0].length:110}}
const PAGE_CH=1159; /* letters and marks on an average Madinah page */
const rlNext=()=>(P().rl||[]).find(su=>!(P().rld||[]).includes(su));
const suLeft=su=>{const o=[];for(let g=CUM[su];g<CUM[su+1];g++)if(!MEM[g])o.push(g);return o};
async function makeLesson(){const p=P();
 /* first: surahs memorized before, one whole surah a day */
 const rl=rlNext();if(rl){const gs=[];for(let g=CUM[rl];g<CUM[rl+1];g++)gs.push(g);return{gs,rl}}
 const o=order(),i0=firstOpen();if(i0<0)return null;
 /* take up to 400 ayat ahead and their surahs' text, enough for 2 pages anywhere */
 const ahead=[];for(let k=0;k<400&&i0+k<TOT;k++){const g=o[i0+k];if(MEM[g])break;ahead.push(g)}
 const pick=[];
 if(p.u==='su'){const su=suOf(ahead[0]);for(const g of ahead){if(suOf(g)!==su)break;pick.push(g)}}
 else if(p.u==='ay'){for(const g of ahead){if(pick.length>=p.n)break;pick.push(g)}
  /* never leave 1 or 2 ayat of a surah for a lesson of their own */
  const last=pick[pick.length-1],su=suOf(last);let rest=ahead.slice(pick.length).filter(g=>suOf(g)===su);
  if(rest.length&&rest.length<=Math.max(2,Math.floor(p.n/2))&&rest.every((g,i)=>g===ahead[pick.length+i]))pick.push(...rest)}
 else{const ch=await chars(ahead.slice(0,220));const want=p.n*PAGE_CH;let sum=0;
  for(const g of ahead){if(pick.length&&sum>=want*.9)break;pick.push(g);sum+=ch(g)}
  const su=suOf(pick[pick.length-1]);let rest=0,rn=0;for(const g of ahead.slice(pick.length)){if(suOf(g)!==su)break;rest+=ch(g);rn++}
  if(rn&&rest<want*.3)pick.push(...ahead.slice(pick.length,pick.length+rn))}
 return{gs:pick,nx:(i0+pick.length)%TOT}}
const lessonGs=L0=>L0?(L0.gs||order().slice(L0.i,L0.i+L0.c)):[];
const studyDay=dt=>P().days.includes((dt||NOW()).getDay());
function recentGs(dk){const lg=P().log.filter(x=>x.d!==dk).slice(-P().rc);const o=[];lg.forEach(x=>{for(let g=x.a;g<=x.b;g++)if(MEM[g])o.push(g)});return o}
function memPages(){const s=new Set();for(let g=0;g<TOT;g++)if(MEM[g])s.add(pageOf(g));return[...s].sort((a,b)=>a-b)}
/* long review cycle: every memorized page in order, then the juz you marked to strengthen once more (so they come twice as often) */
function farSeq(){const ps=memPages(),wj=P().wj||[];return ps.concat(ps.filter(x=>wj.includes(juzOf(PG[x-1]))))}
function farPages(){const sq=farSeq(),k=P().far;if(!sq.length)return[];const ps=memPages();if(ps.length<=k)return ps;const i=(P().fq||0)%sq.length,out=[];for(let n=0;n<k&&n<sq.length;n++){const x=sq[(i+n)%sq.length];if(!out.includes(x))out.push(x)}return out.sort((a,b)=>a-b)}
function pagesGs(ps){const o=[];ps.forEach(p=>{for(let g=PG[p-1];g<=pageEnd(p);g++)if(MEM[g])o.push(g)});return o}
function pagesTxt(ps){if(!ps.length)return '';const s=[...ps].sort((a,b)=>a-b),r=[];s.forEach(p=>{const l=r[r.length-1];if(l&&l[1]===p-1)l[1]=p;else r.push([p,p])});
 const t=r.slice(0,2).map(([a,b])=>N(a)+(b>a?'–'+N(b):'')).join(L==='ar'?'، ':', ');return X(s.length>1?'Pages ':'Page ',s.length>1?'الصفحات ':'الصفحة ','Fuula ','Bogga ')+t+(r.length>2?' …':'')}
function juzTxt(gs){const js=[...new Set(gs.map(juzOf))].sort((a,b)=>a-b);if(!js.length)return '';const a=js[0],b=js[js.length-1];return X('Juz ','الجزء ','Juz ','Juz ')+N(a)+(b>a?'–'+N(b):'')}

/* today's three items, fixed for the day once made */
async function today(){const p=P(),dk=DK();p.dy=p.dy||{};let d=p.dy[dk];
 if(!d){d=p.dy[dk]={n:0,r:0,f:0};const ks=Object.keys(p.dy).sort();while(ks.length>40)delete p.dy[ks.shift()]}
 if(!d.n&&(!d.L||d.Lk!==lessonKey()||(!d.L.rl&&lessonGs(d.L).length&&MEM[lessonGs(d.L)[0]]))){d.L=await makeLesson();d.Lk=lessonKey()}
 if(!d.f&&(!d.F||d.Fk!==farKey())){d.F=farPages();d.Fk=farKey()}
 return d}
const lessonKey=()=>[P().dir,P().u,P().n,P().from,(P().rl||[]).join('-'),(P().rld||[]).length,memCount()].join('.');
const farKey=()=>[P().far,P().fq,(P().wj||[]).join('-'),memCount()].join('.');

function tick(kind){const p=P(),dk=DK(),d=p.dy[dk];if(!d)return;const sk='hz-'+kind+'-'+dk;
 if(kind==='n'){if(!d.n){if(!d.L)return;const gs=lessonGs(d.L);d.add=gs.filter(g=>!MEM[g]);d.from0=p.from;gs.forEach(g=>MEM[g]=1);memSave();
   p.log.push({d:dk,a:Math.min(...gs),b:Math.max(...gs),r:d.L.rl?1:0});if(p.log.length>120)p.log.splice(0,p.log.length-120);if(d.L.nx!=null)p.from=d.L.nx;if(d.L.rl){p.rld=p.rld||[];if(!p.rld.includes(d.L.rl))p.rld.push(d.L.rl)}d.n=1;star(sk,X('New lesson','درس جديد','Barnoota haaraa','Cashar cusub'));d.Lk=lessonKey()}
  else{(d.add||[]).forEach(g=>MEM[g]=0);memSave();const i=p.log.map(x=>x.d).lastIndexOf(dk);if(i>=0)p.log.splice(i,1);if(d.from0!=null)p.from=d.from0;if(d.L&&d.L.rl)p.rld=(p.rld||[]).filter(x=>x!==d.L.rl);d.n=0;delete d.add;unstar(sk);d.Lk=lessonKey()}}
 else if(kind==='r'){d.r=d.r?0:1;if(d.r)star(sk,X('Recent review','مراجعة القريب','Irra deebii dhihoo','Dib u eegis dhow'));else unstar(sk)}
 else{if(!d.f){d.fq0=p.fq||0;const F=d.F||[];if(F.length){const sq=farSeq();p.fq=((p.fq||0)+Math.min(p.far,sq.length))%Math.max(1,sq.length)}d.f=1;star(sk,X('Long review','مراجعة البعيد','Irra deebii fagoo','Dib u eegis fog'));d.Fk=farKey()}
  else{if(d.fq0!=null)p.fq=d.fq0;d.f=0;unstar(sk);d.Fk=farKey()}}
 save();vib(d[kind]?[10,30,14]:8);draw(kind)}

/* teacher tests: blocks of 3 or 5 juz in your order */
function block(k){const jo=JORDER(),full=j=>{for(let g=JS[j-1];g<=juzEnd(j);g++)if(!MEM[g])return false;return true};
 let b=0;while(b*k<30&&jo.slice(b*k,b*k+k).every(full))b++;if(b*k>=30)return null;const js=jo.slice(b*k,Math.min(30,b*k+k)).sort((x,y)=>x-y);
 let have=0,all=0;js.forEach(j=>{for(let g=JS[j-1];g<=juzEnd(j);g++){all++;have+=MEM[g]}});return{js,have,all,n:b+1}}
const jsTxt=js=>X('Juz ','الجزء ','Juz ','Juz ')+N(js[0])+(js.length>1?'–'+N(js[js.length-1]):'');
function daysTo(ds){if(!ds)return null;const t=new Date(ds+'T00:00:00'),n=new Date(DK()+'T00:00:00');return Math.round((t-n)/864e5)}
function whenTxt(ds){const d=daysTo(ds);if(d==null||d<0)return '';if(d===0)return X('Today','اليوم','Har\'a','Maanta');if(d===1)return X('Tomorrow','غدًا','Boru','Berri');return X('In '+d+' days','بعد '+N(d)+' يوم','Guyyaa '+d+' keessatti','Maalmo '+d+' kadib')}

/* ================= shared listen-and-repeat player (also for other screens: window.FQW) ================= */
const WTS={};
async function wTimes(su){if(WTS[su]!==undefined)return WTS[su];WTS[su]=null;try{const r=await fetch(ROOT+'data/wbw/ghamdi/'+String(su).padStart(3,'0')+'.json');if(r.ok)WTS[su]=await r.json()}catch(e){}return WTS[su]}
const PREF=()=>{let o={};try{o=JSON.parse(localStorage.getItem('fq5.listen')||'{}')}catch(e){}return{rate:o.rate||1,rep:o.rep==null?1:o.rep,wrep:o.wrep==null?3:o.wrep}};
const setPref=o=>{try{localStorage.setItem('fq5.listen',JSON.stringify(Object.assign(PREF(),o)))}catch(e){}};
const FQW=(()=>{const A=new Audio();A.preload='auto';try{A.preservesPitch=true;A.webkitPreservesPitch=true}catch(e){}
 let job=0,cb=null,stopT=0;const st={on:false,key:'',n:0,of:0,word:0};
 const emit=()=>{try{cb&&cb(st)}catch(e){}};
 function stop(){job++;clearTimeout(stopT);try{A.pause()}catch(e){}st.on=false;st.word=0;emit()}
 function rate(r){A.playbackRate=r;try{A.defaultPlaybackRate=r}catch(e){}}
 const ready=()=>new Promise(ok=>{if(A.readyState>=1)return ok();const f=()=>{A.removeEventListener('loadedmetadata',f);ok()};A.addEventListener('loadedmetadata',f);setTimeout(ok,4000)});
 const sleep=ms=>new Promise(ok=>setTimeout(ok,ms));
 const ended=my=>new Promise(ok=>{const f=()=>{A.removeEventListener('ended',f);ok()};A.addEventListener('ended',f);const chk=()=>{if(my!==job){A.removeEventListener('ended',f);ok()}else setTimeout(chk,250)};setTimeout(chk,250)});
 async function src(k){const u=aUrl(k);if(A.dataset.k!==k){A.src=u;A.dataset.k=k;A.load()}await ready()}
 /* play ayat one after another, each one rep times (0 = until stopped) */
 async function ayat(keys,o){stop();const my=++job;o=Object.assign(PREF(),o||{});try{AU.pause()}catch(e){}
  st.on=true;for(let loop=0;my===job;loop++){for(const k of keys){const per=o.rep||Infinity;for(let n=1;n<=per&&my===job;n++){st.key=k;st.n=n;st.of=o.rep;st.word=0;emit();
     try{await src(k);if(my!==job)return;A.currentTime=0;rate(o.rate);await A.play()}catch(e){toast(X('Audio could not play. Check your internet.','تعذّر تشغيل الصوت. تحقق من الإنترنت.','Sagaleen hin taphanne. Interneetii mirkaneessi.','Codka lama shidi karin. Hubi internetka.'));stop();return}
     await ended(my);if(my!==job)return;if(n<per)await sleep(450)}if(my!==job)return}
   if(!o.loop)break}
  if(my===job){st.on=false;emit()}}
 /* one word, rep times (0 = until stopped), at the chosen speed; pitch stays natural */
 async function word(su,a,i,o){stop();const my=++job;o=Object.assign({rate:PREF().rate,rep:PREF().wrep},o||{});try{AU.pause()}catch(e){}
  const tm=await wTimes(su),t=tm&&tm[a]&&tm[a].find(x=>x[0]===i);if(!t){toast(X('No recording of this word yet','لا يوجد تسجيل لهذه الكلمة بعد','Sagaleen jecha kanaa hin jiru','Erayga cod uma laha weli'));return false}
  const k=su+':'+a,a0=Math.max(0,t[1]/1000-.04),a1=t[2]/1000+.03;st.on=true;st.key=k;st.word=i;
  const per=o.rep||Infinity;for(let n=1;n<=per&&my===job;n++){st.n=n;st.of=o.rep;emit();
   try{await src(k);if(my!==job)return;rate(o.rate);A.currentTime=a0;await A.play()}catch(e){toast(X('Audio could not play. Check your internet.','تعذّر تشغيل الصوت. تحقق من الإنترنت.','Sagaleen hin taphanne. Interneetii mirkaneessi.','Codka lama shidi karin. Hubi internetka.'));stop();return false}
   await new Promise(ok=>{const f=()=>{if(my!==job||A.currentTime>=a1||A.ended){A.removeEventListener('timeupdate',f);clearTimeout(stopT);ok()}};A.addEventListener('timeupdate',f);clearTimeout(stopT);stopT=setTimeout(()=>{A.removeEventListener('timeupdate',f);ok()},((a1-a0)/o.rate)*1000+120)});
   if(my!==job)return;A.pause();if(n<per)await sleep(Math.round(380/o.rate))}
  if(my===job){st.on=false;st.word=0;emit()}return true}
 return{ayat,word,stop,st,pref:PREF,setPref,on:f=>{cb=f},times:wTimes,el:A}})();
window.FQW=FQW;
const RATES=[[1,X('Normal','عادي','Idilee','Caadi')],[.75,X('Slow','بطيء','Suuta','Tartiib')],[.5,X('Slower','أبطأ','Suuta caalu','Aad u tartiib')]];
const REPS=[1,3,5,10,20,0];
const repTxt=n=>n?'×'+N(n):'∞';

/* ================= screens ================= */
function seg(on){return `<div class="wk-seg hz-seg3" role="tablist">${[['quran',X("Qur'an",'القرآن',"Qur'aana","Qur'aanka"),'book-open-text'],['hifz',X('Hifz','الحفظ','Hifzii','Xifdi'),'notebook'],['dhikr',X('Dhikr','الذكر','Zikrii','Dhikriga'),'circles-three']].map(([k,l,ic])=>`<button role="tab" data-ws="${k}" aria-selected="${k===on}" class="${k===on?'on':''}"><i class="ph${k===on?'-fill':''} ph-${ic}" aria-hidden="true"></i><span>${l}</span></button>`).join('')}<i class="wk-ink"></i></div>`}
function addSegs(){['quran','dhikr'].forEach(k=>{const s=$('s-'+k);if(!s)return;const g=s.querySelector('.wk-seg');if(g&&!g.querySelector('[data-ws="hifz"]')){g.outerHTML=seg(k)}})}
const anchor=$('s-dhikr')||$('s-quran');
anchor.insertAdjacentHTML('afterend',`<section class="scr" id="s-hifz"><div class="hd wk-hd hz-hd">${seg('hifz')}<button class="ib" id="hzSet" aria-label="${esc(X('Plan settings','إعدادات الخطة','Qindaa\'ina karoora','Habaynta qorshaha'))}">${IC('sliders-horizontal')}</button></div><div id="hzB"></div></section>
<section class="scr" id="s-hzq"><div class="hd sub hz-qh"><button class="ib" data-back aria-label="${esc(X('Back','رجوع','Duubatti','Dib'))}">${IC('caret-left flip')}</button><h1 id="hzQT"></h1><span class="hz-pts" id="hzQP"></span></div><div class="hz-qbar"><i id="hzQB"></i></div><div id="hzQ"></div></section>`);
addSegs();setTimeout(addSegs,0);
Object.assign(TABOF,{hifz:'quran',hzq:'quran'});
const WS='fq5.wseg';
document.addEventListener('click',e=>{const a=e.target.closest('#tab a[data-tab="quran"]');if(!a)return;let last='';try{last=localStorage.getItem(WS)}catch(x){}
 if(last==='hifz'){e.preventDefault();e.stopImmediatePropagation();hist=[];go('hifz',false)}},true);
{const _g=window.go;window.go=function(s){if(s==='hifz')try{localStorage.setItem(WS,'hifz')}catch(x){}const r=_g.apply(this,arguments);if(s!=='hzq'&&s!=='hifz')FQW.stop();return r}}

R.hifz=()=>{draw()};
async function draw(flash){const B=$('hzB');if(!B)return;
 if(!(await meta())){B.innerHTML=`<p class="hz-empty">${esc(X('Could not load the Qur\'an data. Check your internet and try again.','تعذّر تحميل بيانات القرآن. تحقق من الإنترنت ثم أعد المحاولة.'))}</p>`;return}
 if(((!P()&&!S.hzPre)||(P()&&S.hzPre===1))&&(await ownerPlan()))return draw();
 if(!P()){B.innerHTML=welcome();$('hzStart').onclick=()=>setup(true);$('hzSet').style.visibility='hidden';wireGames();return}
 $('hzSet').style.visibility='';Object.keys(DEF).forEach(k=>{if(P()[k]===undefined)P()[k]=JSON.parse(JSON.stringify(DEF[k]))});
 memLoad();order();const d=await today();
 const L0=d.L,lg=lessonGs(L0),lsg=segs(lg),rg=recentGs(DK()),rsg=segs(rg),F=d.F||[],fg=pagesGs(F),fsg=segs(fg);
 const study=studyDay()||d.any||d.n,done=(study&&L0?d.n:0)+(rg.length?d.r:0)+(F.length?d.f:0),tot=(study&&L0?1:0)+(rg.length?1:0)+(F.length?1:0);
 const C=2*Math.PI*19;
 const row=(k,ic,ti,main,sub,on,can,extra)=>`<div class="hz-it ${on?'on':''} ${can?'':'off'}" data-k="${k}">
   <button class="hz-ck" data-tick="${k}" ${can?'':'disabled'} aria-pressed="${!!on}" aria-label="${esc(ti)}"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>
   <div class="hz-tx"><span class="hz-ey">${IC(ic)}${esc(ti)}${on?'<em>+1 ★</em>':''}</span><b ${main.ar?'lang="ar"':''}>${esc(main.t||main)}</b>${sub?`<small>${esc(sub)}</small>`:''}${extra||''}</div></div>`;
 const acts=(k,first)=>first?`<div class="hz-acts"><button data-open="${first}">${IC('book-open-text')}${esc(X('Open','افتح','Bani','Fur'))}</button><button data-listen="${k}">${IC('headphones')}${esc(X('Listen & repeat','استمع وكرّر','Dhaggeeffadhu irra deebi\'i','Dhageyso oo ku celi'))}</button></div>`:'';
 const lesson=!L0?row('n','plus-circle',X('New lesson','درس جديد','Barnoota haaraa','Cashar cusub'),X('All memorized. Allahumma barik.','حفظت الكل. اللهم بارك.','Hunda qabatte. Allaahumma baarik.','Dhammaan waad xafidday. Allaahumma baarik.'),'',0,0)
  :!study?row('n','plus-circle',X('New lesson','درس جديد','Barnoota haaraa','Cashar cusub'),X('No new lesson today','لا درس جديد اليوم','Har\'a barnoota haaraa hin jiru','Maanta cashar cusub ma jiro'),X('Your plan has review only on this day.','خطتك فيها مراجعة فقط في هذا اليوم.','Guyyaa kana irra deebii qofa.','Maalintan dib u eegis oo keliya.'),0,0,`<button class="hz-lk" id="hzAny">${esc(X('Do a new lesson anyway','أريد درسًا جديدًا اليوم','Har\'as barnoota haaraa barbaada','Maanta cashar cusub rabaa'))}</button>`)
  :row('n','plus-circle',X('New lesson','درس جديد','Barnoota haaraa','Cashar cusub'),segsTxt(lsg,3),[N(lg.length)+' '+X(lg.length===1?'ayah':'ayat',lg.length===1?'آية':'آيات','aayaa','aayadood'),pagesTxt([...new Set(lg.map(pageOf))])].join(' · '),d.n,1,acts('n',lsg[0]&&lsg[0].su+':'+lsg[0].a));
 const recent=row('r','arrow-counter-clockwise',X('Recent review','مراجعة القريب','Irra deebii dhihoo','Dib u eegis dhow'),rg.length?segsTxt(rsg,2):X('Starts after your first lesson','تبدأ بعد أول درس','Barnoota jalqabaa booda jalqaba','Waxay bilaabataa casharka koowaad kadib'),rg.length?X('Your last '+P().rc+' lessons','آخر '+N(P().rc)+' دروس','Barnoota '+P().rc+' dhumaa','Casharradii '+P().rc+' ee u dambeeyay'):'',d.r,rg.length,rg.length?acts('r',rsg[0].su+':'+rsg[0].a):'');
 const far=row('f','repeat',X("Long review (muraja'a)",'مراجعة البعيد','Irra deebii fagoo','Dib u eegis fog'),F.length?juzTxt(fg)+' · '+pagesTxt(F):X('Starts once you have memorized some Qur\'an','تبدأ بعد أن تحفظ شيئًا','Erga waa qabattee jalqaba','Waxay bilaabataa marka aad wax xafiddo'),F.length?segsTxt(fsg.length>1?[fsg[0],fsg[fsg.length-1]]:fsg,2).replace(/ · /,' → '):'',d.f,F.length,F.length?acts('f',fsg[0].su+':'+fsg[0].a):'');
 const mc=memCount(),mp=memPages().length;
 const t3=P().t3?block(3):null,t5=P().t5?block(5):null;
 const test=(b,k)=>{if(!b)return '';const w=whenTxt(P()['d'+k]);const pct=Math.round(b.have/b.all*100);
  return `<button class="hz-test" data-test="${k}"><span class="hz-tr"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" class="b"/><circle cx="22" cy="22" r="19" class="f" style="stroke-dasharray:${C};stroke-dashoffset:${C*(1-b.have/b.all)}"/></svg><b>${N(pct)}%</b></span>
   <span class="hz-tt"><small>${esc(k==='3'?X('Test · every 3 juz','اختبار · كل ٣ أجزاء','Qormaata · juz 3 hunda','Imtixaan · 3 juz kasta'):X('Exam · every 5 juz','امتحان · كل ٥ أجزاء','Qormaata guddaa · juz 5 hunda','Imtixaan weyn · 5 juz kasta'))}</small><b>${esc(jsTxt(b.js))}</b>${w?`<em>${IC('calendar-dots')}${esc(w)}</em>`:`<em class="lt">${esc(X('Add the date','أضف الموعد','Guyyaa itti dabali','Ku dar taariikhda'))}</em>`}</span>
   <span class="hz-go" data-prac="t${k}">${esc(X('Practice','تدرّب','Shaakali','Ku celceli'))}</span></button>`};
 const jcells=[...Array(30)].map((_,i)=>{const j=i+1;let h=0,a=0;for(let g=JS[i];g<=juzEnd(j);g++){a++;h+=MEM[g]}const f=h/a;return `<span class="${f>=1?'full':f>0?'part':''}" style="--f:${f.toFixed(3)}" title="${j}"><i></i><b>${N(j)}</b></span>`}).join('');
 const left=TOT-mc,perDay=P().u==='ay'?P().n:P().n*10.3,perWeek=perDay*P().days.length,weeks=perWeek?left/perWeek:0;
 const fin=new Date(NOW().getTime()+weeks*7*864e5);
 const finTxt=left&&weeks?X('At this pace you could finish around ','بهذه الوتيرة قد تختم بإذن الله نحو ','Saffisa kanaan yeroo kana xumurta: ','Xawaaraha kan waxaad ku dhammeyn kartaa qiyaastii ')+fin.toLocaleDateString(L==='ar'?'ar':(LI>=0?LX:'en'),{month:'long',year:'numeric'})+X(', in shaa Allah.','.',', in shaa Allaah.',', haddii Alle idmo.'):'';
 const wk=Object.keys(P().wk||{}).length;
 B.innerHTML=`<div class="hz-today">
  <div class="hz-th"><div class="hz-ring"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" class="b"/><circle cx="22" cy="22" r="19" class="f" style="stroke-dasharray:${C};stroke-dashoffset:${tot?C*(1-done/tot):C}"/></svg><b>${N(done)}<i>/</i>${N(tot)}</b></div>
   <div><span class="ey">${esc(X("Today's hifz",'حفظ اليوم',"Hifzii har'aa",'Xifdiga maanta'))}</span><b class="hz-tl">${esc(done&&done===tot?X('All done today. May Allah make it firm in your heart.','أتممت اليوم. ثبّته الله في قلبك.','Har\'aaf xumurte. Rabbiin onnee kee keessatti haa jabeessu.','Maanta waad dhammeysay. Alle qalbigaaga ha ku sugo.'):X('New, recent, then long review','الجديد ثم القريب ثم البعيد','Haaraa, dhihoo, achii fagoo','Cusub, dhow, kadibna fog'))}</b></div></div>
  ${lesson}${recent}${far}</div>
 ${upCard()}
 ${t3||t5?`<div class="sec"><h2>${esc(X('Teacher tests','اختبارات المعلّم','Qormaata barsiisaa','Imtixaannada macallinka'))}</h2></div><div class="hz-tests">${test(t3,'3')}${test(t5,'5')}</div>`:''}
 <div class="sec"><h2>${esc(X('Practice','تدريب','Shaakala','Tababar'))}</h2><span class="hz-pt">${STAR(13,'#b8955a')} ${N(P().pts||0)} ${esc(X('points','نقطة','qabxii','dhibcood'))}</span></div>
 ${games()}
 <div class="sec"><h2>${esc(X('My hifz','حفظي','Hifzii koo','Xifdigayga'))}</h2><button class="lk" id="hzMem">${esc(X('Edit','تعديل','Gulaali','Wax ka beddel'))}${IC('caret-right flip')}</button></div>
 <div class="hz-me"><div class="hz-mt"><b>${N(mp)}</b><span>${esc(X('of 604 pages','من ٦٠٤ صفحات','fuula 604 keessaa','604 bog dhexdood'))}</span><b>${N(mc)}</b><span>${esc(X('of 6,236 ayat','من ٦٢٣٦ آية','aayaa 6,236 keessaa','6,236 aayadood dhexdood'))}</span></div>
  <div class="hz-jz">${jcells}</div>${finTxt?`<p class="hz-fin">${esc(finTxt)}</p>`:''}</div>`;
 wire();wireUp();wireGames();if(flash){const it=B.querySelector(`.hz-it[data-k="${flash}"]`);if(it&&!RM){it.classList.add('pop');setTimeout(()=>it.classList.remove('pop'),700)}}}

/* steady for 14 lessons in a row at ½ page: suggest 1 page (never changes by itself) */
function upCard(){const p=P();if(p.u!=='pg'||p.n>=1||(p.upHide&&p.upHide>DK()))return '';if(rlNext())return '';
 const lg=p.log.filter(x=>!x.r).slice(-14);if(lg.length<14)return '';const t0=new Date(lg[0].d+'T00:00:00'),t1=new Date(DK()+'T00:00:00');if((t1-t0)/864e5>20)return '';
 const to=p.n<.5?.5:1;return `<div class="hz-up2">${IC('trend-up')}<div><b>${esc(X('14 lessons, steady. Ready for more?','١٤ درسًا بثبات. هل تزيد؟','Barnoota 14, tasgabbiidhaan. Dabaluuf qophiidhaa?','14 cashar, si joogto ah. Ma u diyaar baa wax badan?'))}</b><small>${esc(X('Move your new lesson up to '+unitTxt('pg',to)+'. You can change it back anytime.','ارفع درسك الجديد إلى '+unitTxt('pg',to)+'. يمكنك الرجوع متى شئت.','Barnoota haaraa gara '+unitTxt('pg',to)+' ol kaasi.','Casharka cusub u qaad '+unitTxt('pg',to)+'.'))}</small>
  <div class="hz-qa"><button class="hz-hb" id="hzUpN">${esc(X('Not now','ليس الآن','Amma miti','Hadda maya'))}</button><button class="hz-pr" id="hzUpY">${esc(X('Move up','زِد','Ol kaasi','Kordhi'))}</button></div></div></div>`}
function wireUp(){const y=$('hzUpY'),n=$('hzUpN');if(y)y.onclick=()=>{const p=P();p.n=p.n<.5?.5:1;const d=p.dy[DK()];if(d&&!d.n)delete d.L;save();vib([10,30,14]);draw()};
 if(n)n.onclick=()=>{const x=NOW();x.setDate(x.getDate()+7);P().upHide=dkey(x);save();draw()}}
/* the owner's own schedule (30 Nov 2026), set once in her account only:
   Surah al-Hadid in full on 1 Dec, then one whole next surah a day through Juz 28 (memorized before),
   then new lessons of ½ page a day going back from al-Waqi'ah; Juz 29 and 30 marked memorized; long review 1 hizb a day. */
async function ownerPlan(){try{const u=window.FQA&&FQA.user();if(!u)return false;const sb=await FQA.sb();const a=await sb.rpc('is_admin');if(a.error||a.data!==true)return false}catch(e){return false}
 const up=S.hzPre===1&&P();if(!up&&(P()||S.hzPre))return false;
 const p=up?P():(S.hz=JSON.parse(JSON.stringify(DEF)));
 if(!up)Object.assign(p,{dir:'sb',u:'pg',n:.5,days:[0,1,2,3,4,5,6],rc:5,far:10,rl:[57,58,59,60,61,62,63,64,65,66]});
 /* 1 Dec: she has Juz 27 to 30; 27 and 28 need strengthening (reviewed twice as often). New lessons go back from Juz 26 (Adh-Dhariyat 1). */
 p.wj=[27,28];p.fs=51;p.fs0=51;p.rld=p.rld||[];
 (p.log||[]).forEach(x=>{if(x.r){const su=suOf(x.a);if(p.rl.includes(su)&&!p.rld.includes(su))p.rld.push(su)}});
 memLoad();for(let g=JS[26];g<TOT;g++)MEM[g]=1;memSave();ORDER=null;order();p.from=POS[CUM[51]];
 const d=(p.dy||{})[DK()];if(d){if(!d.n)delete d.L;if(!d.f)delete d.F}
 S.hzPre=2;save();
 toast(X('Your hifz schedule is ready','جدول حفظك جاهز','Karoorri hifzii kee qophaa\'eera','Jadwalka xifdigaagu waa diyaar'));return true}
function welcome(){return `<div class="hz-wel"><div class="hz-art" aria-hidden="true">${bookArt()}</div>
 <h2>${esc(X('Your own hifz plan','خطة حفظك الخاصة','Karoora hifzii kee','Qorshahaaga xifdiga'))}</h2>
 <p>${esc(X('Choose your pace. Every day you get a new lesson, a recent review and a long review, ready to open and listen to. Miss a day and nothing piles up.','اختر وتيرتك. كل يوم: درس جديد، ومراجعة للقريب، ومراجعة للبعيد، جاهزة للقراءة والاستماع. وإن فاتك يوم لا يتراكم شيء.','Saffisa kee filadhu. Guyyaa guyyaatti barnoota haaraa, irra deebii dhihoo fi fagoo argatta. Guyyaan yoo si darbe homtuu hin tuulamu.','Dooro xawaarahaaga. Maalin kasta: cashar cusub, dib u eegis dhow iyo mid fog. Haddii maalin kaa dhaafto waxba isku ma tuulmaan.'))}</p>
 <button class="hz-pr" id="hzStart">${IC('plus')}${esc(X('Make my plan','أنشئ خطتي','Karoora koo hojjedhu','Samee qorshahayga'))}</button></div>
 <div class="sec"><h2>${esc(X('Practice','تدريب','Shaakala','Tababar'))}</h2></div>${games()}`}
function bookArt(){return `<svg viewBox="0 0 120 80"><defs><linearGradient id="hzg" x1="0" x2="1"><stop offset="0" stop-color="#2e6b32"/><stop offset="1" stop-color="#b8955a"/></linearGradient></defs>
 <path d="M8 70h104" stroke="#e8e0cf" stroke-width="3" stroke-linecap="round"/><path d="M60 22C50 14 34 12 20 14v46c14-2 30 0 40 8 10-8 26-10 40-8V14c-14-2-30 0-40 8z" fill="#fff" stroke="url(#hzg)" stroke-width="3" stroke-linejoin="round"/>
 <path d="M60 22v46" stroke="url(#hzg)" stroke-width="3"/><path d="M28 28c8-1 16 0 23 3M28 37c8-1 16 0 23 3M28 46c8-1 16 0 23 3M69 31c7-3 15-4 23-3M69 40c7-3 15-4 23-3M69 49c7-3 15-4 23-3" stroke="#d9ccb0" stroke-width="2.4" stroke-linecap="round"/>
 ${RM?'':'<circle class="hz-sp" cx="96" cy="12" r="2.6" fill="#b8955a"/><circle class="hz-sp s2" cx="22" cy="8" r="2" fill="#2e6b32"/><circle class="hz-sp s3" cx="108" cy="30" r="1.8" fill="#b8955a"/>'}</svg>`}

const GAMES=[['carry','microphone-stage',X('Carry on','أكمل','Itti fufi','Sii wad'),X('The start of an ayah. You continue.','بداية آية، وأنت تكمل.','Jalqaba aayaa. Ati itti fufta.','Bilowga aayad. Adigu sii wad.')],
 ['next','arrow-bend-down-left',X('What comes next?','ما الآية التالية؟','Itti aanee maal dhufa?','Maxaa xiga?'),X('Pick the ayah that follows.','اختر الآية التي تليها.','Aayaa itti aanu filadhu.','Dooro aayadda xigta.')],
 ['surah','map-trifold',X('Which surah?','من أي سورة؟','Suuraa kami?','Suuradee?'),X('Know where each ayah lives.','اعرف موضع كل آية.','Aayaan eessa akka jirtu beeki.','Ogow meesha aayad kasta ku jirto.')],
 ['gap','text-aa',X('Missing word','الكلمة الناقصة','Jecha dhabame','Erayga maqan'),X('Fill the gap in the ayah.','أكمل الفراغ في الآية.','Iddoo duwwaa guuti.','Buuxi meesha bannaan.')]];
function games(){return `<button class="hz-qz" data-game="quiz"><span class="hz-gi">${IC('trophy')}</span><span><b>${esc(X("Qur'an quiz",'مسابقة القرآن','Qormaata Qur\'aanaa','Tartanka Qur\'aanka'))}</b><small>${esc(X('Choose the surah, juz, hizb or your own ayat. Easy, medium or hard, with or without tafsir.','اختر السورة أو الجزء أو الحزب أو آيات تحددها. سهل أو متوسط أو صعب، مع التفسير أو بدونه.','Suuraa, juz, hizb ykn aayaa filadhu. Salphaa, giddu galeessa ykn cimaa.','Dooro suurad, juz, xisbi ama aayado. Fudud, dhexe ama adag.'))}</small></span>${IC('caret-right flip')}</button><div class="hz-gm">${GAMES.map(([k,ic,t,s])=>`<button data-game="${k}"><span class="hz-gi">${IC(ic)}</span><b>${esc(t)}</b><small>${esc(s)}</small></button>`).join('')}
 <button class="hz-mock" data-game="mock"><span class="hz-gi">${IC('student')}</span><span><b>${esc(X('Teacher test practice','تدريب على اختبار المعلّم','Shaakala qormaata barsiisaa','Tababarka imtixaanka macallinka'))}</b><small>${esc(X('10 questions like the real test, then what to strengthen.','١٠ أسئلة مثل الاختبار، ثم ما تحتاج تقويته.','Gaaffii 10 akka qormaata dhugaa, achii waan jabeessuu qabdu.','10 su\'aalood sida imtixaanka dhabta ah, kadib waxa aad xoojinayso.'))}</small></span>${IC('caret-right flip')}</button>
 ${P()&&Object.keys(P().wk||{}).length?`<button class="hz-mock lt" data-game="weak" data-scope="wk"><span class="hz-gi">${IC('target')}</span><span><b>${esc(X('Strengthen','قوِّ حفظك','Jabeessi','Xooji'))} · ${N(Object.keys(P().wk).length)}</b><small>${esc(X('Ayat you marked "not yet" or missed.','آيات احتجت فيها مساعدة.','Aayaalee gargaarsa barbaachise.','Aayadaha aad caawimaad u baahatay.'))}</small></span>${IC('caret-right flip')}</button>`:''}</div>`}
function wireGames(){$$('#hzB [data-game]').forEach(b=>b.onclick=()=>b.dataset.game==='quiz'?quizSheet():startSheet(b.dataset.game,b.dataset.scope))}
function wire(){const B=$('hzB');
 $$('[data-tick]',B).forEach(b=>b.onclick=()=>tick(b.dataset.tick));
 $$('[data-open]',B).forEach(b=>b.onclick=()=>qOpen(b.dataset.open));
 $$('[data-listen]',B).forEach(b=>b.onclick=async()=>{const d=await today(),k=b.dataset.listen;const gs=k==='n'?lessonGs(d.L):k==='r'?recentGs(DK()):pagesGs(d.F||[]);listenSheet(gs.sort((x,y)=>x-y),b.closest('.hz-it').querySelector('.hz-ey').textContent.replace('+1 ★',''))});
 $$('[data-test]',B).forEach(b=>b.onclick=e=>{const pr=e.target.closest('[data-prac]');if(pr){startSheet('mock',pr.dataset.prac);return}testSheet(b.dataset.test)});
 const any=$('hzAny');if(any)any.onclick=()=>{P().dy[DK()].any=1;save();draw()};
 const m=$('hzMem');if(m)m.onclick=memSheet}
$('hzSet').onclick=()=>setup(false);

/* ================= sheets: plan ================= */
const chip=(on,attr,txt)=>`<button class="hz-c ${on?'on':''}" ${attr} aria-pressed="${!!on}">${txt}</button>`;
const WDN=()=>{const b=new Date(2026,10,29);return[...Array(7)].map((_,i)=>{const d=new Date(b);d.setDate(b.getDate()+i);return d.toLocaleDateString(L==='ar'?'ar':(LI>=0?LX:'en'),{weekday:'short'})})};
const UNITS=[['su',1],['ay',3],['ay',5],['ay',10],['pg',.25],['pg',.5],['pg',1],['pg',2]];
const unitTxt=(u,n)=>u==='su'?X('Whole surah','سورة كاملة','Suuraa guutuu','Suurad dhan'):u==='ay'?N(n)+' '+X('ayat','آيات','aayaa','aayadood'):({.25:X('¼ page','ربع صفحة','¼ fuula','¼ bog'),.5:X('½ page','نصف صفحة','½ fuula','½ bog'),1:X('1 page','صفحة','fuula 1','1 bog'),2:X('2 pages','صفحتان','fuula 2','2 bog')})[n];
const FARS=[[5,X('¼ juz','ربع جزء','¼ juz','¼ juz')],[10,X('1 hizb (½ juz)','حزب (نصف جزء)','Hizbii 1 (½ juz)','1 xisbi (½ juz)')],[20,X('1 juz','جزء','juz 1','1 juz')],[40,X('2 juz','جزآن','juz 2','2 juz')],[60,X('3 juz','٣ أجزاء','juz 3','3 juz')]];
function setup(first){const o=JSON.parse(JSON.stringify(P()||DEF));o.rl=o.rl||[];o.fs=o.fs||0;o.fs0=o.fs;if(first){memLoad()}
 const dirs=[['jb',X('Juz 30 first, then 29, 28…','جزء عمّ أولًا ثم ٢٩ ثم ٢٨…','Juz 30 jalqaba, achii 29, 28…','Juz 30 marka hore, kadib 29, 28…'),X('Each juz from its start','كل جزء من أوله','Juz tokkoon tokkoon jalqaba irraa','Juz kasta bilowgiisa')],['sb',X('From An-Nas, going back','من الناس صعودًا','An-Naas irraa duubatti','An-Naas dib ugu soco'),X('Short surahs first','قصار السور أولًا','Suuraalee gabaabaa jalqaba','Suuradaha gaagaaban marka hore')],['fw',X("From Al-Fatihah, going forward",'من الفاتحة نزولًا','Al-Faatihaa irraa gara fuulduraatti','Al-Faatixa hore u soco'),X('In the order of the mushaf','بترتيب المصحف','Akka tartiiba mushafaa','Sida habka mushafka')]];
 const body=()=>`<div class="hz-sh"><div class="sht">${XB}<h3>${esc(X('My hifz plan','خطة حفظي','Karoora hifzii koo','Qorshaha xifdigayga'))}</h3></div>
  <p class="hz-q">${esc(X('What have you memorized already?','ماذا حفظت حتى الآن؟','Hanga ammaatti maal qabatte?','Maxaad xafidday ilaa hadda?'))}</p>
  <button class="hz-row" id="hzSM">${IC('check-square-offset')}<span>${esc(memCount()?X(memPages().length+' pages marked','تم تحديد '+N(memPages().length)+' صفحة','Fuula '+memPages().length+' mallattofame','Bog '+memPages().length+' la calaamadeeyay'):X('Choose juz or surahs','اختر الأجزاء أو السور','Juz ykn suuraa filadhu','Dooro juz ama suurado'))}</span>${IC('caret-right flip')}</button>
  <p class="hz-q">${esc(X('Which way do you go?','ما ترتيب حفظك؟','Tartiiba akkamiitiin deemta?','Sidee u socotaa?'))}</p>
  <div class="hz-rad">${dirs.map(([k,t,s])=>`<button class="${o.dir===k?'on':''}" data-dir="${k}"><i></i><span><b>${esc(t)}</b><small>${esc(s)}</small></span></button>`).join('')}</div>
  <div class="hz-two"><label><span>${esc(X('New lessons start at','تبدأ الدروس الجديدة من','Barnoonni haaraan kan jalqaban','Casharrada cusub waxay ka bilaabmaan'))}</span><select id="hzFs"><option value="0">${esc(X('Next one I have not memorized','أول ما لم أحفظه','Kan hin qabanne itti aanu','Kan xiga ee aanan xafidin'))}</option>${suOpts(o.fs)}</select></label></div>
  <p class="hz-q">${esc(X('First, surahs I memorized before (one whole surah a day)','أولًا: سور حفظتها سابقًا (سورة كاملة كل يوم)','Jalqaba, suuraalee duraan qabadhe (guyyaatti suuraa guutuu)','Marka hore, suuradihii aan hore u xafiday (maalintii suurad dhan)'))}</p>
  <div class="hz-two"><label><span>${esc(X('From','من','Irraa','Laga bilaabo'))}</span><select id="hzR1"><option value="0">${esc(X('None','لا شيء','Homaa','Midna'))}</option>${suOpts(o.rl[0])}</select></label><label><span>${esc(X('To','إلى','Hanga','Ilaa'))}</span><select id="hzR2"><option value="0">—</option>${suOpts(o.rl[o.rl.length-1])}</select></label></div>
  <p class="hz-q">${esc(X('New lesson each time','مقدار الدرس الجديد','Barnoota haaraa yeroo hunda','Casharka cusub mar kasta'))}</p>
  <div class="hz-cs">${UNITS.map(([u,n])=>chip(o.u===u&&o.n===n,`data-u="${u}" data-n="${n}"`,esc(unitTxt(u,n)))).join('')}</div>
  <p class="hz-q">${esc(X('Days for new lessons','أيام الدروس الجديدة','Guyyoota barnoota haaraa','Maalmaha casharrada cusub'))}</p>
  <div class="hz-cs hz-days">${WDN().map((w,i)=>chip(o.days.includes(i),`data-day="${i}"`,esc(w))).join('')}</div>
  <p class="hz-hint">${esc(X('Review shows every day.','المراجعة تظهر كل يوم.','Irra deebiin guyyaa hunda mul\'ata.','Dib u eegistu maalin kasta way muuqataa.'))}</p>
  <p class="hz-q">${esc(X('Recent review: keep reviewing your last','مراجعة القريب: آخر','Irra deebii dhihoo: barnoota dhumaa','Dib u eegis dhow: casharradii u dambeeyay'))}</p>
  <div class="hz-cs">${[3,5,7,10,15].map(n=>chip(o.rc===n,`data-rc="${n}"`,esc(N(n)+' '+X('lessons','دروس','barnoota','cashar')))).join('')}</div>
  <p class="hz-q">${esc(X('Long review each day','مراجعة البعيد كل يوم','Irra deebii fagoo guyyaatti','Dib u eegis fog maalin kasta'))}</p>
  <div class="hz-cs">${FARS.map(([n,t])=>chip(o.far===n,`data-far="${n}"`,esc(t))).join('')}</div>
  <p class="hz-q">${esc(X('Juz to strengthen (reviewed twice as often)','أجزاء تحتاج تقوية (تُراجَع ضعف المرّات)','Juz jabeessuu barbaachisu (si\'a lama)','Juz u baahan xoojin (laba jeer)'))}</p>
  <div class="hz-cs">${(()=>{const js=[];for(let j=1;j<=30;j++){let h=0;for(let g=JS[j-1];g<=juzEnd(j);g++)h+=MEM[g];if(h*2>=juzEnd(j)-JS[j-1]+1)js.push(j)}return js.length?js.map(j=>chip((o.wj||[]).includes(j),`data-wj="${j}"`,esc(X('Juz ','الجزء ','Juz ','Juz ')+N(j)))).join(''):`<span class="hz-hint">${esc(X('Mark what you memorized first.','حدّد ما حفظته أولًا.','Jalqaba waan qabatte mallattoofsi.','Marka hore calaamadee waxa aad xafiday.'))}</span>`})()}</div>
  <p class="hz-q">${esc(X('Teacher tests','اختبارات المعلّم','Qormaata barsiisaa','Imtixaannada macallinka'))}</p>
  <div class="hz-cs">${chip(o.t3,'data-t="t3"',esc(X('Every 3 juz','كل ٣ أجزاء','Juz 3 hunda','3 juz kasta')))}${chip(o.t5,'data-t="t5"',esc(X('Every 5 juz','كل ٥ أجزاء','Juz 5 hunda','5 juz kasta')))}</div>
  <button class="hz-pr hz-save" id="hzOk">${IC('check')}${esc(first?X('Start my plan','ابدأ خطتي','Karoora koo jalqabi','Bilow qorshahayga'):X('Save','حفظ','Olkaa\'i','Kaydi'))}</button>
  ${first?'':`<button class="hz-lk dim" id="hzDel">${esc(X('Start over with a new plan','ابدأ خطة جديدة من البداية','Karoora haaraa jalqabi','Qorshe cusub ka bilow'))}</button>`}</div>`;
 const paint=()=>{openSheet(body());const sh=$('sh');
  $$('[data-dir]',sh).forEach(b=>b.onclick=()=>{o.dir=b.dataset.dir;paint()});
  $$('[data-u]',sh).forEach(b=>b.onclick=()=>{o.u=b.dataset.u;o.n=+b.dataset.n;paint()});
  $$('[data-day]',sh).forEach(b=>b.onclick=()=>{const i=+b.dataset.day;o.days=o.days.includes(i)?o.days.filter(x=>x!==i):[...o.days,i].sort();if(!o.days.length)o.days=[i];paint()});
  $$('[data-rc]',sh).forEach(b=>b.onclick=()=>{o.rc=+b.dataset.rc;paint()});$$('[data-far]',sh).forEach(b=>b.onclick=()=>{o.far=+b.dataset.far;paint()});
  $$('[data-t]',sh).forEach(b=>b.onclick=()=>{o[b.dataset.t]=o[b.dataset.t]?0:1;paint()});
  $$('[data-wj]',sh).forEach(b=>b.onclick=()=>{const j=+b.dataset.wj;o.wj=(o.wj||[]).includes(j)?o.wj.filter(x=>x!==j):[...(o.wj||[]),j].sort((a,b)=>a-b);paint()});
  $('hzSM').onclick=()=>memSheet(()=>paint(),o);
  $('hzFs').onchange=e=>{o.fs=+e.target.value};
  const rlSet=()=>{const a=+$('hzR1').value,b=+$('hzR2').value||a;o.rl=a?[...Array(Math.abs(b-a)+1)].map((_,i)=>a<=b?a+i:a-i):[];paint()};$('hzR1').onchange=rlSet;$('hzR2').onchange=rlSet;
  $('hzOk').onclick=()=>{const was=!!P();o.m=(P()&&P().m)||o.m;S.hz=Object.assign(P()||{},o);if(!was){memLoad();memSave()}
   if(P().dir!==ODIR||!was||o.fs!==o.fs0){order();P().from=o.fs?POS[CUM[o.fs]]:0}P().fs0=P().fs;const d=(P().dy||{})[DK()];if(d&&!d.n){delete d.L}if(d&&!d.f)delete d.F;save();closeSheet();vib(10);toast(X('Plan saved','تم حفظ الخطة','Karoorri olkaa\'ame','Qorshaha waa la kaydiyay'));go('hifz',false)};
  const del=$('hzDel');if(del)del.onclick=()=>{if(del.dataset.sure){S.hzOld=S.hz;delete S.hz;save();closeSheet();draw();toast(X('Plan cleared. Your last plan is kept for undo in Settings.','تم مسح الخطة.','Karoorri haqame.','Qorshaha waa la tirtiray.'));return}del.dataset.sure=1;del.textContent=X('Tap again to clear the plan','اضغط مرة أخرى لمسح الخطة','Haquuf irra deebi\'ii tuqi','Mar kale taabo si aad u tirtirto')}};
 if(first){S.hz=null;delete S.hz}paint()}

const suOpts=sel=>SU.map((x,i)=>`<option value="${i+1}" ${sel===i+1?'selected':''}>${N(i+1)}. ${esc(L==='ar'?x[1]:x[0])}</option>`).join('');
/* what is memorized: 30 juz + every surah (whole, or up to an ayah) */
function memSheet(back,tmp){const own=!P();if(own){S.hz=JSON.parse(JSON.stringify(DEF));if(tmp)S.hz.m=tmp.m||[]}memLoad();
 const jf=j=>{let h=0,a=0;for(let g=JS[j-1];g<=juzEnd(j);g++){a++;h+=MEM[g]}return h/a};
 const sf=su=>{let h=0;for(let g=CUM[su];g<CUM[su+1];g++)h+=MEM[g];return h};
 let open=0;
 const paint=()=>{openSheet(`<div class="hz-sh"><div class="sht">${XB}<h3>${esc(X('What I have memorized','ما حفظته','Waan qabadhe','Waxa aan xafiday'))}</h3></div>
  <p class="hz-hint">${esc(X('Tap a juz to mark all of it. Below, mark whole surahs or part of one.','اضغط على الجزء لتحديده كله، وفي الأسفل حدّد السور كاملة أو جزءًا منها.','Juz guutuu mallattoofsuuf tuqi. Gadi, suuraa guutuu ykn kutaa isaa mallattoofsi.','Taabo juz si aad dhammaan u calaamadeyso. Hoos, calaamadee suurado dhan ama qayb.'))}</p>
  <div class="hz-jg">${[...Array(30)].map((_,i)=>{const f=jf(i+1);return `<button class="${f>=1?'on':f>0?'pt':''}" data-j="${i+1}" style="--f:${f.toFixed(3)}"><b>${N(i+1)}</b></button>`}).join('')}</div>
  <div class="hz-sl">${[...Array(114)].map((_,i)=>{const su=i+1,n=SU[i][2],h=sf(su);return `<div class="hz-sr ${h>=n?'on':h?'pt':''}"><button class="hz-sb" data-su="${su}"><span class="n">${N(su)}</span><span class="t"><b>${esc(SU[i][0])}</b><small>${h&&h<n?esc(X(h+' of '+n+' ayat',N(h)+' من '+N(n),h+' / '+n,h+' / '+n)):esc(N(n)+' '+X('ayat','آية','aayaa','aayadood'))}</small></span><span class="a" lang="ar">${SU[i][1]}</span><span class="hz-tg"><i></i></span></button>
   <button class="hz-pa" data-part="${su}" aria-label="${esc(X('Part of this surah','جزء من السورة','Kutaa suuraa kanaa','Qayb ka mid ah suuradda'))}">${IC('dots-three')}</button>${open===su?`<div class="hz-up"><label>${esc(X('Memorized from ayah 1 up to','حفظت من الآية ١ إلى','Aayaa 1 irraa hanga','Laga bilaabo aayadda 1 ilaa'))}<select id="hzUp">${[...Array(n+1)].map((_,k)=>`<option value="${k}" ${k===h?'selected':''}>${k?N(k):X('none','لا شيء','homaa','waxba')}</option>`).join('')}</select></label></div>`:''}</div>`}).join('')}</div>
  <button class="hz-pr hz-save" id="hzMd">${IC('check')}${esc(X('Done','تم','Xumurame','Waa dhammaatay'))} · ${esc(N(memPages().length)+' '+X('pages','صفحة','fuula','bog'))}</button></div>`);
  const sh=$('sh'),keep=sh.scrollTop;
  $$('[data-j]',sh).forEach(b=>b.onclick=()=>{const j=+b.dataset.j,on=jf(j)<1;for(let g=JS[j-1];g<=juzEnd(j);g++)MEM[g]=on?1:0;memSave();vib(6);paint()});
  $$('[data-su]',sh).forEach(b=>b.onclick=()=>{const su=+b.dataset.su,on=sf(su)<SU[su-1][2];for(let g=CUM[su];g<CUM[su+1];g++)MEM[g]=on?1:0;memSave();vib(6);const y=sh.scrollTop;paint();$('sh').scrollTop=y});
  $$('[data-part]',sh).forEach(b=>b.onclick=()=>{const su=+b.dataset.part;open=open===su?0:su;const y=sh.scrollTop;paint();$('sh').scrollTop=y});
  const up=$('hzUp');if(up)up.onchange=()=>{const su=open,k=+up.value;for(let a=1;a<=SU[su-1][2];a++)MEM[gOf(su,a)]=a<=k?1:0;memSave();const y=$('sh').scrollTop;paint();$('sh').scrollTop=y};
  $('hzMd').onclick=()=>{memSave();const m=P().m;if(own){delete S.hz;if(tmp)tmp.m=m}else{const d=(P().dy||{})[DK()];if(d&&!d.n)delete d.L;if(d&&!d.f)delete d.F;save()}
   if(back){if(tmp)tmp.m=m;back()}else{closeSheet();draw()}};
  sh.scrollTop=keep};
 paint()}

function testSheet(k){const b=block(+k);if(!b)return;const p=P();
 openSheet(`<div class="hz-sh"><div class="sht">${XB}<h3>${esc(k==='3'?X('Test · every 3 juz','اختبار · كل ٣ أجزاء','Qormaata · juz 3 hunda','Imtixaan · 3 juz kasta'):X('Exam · every 5 juz','امتحان · كل ٥ أجزاء','Qormaata guddaa · juz 5 hunda','Imtixaan weyn · 5 juz kasta'))}</h3></div>
  <div class="hz-tb"><b>${esc(jsTxt(b.js))}</b><span>${esc(X('Memorized so far: ','حفظت حتى الآن: ','Hanga ammaatti: ','Ilaa hadda: ')+N(Math.round(b.have/b.all*100))+'%')}</span></div>
  <label class="hz-dl">${IC('calendar-dots')}<span>${esc(X('Test date','موعد الاختبار','Guyyaa qormaataa','Taariikhda imtixaanka'))}</span><input type="date" id="hzTd" value="${esc(p['d'+k]||'')}"></label>
  ${p['d'+k]?`<button class="hz-lk dim" id="hzTc">${esc(X('Remove the date','احذف الموعد','Guyyaa haqi','Ka saar taariikhda'))}</button>`:''}
  <button class="hz-pr hz-save" id="hzTp">${IC('student')}${esc(X('Practice for this test','تدرّب لهذا الاختبار','Qormaata kanaaf shaakali','U tababar imtixaankan'))}</button></div>`);
 $('hzTd').onchange=e=>{p['d'+k]=e.target.value||'';save();draw()};const c=$('hzTc');if(c)c.onclick=()=>{p['d'+k]='';save();closeSheet();draw()};
 $('hzTp').onclick=()=>startSheet('mock','t'+k)}

/* listen and repeat a lesson / review */
function listenSheet(gs,title){if(!gs.length)return;const pr=PREF();let st={rate:pr.rate,rep:pr.rep||1,loop:false};
 const ss=segs(gs);
 const paint=()=>{openSheet(`<div class="hz-sh"><div class="sht">${XB}<h3>${esc(title)}</h3></div><p class="hz-sub">${esc(segsTxt(ss,3))}</p>
  <p class="hz-q">${esc(X('Repeat each ayah','كرّر كل آية','Aayaa tokkoon tokkoon irra deebi\'i','Aayad kasta ku celi'))}</p><div class="hz-cs">${REPS.map(n=>chip(st.rep===n,`data-rep="${n}"`,repTxt(n))).join('')}</div>
  <p class="hz-q">${esc(X('Speed','السرعة','Saffisa','Xawaare'))}</p><div class="hz-cs">${RATES.map(([r,t])=>chip(st.rate===r,`data-rate="${r}"`,esc(t))).join('')}</div>
  <div class="hz-cs">${chip(st.loop,'data-loop','<i class="ph ph-repeat"></i> '+esc(X('Play the whole part again and again','أعد المقطع كله مرارًا','Kutaa guutuu irra deebi\'ii taphachiisi','Dhammaan mar kale iyo mar kale')))}</div>
  <div class="hz-np" id="hzNp"></div>
  <button class="hz-pr hz-save" id="hzPl">${IC(FQW.st.on?'pause':'play','fill')}${esc(FQW.st.on?X('Stop','إيقاف','Dhaabi','Jooji'):X('Play','تشغيل','Taphachiisi','Shid'))}</button>
  <p class="hz-hint">${esc(X('Tip: in the reader, tap any word to hear just that word, slowly and as many times as you like.','نصيحة: في صفحة القراءة اضغط على أي كلمة لتسمعها وحدها ببطء وبالعدد الذي تريد.','Gorsa: jecha kamiyyuu tuqii qofaa isaa suuta fi si\'a barbaadde dhaggeeffadhu.','Talo: taabo eray kasta si aad u maqasho isaga oo keliya, si tartiib ah, inta aad rabto.'))}</p></div>`);
  const sh=$('sh');$$('[data-rep]',sh).forEach(b=>b.onclick=()=>{st.rep=+b.dataset.rep;setPref({rep:st.rep});paint()});$$('[data-rate]',sh).forEach(b=>b.onclick=()=>{st.rate=+b.dataset.rate;setPref({rate:st.rate});paint()});
  sh.querySelector('[data-loop]').onclick=()=>{st.loop=!st.loop;paint()};
  $('hzPl').onclick=()=>{if(FQW.st.on){FQW.stop()}else FQW.ayat(gs.map(keyOf),st);setTimeout(paint,60)};np()};
 const np=()=>{const e=$('hzNp');if(!e)return;const s=FQW.st;e.innerHTML=s.on&&s.key?`<span class="hz-eq"><i></i><i></i><i></i></span>${esc(sN(+s.key.split(':')[0])+' '+N(s.key.split(':')[1]))}${s.of!==1?` · ${esc(N(s.n))}${s.of?'/'+N(s.of):''}`:''}`:''};
 FQW.on(()=>{np();const b=$('hzPl');if(b&&!FQW.st.on&&b.textContent.includes(X('Stop','إيقاف','Dhaabi','Jooji')))paint()});paint()}

/* ================= practice ================= */
const nar=s=>s.replace(/[ؐ-ًؚ-ٰٟۖ-ۭ࣓-ࣿ]/g,'').replace(/[ٱأإآ]/g,'ا').replace(/ـ/g,'').trim();
function scopeGs(sc){const memAll=[];if(P()){memLoad();for(let g=0;g<TOT;g++)if(MEM[g])memAll.push(g)}
 const inJ=js=>{const all=[],mem=[];js.forEach(j=>{for(let g=JS[j-1];g<=juzEnd(j);g++){all.push(g);if(MEM&&MEM[g])mem.push(g)}});return mem.length>=8?mem:all};
 if(sc==='mem')return memAll;if(sc[0]==='r'){const[,a,b]=sc.split(':').map(Number);return[...Array(b-a+1)].map((_,i)=>a+i)}if(sc==='t3'||sc==='t5'){const b=block(sc==='t3'?3:5);return b?inJ(b.js):memAll}
 if(sc==='wj')return inJ(P().wj||[]);
 if(sc==='wk')return Object.keys(P().wk||{}).map(k=>{const[s,a]=k.split(':').map(Number);return gOf(s,a)});
 if(/^j\d+$/.test(sc))return inJ([+sc.slice(1)]);
 if(/^s\d+$/.test(sc)){const su=+sc.slice(1),all=[],mem=[];for(let g=CUM[su];g<CUM[su+1];g++){all.push(g);if(MEM&&MEM[g])mem.push(g)}return mem.length>=4?mem:all}
 return memAll}
function scopeTxt(sc){if(sc[0]==='r'&&S.qz)return S.qz.tx||'';if(sc==='wj'){const w=P().wj||[];return X('To strengthen','للتقوية','Jabeessuuf','Xoojin')+' · '+jsTxt(w)}if(sc==='mem')return X('Everything I memorized','كل ما حفظته','Waan qabadhe hunda','Wax kasta oo aan xafiday');if(sc==='wk')return X('Ayat to strengthen','آيات للتقوية','Aayaalee jabeessuu','Aayado la xoojinayo');
 if(sc==='t3'||sc==='t5'){const b=block(sc==='t3'?3:5);return(sc==='t3'?X('Next test','الاختبار القادم','Qormaata itti aanu','Imtixaanka xiga'):X('Next exam','الامتحان القادم','Qormaata guddaa itti aanu','Imtixaanka weyn ee xiga'))+(b?' · '+jsTxt(b.js):'')}
 if(sc[0]==='j')return X('Juz ','الجزء ','Juz ','Juz ')+N(sc.slice(1));return X('Surah ','سورة ','Suuraa ','Suuradda ')+sN(+sc.slice(1))}
function startSheet(game,sc){const has=P()&&memCount();if(P())memLoad();
 const opts=[];if(P()&&P().t3&&block(3))opts.push('t3');if(P()&&P().t5&&block(5))opts.push('t5');if(P()&&(P().wj||[]).length)opts.push('wj');if(has)opts.push('mem');if(P()&&Object.keys(P().wk||{}).length)opts.push('wk');
 let pick=sc||(game==='mock'&&opts.find(x=>x[0]==='t'))||(has?'mem':'j30');if(!opts.includes(pick)&&!/^[js]\d+$/.test(pick))pick=opts[0]||'j30';
 let cnt=game==='mock'?10:10;const G=GAMES.find(x=>x[0]===game);
 const title=game==='mock'?X('Teacher test practice','تدريب على اختبار المعلّم','Shaakala qormaata barsiisaa','Tababarka imtixaanka macallinka'):game==='weak'?X('Strengthen','قوِّ حفظك','Jabeessi','Xooji'):G[2];
 const paint=()=>{const juzSel=/^j\d+$/.test(pick)?+pick.slice(1):0,suSel=/^s\d+$/.test(pick)?+pick.slice(1):0;
  openSheet(`<div class="hz-sh"><div class="sht">${XB}<h3>${esc(title)}</h3></div>
  ${game==='carry'||game==='mock'?`<div class="hz-how">${IC('lightbulb')}<span>${esc(X('You see the start of an ayah, like your teacher reading it. Recite the rest out loud and keep going, then show the answer and be honest with yourself.','ترى بداية آية كما يقرؤها معلّمك. أكمل بصوتك وتابع، ثم اعرض الجواب وقيّم نفسك بصدق.','Jalqaba aayaa akka barsiisaan dubbisu argita. Kan hafe sagaleen dubbisii itti fufi, achii deebii ilaali.','Waxaad arkaysaa bilowga aayad sida macallinku u akhriyo. Sii wad adigoo cod ku akhrinaya, kadib eeg jawaabta.'))}</span></div>`:''}
  <p class="hz-q">${esc(X('From where?','من أين؟','Eessaa?','Xagee?'))}</p>
  <div class="hz-cs">${opts.map(o=>chip(pick===o,`data-sc="${o}"`,esc(scopeTxt(o)))).join('')}</div>
  <div class="hz-two"><label><span>${esc(X('One juz','جزء واحد','Juz tokko','Hal juz'))}</span><select id="hzSj"><option value="">—</option>${[...Array(30)].map((_,i)=>`<option value="${i+1}" ${juzSel===i+1?'selected':''}>${N(i+1)}</option>`).join('')}</select></label>
   <label><span>${esc(X('One surah','سورة واحدة','Suuraa tokko','Hal suurad'))}</span><select id="hzSs"><option value="">—</option>${SU.map((s,i)=>`<option value="${i+1}" ${suSel===i+1?'selected':''}>${N(i+1)}. ${esc(L==='ar'?s[1]:s[0])}</option>`).join('')}</select></label></div>
  <p class="hz-q">${esc(X('How many questions?','كم سؤالًا؟','Gaaffii meeqa?','Imisa su\'aalood?'))}</p>
  <div class="hz-cs">${[5,10,20].map(n=>chip(cnt===n,`data-cn="${n}"`,N(n))).join('')}</div>
  <button class="hz-pr hz-save" id="hzGo">${IC('play','fill')}${esc(X('Start','ابدأ','Jalqabi','Bilow'))} · ${esc(scopeTxt(pick))}</button>
  <p class="hz-hint">${esc(X('No timer. Take your time.','بلا مؤقّت. خذ وقتك.','Sa\'aatiin hin jiru. Suuta jedhi.','Saacad ma jirto. Waqtigaaga qaado.'))}</p></div>`);
  const sh=$('sh');$$('[data-sc]',sh).forEach(b=>b.onclick=()=>{pick=b.dataset.sc;paint()});$$('[data-cn]',sh).forEach(b=>b.onclick=()=>{cnt=+b.dataset.cn;paint()});
  $('hzSj').onchange=e=>{if(e.target.value){pick='j'+e.target.value;paint()}};$('hzSs').onchange=e=>{if(e.target.value){pick='s'+e.target.value;paint()}};
  $('hzGo').onclick=()=>{closeSheet();play(game==='weak'?'mock':game,pick,cnt,game)}};
 paint()}

/* Qur'an quiz: any surah, juz, hizb or ayah range, three levels, with or without tafsir, scored like a competition */
const HZB='1:1 2:75 2:142 2:203 2:253 3:15 3:93 3:171 4:24 4:88 4:148 5:27 5:82 6:36 6:111 7:1 7:88 7:171 8:41 9:34 9:93 10:26 11:6 11:84 12:53 13:19 15:1 16:51 17:1 17:99 18:75 20:1 21:1 22:1 23:1 24:21 25:21 26:111 27:56 28:51 29:46 31:22 33:31 34:24 36:28 37:145 39:32 40:41 41:47 43:24 46:1 48:18 51:31 55:1 58:1 62:1 67:1 72:1 78:1 87:1'.split(' ').map(k=>{const[s,a]=k.split(':').map(Number);return CUM[s]+a-1});
let LV='';const LVK={e:['surah','gap','next','gap'],m:['next','prev','gap','surah','carry'],h:['next','prev','gap','carry','carry']},LVX={e:1,m:1.5,h:2};
const ptOf=p=>Math.round(p*(Q&&Q.opt?LVX[Q.opt.lv]:1));
/* Tafsir as-Sa'di is asked live from Quran.com and never stored; without internet, or for the few ayat with no entry, the link stays */
const TFJ={};async function tafJ(k){if(TFJ[k]!=null)return TFJ[k];const ac=new AbortController(),t=setTimeout(()=>ac.abort(),5000);
 try{const r=await fetch('https://api.quran.com/api/v4/tafsirs/91/by_ayah/'+k,{signal:ac.signal});if(r.status===404)return TFJ[k]='';if(!r.ok)return'';const j=await r.json();return TFJ[k]=(j.tafsir&&j.tafsir.text)||''}catch(e){return''}finally{clearTimeout(t)}}
const tafTxt=(su,a)=>{const t=TFJ[su+':'+a];return t?new DOMParser().parseFromString(String(t).replace(/<\/?(p|br|h\d)[^>]*>/g,' '),'text/html').body.textContent.replace(/\s+/g,' ').trim():''};
const tafBox=g=>{if(!Q||!Q.opt||!Q.opt.taf)return'';const[su,a]=ayOf(g),t=tafTxt(su,a),l=`<a href="https://quran.com/${su}:${a}/tafsirs/ar-tafseer-al-saddi" target="_blank" rel="noopener">${esc(X("Tafsir as-Sa'di on Quran.com",'تفسير السعدي على Quran.com'))} ↗</a>`;return t?`<details class="hz-tf"><summary>${esc(X("Tafsir as-Sa'di",'تفسير السعدي'))}</summary><p lang="ar" dir="rtl">${esc(t)}</p>${l}</details>`:`<div class="hz-tf">${l}</div>`};
async function quizSheet(){if(!(await meta()))return toast(X('Could not load. Check your internet.','تعذّر التحميل. تحقق من الإنترنت.'));if(P())memLoad();const has=P()&&memCount()>7;
 const o=Object.assign({by:has?'mem':'all',su:1,j:30,h:60,s1:1,a1:1,s2:2,a2:5,lv:'e',taf:0,cnt:10},S.qz||{});if(o.by==='mem'&&!has)o.by='all';
 const BY=[['all',X('Random, whole Qur\'an','عشوائي من القرآن كله','Qur\'aana hunda','Qur\'aanka oo dhan')],['su',X('Surah','سورة','Suuraa','Suurad')],['j',X('Juz','جزء','Juz','Juz')],['h',X('Hizb','حزب','Hizbii','Xisbi')],['r',X('My own ayat','آيات أحددها','Aayaalee koo','Aayado aan doorto')]].concat(has?[['mem',X('What I memorized','ما حفظته','Waan qabadhe','Waxaan xafiday')]]:[]);
 const LVT={e:[X('Easy','سهل','Salphaa','Fudud'),X('Choose from 3 answers.','اختر من ٣ إجابات.','Deebii 3 keessaa filadhu.','Ka dooro 3 jawaabood.')],m:[X('Medium','متوسط','Giddu galeessa','Dhexe'),X('Next and previous ayat, and you recite some yourself.','الآية التالية والسابقة، وبعضها تكمله بصوتك.','Aayaa itti aanuu fi duraa, muraasa ofii qara\'i.','Aayadda xigta iyo tan ka horreysa, qaar adigaa akhrinaya.')],h:[X('Hard','صعب','Cimaa','Adag'),X('Similar ayat, only two words to start you, and no surah name.','آيات متشابهة، وبداية من كلمتين فقط، ودون اسم السورة.','Aayaalee wal fakkaatan, jechoota lama qofa.','Aayado isu eg, laba erey oo keliya.')]};
 const num=(id,n,v,f)=>`<select id="${id}">${[...Array(n)].map((_,i)=>`<option value="${i+1}" ${v===i+1?'selected':''}>${f?f(i+1):N(i+1)}</option>`).join('')}</select>`;
 const lab=(t,h)=>`<label><span>${esc(t)}</span>${h}</label>`,suf=i=>N(i)+'. '+esc(L==='ar'?SU[i-1][1]:SU[i-1][0]);
 const paint=()=>{const y=$('sh')?$('sh').scrollTop:0;o.a1=Math.min(o.a1,SU[o.s1-1][2]);o.a2=Math.min(o.a2,SU[o.s2-1][2]);
  openSheet(`<div class="hz-sh"><div class="sht">${XB}<h3>${esc(X("Qur'an quiz",'مسابقة القرآن','Qormaata Qur\'aanaa','Tartanka Qur\'aanka'))}</h3></div>
  <p class="hz-q">${esc(X('From where?','من أين؟','Eessaa?','Xagee?'))}</p><div class="hz-cs">${BY.map(([k,t])=>chip(o.by===k,`data-by="${k}"`,esc(t))).join('')}</div>
  ${o.by==='su'?`<div class="hz-two">${lab(BY[1][1],num('qzS',114,o.su,suf))}</div>`:o.by==='j'?`<div class="hz-two">${lab(BY[2][1],num('qzJ',30,o.j))}</div>`:o.by==='h'?`<div class="hz-two">${lab(BY[3][1],num('qzH',60,o.h,i=>{const[s,a]=ayOf(HZB[i-1]);return N(i)+' · '+esc(sN(s))+' '+N(a)}))}</div>`:o.by==='r'?`<div class="hz-two">${lab(X('From surah','من سورة','Suuraa irraa','Laga bilaabo suurad'),num('qzS1',114,o.s1,suf))}${lab(X('Ayah','الآية','Aayaa','Aayad'),num('qzA1',SU[o.s1-1][2],o.a1))}${lab(X('To surah','إلى سورة','Hanga suuraa','Ilaa suurad'),num('qzS2',114,o.s2,suf))}${lab(X('Ayah','الآية','Aayaa','Aayad'),num('qzA2',SU[o.s2-1][2],o.a2))}</div>`:''}
  <p class="hz-q">${esc(X('Level','المستوى','Sadarkaa','Heerka'))}</p><div class="hz-cs">${['e','m','h'].map(k=>chip(o.lv===k,`data-lv="${k}"`,esc(LVT[k][0]))).join('')}</div><p class="hz-hint">${esc(LVT[o.lv][1])}</p>
  <p class="hz-q">${esc(X('Tafsir','التفسير','Tafsiira','Tafsiir'))}</p><div class="hz-cs">${chip(!o.taf,'data-tf="0"',esc(X('Without','بدون','Malee','La\'aan')))}${chip(!!o.taf,'data-tf="1"',esc(X('With tafsir','مع التفسير','Tafsiira waliin','Tafsiir leh')))}</div>${o.taf?`<p class="hz-hint">${esc(X("Adds questions from Tafsir as-Sa'di, and shows the tafsir after each answer. The tafsir is in Arabic, comes from Quran.com and needs internet.",'يضيف أسئلة من تفسير السعدي، ويعرض التفسير بعد كل جواب. يأتي من Quran.com ويحتاج إلى الإنترنت.'))}</p>`:''}
  <p class="hz-q">${esc(X('How many questions?','كم سؤالًا؟','Gaaffii meeqa?','Imisa su\'aalood?'))}</p><div class="hz-cs">${[5,10,20].map(n=>chip(o.cnt===n,`data-cn="${n}"`,N(n))).join('')}</div>
  <button class="hz-pr hz-save" id="qzGo">${IC('play','fill')}${esc(X('Start','ابدأ','Jalqabi','Bilow'))}</button></div>`);
  const sh=$('sh');sh.scrollTop=y;const on=(q,f)=>$$(q,sh).forEach(b=>b.onclick=()=>{f(b.dataset);paint()});on('[data-by]',d=>o.by=d.by);on('[data-lv]',d=>o.lv=d.lv);on('[data-tf]',d=>o.taf=+d.tf);on('[data-cn]',d=>o.cnt=+d.cn);
  [['qzS','su'],['qzJ','j'],['qzH','h'],['qzS1','s1'],['qzA1','a1'],['qzS2','s2'],['qzA2','a2']].forEach(([id,k])=>{const e=$(id);if(e)e.onchange=()=>{o[k]=+e.value;if(k==='s1'&&o.s2<o.s1){o.s2=o.s1;o.a2=SU[o.s1-1][2]}if(id[2]!=='S'||id.length>3)paint()}});
  $('qzGo').onclick=()=>{let a=0,b=TOT-1,tx=BY.find(x=>x[0]===o.by)[1];if(o.by==='su'){a=CUM[o.su];b=CUM[o.su+1]-1;tx=sN(o.su)}else if(o.by==='j'){a=JS[o.j-1];b=juzEnd(o.j);tx+=' '+N(o.j)}else if(o.by==='h'){a=HZB[o.h-1];b=o.h<60?HZB[o.h]-1:TOT-1;tx+=' '+N(o.h)}else if(o.by==='r'){a=gOf(o.s1,o.a1);b=gOf(o.s2,o.a2);if(b<a)[a,b]=[b,a];tx=sN(suOf(a))+' '+N(ayOf(a)[1])+' - '+sN(suOf(b))+' '+N(ayOf(b)[1])}
   o.tx=tx;S.qz=o;save();closeSheet();play('quiz',o.by==='mem'?'mem':'r:'+a+':'+b,o.cnt,'quiz',{lv:o.lv,taf:o.taf})}};
 paint()}

/* a round */
let Q=null;
const rnd=n=>Math.floor(Math.random()*n);
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const txt=g=>{const[su,a]=ayOf(g),d=RQ.c[su];return d?d.v[a-1][0].replace(/\u06DE\s*/g,'').trim():''};
const words=g=>txt(g).split(' ');
const cut=(ws,n)=>ws.length>n?ws.slice(0,n).join(' ')+' …':ws.join(' ');
async function play(game,sc,cnt,label,opt){if(!(await meta()))return toast(X('Could not load. Check your internet.','تعذّر التحميل. تحقق من الإنترنت.'));
 let pool=scopeGs(sc);LV=opt?opt.lv:'';if(!pool.length)pool=scopeGs('j30');
 /* the ayat questions are about, and their surahs' text */
 const pickN=Math.min(pool.length,opt?cnt*2:cnt*3);let cand=shuf(pool.slice()).slice(0,Math.max(pickN,cnt));
 const sus=[...new Set([...cand,...cand.map(g=>g+1)].filter(g=>g<TOT).map(suOf))];
 $('hzQT').textContent=opt?X("Qur'an quiz",'مسابقة القرآن','Qormaata Qur\'aanaa','Tartanka Qur\'aanka'):label==='weak'?X('Strengthen','قوِّ حفظك','Jabeessi','Xooji'):game==='mock'?X('Teacher test practice','تدريب على اختبار المعلّم','Shaakala qormaata barsiisaa','Tababarka imtixaanka macallinka'):GAMES.find(x=>x[0]===game)[2];
 $('hzQ').innerHTML=`<div class="hz-ld"><span class="hz-eq"><i></i><i></i><i></i></span></div>`;go('hzq');
 try{await Promise.all(sus.map(s=>qJ(s)));if(opt&&opt.taf)await Promise.all(cand.slice(0,14).map(g=>tafJ(ayOf(g).join(':'))))}catch(e){$('hzQ').innerHTML=`<p class="hz-empty">${esc(X('Could not load the ayat. Check your internet and try again.','تعذّر تحميل الآيات. تحقق من الإنترنت ثم أعد المحاولة.'))}</p>`;return}
 const poolSet=new Set(pool),qs=[];const used=new Set();
 const kinds=opt?LVK[opt.lv].concat(opt.taf?['taf','taf']:[]):game==='mock'?['carry']:[game];if(opt&&cand.length<cnt){/* a short part: ask about the same ayah in different ways */const c0=cand.slice();while(cand.length<cnt*3&&c0.length)cand=cand.concat(c0)}
 for(const g of cand){if(qs.length>=cnt)break;if(!opt){if(used.has(g))continue;const k=kinds[rnd(kinds.length)];const q=makeQ(k,g,pool,poolSet);if(q){qs.push(q);used.add(g)}continue}for(const k of shuf([...new Set(kinds)]).sort((a,b)=>(qs.filter(x=>x.k===a).length/kinds.filter(x=>x===a).length)-(qs.filter(x=>x.k===b).length/kinds.filter(x=>x===b).length))){if(used.has(g+k)||(qs.length&&qs[qs.length-1].g===g&&pool.length>1))continue;const q=makeQ(k,g,pool,poolSet);if(q){qs.push(q);used.add(g+k);break}}}
 if(!qs.length){$('hzQ').innerHTML=`<p class="hz-empty">${esc(X('Not enough ayat here for this game. Try a bigger part.','لا توجد آيات كافية هنا لهذه اللعبة. جرّب مقطعًا أكبر.'))}</p>`;return}
 Q={game,sc,qs,i:0,pts:0,right:0,label,wk:[],opt,st:0};show()}
function makeQ(k,g,pool,poolSet){const[su,a]=ayOf(g),ws=words(g);if(!ws[0])return null;
 if(k==='carry'){const n=LV==='h'?2:Math.max(2,Math.min(5,Math.ceil(ws.length/3)));if(ws.length<3&&!(a<SU[su-1][2]))return null;return{k,g,show:Math.min(n,ws.length-(ws.length>2?1:0))}}
 if(k==='next'||k==='prev'){if(k==='next'?a>=SU[su-1][2]:a<2)return null;const nx=k==='next'?g+1:g-1,ok=nar(words(nx).slice(0,6).join(' '));
  const others=pool.filter(x=>x!==nx&&x!==g&&RQ.c[suOf(x)]&&nar(words(x).slice(0,6).join(' '))!==ok);if(others.length<2)return null;
  const fw=nar(words(nx)[0]);const sim=shuf(others.filter(x=>nar(words(x)[0])===fw)),rest=shuf(others.filter(x=>nar(words(x)[0])!==fw));
  const near=shuf(others.filter(x=>suOf(x)===su&&Math.abs(x-g)<12));const ds=[];(LV==='e'?rest:LV==='h'?[...sim,...near,...rest]:[...sim,...rest]).forEach(x=>{if(ds.length<(LV==='h'?3:2)&&!ds.some(y=>nar(words(y).slice(0,6).join(' '))===nar(words(x).slice(0,6).join(' '))))ds.push(x)});if(ds.length<2)return null;
  return{k,g,ans:nx,opts:shuf([nx,...ds])}}
 if(k==='surah'){if(ws.length<3)return null;const t=nar(txt(g));for(const s in RQ.c){const d=RQ.c[s];if(+s!==su&&d.v.some(v=>nar(v[0])===t))return null}
  const inPool=[...new Set(pool.map(suOf))].filter(s=>s!==su);let ds=shuf(inPool).slice(0,LV==='e'?2:3);
  for(let d=1;ds.length<(LV==='e'?2:3)&&d<114;d++){[su-d,su+d].forEach(s=>{if(s>=1&&s<=114&&s!==su&&!ds.includes(s)&&ds.length<(LV==='e'?2:3))ds.push(s)})}
  return{k,g,ans:su,opts:shuf([su,...ds])}}
 if(k==='taf'){const t=tafTxt(su,a);if(!t)return null;const body=t.replace(/\{[^}]*\}/g,' … ').replace(/\[[^\]]*\]/g,' ').replace(/(\s*…\s*[،.:]*)+/g,' … ').replace(/\s+/g,' ').trim();if(body.replace(/…/g,'').length<70)return null;
  const o1=pool.filter(x=>x!==g&&RQ.c[suOf(x)]&&nar(txt(x))!==nar(txt(g))),nr=shuf(o1.filter(x=>suOf(x)===su&&(LV==='h'?Math.abs(x-g)<15:Math.abs(x-g)>3))),ds=nr.concat(shuf(o1.filter(x=>suOf(x)!==su))).slice(0,LV==='e'?2:3);if(ds.length<2)return null;
  return{k,g,ans:g,tf:body.length>260?body.slice(0,body.lastIndexOf(' ',260))+' …':body,opts:shuf([g,...ds])}}
 if(k==='gap'){if(ws.length<4)return null;const idx=[...ws.keys()].filter(i=>i>0&&nar(ws[i]).length>=3);if(!idx.length)return null;const i=idx[rnd(idx.length)],w=ws[i],nw=nar(w);
  const bag=[];const add=x=>{words(x).forEach(v=>{const nv=nar(v);if(nv!==nw&&nv.length>=3&&!bag.some(b=>nar(b)===nv))bag.push(v)})};if(LV!=='e')add(g);for(const x of shuf(pool.filter(x=>suOf(x)===su)).slice(0,12))add(x);
  if(bag.length<3)for(const x of shuf(pool.slice()).slice(0,20))add(x);if(bag.length<3)return null;
  if(LV==='e')shuf(bag);else bag.sort((p,q)=>Math.abs(nar(p).length-nw.length)-Math.abs(nar(q).length-nw.length));const ds=shuf(bag.slice(0,LV==='h'?3:6)).slice(0,LV==='e'?2:3);
  return{k,g,i,ans:w,opts:shuf([w,...ds])}}
 return null}
const refTxt=g=>{const[su,a]=ayOf(g);return sN(su)+' · '+X('Ayah ','الآية ','Aayaa ','Aayadda ')+N(a)};
const wordsHtml=(g,from,to)=>{const ws=words(g),[su,a]=ayOf(g);return ws.map((w,i)=>i>=from&&i<(to==null?ws.length:to)?`<span class="hz-w" data-w="${su}:${a}:${i+1}">${w}</span>`:'').filter(Boolean).join(' ')};
function show(){const q=Q.qs[Q.i],B=$('hzQ');scrollTo(0,0);$('hzQB').style.width=(Q.i/Q.qs.length*100)+'%';$('hzQP').innerHTML=`${STAR(12,'#b8955a')} ${N(Q.pts)}`;
 const cnt=`<span class="hz-qn">${N(Q.i+1)}<i> / </i>${N(Q.qs.length)}</span>`;
 if(q.k==='carry'){const[su,a]=ayOf(q.g),nx=a<SU[su-1][2]?q.g+1:null;q.h=0;
  const paint=(rev)=>{B.innerHTML=`<div class="hz-qc">${cnt}<span class="ey">${esc(X('Carry on from here','أكمل من هنا','Asii itti fufi','Halkan ka sii wad'))}</span>
   <p class="hz-ar" lang="ar" dir="rtl">${wordsHtml(q.g,0,q.show+q.h)}${rev?' '+wordsHtml(q.g,q.show+q.h):'<span class="hz-dots"> …</span>'}</p>
   ${rev&&nx?`<p class="hz-ar nx" lang="ar" dir="rtl">${wordsHtml(nx,0)}</p>`:''}
   <small class="hz-ref">${esc(rev?refTxt(q.g)+(nx?' → '+N(a+1):''):sN(su))}</small>${rev?ayCtl([q.g].concat(nx?[nx]:[]))+tafBox(q.g):''}</div>
   ${rev?`<p class="hz-ask">${esc(X('How did it go?','كيف كان؟','Akkam ture?','Sidee ahayd?'))}</p><div class="hz-grade"><button data-gr="2" class="ok">${IC('check-circle','fill')}${esc(X('I had it','حفظتها','Qabadheera','Waan hayay'))}</button><button data-gr="1">${IC('lightbulb')}${esc(X('With a hint','مع تلميح','Gargaarsaan','Caawimaad la')) }</button><button data-gr="0" class="lt">${IC('arrow-counter-clockwise')}${esc(X('Not yet','ليس بعد','Ammallee miti','Weli maya'))}</button></div>`
   :`<div class="hz-qa"><button class="hz-hb" id="hzHint">${IC('eye')}${esc(X('Hint','تلميح','Gargaarsa','Tilmaan'))}</button><button class="hz-pr" id="hzRev">${esc(X('Show the answer','اعرض الجواب','Deebii agarsiisi','Tus jawaabta'))}</button></div>`}`;
   if(!rev){$('hzHint').onclick=()=>{if(q.show+q.h<words(q.g).length){q.h++;paint(false);vib(5)}else paint(true)};$('hzRev').onclick=()=>paint(true)}
   else $$('[data-gr]',B).forEach(b=>b.onclick=()=>{let gr=+b.dataset.gr;if(gr===2&&q.h)gr=1;answer(gr===2?10:gr===1?5:0,gr===2,q.g)});wireAy(B)};
  paint(false);return}
 const prompt=q.k==='next'?(()=>{const ws=words(q.g);return ws.length>22?`<span class="hz-dots">… </span>`+wordsHtml(q.g,ws.length-16):wordsHtml(q.g,0)})():q.k==='prev'?wordsHtml(q.g,0):q.k==='taf'?'':q.k==='surah'?wordsHtml(q.g,0):words(q.g).map((w,i)=>i===q.i?`<span class="hz-gap">${'&nbsp;'.repeat(6)}</span>`:`<span class="hz-w" data-w="${ayOf(q.g).join(':')}:${i+1}">${w}</span>`).join(' ');
 const ey={prev:X('Which ayah comes just before?','ما الآية التي قبلها؟','Aayaan isa dura jiru kam?','Aayaddee ka horreysa?'),taf:X('Which ayah is this the tafsir of?','أي آية هذا تفسيرها؟','Kun tafsiira aayaa kamii ti?','Tafsiirkani waa aayaddee?'),next:X('Which ayah comes next?','ما الآية التالية؟','Aayaan itti aanu kam?','Aayaddee xigta?'),surah:X('Which surah is this ayah from?','من أي سورة هذه الآية؟','Aayaan kun suuraa kam irraa?','Aayaddan suuraddee ka timid?'),gap:X('Which word is missing?','ما الكلمة الناقصة؟','Jechi dhabame kami?','Erayga maqan waa kee?')}[q.k];
 const oTxt=o=>['next','prev','taf'].includes(q.k)?`<span lang="ar" dir="rtl" class="o-ar">${esc(cut(words(o),q.k==='taf'?9:7))}</span>`:q.k==='surah'?`<span class="o-su"><b>${esc(SU[o-1][0])}</b><i lang="ar">${SU[o-1][1]}</i></span>`:`<span lang="ar" dir="rtl" class="o-ar w1">${esc(o)}</span>`;
 B.innerHTML=`<div class="hz-qc">${cnt}<span class="ey">${esc(ey)}</span>${q.k==='taf'?`<p class="hz-tq" lang="ar" dir="rtl">${esc(q.tf)}</p><small class="hz-ref">${esc(X("Tafsir as-Sa'di",'تفسير السعدي'))}</small>`:`<p class="hz-ar ${q.k==='gap'?'gp':''}" lang="ar" dir="rtl">${prompt}</p>${q.k==='surah'||(Q.opt&&LV==='h')?'':`<small class="hz-ref">${esc(q.k==='next'||q.k==='prev'?refTxt(q.g):sN(ayOf(q.g)[0]))}</small>`}`}</div>
  <div class="hz-opts ${q.k==='prev'||q.k==='taf'?'next':q.k}">${q.opts.map((o,i)=>`<button data-o="${i}">${oTxt(o)}</button>`).join('')}</div><div id="hzAft"></div>`;
 wireAy(B);
 $$('[data-o]',B).forEach(b=>b.onclick=()=>{if(q.done)return;q.done=1;const o=q.opts[+b.dataset.o],ok=o===q.ans;
  $$('[data-o]',B).forEach(x=>{const v=q.opts[+x.dataset.o];x.disabled=true;if(v===q.ans)x.classList.add('ri');else if(x===b)x.classList.add('no')});
  if(q.k==='gap'){const gp=B.querySelector('.hz-gap');if(gp){gp.outerHTML=`<span class="hz-w fill" data-w="${ayOf(q.g).join(':')}:${q.i+1}">${q.ans}</span>`;wireAy(B)}}
  const show2=q.k==='next'?[q.g,q.ans]:q.k==='prev'?[q.ans,q.g]:[q.g];const bon=ok&&Q.opt&&(Q.st+1)%3===0?5:0;
  $('hzAft').innerHTML=`<div class="hz-fb ${ok?'ok':''}">${ok?`${IC('check-circle','fill')}<b>${esc(pick(OKW))}</b><em>+${N(ptOf(10)+bon)}${bon?` · ${esc(X((Q.st+1)+' in a row',N(Q.st+1)+' متتالية',(Q.st+1)+' walitti aansee',(Q.st+1)+' isku xigta'))}`:''}</em>`:`${IC('info')}<b>${esc(X('Here is the right one. Read it once more.','هذه هي الصحيحة. اقرأها مرة أخرى.','Kan sirrii kana. Irra deebi\'ii dubbisi.','Tan saxda ah waa tan. Mar kale akhri.'))}</b>`}</div>
   ${q.k!=='surah'&&q.k!=='gap'?`<p class="hz-ar nx sm" lang="ar" dir="rtl">${wordsHtml(q.ans,0)}</p>`:''}${q.k==='surah'||q.k==='taf'||(Q.opt&&LV==='h')?`<small class="hz-ref c">${esc(refTxt(q.g))}</small>`:''}${ayCtl(show2)}${tafBox(q.g)}<button class="hz-pr hz-nxt" id="hzNx">${esc(Q.i+1<Q.qs.length?X('Next','التالي','Itti aanu','Xiga'):X('See my result','اعرض نتيجتي','Bu\'aa koo ilaali','Arag natiijadayda'))}${IC('arrow-right flip')}</button>`;
  wireAy($('hzAft'));vib(ok?[10,30,14]:8);
  $('hzNx').onclick=()=>answer(ok?10:0,ok,q.g,true)})}
const OKW=[X('Yes, that is it','نعم، أحسنت','Eeyyee, sirrii','Haa, waa sax'),X('Well done','أحسنت','Baay\'ee gaarii','Si fiican'),X('Barak Allahu feek','بارك الله فيك','Barakallaahu fiik','Baarakallaahu fiik'),X('Right','صحيح','Sirrii','Sax')];
const pick=a=>a[rnd(a.length)];
/* ayah player inside a question: listen with repeat and speed; tap any word to hear only that word */
function ayCtl(gs){const pr=PREF();return `<div class="hz-ac" data-gs="${gs.join(',')}"><button class="hz-pb" data-ap>${IC('play','fill')}<span>${esc(X('Listen','استمع','Dhaggeeffadhu','Dhageyso'))}</span></button>
 <button class="hz-op" data-arp>${IC('repeat')}<span>${repTxt(pr.rep||0)}</span></button><button class="hz-op" data-art>${IC('gauge')}<span>${esc(RATES.find(r=>r[0]===pr.rate)[1])}</span></button></div>
 <p class="hz-tip">${IC('hand-tap')}${esc(X('Tap a word to hear it alone','اضغط على كلمة لتسمعها وحدها','Jecha tuqii qofaa isaa dhaggeeffadhu','Taabo eray si aad u maqasho isaga keliya'))}</p><div class="hz-wb" hidden></div>`}
function wireAy(B){$$('.hz-ac',B).forEach(c=>{const gs=c.dataset.gs.split(',').map(Number);const pb=c.querySelector('[data-ap]');
  const sync=()=>{const on=FQW.st.on&&!FQW.st.word;pb.classList.toggle('on',on);pb.querySelector('i').className='ph-fill ph-'+(on?'pause':'play')};
  pb.onclick=()=>{if(FQW.st.on&&!FQW.st.word){FQW.stop();return}FQW.ayat(gs.map(keyOf),{rep:PREF().rep,rate:PREF().rate});setTimeout(sync,30)};
  c.querySelector('[data-arp]').onclick=e=>{const i=(REPS.indexOf(PREF().rep)+1)%REPS.length;setPref({rep:REPS[i]});e.currentTarget.querySelector('span').textContent=repTxt(REPS[i]);vib(5)};
  c.querySelector('[data-art]').onclick=e=>{const i=(RATES.findIndex(r=>r[0]===PREF().rate)+1)%RATES.length;setPref({rate:RATES[i][0]});e.currentTarget.querySelector('span').textContent=RATES[i][1];vib(5)};
  FQW.on(()=>{sync();$$('.hz-w.say').forEach(x=>x.classList.remove('say'));if(FQW.st.on&&FQW.st.word){const el=document.querySelector(`.hz-w[data-w="${FQW.st.key}:${FQW.st.word}"]`);if(el)el.classList.add('say')}wbPaint()})});
 $$('.hz-w',B).forEach(w=>w.onclick=()=>{const[su,a,i]=w.dataset.w.split(':').map(Number);WB={su,a,i,t:w.textContent};$$('.hz-w.pk').forEach(x=>x.classList.remove('pk'));w.classList.add('pk');wbPaint(true);FQW.word(su,a,i)})}
let WB=null;
function wbPaint(open){const box=document.querySelector('#hzQ .hz-wb:not(:empty),#hzQ .hz-wb');const all=$$('#hzQ .hz-wb');const el=all[all.length-1];if(!el||!WB)return;if(open)el.hidden=false;if(el.hidden)return;const pr=PREF(),s=FQW.st,on=s.on&&s.word===WB.i&&s.key===WB.su+':'+WB.a;
 el.innerHTML=`<b lang="ar" dir="rtl">${esc(WB.t)}</b><div class="hz-wr"><button data-wh class="${on?'on':''}">${IC(on?'stop':'speaker-high','fill')}${on&&s.of!==1?esc(N(s.n)+(s.of?'/'+N(s.of):'')):esc(X('Hear','استمع','Dhaggeeffadhu','Dhageyso'))}</button>
  ${RATES.map(([r,t])=>`<button data-wr="${r}" class="${pr.rate===r?'sel':''}">${esc(t)}</button>`).join('')}</div>
  <div class="hz-wr"><span>${esc(X('Repeat','كرّر','Irra deebi\'i','Ku celi'))}</span>${[1,3,5,10,0].map(n=>`<button data-wn="${n}" class="${pr.wrep===n?'sel':''}">${repTxt(n)}</button>`).join('')}<button data-wx aria-label="${esc(X('Close','إغلاق','Cufi','Xir'))}">${IC('x')}</button></div>`;
 el.querySelector('[data-wh]').onclick=()=>{if(on)FQW.stop();else FQW.word(WB.su,WB.a,WB.i)};
 $$('[data-wr]',el).forEach(b=>b.onclick=()=>{setPref({rate:+b.dataset.wr});FQW.word(WB.su,WB.a,WB.i)});
 $$('[data-wn]',el).forEach(b=>b.onclick=()=>{setPref({wrep:+b.dataset.wn});FQW.word(WB.su,WB.a,WB.i)});
 el.querySelector('[data-wx]').onclick=()=>{FQW.stop();el.hidden=true;$$('.hz-w.pk').forEach(x=>x.classList.remove('pk'))}}
function answer(pts,ok,g,quiet){FQW.stop();WB=null;Q.pts+=ptOf(pts);if(ok){Q.right++;Q.st++;if(Q.opt&&Q.st%3===0)Q.pts+=5}else Q.st=0;const k=keyOf(g),wk=P()?(P().wk=P().wk||{}):null;
 if(wk){if(!ok&&!pts){wk[k]={n:((wk[k]||{}).n||0)+1,d:DK()};Q.wk.push(g)}else if(ok&&wk[k]){wk[k].ok=(wk[k].ok||0)+1;if(wk[k].ok>=2)delete wk[k]}}
 if(!ok&&pts)Q.wk.push(g);
 if(!quiet)vib(ok?[10,30,14]:8);Q.i++;if(Q.i<Q.qs.length)show();else finish()}
function finish(){const n=Q.qs.length,pc=Math.round(Q.right/n*100),dk=DK();if(P()){P().pts=(P().pts||0)+Q.pts}
 let got=false;if(n>=5)got=star('hzq-'+(Q.label||Q.game)+'-'+dk,X('Practice round','جولة تدريب','Marsaa shaakalaa','Wareeg tababar'));
 let min=false;if(n>=5)try{const o=JSON.parse(localStorage.getItem('fastaqim.play')||'{}');o.xd=o.xd||{};if((o.xd[dk]||0)<900){o.bank=(o.bank||0)+60;o.xd[dk]=(o.xd[dk]||0)+60;localStorage.setItem('fastaqim.play',JSON.stringify(o));min=true}}catch(e){}
 save();$('hzQB').style.width='100%';$('hzQP').innerHTML=`${STAR(12,'#b8955a')} ${N(Q.pts)}`;
 let best=0;if(Q.opt){const b=S.qzb=S.qzb||{},k=Q.sc+Q.opt.lv+(Q.opt.taf?'t':'');best=pc>(b[k]||0)&&b[k]!=null?1:0;if(pc>=(b[k]||0))b[k]=pc;const ks=Object.keys(b);if(ks.length>60)delete b[ks[0]];save()}
 const wk=segs(Q.wk);const head=pc>=90?X('Excellent. Allahumma barik.','ممتاز، اللهم بارك.','Baay\'ee gaarii. Allaahumma baarik.','Aad u fiican. Allaahumma baarik.'):pc>=60?X('Good work. Keep going.','عمل طيّب، واصل.','Hojii gaarii. Itti fufi.','Shaqo wanaagsan. Sii wad.'):X('Every round makes it firmer.','كل جولة تثبّت حفظك.','Marsaan hundi ni jabeessa.','Wareeg kasta wuu adkeeyaa.');
 const C=2*Math.PI*52;
 $('hzQ').innerHTML=`<div class="hz-end"><div class="hz-burst" aria-hidden="true">${RM?'':[...Array(18)].map((_,i)=>{const a=i/18*Math.PI*2,r=100+(i%3)*22;return `<i style="--x:${(Math.cos(a)*r).toFixed(0)}px;--y:${(Math.sin(a)*r).toFixed(0)}px;--d:${(i%6)*.05+.15}s;--c:${i%3?'#b8955a':'#2e6b32'}"></i>`}).join('')}</div>
  <div class="hz-big"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="b"/><circle cx="60" cy="60" r="52" class="f" style="stroke-dasharray:${C};stroke-dashoffset:${C};--to:${C*(1-pc/100)}"/></svg><b id="hzPc">${N(0)}%</b><small>${N(Q.right)}<i> / </i>${N(n)}</small></div>
  <h2>${esc(head)}</h2><div class="hz-gets"><span>${STAR(14,'#b8955a')} +${N(Q.pts)} ${esc(X('points','نقطة','qabxii','dhibcood'))}</span>${Q.opt?`<span>${IC('trophy')} ${esc(pc>=90?X('Excellent','ممتاز','Baay\'ee gaarii','Aad u fiican'):pc>=80?X('Very good','جيد جدًا','Gaarii dha','Si fiican'):pc>=65?X('Good','جيد','Gaarii','Fiican'):X('Keep practising','واصل التدريب','Shaakala itti fufi','Sii wad tababarka'))}</span>`:''}${best?`<span>${esc(X('Your new best','أفضل نتيجة لك','Bu\'aa kee isa olaanaa','Natiijadaada ugu fiican'))}</span>`:''}${got?`<span>+1 ★</span>`:''}${min?`<span>${IC('game-controller')} +1 ${esc(X('min game time','دقيقة لعب','daqiiqaa taphaa','daqiiqad ciyaar'))}</span>`:''}</div>
  ${wk.length?`<div class="hz-wk"><b>${esc(X('Read these again','اقرأ هذه مرة أخرى','Kana irra deebi\'ii dubbisi','Kuwan mar kale akhri'))}</b>${wk.slice(0,8).map(x=>`<button data-open="${x.su}:${x.a}">${esc(segTxt(x))}${IC('caret-right flip')}</button>`).join('')}</div>`:''}
  <div class="hz-qa"><button class="hz-hb" id="hzAg">${IC('arrow-clockwise')}${esc(X('Again','مرة أخرى','Irra deebi\'i','Mar kale'))}</button><button class="hz-pr" id="hzDn">${esc(X('Done','تم','Xumurame','Waa dhammaatay'))}</button></div></div>`;
 $$('#hzQ [data-open]').forEach(b=>b.onclick=()=>qOpen(b.dataset.open));
 $('hzAg').onclick=()=>play(Q.game,Q.sc,n,Q.label,Q.opt);$('hzDn').onclick=()=>{hist=[];go('hifz',false)};
 vib([14,40,14,40,22]);
 const el=$('hzPc'),t0=performance.now(),dur=RM?0:900;const f=t=>{const k=dur?Math.min(1,(t-t0)/dur):1;el.textContent=N(Math.round(pc*(1-Math.pow(1-k,3))))+'%';if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f);
 requestAnimationFrame(()=>{const c=document.querySelector('.hz-big .f');if(c)c.style.strokeDashoffset=c.style.getPropertyValue('--to')})}

/* open straight to Hifz from a link: #hifz */
if(location.hash==='#hifz'||location.hash==='#hzq')setTimeout(()=>go('hifz',false),0);
window.FQH={draw,tick,block,scopeGs,makeQ,play,today,order:()=>order(),memCount:()=>(memLoad(),memCount())};
})();
