/* Fastaqim "alive" layer (29 Dec 2026)  (c) Fastaqim, all rights reserved.
   Makes marking salah and ticking the schedule feel different each time:
   - Each salah has its OWN small light scene (dawn rising, noon rings, afternoon glow, sunset, night dots) and its own
     words, rotating between a Qur'an ayah and a sahih hadith, always with the Quran.com / sunnah.com link.
   - Marking all five shows one finishing moment, with its own hadith.
   - Made up (qada) gets a calm card with its own hadith, no party.
   - "Today's salah" sheet: progress ring, one big tap target per salah, the current one highlighted, countdown to the next.
   - Schedule: a finished row draws its check, sweeps its line through, and the day bar tells what is next.
   Detects marks by watching today's salah in S (so every way of marking is covered) and only reacts to a tap by the person.
   Uses the page's globals: S, SAL, $, $$, T, L, LI, DICT, AR, f12, dkey, NOW, at, openSheet, closeSheet, XB, bindX, vib, undoToast,
   fqSalMark, salSheet. No images of beings, no music, no star-shaped marks. */
(function(){'use strict';
if(typeof S!=='object'||window.FQALIVE)return;
const X=(en,ar,om,so)=>L==='ar'?(ar||en):(LI===0&&om)?om:(LI===1&&so)?so:(LI>=0&&typeof DICT==='object'&&DICT[en])?DICT[en][LI]:en;
const E=s=>typeof esc==='function'?esc(s):String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ls={get:(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const mm=t=>{const[h,m]=t.split(':').map(Number);return h*60+m};
const nowM=()=>{const n=NOW();return n.getHours()*60+n.getMinutes()};
const tdy=()=>dkey(NOW());
const sName=s=>T(s[1],s[2]);
const DONE=v=>v==='on'||v==='mid'||v==='late';
const reduced=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const QU=(r,t)=>({q:1,t,src:X("Qur'an, Surah ","القرآن، سورة ")+r,u:'https://quran.com/'+r.replace(':','/')});
const HD=(n,b,t)=>({q:0,t,src:X(b+' '+n+' (sahih)',b+' '+n+' (صحيح)'),u:'https://sunnah.com/'+b.toLowerCase()+':'+n});
/* words per salah: only the Qur'an and sahih hadith, each with its link. Meaning in English (the ayah text is Sahih International). */
const WORDS={
 fajr:[{q:1,t:'Establish prayer at the decline of the sun until the darkness of the night and the Qur\u2019an of dawn. Indeed, the recitation of dawn is ever witnessed.',src:"Qur'an, 17:78",u:'https://quran.com/17/78'},
       {q:0,t:'Whoever prays the two cool prayers (Fajr and Asr) will enter Paradise.',src:'Sahih al-Bukhari 574',u:'https://sunnah.com/bukhari:574'}],
 dhuhr:[{q:1,t:'Indeed, prayer has been decreed upon the believers at specified times.',src:"Qur'an, 4:103",u:'https://quran.com/4/103'},
        {q:0,t:'The five daily prayers wipe away what lies between them, as long as major sins are avoided.',src:'Sahih Muslim 233',u:'https://sunnah.com/muslim:233'}],
 asr:[{q:1,t:'Maintain with care the prayers, and the middle prayer, and stand before Allah, devoutly obedient.',src:"Qur'an, 2:238",u:'https://quran.com/2/238'},
      {q:0,t:'No one who prays before the sun rises and before it sets will enter the Fire.',src:'Sahih Muslim 634',u:'https://sunnah.com/muslim:634'}],
 maghrib:[{q:1,t:'Establish prayer at the two ends of the day and at the approach of the night. Indeed, good deeds do away with misdeeds.',src:"Qur'an, 11:114",u:'https://quran.com/11/114'},
          {q:1,t:'Establish prayer for My remembrance.',src:"Qur'an, 20:14",u:'https://quran.com/20/14'}],
 isha:[{q:1,t:'Indeed, prayer prohibits immorality and wrongdoing, and the remembrance of Allah is greater.',src:"Qur'an, 29:45",u:'https://quran.com/29/45'},
       {q:1,t:'Seek help through patience and prayer.',src:"Qur'an, 2:45",u:'https://quran.com/2/45'}]};
const FINALE={t:'The five prayers are like a flowing river at your door: if one bathed in it five times a day, would any dirt remain on them? Allah wipes away sins through the five prayers.',src:'Sahih al-Bukhari 528',u:'https://sunnah.com/bukhari:528'};
const MADEUP={t:'Whoever forgets a prayer should pray it when they remember it. There is no other expiation for it.',src:'Sahih al-Bukhari 597',u:'https://sunnah.com/bukhari:597'};
const NUM=['','first','second','third','fourth','fifth'];
const ORD=n=>X(['','First of five','Second of five','Third of five','Fourth of five','Fifth of five'][n],'',['','Inni tokkoffaa','Inni lammaffaa','Inni sadaffaa','Inni afraffaa','Inni shanaffaa'][n].replace(/^(.)/,'$1')+' / 5',['','1 / 5','2 / 5','3 / 5','4 / 5','5 / 5'][n]);
const kOf=k=>({fajr:'fajr',dhuhr:'dhuhr',zuhr:'dhuhr',asr:'asr',maghrib:'maghrib',isha:'isha'}[String(k).toLowerCase()]||'dhuhr');
function pick(k){const r=ls.get('fq.alive.rot',{}),pool=WORDS[kOf(k)],i=((r[k]==null?-1:r[k])+1)%pool.length;r[k]=i;ls.set('fq.alive.rot',r);return pool[i]}

/* ---------- the reaction card ---------- */
let card=null,cardT=0;
function closeCard(){if(!card)return;const c=card;card=null;clearTimeout(cardT);c.classList.remove('on');setTimeout(()=>c.remove(),380)}
function scene(k){const q=kOf(k);let inner='';
 if(q==='isha')inner=[[14,18,5,0],[40,10,4,.25],[58,26,6,.5],[26,40,4,.75],[50,48,5,1],[10,52,3,1.25],[64,54,4,1.5]].map(d=>`<i class="fqa-dot" style="left:${d[0]}px;top:${d[1]}px;width:${d[2]}px;height:${d[2]}px;animation-delay:${d[3]*.18}s"></i>`).join('');
 else if(q==='dhuhr')inner='<i class="fqa-rg r1"></i><i class="fqa-rg r2"></i><i class="fqa-rg r3"></i><i class="fqa-sun"></i>';
 else inner='<i class="fqa-glow"></i><i class="fqa-sun"></i><i class="fqa-hz"></i>';
 return `<span class="fqa-sc fqa-${q}" aria-hidden="true">${inner}</span>`}
function showCard(html,cls,ms){closeCard();const c=document.createElement('div');c.className='fqa-card '+cls;c.setAttribute('role','status');c.innerHTML=html;document.body.appendChild(c);card=c;
 const x=c.querySelector('.fqa-x');if(x)x.onclick=closeCard;requestAnimationFrame(()=>requestAnimationFrame(()=>c.classList.add('on')));cardT=setTimeout(closeCard,ms||7000);return c}
const srcLink=w=>`<a class="fqa-src" href="${E(w.u)}" target="_blank" rel="noopener">${E(w.src)}</a>`;
const XBTN=()=>`<button type="button" class="fqa-x" aria-label="${X('Close','إغلاق','Cufi','Xir')}"><i class="ph ph-x"></i></button>`;
function react(s,v,n){const k=s[0],nm=sName(s);
 if(v==='late'){vib([10,40,10]);showCard(`${XBTN()}<div class="fqa-body"><b class="fqa-h">${E(nm)} · ${X('Made up','قضاء','Booda kan baafame','La gudday')}</b><p>${E(MADEUP.t)}</p>${srcLink(MADEUP)}</div>`,'calm',7000);return}
 if(n>=5){finale();return}
 const w=pick(k),cnt=`<span class="fqa-n">${E(ORD(n))}</span>`;
 vib(v==='mid'?[10,30,10]:[14,30,14,30,22]);
 showCard(`${XBTN()}${scene(k)}<div class="fqa-body"><b class="fqa-h">${E(nm)} <span class="fqa-v">${v==='mid'?X('Later in its time','متأخرة في وقتها','Yeroo isaa keessatti booda','Waqtigeedii dabadiis'):X('On time','في وقتها','Yeroo isaatti','Waqtigeedii')}</span></b>${cnt}<p>${E(w.t)}</p>${srcLink(w)}</div>`,(v==='mid'?'soft ':'')+'t-'+kOf(k),8000)}
function finale(){vib([20,50,20,50,30,60,60]);
 const dots=[0,1,2,3,4].map(i=>`<i class="fqa-fd" style="animation-delay:${.15+i*.22}s"></i>`).join('');
 const c=showCard(`${XBTN()}<span class="fqa-ring" aria-hidden="true"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" class="fqa-r0"/><circle cx="40" cy="40" r="34" class="fqa-r1"/></svg><span class="fqa-fds">${dots}</span></span>
  <div class="fqa-body"><b class="fqa-h">${X('All five prayed today','صلّيت الصلوات الخمس اليوم','Salaata shanan har\u2019a tarkaanfachiiste','Shantii salaadood maanta waa la tukaday')}</b><p>${E(FINALE.t)}</p>${srcLink(FINALE)}</div>`,'finale',11000)}

/* ---------- watch today's salah; react only to the person's own tap ---------- */
let popK=null,snap=null,snapDay=null,tap=0,undo=0;
let seq=0;document.addEventListener('pointerdown',e=>{tap=Date.now()*10+(++seq%10);if(e.target.closest&&e.target.closest('.utoast'))undo=tap},true);
document.addEventListener('keydown',()=>{tap=Date.now()*10+(++seq%10)},true);
function watch(){try{const dk=tdy(),day=(S.salah||{})[dk]||{};
 if(snapDay!==dk||!snap){snapDay=dk;snap=Object.assign({},day);return}
 let ch=null;SAL.forEach(s=>{const k=s[0],v=day[k]||'',p=snap[k]||'';if(v!==p&&DONE(v))ch={s,v}});
 const was=snap;snap=Object.assign({},day);
 if(ch&&Date.now()-Math.floor(tap/10)<2500&&undo<tap){const n=SAL.filter(s=>DONE(day[s[0]])).length;popK=ch.s[0];react(ch.s,ch.v,n)}
 if(ch||SAL.some(s=>(was[s[0]]||'')!==(day[s[0]]||'')))refresh()
 }catch(e){}}
function refresh(){if($('fqaSS'))sheet(true)}
setInterval(watch,350);

/* ---------- Today's salah sheet ---------- */
const LAB={on:['On time','في وقتها','Yeroo isaatti','Waqtigeedii'],mid:['Later in its time','متأخرة في وقتها','Yeroo isaa keessatti booda','Waqtigeedii dabadiis'],late:['Made up','قضاء','Booda kan baafame','La gudday'],exc:['Excused','بعذر','Sababaan','Cudur daar']};
const lab=v=>v&&LAB[v]?X(...LAB[v]):'';
function rows(){const dk=tdy(),day=(S.salah||{})[dk]||{},n=nowM();
 return SAL.map((s,i)=>{const st=mm(s[3]),en=i<4?mm(SAL[i+1][3]):1440;return{s,i,k:s[0],v:day[s[0]]||'',st,due:st<=n,inT:st<=n&&n<en}})}
function leftTxt(min){const h=Math.floor(min/60),m=min%60;return h?X(h+' h'+(m?' '+m+' min':''),(AR(h)+' س'+(m?' و'+AR(m)+' د':'')),h+' sa'+(m?' '+m+' daq':''),h+' s'+(m?' '+m+' daq':'')):X(Math.max(1,m)+' min',AR(Math.max(1,m))+' د',Math.max(1,m)+' daq',Math.max(1,m)+' daq')}
function markOn(x){const dk=tdy(),pv=x.v;tap=Date.now()*10+(++seq%10);
 if(typeof window.fqSalMark==='function')fqSalMark(dk,x.k,'on');else{S.salah[dk]=S.salah[dk]||{};S.salah[dk][x.k]='on';save()}
 setTimeout(()=>{if(typeof undoToast==='function')undoToast(sName(x.s)+' · '+lab('on'),()=>{if(window.fqSalMark)fqSalMark(dk,x.k,pv);refresh()})},80)}

/* ---------- numbers: this week, this month, since the first day ---------- */
const keyDate=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d,12)};
const addD=(d,n)=>{const x=new Date(d.getTime());x.setDate(x.getDate()+n);return x};
function firstDay(){let f=ls.get('fq.alive.since',null);const ks=Object.keys(S.salah||{}).filter(k=>/^\d{4}-\d\d-\d\d$/.test(k)&&Object.keys(S.salah[k]||{}).length).sort();
 if(!f)f=tdy();if(ks[0]&&ks[0]<f)f=ks[0];ls.set('fq.alive.since',f);return f}
function isDue(dk,s){const t=tdy();if(dk<t)return true;if(dk>t)return false;return mm(s[3])<=nowM()}
/* a day counts only once it is due; an excused salah is left out of both sides */
function count(from,to){const c={due:0,pr:0,on:0,mid:0,late:0,miss:0,five:0};let d=keyDate(from);const e=keyDate(to);
 for(;d<=e;d=addD(d,1)){const dk=dkey(d),o=(S.salah||{})[dk]||{};let all=0,dueN=0;
  SAL.forEach(s=>{if(!isDue(dk,s))return;dueN++;const v=o[s[0]]||'';if(v==='exc'){return}c.due++;if(DONE(v)){c.pr++;all++;if(v==='on')c.on++;else if(v==='mid')c.mid++;else c.late++}else c.miss++});
  if(dueN===5&&all===5)c.five++}
 return c}
function statsHTML(){const t=tdy(),fd=firstDay(),wk=dkey(addD(keyDate(t),-6)),w0=wk<fd?fd:wk,m0=t.slice(0,8)+'01',mo0=m0<fd?fd:m0;
 const rowsD=[[X('This week','هذا الأسبوع','Torban kana','Toddobaadkan'),count(w0,t)],[X('This month','هذا الشهر','Ji\\u2019a kana','Bishan'),count(mo0,t)],[X('Since you started','منذ بدأت','Yeroo jalqabdee as','Tan iyo markii aad bilowday'),count(fd,t)]];
 return `<section class="fqa-st"><h2>${X('Your salah','صلاتك','Salaata kee','Salaadaadu')}</h2>${rowsD.map(([n,c])=>{const pc=c.due?Math.round(c.on/c.due*100):0;
  return `<div class="fqa-sr"><div class="fqa-sh"><b>${n}</b><span dir="ltr"><em>${L==='ar'?AR(c.pr):c.pr}</em> / ${L==='ar'?AR(c.due):c.due}</span></div>
  <span class="fqa-sb">${['on','mid','late','miss'].map(k=>c[k]?`<i class="s-${k}" style="flex:${c[k]}"></i>`:'').join('')||'<i class="s-none" style="flex:1"></i>'}</span>
  <small>${X(c.on+' on time','',c.on+' yeroo isaatti',c.on+' waqtigeedii').replace(/^(\\d+) on time$/,(m,a)=>L==='ar'?AR(a)+' في وقتها':m)}${c.mid?' · '+X(c.mid+' later in its time','',c.mid+' booda',c.mid+' dib'):''}${c.late?' · '+X(c.late+' made up','',c.late+' kan baafame',c.late+' la gudday'):''}${c.due&&c.on?' · '+pc+'%':''}</small></div>`}).join('')}
  <p class="fqa-five">${X('Days with all five: ','أيام الصلوات الخمس كاملة: ','Guyyoota shanan guutan: ','Maalmaha shanta oo dhan: ')}<b>${L==='ar'?AR(rowsD[2][1].five):rowsD[2][1].five}</b></p></section>`}
let MO=0;
function monthHTML(){const t=keyDate(tdy()),fd=firstDay(),base=new Date(t.getFullYear(),t.getMonth()+MO,1,12),y=base.getFullYear(),mo=base.getMonth(),
 last=new Date(y,mo+1,0,12).getDate(),lead=base.getDay(),lang=L==='ar'?'ar':'en';let title='',wd=[];
 try{title=base.toLocaleDateString(lang,{month:'long',year:'numeric'});const sun=new Date(2023,0,1,12);wd=[0,1,2,3,4,5,6].map(i=>addD(sun,i).toLocaleDateString(lang,{weekday:'narrow'}))}catch(e){title=(mo+1)+'/'+y;wd=['S','M','T','W','T','F','S']}
 let cells='';for(let i=0;i<lead;i++)cells+='<span class="fqa-dc"></span>';
 for(let d=1;d<=last;d++){const dk=dkey(new Date(y,mo,d,12)),o=(S.salah||{})[dk]||{},fut=dk>tdy(),pre=dk<fd;
  const dots=SAL.map(s=>{const v=o[s[0]]||'';const c=v==='exc'?'x':DONE(v)?v:(isDue(dk,s)&&!pre?'m':'f');return `<i class="d-${c}"></i>`}).join('');
  cells+=`<button type="button" class="fqa-dc${dk===tdy()?' today':''}${fut||pre?' dim':''}" ${fut||pre?'disabled':`data-dy="${dk}"`} aria-label="${dk}"><b>${L==='ar'?AR(d):d}</b><span>${dots}</span></button>`}
 return `<section class="fqa-mo"><div class="fqa-mh"><button type="button" class="fqa-mb" data-mn="-1" aria-label="${X('Previous month','الشهر السابق','Ji\\u2019a darbe','Bishii hore')}"><i class="ph ph-caret-left flip"></i></button><b>${E(title)}</b><button type="button" class="fqa-mb" data-mn="1" ${MO>=0?'disabled':''} aria-label="${X('Next month','الشهر التالي','Ji\\u2019a itti aanu','Bisha xigta')}"><i class="ph ph-caret-right flip"></i></button></div>
  <div class="fqa-wd">${wd.map(w=>`<span>${E(w)}</span>`).join('')}</div><div class="fqa-dg">${cells}</div>
  <p class="fqa-lg"><span><i class="d-on"></i>${X('On time','في وقتها','Yeroo isaatti','Waqtigeedii')}</span><span><i class="d-mid"></i>${X('Later in its time','متأخرة في وقتها','Booda','Dib')}</span><span><i class="d-late"></i>${X('Made up','قضاء','Kan baafame','La gudday')}</span><span><i class="d-m"></i>${X('Not marked','لم تُسجَّل','Hin galmoofne','Lama calaamadin')}</span></p></section>`}
/* a past day: change any salah in it */
function daySheet(dk,openK){const dt=keyDate(dk),o=(S.salah||{})[dk]||{};let ttl=dk;try{ttl=dt.toLocaleDateString(L==='ar'?'ar':'en',{weekday:'long',month:'long',day:'numeric'})}catch(e){}
 const opts=['on','mid','late','exc'];
 openSheet(`<div class="hd sub"><button class="ib" type="button" id="fqaBk" aria-label="${X('Back','رجوع','Duubatti','Dib')}"><i class="ph ph-arrow-left flip"></i></button><h1>${E(ttl)}</h1>${XB}</div><div id="fqaDay">
  ${SAL.map(s=>{const k=s[0],v=o[k]||'',due=isDue(dk,s),open=openK===k;
   return `<div class="fqd ${v?'done':due?'due':'soon'}"><button type="button" class="fqd-h" ${due?`data-dk="${k}"`:'disabled'}><span class="fqr-ic fqr-${kOf(k)}"><i class="ph ${s[4]}"></i></span><span class="fqr-t"><b>${sName(s)}</b><small>${f12(s[3])}${v?' · '+lab(v):due?' · '+X('Not marked','لم تُسجَّل','Hin galmoofne','Lama calaamadin'):''}</small></span><span class="fqr-ck ${v?'on':''} ${due?'':'lock'}" aria-hidden="true">${DONE(v)?'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>':''}</span></button>
   ${open?`<div class="fqd-o">${opts.map(c=>`<button type="button" class="${c==='exc'?'xs':''} ${v===c?'on':''}" data-ds="${k}|${c}">${lab(c)}</button>`).join('')}${v?`<button type="button" class="xs" data-ds="${k}|">${X('Clear','مسح','Haqi','Tirtir')}</button>`:''}</div>`:''}</div>`}).join('')}</div>`);
 $('fqaBk').onclick=()=>{MO=0;sheet(false)};
 $$('#sh [data-dk]').forEach(b=>b.onclick=()=>{vib(6);daySheet(dk,openK===b.dataset.dk?null:b.dataset.dk)});
 $$('#sh [data-ds]').forEach(b=>b.onclick=()=>{const[k,v]=b.dataset.ds.split('|'),pv=o[k]||'';tap=Date.now()*10+(++seq%10);
  if(typeof window.fqSalMark==='function')fqSalMark(dk,k,v);vib(10);daySheet(dk);const s=SAL.find(x=>x[0]===k);
  setTimeout(()=>{if(typeof undoToast==='function')undoToast(sName(s)+' · '+(v?lab(v):X('Cleared','تم المسح','Haqame','Waa la tirtiray')),()=>{fqSalMark(dk,k,pv);if($('fqaDay'))daySheet(dk)})},80)});
 if(typeof bindX==='function')bindX()}
firstDay();
function sheet(re){const R5=rows(),done=R5.filter(x=>DONE(x.v)).length,exc=R5.filter(x=>x.v==='exc').length,C=2*Math.PI*30,n=nowM();
 const cur=R5.filter(x=>x.due&&!x.v).pop();let nx=R5.find(x=>!x.due);
 const sub=done===5?X('All five prayed today','صلّيت الصلوات الخمس','Shanan hundi tarkaanfatan','Shantii waa la tukaday'):cur?(cur.inT?X(sName(cur.s)+' time is now',sName(cur.s)+' الآن','Yeroon '+sName(cur.s)+' amma','Waqtiga '+sName(cur.s)+' hadda'):X(sName(cur.s)+' is not marked yet','لم تُسجَّل '+sName(cur.s),sName(cur.s)+' hin galmoofne','Weli lama calaamadin '+sName(cur.s))):nx?X('Next: '+sName(nx.s)+' in '+leftTxt(nx.st-n),'التالية: '+sName(nx.s)+' بعد '+leftTxt(nx.st-n),'Itti aanu: '+sName(nx.s)+' '+leftTxt(nx.st-n)+' keessatti','Xigta: '+sName(nx.s)+' '+leftTxt(nx.st-n)+' kadib'):'';
 const html=`<div class="hd sub"><span style="width:44px"></span><h1>${X("Today's salah",'صلوات اليوم','Salaata harʼaa','Salaadaha maanta')}</h1>${XB}</div><div id="fqaSS">
  <div class="fqa-top"><span class="fqa-pr"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="30" class="a"/><circle cx="36" cy="36" r="30" class="b" style="stroke-dasharray:${C};stroke-dashoffset:${C*(1-done/5)}"/></svg><b dir="ltr">${L==='ar'?AR(done):done}<small>${X('of','من','keessaa','ka mid ah')} ${L==='ar'?AR(5):5}</small></b></span>
   <span class="fqa-tt"><b>${done===5?X('MashaAllah','ما شاء الله','MashaAllah','MashaAllah'):done?X(done+' of 5 prayed','صلّيت '+AR(done)+' من '+AR(5),done+' / 5 tarkaanfatame',done+' / 5 la tukaday'):X('Five times today','خمس صلوات اليوم','Al shan har\u2019a','Shan mar maanta')}</b><small>${E(sub)}</small></span></div>
  ${R5.map(x=>{const st=x.v?'done':x.due?'due':'soon',q=kOf(x.k);
   return `<div class="fqr ${st} ${x===cur?'cur':''}${x.k===popK?' pop':''}" data-r="${x.k}"><span class="fqr-ic fqr-${q}"><i class="ph ${x.s[4]}"></i></span><span class="fqr-t"><b>${sName(x.s)}</b><small>${f12(x.s[3])}${x.v?' · '+lab(x.v):x===nx&&!cur?' · '+leftTxt(x.st-n):''}</small></span>
   ${x.v?`<button type="button" class="fqr-ch" data-fch="${x.k}">${X('Change','تغيير','Jijjiiri','Beddel')}</button><span class="fqr-ck on ${x.v==='exc'?'ex':''}" aria-hidden="true">${x.v==='exc'?'':'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'}</span>`
   :x.due?`<button type="button" class="fqr-ck" data-fp="${x.k}" aria-label="${X('Prayed','صلّيت','Salaateera','Waan tukaday')}"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>`
   :`<span class="fqr-ck lock" aria-hidden="true"></span>`}</div>`}).join('')}
  <p class="fqa-note">${X('Tap the circle when you have prayed. Change is for later in its time or made up.','اضغط الدائرة عند الصلاة. تغيير: متأخرة في وقتها أو قضاء.','Yeroo salaatte geengoo tuqi. Jijjiiri: booda ykn kan baafame.','Taabo goobada markaad tukato. Beddel: dib u dhacay ama la gudday.')}</p>
  ${statsHTML()}${monthHTML()}
  <button type="button" class="fhr-lk" id="fqaWk"><i class="ph ph-calendar-check"></i>${X('Week by week','أسبوعًا أسبوعًا','Torbee torbeen','Toddobaad toddobaad')}<i class="ph ph-caret-right flip"></i></button>
  ${$('locB')?`<button type="button" class="fhr-lk" id="fqaLoc"><i class="ph ph-map-pin"></i>${X('Exact times for where you are','أوقات دقيقة لمكانك','Yeroo sirrii bakka jirtuuf','Waqtiyo sax ah meesha aad joogto')}<i class="ph ph-caret-right flip"></i></button>`:''}</div>`;
 if(re&&$('fqaSS')){const sh=$('sh'),y=sh.scrollTop;sh.innerHTML=html;sh.scrollTop=y}else openSheet(html);
 popK=null;
 $$('#sh [data-fp]').forEach(b=>b.onclick=()=>markOn(rows().find(x=>x.k===b.dataset.fp)));
 $$('#sh [data-fch]').forEach(b=>b.onclick=()=>{closeSheet();setTimeout(()=>salSheet(b.dataset.fch),280)});
 const wk=$('fqaWk');if(wk)wk.onclick=()=>{closeSheet();setTimeout(()=>{if(window.fqSalHist)fqSalHist()},280)};
 const lc=$('fqaLoc');if(lc)lc.onclick=()=>{closeSheet();setTimeout(()=>{const l=$('locB');if(l)l.click()},280)};
 $$('#sh [data-mn]').forEach(b=>b.onclick=()=>{vib(6);MO+=+b.dataset.mn;sheet(true)});
 $$('#sh [data-dy]').forEach(b=>b.onclick=()=>{vib(6);daySheet(b.dataset.dy)});
 if(re&&typeof bindX==='function')bindX()}
function hookHub(){if(window.FQHUB&&!FQHUB._a){FQHUB.sheet=sheet;FQHUB._a=1}}
hookHub();setTimeout(hookHub,600);setTimeout(hookHub,2500);
/* the "Today's salah" shortcut on the daily checklist and the old strip also land here */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#fhSalO,#cmSalO');if(b&&b.id==='fhSalO'){hookHub()}},true);

/* ---------- schedule: finished rows celebrate quietly ---------- */
let prevDone=null,prevCount=-1;
const key=r=>(r.querySelector('.dp-t b')||r).textContent.trim()+'|'+((r.querySelector('.dp-t em')||{}).textContent||'');
function schedule(){const box=$('dayP');if(!box)return;
 const rs=[...box.querySelectorAll('.dp-r')],now=new Set(rs.filter(r=>r.classList.contains('dn')).map(key));
 if(prevDone){const fresh=rs.filter(r=>r.classList.contains('dn')&&!prevDone.has(key(r)));
  if(fresh.length&&Date.now()-Math.floor(tap/10)<2500){fresh.forEach(r=>r.classList.add('fqa-new'));const bar=box.querySelector('.dp-bar');if(bar)bar.classList.add('fqa-bump');
   const nxt=rs.find(r=>!r.classList.contains('dn')&&!r.classList.contains('lay')),hd=box.querySelector('.dp-hd small');
   if(nxt&&hd){const t=(nxt.querySelector('.dp-t b')||{}).textContent||'';hd.classList.remove('fqa-fl');void hd.offsetWidth;hd.dataset.nx=X('Next: ','التالي: ','Itti aanu: ','Xigta: ')+t.slice(0,28);hd.classList.add('fqa-fl')}
   setTimeout(()=>{rs.forEach(r=>r.classList.remove('fqa-new'));const b=box.querySelector('.dp-bar');if(b)b.classList.remove('fqa-bump')},1600)}}
 prevDone=now}
const mo=new MutationObserver(()=>{if(schedule._l)return;schedule._l=1;requestAnimationFrame(()=>{schedule._l=0;try{schedule()}catch(e){}})});
function attach(){const box=$('dayP');if(box&&!box._a){box._a=1;mo.observe(box,{childList:true,subtree:true});schedule()}}
function ciRe(){const b=document.querySelector('#ci .cis[data-go="home"]');if(b&&!b._fa){b._fa=1;b.removeAttribute('onclick');b.onclick=e=>{e.preventDefault();e.stopPropagation();sheet()}}}
setInterval(()=>{attach();ciRe()},1000);attach();
window.FQALIVE={react,finale,sheet,scene};
})();
