/* Fastaqim "One thing" look (29 Dec 2026)  (c) Fastaqim, all rights reserved.
   PREVIEW ONLY: not copied to the main page by tools/golive.py. Turn on with  ?look=one  (kept on this phone), off with  ?look=old.
   Home shows only what is happening now, as one big card with one big button. Mark it and the next thing slides in.
   - day strip: the five prayers across the day (tap to open Today's salah and the tracker)
   - NOW card: the due salah (I prayed) or the next thing in the schedule (Done / Open steps)
   - "Then": the one after
   - "Your day": a sheet with Now / Then / Later, no tick boxes; finished things fold away
   Uses the page's globals and FQWK (dayModel, nextOf, bindPlan). No images of beings, no music, no pills, nothing about Excused. */
(function(){'use strict';
if(typeof S!=='object'||window.FQONE)return;
const q=new URLSearchParams(location.search).get('look');
try{if(q==='one')localStorage.setItem('fq.look','one');else if(q==='old')localStorage.removeItem('fq.look')}catch(e){}
const ON=(()=>{try{return localStorage.getItem('fq.look')==='one'}catch(e){return false}})();
window.FQONE={on:ON};
if(!ON)return;
document.documentElement.classList.add('fq-one');
const X=(en,ar,om,so)=>L==='ar'?(ar||en):(LI===0&&om)?om:(LI===1&&so)?so:(LI>=0&&typeof DICT==='object'&&DICT[en])?DICT[en][LI]:en;
const E=s=>typeof esc==='function'?esc(s):String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const IC=(n,s)=>`<i class="ph ph-${n}"${s?` style="font-size:${s}px"`:''} aria-hidden="true"></i>`;
const mm=t=>{const[h,m]=t.split(':').map(Number);return h*60+m};
const nowM=()=>{const n=NOW();return n.getHours()*60+n.getMinutes()};
const tdy=()=>dkey(NOW());
const sName=s=>T(s[1],s[2]);
const DONE=v=>v==='on'||v==='mid'||v==='late'||v==='exc';
const tm=m=>f12(String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0'));
const dur=min=>{min=Math.max(1,Math.round(min));const h=Math.floor(min/60),m=min%60;
 return L==='ar'?(h?AR(h)+' س'+(m?' و'+AR(m)+' د':''):AR(m)+' د'):h?X(h+' h'+(m?' '+m+' min':''),'',h+' sa'+(m?' '+m+' daq':''),h+' s'+(m?' '+m+' daq':'')):X(m+' min','',m+' daq',m+' daq')};
const vibe=p=>{try{vib(p)}catch(e){}};

/* ---------- the five prayers across the day ---------- */
function salRows(){const dk=tdy(),day=(S.salah||{})[dk]||{},n=nowM();
 return SAL.map((s,i)=>{const st=mm(s[3]),en=i<4?mm(SAL[i+1][3]):Math.max(st+120,1440),v=day[s[0]]||'';return{s,i,k:s[0],st,en,v,due:st<=n,inT:st<=n&&n<en}})}
function strip(R5){const n=nowM(),cur=R5.filter(x=>x.due&&!x.v).pop();
 const w=R5.map((x,i)=>Math.max(44,(i<4?R5[i+1].st:x.st+120)-x.st));
 return `<button type="button" class="fqo-st" id="fqoSt" aria-label="${X("Today's salah",'صلوات اليوم','Salaata harʼaa','Salaadaha maanta')}">${R5.map((x,i)=>`<span class="fqo-sb ${x.v?'ok':x===cur?'cur':x.due?'late':''}" style="flex:${w[i]} 1 0;min-width:60px">${E(sName(x.s))}</span>`).join('')}</button>
  <p class="fqo-cap">${X('The day from Fajr to Isha. Tap to see your salah.','اليوم من الفجر إلى العشاء. اضغط لترى صلاتك.','Guyyaa Fajrii hanga Ishaa. Salaata kee ilaaluuf tuqi.','Maalinta Fajarka ilaa Cishaha. Taabo si aad u aragto salaadaada.')}</p>`}

/* ---------- what is happening now ---------- */
/* things still to do, in the order you would do them: what is ahead first, then what is behind you */
function todoOrder(m,nm){const all=[].concat(...m.ps.map(p=>p.rows)).filter(r=>!r.lay&&!r.done).concat((m.any||[]).filter(r=>!r.done));
 const t=r=>r.a==null?1e9:r.a,ahead=all.filter(r=>r.a==null||r.a>=nm).sort((a,b)=>t(a)-t(b)),behind=all.filter(r=>r.a!=null&&r.a<nm&&r.kind!=='sal').sort((a,b)=>t(a)-t(b));
 return ahead.concat(behind)}
/* what to do now: a timed thing happening now, then a checklist item that has opened (the latest one), then what is coming up */
function pickNow(m,ord,nm){const dh=(m.ps[1]&&m.ps[1].at)!=null?m.ps[1].at:720,nonSal=ord.filter(r=>r.kind!=='sal');
 const exp=r=>r.kind==='ci'&&(r.key==='morning'||r.key==='duha')&&nm>=dh;
 const happening=nonSal.find(r=>r.kind!=='ci'&&r.b&&r.a<=nm&&nm<r.b);if(happening)return happening;
 const opened=nonSal.filter(r=>r.kind==='ci'&&r.a!=null&&r.a<=nm&&!exp(r)).sort((a,b)=>b.a-a.a)[0];if(opened)return opened;
 const soon=nonSal.filter(r=>r.a!=null&&r.a>nm).sort((a,b)=>a.a-b.a)[0];if(soon)return soon;
 return nonSal.find(r=>r.any)||nonSal.find(r=>!exp(r))||null}
const tickAttr=r=>r.kind==='ci'?`data-dci="${r.key}"`:r.kind==='task'?`data-dtk="${r.id}"`:r.kind==='blk'?(r.st?`data-dsb="${E(r.sid)}"`:`data-dbt="${E(r.sid)}"`):'';
function model(){let m=null,n=null;try{m=FQWK.dayModel();n=FQWK.nextOf(m)}catch(e){}return{m,n}}
function nowCard(R5){const {m,n}=model(),due=R5.filter(x=>x.due&&!x.v).pop();
 /* a due salah always comes first */
 if(due){const left=due.en-nowM();
  return {kind:'sal',html:`<div class="fqo-c" data-k="sal-${due.k}"><span class="fqo-l">${X('NOW','الآن','AMMA','HADDA')}</span><h2 class="fqo-t xl">${E(sName(due.s))}</h2>
   <p class="fqo-s">${left>0?X(dur(left)+' left in its time',(L==='ar'?'بقي '+dur(left)+' في وقتها':''),dur(left)+' yeroo isaa keessa hafe',dur(left)+' ayaa ka hadhay waqtigeeda'):X('Its time has passed','انتهى وقتها','Yeroon isaa darbeera','Waqtigeedii waa dhamaaday')}</p>
   <button type="button" class="fqo-b" id="fqoPray">${IC('check',24)}<span>${X('I prayed','صلّيت','Salaateera','Waan tukaday')}</span></button>
   <p class="fqo-ch">${X('Prayed late or made up?','صلّيتها متأخرة أو قضاءً؟','Boodaan salaatte moo qadaa?','Dib ma u tukatay mise la gudday?')} <button type="button" id="fqoCh" data-k="${due.k}">${X('Change','تغيير','Jijjiiri','Beddel')}</button></p></div>`,m,n}}
 const ord=m?todoOrder(m,nowM()):[];const r=m?pickNow(m,ord,nowM()):null;
 if(!r)return {kind:'end',html:`<div class="fqo-c end"><span class="fqo-l">${IC('check-circle',16)} ${X('ALL DONE','انتهى يومك','XUMURAMEERA','WAA LA DHAMEEYAY')}</span><h2 class="fqo-t">${X('Rest well.','ارتح جيدًا.','Gaariitti boqodhu.','Si fiican u naso.')}</h2><p class="fqo-s">${X('Tomorrow starts with Fajr.','يبدأ الغد بالفجر.','Boru Fajriin jalqaba.','Berri waxay ku bilaabmaysaa Fajarka.')}</p></div>`,m,n,ord};
 const nm0=nowM(),when=r.any?X('when you are free','عندما تتفرغ','yeroo bilisaa taatu','markaad firaaqo hesho'):r.kind==='ci'?X('on your checklist','في قائمتك','tarree kee irra','liiskaaga ku jira'):r.b&&r.a<=nm0&&nm0<r.b?X('until '+tm(r.b),'حتى '+tm(r.b),'hanga '+tm(r.b),'ilaa '+tm(r.b)):r.a>nm0?tm(r.a)+' · '+X('in '+dur(r.a-nm0),'','',''):tm(r.a);
 const steps=r.kind==='blk'&&r.st;
 return {kind:r.kind,html:`<div class="fqo-c" data-k="${r.kind}-${E(r.sid||r.id||r.key||'')}"><span class="fqo-l">${r.a!=null&&r.a>nowM()&&!r.any&&r.kind!=='ci'?X('NEXT','التالي','ITTI AANU','XIGTA'):X('NOW','الآن','AMMA','HADDA')}</span><h2 class="fqo-t" dir="auto">${E(r.t)}</h2><p class="fqo-s">${E(when)}</p>
  ${steps?`<button type="button" class="fqo-b" ${tickAttr(r)}>${IC('list-checks',24)}<span>${X('Open the steps','افتح الخطوات','Tarkaanfii bani','Fur tallaabooyinka')}</span></button>`
   :`<button type="button" class="fqo-b" ${tickAttr(r)}>${IC('check',24)}<span>${X('Done','تم','Xumurameera','Waa dhammaaday')}</span></button>`}
  </div>`,m,n,ord,row:r}}

function thenLine(R5,card){if(!card.ord)return '';const cands=[];
 R5.filter(x=>!x.due).forEach(x=>cands.push({a:x.st,t:sName(x.s)}));
 card.ord.filter(r=>r!==card.row&&r.kind!=='sal'&&r.a!=null&&r.a>=nowM()).forEach(r=>cands.push({a:r.a,t:r.t}));
 cands.sort((x,y)=>x.a-y.a);const t=cands[0];if(!t)return '';
 return `<p class="fqo-th">${X('Then','ثم','Itti aansee','Kadib')} · <b dir="auto">${E(t.t)}</b> ${tm(t.a)}</p>`}

/* ---------- Home ---------- */
let host=null,lastSig='';
function draw(anim){const h=$('s-home'),g=$('greet');if(!h||!g)return;
 if(!host||!host.isConnected){host=document.createElement('section');host.id='fqOne';g.insertAdjacentElement('afterend',host)}
 const R5=salRows(),card=nowCard(R5);
 host.innerHTML=`${strip(R5)}<div class="fqo-stack${anim?' '+anim:''}">${card.html}</div>${thenLine(R5,card)}
  <button type="button" class="fqo-day" id="fqoDay">${IC('calendar-check',20)}<span>${X('Your whole day','يومك كاملًا','Guyyaa kee guutuu','Maalintaada oo dhan')}</span>${IC(L==='ar'?'caret-left':'caret-right',16)}</button>`;
 $('fqoSt').onclick=()=>{vibe(6);if(window.FQHUB&&FQHUB.sheet)FQHUB.sheet()};
 $('fqoDay').onclick=()=>{vibe(6);daySheet()};
 const p=$('fqoPray');if(p)p.onclick=()=>{const due=R5.filter(x=>x.due&&!x.v).pop();if(!due)return;pray(due)};
 const ch=$('fqoCh');if(ch)ch.onclick=()=>{vibe(6);if(typeof salSheet==='function')salSheet(ch.dataset.k)};
 if(window.FQWK&&FQWK.bindPlan)FQWK.bindPlan('#fqOne',()=>{setTimeout(()=>draw('in'),30)});
 lastSig=sig()}
function pray(x){const dk=tdy(),pv=x.v;
 if(typeof window.fqSalMark==='function')fqSalMark(dk,x.k,'on');else{S.salah[dk]=S.salah[dk]||{};S.salah[dk][x.k]='on';save()}
 vibe([14,30,14]);const c=document.querySelector('#fqOne .fqo-c');if(c)c.classList.add('out');
 setTimeout(()=>{draw('in');if(typeof undoToast==='function')undoToast(sName(x.s)+' · '+X('On time','في وقتها','Yeroo isaatti','Waqtigeedii'),()=>{if(window.fqSalMark)fqSalMark(dk,x.k,pv);draw('in')})},320)}
function sig(){const dk=tdy(),sa=JSON.stringify((S.salah||{})[dk]||{}),n=nowM();let k='';try{const{n:nn}=model();k=nn&&nn.first?(nn.first.kind+nn.first.t+(nn.first.done?1:0)):''}catch(e){}return sa+'|'+k+'|'+Math.floor(n/5)+'|'+dk}
setInterval(()=>{try{const h=$('s-home');if(h&&h.classList.contains('on')&&!document.querySelector('#sh.on')&&sig()!==lastSig)draw('in')}catch(e){}},1200);

/* ---------- Your day (sheet) ---------- */
function daySheet(){const {m,n}=model();if(!m)return;const nm=m.nm;
 const all=[].concat(...m.ps.map(p=>p.rows)).filter(r=>!r.lay).concat(m.any||[]);
 const done=all.filter(r=>r.done),ord=todoOrder(m,nm),dueS=salRows().filter(x=>x.due&&!x.v).pop(),dueRow=dueS&&ord.find(r=>r.kind==='sal'&&r.sk===dueS.k),pickN=dueRow||pickNow(m,ord,nm)||ord[0],rest=ord.filter(r=>r!==pickN),behind=rest.filter(r=>r.a!=null&&r.a<nm),todo=pickN?[pickN].concat(rest.filter(r=>!behind.includes(r))):[];
 const R5=salRows(),dueSal=R5.filter(x=>x.due&&!x.v).pop();
 const open=r=>r.kind==='blk'?`data-dbk="${E(r.sid)}"`:r.kind==='task'?`data-dts="${r.id}"`:r.kind==='sal'?`data-dsl="${r.sk}"`:`data-dco="${r.key}"`;
 const row=(r,cls)=>`<button type="button" class="fqo-r ${cls||''}" ${open(r)}><span class="fqo-rt">${r.any||r.a==null?X('any time','أي وقت','yeroo kamiyyuu','wakhti kasta'):tm(r.a)}</span><b dir="auto">${E(r.t)}</b>${r.kind==='blk'&&r.st?`<small>${r.sd}/${r.st}</small>`:''}</button>`;
 const first=todo[0],then=todo.slice(1,3),later=todo.slice(3);
 const nowZ=first?`<div class="fqo-z"><span class="fqo-zl now">${X('NOW','الآن','AMMA','HADDA')}</span><div class="fqo-zn"><div><b dir="auto">${E(first.t)}</b><small>${first.any?X('any time','أي وقت','yeroo kamiyyuu','wakhti kasta'):tm(first.a)}</small></div>${first.kind==='sal'?`<button type="button" class="fqo-b sm" ${open(first)}>${IC('check',20)}<span>${X('Mark','سجّل','Mallatteessi','Calaamadee')}</span></button>`:`<button type="button" class="fqo-b sm" ${tickAttr(first)}>${IC('check',20)}<span>${X('Done','تم','Xumurameera','Waa dhammaaday')}</span></button>`}</div></div>`:`<p class="fqo-s" style="padding:14px 2px">${X('Everything for today is done.','انتهى كل شيء لليوم.','Hundi har\u2019a xumurameera.','Wax walba maanta waa la dhammeeyay.')}</p>`;
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${X('Your day','يومك','Guyyaa kee','Maalintaada')}</h1>${XB}</div><div id="fqoD">
  <p class="fqo-sum">${L==='ar'?'تم '+AR(done.length)+' من '+AR(all.length):X(done.length+' of '+all.length+' done',' ',done.length+' / '+all.length,done.length+' / '+all.length)}</p>
  ${nowZ}
  ${then.length?`<div class="fqo-z"><span class="fqo-zl">${X('THEN','ثم','KADIIB','KADIB')}</span>${then.map(r=>row(r)).join('')}</div>`:''}
  ${later.length?`<div class="fqo-z"><span class="fqo-zl">${X('LATER TODAY','لاحقًا اليوم','HAR\u2019A BOODA','MAANTA DAMBE')}</span>${later.map(r=>row(r)).join('')}</div>`:''}
  ${behind.length?`<div class="fqo-z"><span class="fqo-zl">${X('EARLIER TODAY','في وقت سابق اليوم','HAR\u2019A DURBEE','MAANTA HORE')}</span>${behind.map(r=>row(r)).join('')}</div>`:''}
  ${done.length?`<button type="button" class="fqo-fold" id="fqoFold" aria-expanded="false">${X('Done today','تم اليوم','Har\u2019a xumurame','Maanta waa la dhammeeyay')} · ${L==='ar'?AR(done.length):done.length} ${IC('caret-down',14)}</button><div class="fqo-z fqo-dn" id="fqoDn" hidden>${done.map(r=>row(r,'dn')).join('')}</div>`:''}
  <button type="button" class="fhr-lk" id="fqoWk"><i class="ph ph-calendar-check"></i>${X('My week','أسبوعي','Torbee koo','Toddobaadkayga')}<i class="ph ph-caret-right flip"></i></button></div>`);
 const f=$('fqoFold');if(f)f.onclick=()=>{const d=$('fqoDn'),o=d.hidden;d.hidden=!o;f.setAttribute('aria-expanded',o)};
 const wk=$('fqoWk');if(wk)wk.onclick=()=>{closeSheet();setTimeout(()=>{if(window.FQWK&&FQWK.weekSheet)FQWK.weekSheet()},280)};
 if(window.FQWK&&FQWK.bindPlan)FQWK.bindPlan('#fqoD',()=>{try{closeSheet()}catch(e){}setTimeout(()=>{draw('in')},330)});
 if(typeof bindX==='function')bindX()}
setTimeout(()=>draw(),400);setTimeout(()=>draw(),1800);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')try{draw()}catch(e){}});
document.addEventListener('click',e=>{const h=e.target.closest&&e.target.closest('#cmPin .cmn-h');if(!h||e.target.closest('.cmn-lk'))return;const s=h.closest('#cmPin');s.classList.toggle('fqo-open')});
/* the salah's own response sits in the page, right under the greeting, instead of floating */
new MutationObserver(ms=>{ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.classList&&n.classList.contains('fqa-card')){const h=document.getElementById('s-home'),o=document.getElementById('fqOne');if(h&&o&&h.classList.contains('on')||h&&o&&h.offsetHeight>0){o.before(n);n.classList.add('fqo-in');let tr=0;const iv=setInterval(()=>{const ub=document.querySelector('#utoast button');if(++tr>12||!n.isConnected||n.querySelector('.fqo-un')){clearInterval(iv);return}if(!ub)return;clearInterval(iv);const b=document.createElement('button');b.type='button';b.className='fqo-un';b.textContent=ub.textContent||'Undo';b.onclick=()=>{ub.click();try{n.remove()}catch(e){}};n.appendChild(b)},100)}}}))}).observe(document.body,{childList:true});
const tq=document.getElementById('toast');if(tq)new MutationObserver(()=>tq.classList.toggle('fqo-q',/^\s*\+1/.test(tq.textContent))).observe(tq,{childList:true,characterData:true,subtree:true});
window.FQONE={on:true,draw,daySheet};
})();
