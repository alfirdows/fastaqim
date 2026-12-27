/* Fastaqim calm Home + "Everything" hub (2 Dec 2026)  (c) Fastaqim, all rights reserved.
   - Salah no longer fills Home: one slim, tappable line under the greeting (next salah, 5 dots, one-tap "Prayed").
     Tapping it opens "Today's salah": every salah marks with ONE tap (on time / later in its time / made up is chosen
     from the clock), Undo in the toast, "Change" opens the full choice. Location and "Salah this week" live there too.
   - Header is calm: logo, Today's cup, notifications and one menu (night mode, language, report a problem, settings).
   - "Everything" grid: planner, calendar, to-do, habits, Qur'an, adhkar, tasbih, nasheeds, money, water, qibla, all tools.
   Uses the page's globals: S, SAL, $, $$, T, L, LI, AR, f12, dkey, NOW, at, salSheet, fqSalMark, openSheet, closeSheet, XB,
   go, openTool, tSub, toast, undoToast, vib, R. No images of beings, no music. */
(function(){'use strict';
if(typeof S!=='object'||window.FQHUB)return;
const X=(en,ar,om,so)=>L==='ar'?ar:(LI===0&&om)?om:(LI===1&&so)?so:(LI>=0&&typeof DICT==='object'&&DICT[en])?DICT[en][LI]:en;
document.documentElement.classList.add('fh-calm');
const mm=t=>{const[h,m]=t.split(':').map(Number);return h*60+m};
const nowM=()=>{const n=NOW();return n.getHours()*60+n.getMinutes()};
const sName=s=>T(s[1],s[2]);
/* state of each salah today */
function sal(){const dk=dkey(NOW()),day=S.salah[dk]||{},n=nowM();
 return SAL.map((s,i)=>{const st=mm(s[3]),en=i<4?mm(SAL[i+1][3]):24*60;return{s,i,k:s[0],v:day[s[0]]||'',due:st<=n,inT:st<=n&&n<en,half:n-st>(en-st)/2}})}
function auto(x){return 'on'} /* assume the best: one tap = prayed in its time; Change picks later / made up / excused */
const LAB={on:['On time','في وقتها','Yeroo isaatti','Waqtigeedii'],mid:['Later in its time','متأخرة في وقتها','Yeroo isaa keessatti booda','Waqtigeedii dabadiis'],late:['Made up','قضاء','Booda kan baafame','La gudday'],exc:['Excused','بعذر','Sababaan','Cudur daar']};
const lab=v=>v&&LAB[v]?X(...LAB[v]):'';
function mark(x){const dk=dkey(NOW()),v=auto(x),pv=x.v;
 if(typeof window.fqSalMark==='function')fqSalMark(dk,x.k,v);else{S.salah[dk]=S.salah[dk]||{};S.salah[dk][x.k]=v;save()}
 vib([14,30,14]);draw();if($('fhSS'))sheet(true);
 if(typeof undoToast==='function')setTimeout(()=>undoToast(sName(x.s)+' · '+lab(v),()=>{if(window.fqSalMark)fqSalMark(dk,x.k,pv);draw();if($('fhSS'))sheet(true)}),60)}
/* ---- the slim line under the greeting ---- */
function left(ms){const h=Math.floor(ms/36e5),m=Math.max(1,Math.ceil(ms/6e4)%60||(h?0:1));return h?X(h+' h '+m+' min',AR(h)+' س '+AR(m)+' د',h+' sa '+m+' daq',h+' s '+m+' daq'):X(m+' min',AR(m)+' د',m+' daq',m+' daq')}
function draw(){const g=$('greet');if(!g)return;let b=$('fhSal');
 if(!b){b=document.createElement('div');b.id='fhSal';b.className='fhs'}
 if(g.nextElementSibling!==b)g.insertAdjacentElement('afterend',b);
 const L5=sal(),dueX=L5.filter(x=>x.due&&!x.v).pop(),n=NOW();
 let nx=L5.find(x=>!x.due),nt;if(nx)nt=at(nx.s[3],n);else{nx=L5[0];nt=at(SAL[0][3],n);nt.setDate(nt.getDate()+1)}
 const dots=L5.map(x=>`<i class="fhs-d ${x.v?(x.v==='exc'?'ex':x.v==='late'?'lt':'ok'):x.due?'due':''}"></i>`).join('');
 b.classList.toggle('due',!!dueX);b.innerHTML=`<button type="button" class="fhs-m" id="fhSalO" aria-label="${X("Today's salah",'صلوات اليوم','Salaata harʼaa','Salaadaha maanta')}"><span class="fhs-n" aria-hidden="true"><i class="ph ph-check-circle"></i>${AR(L5.filter(x=>x.v).length)}/${AR(5)}</span>
  <span class="fhs-t">${dueX?`<b>${(dueX.inT?X("It's "+sName(dueX.s)+' time','حان وقت '+sName(dueX.s),'Yeroo '+sName(dueX.s)+' ti','Waa waqtigii '+sName(dueX.s)):X(sName(dueX.s)+' not marked yet','لم تُسجَّل '+sName(dueX.s)+' بعد',sName(dueX.s)+' hin galmoofne','Weli lama calaamadin '+sName(dueX.s)))}</b>`:`<span>${X('Next','التالية','Itti aanu','Xigta')}</span> <b>${sName(nx.s)} ${f12(nx.s[3])}</b> <span class="fhs-l">· ${left(nt-n)}</span>`}</span><i class="ph ph-caret-right fhs-c flip" aria-hidden="true"></i></button>
  ${dueX?`<button type="button" class="fhs-p" id="fhSalP"><i class="ph-bold ph-check"></i>${X('Prayed','صلّيت','Salaateera','Waan tukaday')}</button>`:''}`;
 $('fhSalO').onclick=()=>sheet();const p=$('fhSalP');if(p)p.onclick=()=>mark(dueX)}
/* ---- Today's salah sheet: one tap each ---- */
function sheet(re){const L5=sal(),loc=$('locB');
 const html=`<div class="hd sub"><span style="width:44px"></span><h1>${X("Today's salah",'صلوات اليوم','Salaata harʼaa','Salaadaha maanta')}</h1>${XB}</div><div id="fhSS">
  ${L5.map(x=>`<div class="fhr ${x.v?'done':x.due?'due':'soon'}"><span class="fhr-ic"><i class="ph ${x.s[4]}"></i></span><span class="fhr-t"><b>${sName(x.s)}</b><small>${f12(x.s[3])}${x.v?' · '+lab(x.v):''}</small></span>
   ${x.v?`<button type="button" class="fhr-ch" data-fch="${x.k}">${X('Change','تغيير','Jijjiiri','Beddel')}</button><span class="fhr-ok"><i class="ph-bold ph-check"></i></span>`
   :x.due?`<button type="button" class="fhr-p" data-fp="${x.k}"><i class="ph-bold ph-check"></i>${X('Prayed','صلّيت','Salaateera','Waan tukaday')}</button>`
   :`<span class="fhr-soon">${X('Not yet','لم يحن','Ammaaf miti','Weli')}</span>`}</div>`).join('')}
  <p class="fhr-n">${X('One tap marks it as prayed in its time. Tap Change for later in its time, made up or excused.','ضغطة واحدة تسجّلها في وقتها. اضغط تغيير لـ: متأخرة في وقتها، قضاء، أو بعذر.','Tuqaan tokko yeroo isaatti akka salaatame galmeessa. Booda, kan baafame ykn sababaan taanaan Jijjiiri tuqi.','Hal taabasho ayaa u calaamadeysa in waqtigeedii la tukaday. Taabo Beddel haddii ay dib u dhacday, la gudday ama cudur daar jiro.')}</p>
  <button type="button" class="fhr-lk" id="fhWk"><i class="ph ph-calendar-check"></i>${X('Salah this week','صلوات الأسبوع','Salaata torbee kanaa','Salaadaha toddobaadkan')}<i class="ph ph-caret-right flip"></i></button>
  ${loc?`<button type="button" class="fhr-lk" id="fhLoc"><i class="ph ph-map-pin"></i>${X('Exact times for where you are','أوقات دقيقة لمكانك','Yeroo sirrii bakka jirtuuf','Waqtiyo sax ah meesha aad joogto')}<i class="ph ph-caret-right flip"></i></button>`:''}</div>`;
 if(re&&$('fhSS')){const sh=$('sh');sh.innerHTML=html}else openSheet(html);
 const sh=$('sh');const xb=sh.querySelector('.hd .x,[data-x],.xb');
 $$('#sh [data-fp]').forEach(b=>b.onclick=()=>mark(sal().find(x=>x.k===b.dataset.fp)));
 $$('#sh [data-fch]').forEach(b=>b.onclick=()=>{closeSheet();setTimeout(()=>salSheet(b.dataset.fch),280)});
 const wk=$('fhWk');if(wk)wk.onclick=()=>{closeSheet();setTimeout(()=>{if(window.fqSalHist)fqSalHist()},280)};
 const lc=$('fhLoc');if(lc)lc.onclick=()=>{closeSheet();setTimeout(()=>{const l=$('locB');if(l)l.click()},280)};
 if(re&&typeof bindX==='function')bindX()}
/* ---- calm header: one menu ---- */
function header(){const fh=document.querySelector('#s-home .fh');if(!fh||fh.querySelector('#fhMenu'))return;
 const b=document.createElement('button');b.type='button';b.className='ib fh-mn';b.id='fhMenu';b.setAttribute('aria-label',X('Menu','القائمة','Baafata','Liiska'));b.innerHTML='<i class="ph ph-dots-three-outline"></i>';
 fh.appendChild(b);b.onclick=menu}
function menu(){const nb=document.querySelector('#s-home .fh .fqn-btn'),dark=nb&&nb.getAttribute('aria-pressed')==='true',lg=$('hLang');
 const row=(id,ic,t,em)=>`<button type="button" class="fhm-r" id="${id}"><span class="fhm-i"><i class="ph ${ic}"></i></span><span>${t}</span>${em?`<em>${em}</em>`:''}<i class="ph ph-caret-right flip fhm-c"></i></button>`;
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${X('Menu','القائمة','Baafata','Liiska')}</h1>${XB}</div><div class="fhm">
  ${nb?row('fhmN',dark?'ph-sun':'ph-circle-half',dark?X('Day mode','الوضع النهاري','Haala guyyaa','Habka maalinta'):X('Night mode','الوضع الليلي','Haala halkanii','Habka habeenka'),''):''}
  ${lg?row('fhmL','ph-globe-simple',X('Language','اللغة','Afaan','Luqadda'),lg.textContent.trim()):''}
  ${row('fhmS','ph-gear-six',X('Settings','الإعدادات','Qindaaʼina','Dejinta'),'')}
  ${document.querySelector('.fqp-rp')?row('fhmR','ph-flag',X('Report a problem','الإبلاغ عن مشكلة','Rakkoo gabaasi','Soo sheeg dhibaato'),''):''}</div>`);
 const after=f=>()=>{closeSheet();setTimeout(f,260)};
 if($('fhmN'))$('fhmN').onclick=after(()=>nb.click());
 if($('fhmL'))$('fhmL').onclick=after(()=>lg.click());
 $('fhmS').onclick=after(()=>{go('more');setTimeout(()=>{const s=[...document.querySelectorAll('#s-more button,#s-more a')].find(e=>/^(Settings|الإعدادات|Qindaa|Dejin)/.test(e.textContent.trim()));if(s)s.click()},120)});
 if($('fhmR'))$('fhmR').onclick=after(()=>{const r=document.querySelector('.fqp-rp');if(r)r.click()})}
/* ---- Everything in one place ---- */
const HUB=[
 ['coach','ph-signpost',['Coach','المدرّب','Gorsaa','Tababbare'],()=>{if(window.FQPL)FQPL.hub();else if(window.FQCO)FQCO.open()}],
 ['plan','ph-calendar-check',['My week','أسبوعي','Torbee koo','Toddobaadkayga'],()=>{if(window.FQWK&&FQWK.weekSheet)FQWK.weekSheet();else go('cal')}],
 ['cal','ph-calendar-dots',['Calendar','التقويم','Kaalaandara','Jadwalka'],()=>go('cal')],
 ['todo','ph-list-checks',['To-do','المهام','Hojii','Hawlaha'],()=>go('todo')],
 ['habits','ph-chart-line-up',['Habits','العادات','Amaloota','Caadooyinka'],()=>openTool('habits')],
 ['quran','ph-book-open-text',["Qur'an",'القرآن',"Qur'aana","Qur'aanka"],()=>go('quran')],
 ['dhikr','ph-sun-horizon',['Adhkar','الأذكار','Azkaara','Adkaarta'],()=>go('dhikr')],
 ['tasbih','ph-circles-three',['Tasbih','التسبيح','Tasbiiha','Tasbiixda'],()=>{go('dhikr',false);setTimeout(()=>{if(typeof window.tasbihPlus==='function')tasbihPlus(null);else{const b=$('tsbBtn');if(b)b.click()}},80)}],
 ['nasheeds','ph-microphone-stage',['Nasheeds','الأناشيد','Nashiidaa','Nashiidooyinka'],()=>openTool('nasheeds')],
 ['money','ph-wallet',['Money','المال','Maallaqa','Lacagta'],()=>openTool('money')],
 ['water','ph-drop',['Water','الماء','Bishaan','Biyaha'],()=>openTool('water')],
 ['qibla','ph-compass',['Qibla','القبلة','Qiblaa','Qiblada'],()=>go('qibla')],
 ['guide','ph-book-bookmark',['Guide','الدليل','Qajeelfama','Hagaha'],()=>{if(window.FQGD)FQGD.open()}],
 ['learn','ph-graduation-cap',['Learn','تعلّم','Baradhu','Baro'],()=>{if(window.FQLRN)FQLRN.open()}],
 ['all','ph-squares-four',['All tools','كل الأدوات','Meeshaalee hunda','Dhammaan qalabka'],()=>go('tools')]];
/* the 12 tiles: 7 fixed, then the tools pinned on the Tools page (up to 3), filled up to 11, then All tools */
function tiles(){const core=['coach','plan','cal','todo','quran','dhikr','tasbih','qibla'].map(id=>HUB.find(x=>x[0]===id));
 const extra=[];const add=id=>{if(extra.length>=3||extra.some(x=>x[0]===id))return;const fixed=HUB.find(x=>x[0]===id);
  if(fixed){extra.push(fixed);return}try{const t=toolOf(id);if(t)extra.push([id,null,[tName(t)],()=>openTool(id),t.ic])}catch(e){}};
 add('nasheeds');(S.pins||[]).forEach(add);['guide','learn','nasheeds','habits','money','water'].forEach(add);
 return [...core,...extra,HUB.find(x=>x[0]==='all')]}
function hub(){const home=$('s-home');if(!home)return;let h=$('fhHub');
 if(!h){h=document.createElement('section');h.id='fhHub';h.className='fhh'}
 const ci=$('ci');const anchor=ci||$('pins');if(anchor&&anchor.nextElementSibling!==h)anchor.insertAdjacentElement('afterend',h);
 const TL=tiles(); h.innerHTML=`<div class="fhh-h"><b>${X('Everything in one place','كل شيء في مكان واحد','Wanti hundi bakka tokkotti','Wax walba hal meel')}</b></div>
  <div class="fhh-g">${TL.map(([id,ic,n,f,tic])=>`<button type="button" class="fhh-t" data-hub="${id}"><span class="fhh-i">${ic?`<i class="ph ${ic}"></i>`:TI(tic,24)}</span><b>${esc(n.length>1?X(...n):n[0])}</b></button>`).join('')}</div>`;
 const mh=$('fqmH');if(mh&&h.nextElementSibling!==mh)h.insertAdjacentElement('afterend',mh); /* Ramadan countdown: after the essentials */
 $$('#fhHub [data-hub]').forEach(b=>b.onclick=()=>{vib(6);const it=TL.find(x=>x[0]===b.dataset.hub);if(it)it[3]()})}
/* "5 salah" row in the checklist opens Today's salah */
function ciFix(){const b=document.querySelector('#ci .cis[data-go="home"]');if(b&&!b._fh){b._fh=1;b.removeAttribute('onclick');b.onclick=e=>{e.preventDefault();e.stopPropagation();sheet()}}}
function all(){try{header()}catch(e){console.error(e)}try{draw()}catch(e){console.error(e)}try{hub()}catch(e){console.error(e)}try{ciFix()}catch(e){}}
if(R&&R.home){const _h=R.home;R.home=function(){const r=_h.apply(this,arguments);all();return r}}
if(typeof window.renderCI==='function'){const _c=window.renderCI;window.renderCI=renderCI=function(){const r=_c.apply(this,arguments);try{ciFix()}catch(e){}return r}}
if(typeof window.renderSalah==='function'){const _s=window.renderSalah;window.renderSalah=renderSalah=function(){const r=_s.apply(this,arguments);try{draw()}catch(e){}return r}}
setInterval(()=>{const h=$('s-home');if(h&&h.classList.contains('on')&&document.visibilityState==='visible')try{draw()}catch(e){}},30000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')try{draw()}catch(e){}});
all();
window.FQHUB={sheet,draw,hub};
/* 27 Dec: Guide and Learn are always reachable from All tools, whatever is pinned to Home */
(function(){const L2=(en,ar)=>(typeof L!=='undefined'&&L==='ar')?ar:en;
 function mount(){const g=document.getElementById('tlg');if(!g||g.querySelector('#fhTl'))return;
  g.insertAdjacentHTML('afterbegin',`<h3 class="tgh">${L2('Learn','تعلّم')}</h3><div class="tgrid" id="fhTl"><div class="tile"><button class="tmain" data-fhtl="guide"><span class="tic"><i class="ph ph-book-bookmark" style="font-size:22px"></i></span><span class="ttx"><b>${L2('Muslim guide','الدليل')}</b><small>${L2('Prayer, wudu, ghusl, tayammum','الصلاة والوضوء والغسل والتيمم')}</small></span></button></div><div class="tile"><button class="tmain" data-fhtl="learn"><span class="tic"><i class="ph ph-graduation-cap" style="font-size:22px"></i></span><span class="ttx"><b>${L2('Learn','تعلّم')}</b><small>${L2('Names, prophets, his family','الأسماء والأنبياء وآل بيته')}</small></span></button></div></div>`);
  g.querySelectorAll('[data-fhtl]').forEach(b=>b.onclick=()=>{try{(b.dataset.fhtl==='guide'?window.FQGD:window.FQLRN).open()}catch(e){}})}
 if(typeof R!=='undefined'&&R.tools&&!R.tools._fh){const o=R.tools;R.tools=function(){const r=o.apply(this,arguments);try{mount()}catch(e){}return r};R.tools._fh=1}})();
})();
