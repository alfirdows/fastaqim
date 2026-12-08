/* Fastaqim mushaf reader (Dec 2026)  (c) Fastaqim, all rights reserved.
   Adds to the Qur'an reader: tajweed colours (on by default), ayah-end signs, page colours, text size,
   15-line Madinah pages (1 or 2 side by side), scroll or turn by swipe/tap, page header with surah and juz,
   page numbers, and an ayah sheet with meaning and tafsir (Ibn Kathir, as-Sa'di). Works offline once opened.
   Qur'an words: Quran.com API v4 text_qpc_hafs (King Fahd Complex), 15-line layout of the 1421 Madinah mushaf.
   The words are shown exactly as given; tajweed only colours letters. Build: tools/mushaf/build.py */
(()=>{
const ROOT=/\/next\/v6\//.test(location.pathname)?'../../':'';
const X=(en,ar,om,so)=>L==='ar'?ar:(LI===0&&om)?om:(LI===1&&so)?so:(LI>=0&&typeof DICT==='object'&&DICT[en])?DICT[en][LI]:en;
const AD=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const BASM='بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';
const THEMES=[['w','White','أبيض','Adii','Cadaan'],['c','Cream','كريمي','Kriimii','Kareem'],['b','Light brown','بني فاتح','Magaala ifaa','Bunni khafiif'],['g','Soft green','أخضر هادئ','Magariisa laafaa','Cagaar khafiif'],['s','Soft grey','رمادي هادئ','Daalacha laafaa','Cawl khafiif']];
const RULE_NAMES={ghunnah:['Ghunnah (2 counts)','غنة'],ikhafa:['Ikhfa','إخفاء'],ikhafa_shafawi:['Ikhfa shafawi','إخفاء شفوي'],iqlab:['Iqlab','إقلاب'],idgham_ghunnah:['Idgham with ghunnah','إدغام بغنة'],idgham_wo_ghunnah:['Idgham without ghunnah','إدغام بلا غنة'],idgham_shafawi:['Idgham shafawi','إدغام شفوي'],idgham_mutajanisayn:['Idgham mutajanisayn','إدغام متجانسين'],idgham_mutaqaribayn:['Idgham mutaqaribayn','إدغام متقاربين'],qalaqah:['Qalqalah','قلقلة'],madda_normal:['Madd 2 counts','مد طبيعي'],madda_permissible:['Madd 2, 4 or 6','مد جائز'],madda_obligatory_mottasel:['Madd 4 or 5 (in one word)','مد واجب متصل'],madda_obligatory_monfasel:['Madd 4 or 5 (two words)','مد جائز منفصل'],madda_necessary:['Madd 6 counts','مد لازم'],ham_wasl:['Hamzat al-wasl, not read when joining','همزة وصل'],laam_shamsiyah:['Silent lam','لام شمسية'],slnt:['Not pronounced','لا يُلفظ']};
const o=()=>{const r=S.rd=S.rd||{sz:1,me:1};if(r.tj===undefined)r.tj=1;if(!r.th)r.th='w';if(!r.vw)r.vw='a';if(!r.tn)r.tn='f';if(!r.sp)r.sp=1;return r};
let MD=null,MP=null;const AYP={},AYW={};
function load(){if(MD)return Promise.resolve(MD);return MP=MP||fetch(ROOT+'data/mushaf/all.json').then(r=>{if(!r.ok)throw new Error('m');return r.json()}).then(d=>{
  d.p.forEach((pg,i)=>pg.l.forEach(l=>{if(!l||typeof l[0]==='string')return;l.forEach(([k,h])=>{if(!(k in AYP))AYP[k]=i+1;if(h[0]!=='#')(AYW[k]=AYW[k]||[]).push(h)})}));return MD=d}).catch(e=>{MP=null;throw e})}
const pgOf=(su,ay)=>AYP[su+':'+ay]||AYP[su+':1']||1;
const surOfPage=p=>{for(const l of MD.p[p-1].l){if(!l)continue;if(l[0]==='h')return l[1];if(typeof l[0]!=='string')return +l[0][0].split(':')[0]}return 1};
const firstKey=p=>{for(const l of MD.p[p-1].l){if(l&&typeof l[0]!=='string')return l[0][0]}return '1:1'};
const wide=()=>innerWidth>=760;

/* ---------- reading bar (always on the page) ---------- */
function bar(){const s=$('s-read');if(!s)return;let b=$('mqBar');const r=o();
 if(!b){s.querySelector('.rdh').insertAdjacentHTML('afterend','<div class="mq-bar" id="mqBar"></div><div class="mq-pan" id="mqPan" hidden></div>');b=$('mqBar')}
 b.innerHTML=`<div class="mq-seg" role="group" aria-label="${X('View','العرض')}"><button data-vw="a" class="${r.vw==='a'?'on':''}" aria-pressed="${r.vw==='a'}"><i class="ph ph-list-dashes"></i>${X('Ayat','آيات','Aayaata','Aayado')}</button><button data-vw="p" class="${r.vw==='p'?'on':''}" aria-pressed="${r.vw==='p'}"><i class="ph ph-book-open"></i>${X('Mushaf','المصحف','Qur\'aana','Kitaabka')}</button></div>
 <button class="mq-tj ${r.tj?'on':''}" id="mqTj" aria-pressed="${!!r.tj}"><span class="mq-dots"><i></i><i></i><i></i></span>${X('Tajweed','التجويد','Tajwiida','Tajwiid')}<span class="mq-sw"></span></button>`;
 b.querySelectorAll('[data-vw]').forEach(x=>x.onclick=()=>{if(r.vw===x.dataset.vw)return;const k=curKey();r.vw=x.dataset.vw;save();vib(8);if(k)RD={su:+k.split(':')[0],ay:+k.split(':')[1],scroll:true};RQ.key='';bar();panel(false);rdDraw()});
 $('mqTj').onclick=()=>{r.tj=r.tj?0:1;save();vib(8);bar();applyTheme();if(r.vw==='p')renderPages(curPage);else{RQ.key='';rdDraw()}toast(r.tj?X('Tajweed colours on','ألوان التجويد مفعّلة'):X('Tajweed colours off','ألوان التجويد متوقفة'))}}
function panel(show){const p=$('mqPan');if(!p)return;if(show===undefined)show=p.hidden;p.hidden=!show;const ob=$('rdO');if(ob){ob.classList.toggle('on',show);ob.setAttribute('aria-expanded',show)}if(!show)return;const r=o(),pg=r.vw==='p';
 const sizes=pg?[[1,X('Page','صفحة')],[1.2,'A+'],[1.45,'A++'],[1.75,'A+++']]:[[.9,'A−'],[1,'A'],[1.15,'A+'],[1.3,'A++'],[1.5,'A+++']];
 p.innerHTML=`<div class="mq-row"><span>${X('Text size','حجم الخط','Hamma barreeffamaa','Cabbirka qoraalka')}</span><div class="mq-ch">${sizes.map(([v,l])=>`<button data-sz="${v}" class="${(pg?r.psz||1:r.sz)===v?'on':''}">${l}</button>`).join('')}</div></div>
 ${pg?`<p class="mq-hint">${X('“Page” keeps the 15 lines of the printed mushaf. Bigger sizes keep the same page and let the lines wrap.','«صفحة» تحفظ أسطر المصحف الخمسة عشر. الأحجام الأكبر تُبقي الصفحة نفسها وتلفّ الأسطر.')}</p>`:''}
 <div class="mq-row"><span>${X('Page colour','لون الصفحة','Halluu fuulaa','Midabka bogga')}</span><div class="mq-th">${THEMES.map(t=>`<button data-th="${t[0]}" class="mq-t-${t[0]} ${r.th===t[0]?'on':''}" aria-label="${X(t[1],t[2],t[3],t[4])}" aria-pressed="${r.th===t[0]}"><i></i><small>${X(t[1],t[2],t[3],t[4])}</small></button>`).join('')}</div></div>
 ${pg?`<div class="mq-row"><span>${X('Turn pages','تقليب الصفحات','Fuula garagalchuu','Rogidda bogagga')}</span><div class="mq-ch"><button data-tn="f" class="${r.tn==='f'?'on':''}">${X('Swipe or tap','سحب أو لمس','Harkisi ykn tuqi','Jiid ama taabo')}</button><button data-tn="s" class="${r.tn==='s'?'on':''}">${X('Scroll down','تمرير لأسفل','Gadi buusi','Hoos u dhaadhici')}</button></div></div>
 <div class="mq-row"><span>${X('Pages on screen','الصفحات على الشاشة','Fuula argamu','Bogagga shaashadda')}</span><div class="mq-ch"><button data-sp="1" class="${r.sp===1?'on':''}">${X('One page','صفحة واحدة','Fuula tokko','Hal bog')}</button><button data-sp="2" class="${r.sp===2?'on':''}" ${wide()?'':'disabled'}>${X('Two pages','صفحتان','Fuula lama','Laba bog')}</button></div></div>
 ${wide()?'':`<p class="mq-hint">${X('Two pages side by side need a wider screen, like an iPad or computer, or turn your phone sideways.','الصفحتان متجاورتين تحتاجان شاشة أعرض مثل الآيباد أو الحاسوب، أو أدِر الهاتف.')}</p>`}`:
 (L==='ar'?'':`<div class="mq-row"><span>${X('Meaning under each ayah','المعنى تحت كل آية')}</span><button class="sw ${r.me?'on':''}" id="mqMe" aria-label="${X('Meaning','المعنى')}"></button></div>`)}
 <button class="mq-key" id="mqKey"><i class="ph ph-palette"></i>${X('What do the tajweed colours mean?','ماذا تعني ألوان التجويد؟')}</button>`;
 p.querySelectorAll('[data-sz]').forEach(b=>b.onclick=()=>{const v=+b.dataset.sz;if(pg){r.psz=v;save();renderPages(curPage)}else{r.sz=v;save();$('rdB').style.setProperty('--rz',v)}vib(6);panel(true)});
 p.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{r.th=b.dataset.th;save();vib(6);applyTheme();panel(true)});
 p.querySelectorAll('[data-tn]').forEach(b=>b.onclick=()=>{r.tn=b.dataset.tn;save();vib(6);renderPages(curPage);panel(true)});
 p.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{r.sp=+b.dataset.sp;save();vib(6);renderPages(curPage);panel(true)});
 const me=$('mqMe');if(me)me.onclick=()=>{r.me=r.me?0:1;save();me.classList.toggle('on',!!r.me);RQ.key='';rdDraw()};
 $('mqKey').onclick=tjKey}
function tjKey(){const grp=[['ghunnah'],['ikhafa','ikhafa_shafawi'],['iqlab'],['idgham_ghunnah','idgham_shafawi'],['idgham_wo_ghunnah'],['qalaqah'],['madda_normal'],['madda_permissible'],['madda_obligatory_mottasel','madda_obligatory_monfasel'],['madda_necessary'],['ham_wasl','laam_shamsiyah','slnt']];
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${X('Tajweed colours','ألوان التجويد')}</h1>${XB}</div><div class="mq-keyl">${grp.map(g=>`<div class="mq-kr"><b class="mq-sw2 qt${MD?MD.rules.indexOf(g[0]):0}"></b><span>${g.map(n=>X(RULE_NAMES[n][0],RULE_NAMES[n][1])).join(' · ')}</span></div>`).join('')}
 <p class="mq-src">${X('Colours follow the common tajweed mushaf colours. Tajweed rules: Quran.com.','الألوان على طريقة مصاحف التجويد المعروفة. أحكام التجويد: Quran.com.')}</p></div>`)}
function applyTheme(){const s=$('s-read');if(!s)return;const r=o();THEMES.forEach(t=>s.classList.toggle('mq-'+t[0],r.th===t[0]));s.classList.toggle('mq-tjon',!!r.tj);s.classList.toggle('mq-pv',r.vw==='p')}

/* ---------- ayah by ayah: tajweed + ayah-end sign ---------- */
const NQ=s=>s.replace(/<[^>]+>/g,'').replace(/[ـ \s]/g,'').replace(/۪/g,'ٜ').replace(/ءۡ/g,'ٔ');
function enhanceAyat(){const r=o(),su=RD.su;$$('#rdB .ra').forEach(ra=>{const p=ra.querySelector('.rar');if(!p||p.dataset.mq||!p.dataset.w)return;p.dataset.mq=1;const n=ra.dataset.n,k=su+':'+n;
  /* ayah-end sign: kept together with the last word */
  const last=p.lastChild;if(last&&last.nodeType===3){const m=last.textContent.match(/^(\s*)([٠-٩]+)\s*$/);if(m){last.textContent=m[1];const wl=p.querySelector('.w:last-of-type');p.insertAdjacentHTML('beforeend',`<span class="mq-e" aria-label="${X('End of ayah '+n,'نهاية الآية '+AD(n))}">${m[2]}</span>`);if(wl){const e=p.lastElementChild;const g=document.createElement('span');g.className='mq-nb';wl.replaceWith(g);g.append(wl,' ',e);if(last.textContent.trim()==='')last.remove()}}}
  if(!r.tj||!AYW[k])return;const ws=$$('.w',p),hs=AYW[k];
  if(NQ(hs.join(''))!==NQ(ws.map(w=>w.textContent).join('')))return;
  /* the words may be grouped differently (e.g. ۞ or ۩ written apart): map by letters */
  const out=ws.map(()=>'');let wi=0,acc='';
  for(const h of hs){if(wi>=ws.length)return;const need=NQ(ws[wi].textContent);acc+=NQ(h);out[wi]+=h;if(acc===need){wi++;acc=''}else if(!need.startsWith(acc))return}
  if(wi!==ws.length)return;ws.forEach((w,j)=>{if(out[j])w.innerHTML=out[j]})});}

/* ---------- mushaf pages ---------- */
let curPage=1,FIT=null;
function lineHTML(l,p){if(!l)return '<div class="mq-l"></div>';
 if(l[0]==='h'){const s=SU[l[1]-1];return `<div class="mq-l mq-sh"><span class="mq-shb"><span lang="ar" dir="rtl">سُورَةُ ${s[1]}</span></span></div>`}
 if(l[0]==='b')return `<div class="mq-l mq-bs" lang="ar" dir="rtl">${BASM}</div>`;
 const tj=o().tj;return `<div class="mq-l mq-w${p<3?' mq-c':''}" lang="ar" dir="rtl">${l.map(([k,h])=>h[0]==='#'?`<span class="mq-e" data-mk="${k}">${h.slice(1)}</span>`:`<span class="mq-x" data-mk="${k}">${tj?h:h.replace(/<[^>]+>/g,'')}</span>`).join(' ')}</div>`}
function pageHTML(p){const pg=MD.p[p-1],su=surOfPage(p),s=SU[su-1];
 return `<article class="mq-pg${p<3?' mq-open':''}" data-p="${p}" aria-label="${X('Page '+p,'الصفحة '+AD(p))}">
 <header class="mq-ph"><span class="mq-hs" lang="ar" dir="rtl">${s[1]}${L==='ar'?'':`<small>${esc(s[0])}</small>`}</span><span class="mq-hj">${L==='ar'?'الجزء '+AD(pg.j):`<small>Juz</small> ${pg.j}`}</span></header>
 <div class="mq-ls">${pg.l.map(l=>lineHTML(l,p)).join('')}</div>
 <footer class="mq-pn"><span>${AD(p)}</span></footer></article>`}
function fitPage(el){const ls=el.querySelector('.mq-ls');if(!ls)return;const W=ls.clientWidth;if(!W)return;const big=(o().psz||1)>1;
 const op=el.classList.contains('mq-open'),f=big?Math.min(46,Math.max(18,W*(o().psz||1)/22.8)):Math.max(12,op?W/21:W/29);el.style.setProperty('--mqf',f.toFixed(2)+'px');
 if(big){el.classList.add('mq-flow');return}el.classList.remove('mq-flow');
 const ls2=[...el.querySelectorAll('.mq-l.mq-w')],natOf=l=>[...l.children].reduce((a,c)=>a+c.getBoundingClientRect().width,0)+(l.children.length-1)*parseFloat(getComputedStyle(l).fontSize)*.12;
 ls2.forEach(l=>{l.style.fontSize='';l.style.transform='';l.classList.remove('mq-short')});
 /* the printed mushaf stretches letters (kashida) to fill each line; the text here is never changed, so the size is chosen
    so that a typical line fills the page, longer lines get a little smaller, and very short lines are centred */
 let F=f;if(!op&&ls2.length>4){const ns=ls2.map(natOf).sort((a,b)=>a-b),med=ns[Math.floor(ns.length*.6)];if(med>0)F=Math.max(12,Math.min(f*1.6,f*W*.93/med))}
 if(el._cap&&F>el._cap)F=el._cap;el.style.setProperty('--mqf',F.toFixed(2)+'px');el._F=F;
 ls2.forEach(l=>{const nat=natOf(l);if(nat>W){l.style.fontSize=(F*Math.max(.72,W/nat*.99)).toFixed(2)+'px';if(l.scrollWidth>l.clientWidth+1){l.style.transform=`scaleX(${(l.clientWidth/l.scrollWidth).toFixed(3)})`}}else if(nat<W*.66&&!op)l.classList.add('mq-short')})}
function fitAll(els){els.forEach(e=>{e._cap=0;fitPage(e)});if(els.length>1){const cap=Math.min(...els.map(e=>e._F||99));els.forEach(e=>{e._cap=cap;fitPage(e)})}}
function pageSet(p){const two=o().sp===2&&wide();if(!two)return [p];const a=p%2?p:p-1;return a+1<=604?[a,a+1]:[a]}
async function renderPages(p){const r=o();const V=pv();if(r.vw!=='p'){V.hidden=true;return}
 try{await load()}catch(e){V.hidden=false;V.innerHTML=`<div class="rerr"><p>${X("Couldn't load the mushaf. Check your internet and try again.",'تعذّر تحميل المصحف. تحقق من الإنترنت وحاول مجددًا.')}</p><button class="go2" id="mqRe">${X('Try again','حاول مرة أخرى')}</button></div>`;$('mqRe').onclick=()=>renderPages(p);return}
 p=Math.min(604,Math.max(1,p||1));curPage=p;V.hidden=false;$('rdB').hidden=true;const fb=$('fqpRb');if(fb)fb.hidden=true;
 V.className='mq-v'+(r.tn==='s'?' mq-scroll':' mq-flip')+(pageSet(p).length>1?' mq-two':'');
 if(r.tn==='s'){const from=Math.max(1,p-1),to=Math.min(604,p+4);V.innerHTML=`<div class="mq-stack" id="mqSt">${range(from,to).map(pageHTML).join('')}</div><div class="mq-more" id="mqMore"></div>`;
  V.dataset.from=from;V.dataset.to=to;$$('.mq-pg',V).forEach(fitPage);
  requestAnimationFrame(()=>{const el=V.querySelector(`[data-p="${p}"]`);if(el)scrollTo(0,el.getBoundingClientRect().top+scrollY-topOff());flashKey()});moreObs()}
 else{const set=pageSet(p);V.innerHTML=`<div class="mq-spread" id="mqSp">${set.map(pageHTML).join('')}</div>${navHTML(set)}`;fitAll($$('.mq-pg',V));navWire();
  if(RD.scroll!==false){RD.scroll=false;scrollTo(0,0)}flashKey()}
 header(p);hl();savePage(p);paintMarks()}
const range=(a,b)=>{const x=[];for(let i=a;i<=b;i++)x.push(i);return x};
const topOff=()=>{const h=document.querySelector('#s-read .rdh'),b=$('mqBar');return (h?h.offsetHeight:60)+(b?b.offsetHeight:0)+8};
function pv(){let V=$('mqV');if(!V){$('rdB').insertAdjacentHTML('afterend','<div id="mqV" class="mq-v" hidden></div>');V=$('mqV');wireV(V)}return V}
function navHTML(set){const a=set[0],b=set[set.length-1];return `<nav class="mq-nav" aria-label="${X('Turn pages','تقليب الصفحات')}">
 <button class="mq-nb2" data-mgo="${b+1}" ${b>=604?'disabled':''}><i class="ph ph-caret-left"></i><span>${X('Next page','الصفحة التالية','Fuula itti aanu','Bogga xiga')}</span></button>
 <button class="mq-pgb" id="mqGo">${X('Page','الصفحة')} ${AD(set.join('–'))} <small>/ ${AD(604)}</small></button>
 <button class="mq-nb2" data-mgo="${a-1}" ${a<=1?'disabled':''}><span>${X('Previous','السابقة','Duraa','Hore')}</span><i class="ph ph-caret-right"></i></button></nav>`}
function navWire(){const V=$('mqV');V.querySelectorAll('[data-mgo]').forEach(b=>b.onclick=()=>turn(+b.dataset.mgo<curPage?-1:1));const g=$('mqGo');if(g)g.onclick=goSheet}
function turn(d){const set=pageSet(curPage),np=d>0?set[set.length-1]+1:set[0]-1;if(np<1||np>604)return;const sp=$('mqSp');vib(6);RD.scroll=true;
 if(sp&&!matchMedia('(prefers-reduced-motion: reduce)').matches){sp.classList.add(d>0?'mq-out-n':'mq-out-p');setTimeout(()=>{renderPages(d>0?np:pageSet(np)[0]);const s2=$('mqSp');if(s2){s2.classList.add(d>0?'mq-in-n':'mq-in-p');setTimeout(()=>s2.classList.remove('mq-in-n','mq-in-p'),260)}},150)}else renderPages(np)}
function goSheet(){openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${X('Go to','انتقل إلى')}</h1>${XB}</div>
 <div class="mq-gos"><label>${X('Page (1–604)','الصفحة (١–٦٠٤)')}<div class="mq-gor"><input id="mqPn" type="number" inputmode="numeric" min="1" max="604" value="${curPage}"><button class="go2" id="mqPg">${X('Open','افتح')}</button></div></label>
 <p class="mq-gl">${X('Juz','الجزء')}</p><div class="mq-juz">${range(1,30).map(j=>`<button data-j="${j}">${AD(j)}</button>`).join('')}</div>
 <p class="mq-gl">${X('Surah','السورة')}</p><div class="mq-sus">${SU.map((s,i)=>`<button data-s="${i+1}"><b>${AD(i+1)}</b><span lang="ar">${s[1]}</span>${L==='ar'?'':`<small>${esc(s[0])}</small>`}</button>`).join('')}</div></div>`);
 const sh=$('sh'),goP=p=>{closeSheet();RD.scroll=true;renderPages(p)};
 $('mqPg').onclick=()=>{const v=+$('mqPn').value;if(v>=1&&v<=604)goP(v)};$('mqPn').onkeydown=e=>{if(e.key==='Enter')$('mqPg').click()};
 sh.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{const q=(window.QMETA&&QMETA.juz)||null;const j=+b.dataset.j;const st=q?q[j-1]:null;goP(st?pgOf(st[0],st[1]):firstPageOfJuz(j))});
 sh.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>goP(pgOf(+b.dataset.s,1)))}
const firstPageOfJuz=j=>{for(let i=0;i<604;i++)if(MD.p[i].j===j)return i+1;return 1};
function header(p){const su=surOfPage(p);$('rdT').textContent=L==='ar'?SU[su-1][1]:SU[su-1][0];RQ.su=su}
async function savePage(p){if(o().vw!=='p')return;const k=firstKey(p).split(':').map(Number);try{await qJ(k[0])}catch(e){return}qSave(k[0],k[1])}
let flashK=null;function flashKey(){if(!flashK)return;const k=flashK;flashK=null;const ws=$$(`#mqV [data-mk="${k}"]`);ws.forEach(w=>w.classList.add('mq-fl'));if(ws[0]&&o().tn==='s'){const r=ws[0].getBoundingClientRect();if(r.top<topOff()||r.bottom>innerHeight-120)scrollTo(0,r.top+scrollY-innerHeight/3)}setTimeout(()=>ws.forEach(w=>w.classList.remove('mq-fl')),1800)}
let mo=null;function moreObs(){if(mo)mo.disconnect();const V=$('mqV');mo=new IntersectionObserver(es=>{es.forEach(e=>{if(!e.isIntersecting)return;const to=+V.dataset.to;if(to>=604)return;const add=range(to+1,Math.min(604,to+3));$('mqSt').insertAdjacentHTML('beforeend',add.map(pageHTML).join(''));add.forEach(p=>fitPage(V.querySelector(`[data-p="${p}"]`)));V.dataset.to=add[add.length-1];hl()})},{rootMargin:'900px 0px'});mo.observe($('mqMore'));
 /* earlier pages: a small button at the top keeps the place steady */
 const f=+V.dataset.from;if(f>1&&!$('mqPrev')){$('mqSt').insertAdjacentHTML('beforebegin',`<button class="mq-prev" id="mqPrev"><i class="ph ph-caret-up"></i>${X('Earlier pages','الصفحات السابقة')}</button>`);$('mqPrev').onclick=()=>{const f2=+V.dataset.from,add=range(Math.max(1,f2-3),f2-1);const y0=document.documentElement.scrollHeight;$('mqSt').insertAdjacentHTML('afterbegin',add.map(pageHTML).join(''));add.forEach(p=>fitPage(V.querySelector(`[data-p="${p}"]`)));V.dataset.from=add[0];scrollBy(0,document.documentElement.scrollHeight-y0);if(add[0]<=1)$('mqPrev').remove()}}}
/* which page is on screen while scrolling */
{let t=0;addEventListener('scroll',()=>{if(!$('s-read')||!$('s-read').classList.contains('on')||o().vw!=='p'||o().tn!=='s')return;clearTimeout(t);t=setTimeout(()=>{const y=topOff()+40;for(const el of $$('#mqV .mq-pg')){const r=el.getBoundingClientRect();if(r.bottom>y){const p=+el.dataset.p;if(p!==curPage){curPage=p;header(p);savePage(p)}break}}},250)},{passive:true})}
addEventListener('resize',()=>{if(o().vw==='p'&&$('s-read')&&$('s-read').classList.contains('on')){clearTimeout(window._mqR);window._mqR=setTimeout(()=>renderPages(curPage),200)}});

/* swipe, edge tap, ayah tap */
function wireV(V){let sx=0,sy=0,st=0,mv=false;
 V.addEventListener('touchstart',e=>{const t=e.touches[0];sx=t.clientX;sy=t.clientY;st=Date.now();mv=false},{passive:true});
 V.addEventListener('touchmove',e=>{const t=e.touches[0];if(Math.abs(t.clientX-sx)>10)mv=true},{passive:true});
 V.addEventListener('touchend',e=>{if(o().tn!=='f')return;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4&&Date.now()-st<800){V._sw=Date.now();turn(dx>0?1:-1)}},{passive:true});
 V.addEventListener('click',e=>{if(V._sw&&Date.now()-V._sw<400)return;const w=e.target.closest('.mq-x,.mq-e');if(w){ayahSheet(w.dataset.mk);return}
  if(o().tn!=='f'||e.target.closest('button'))return;const pg=e.target.closest('.mq-spread');if(!pg)return;const r=pg.getBoundingClientRect(),x=e.clientX-r.left;
  if(x<r.width*.16)turn(1);else if(x>r.width*.84)turn(-1)})}
addEventListener('keydown',e=>{if(o().vw!=='p'||o().tn!=='f'||!$('s-read')||!$('s-read').classList.contains('on')||$('sh').classList.contains('on')||/input|textarea/i.test(e.target.tagName))return;if(e.key==='ArrowLeft')turn(1);else if(e.key==='ArrowRight')turn(-1)});

/* ---------- ayah sheet: actions, meaning, tafsir ---------- */
const TF={sadi:{id:91,ar:1,n:['as-Sa\'di','السعدي'],full:['Tafsir as-Sa\'di (Arabic), Quran.com','تفسير السعدي، Quran.com']},ik:{id:169,n:['Ibn Kathir','ابن كثير'],full:['Tafsir Ibn Kathir (abridged, English), Quran.com','']},ika:{id:14,ar:1,n:['Ibn Kathir','ابن كثير'],full:['Tafsir Ibn Kathir (Arabic), Quran.com','تفسير ابن كثير، Quran.com']}};
const TC={};async function tfLoad(id,su){const k=id+'/'+su;if(TC[k])return TC[k];const r=await fetch(ROOT+'data/tafsir/'+k+'.json');if(!r.ok)throw new Error('t');return TC[k]=await r.json()}
function clean(h){const d=document.createElement('div');d.innerHTML=h;d.querySelectorAll('script,style,iframe,img,a,button,input,form,link,meta').forEach(x=>x.replaceWith(...x.childNodes));
 d.querySelectorAll('*').forEach(x=>{for(const a of [...x.attributes])x.removeAttribute(a.name);if(!/^(P|H[1-6]|B|STRONG|I|EM|BR|SPAN|DIV|SUP|SUB|UL|OL|LI|BLOCKQUOTE)$/.test(x.tagName))x.replaceWith(...x.childNodes)});return d.innerHTML}
function tfFind(map,ay,su){let a=ay;while(a>0&&!map[a])a--;if(!a)return null;let b=a+1;const n=SU[su-1][2];while(b<=n&&!map[b])b++;return{from:a,to:b-1,h:map[a]}}
async function ayahSheet(k){const[su,ay]=k.split(':').map(Number);$$('#mqV .mq-sel').forEach(x=>x.classList.remove('mq-sel'));$$(`#mqV [data-mk="${k}"]`).forEach(x=>x.classList.add('mq-sel'));vib(6);
 const tabs=[['me',X('Meaning','المعنى','Hiika','Macnaha')],...(L==='ar'?[['sadi','السعدي'],['ika','ابن كثير']]:[['ik','Ibn Kathir'],['sadi',X("as-Sa'di (Arabic)",'السعدي')]])];if(L==='ar')tabs.shift();
 let cur=S.rd.tf&&tabs.some(t=>t[0]===S.rd.tf)?S.rd.tf:tabs[0][0];
 const ttl=L==='ar'?SU[su-1][1]+' '+AD(su)+':'+AD(ay):SU[su-1][0]+' '+su+':'+ay;
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${esc(ttl)}</h1>${XB}</div>
 <div class="mq-as"><div class="mq-acts"><button data-a="play"><i class="ph-fill ph-play"></i>${X('Play from here','شغّل من هنا')}</button><button data-a="mark"><i class="ph ph-bookmark-simple"></i>${X('Save my place','احفظ موضعي')}</button>${o().vw==='p'?`<button data-a="ayat"><i class="ph ph-list-dashes"></i>${X('Ayah by ayah','آية آية')}</button>`:''}</div>
 ${markRow(k)}
 <div class="mq-tabs" role="tablist">${tabs.map(t=>`<button role="tab" data-t="${t[0]}" class="${t[0]===cur?'on':''}">${t[1]}</button>`).join('')}</div><div class="mq-tb" id="mqTb"></div></div>`);
 $('sh').addEventListener('transitionend',()=>{},{once:true});
 const closeSel=new MutationObserver(()=>{if(!$('sh').classList.contains('on')){$$('#mqV .mq-sel').forEach(x=>x.classList.remove('mq-sel'));closeSel.disconnect()}});closeSel.observe($('sh'),{attributes:true,attributeFilter:['class']});
 wireMarks(k);$('sh').querySelectorAll('[data-a]').forEach(b=>b.onclick=async()=>{const a=b.dataset.a;if(a==='play'){const ks=[];for(let i=ay;i<=SU[su-1][2];i++)ks.push(su+':'+i);playAyat(ks,(L==='ar'?SU[su-1][1]:SU[su-1][0])+' '+AD(su)+':'+AD(ay));closeSheet()}
  else if(a==='mark'){try{await qJ(su)}catch(e){}qSave(su,ay);vib(12);toast(X('Place saved','تم حفظ الموضع'));closeSheet()}
  else{closeSheet();o().vw='a';save();RD={su,ay,scroll:true};RQ.key='';bar();rdDraw()}});
 const draw=async()=>{const B=$('mqTb');if(!B)return;$('sh').querySelectorAll('[data-t]').forEach(x=>x.classList.toggle('on',x.dataset.t===cur));
  if(cur==='me'){let d=null;try{d=await qJ(su)}catch(e){}const en=d&&d.v[ay-1]?d.v[ay-1][1]:'';B.innerHTML=`<p class="mq-mean">${esc(en)}</p><p class="mq-src">${X('Saheeh International','')}</p>`;return}
  const t=TF[cur];B.innerHTML=`<p class="rload">${X('Loading…','جارٍ التحميل…')}</p>`;
  try{const m=await tfLoad(t.id,su),f=tfFind(m,ay,su);if(cur!==B.dataset.c&&B.dataset.c)return;
   B.innerHTML=f?`${f.to>f.from?`<p class="mq-grp">${X('This explains ayat '+f.from+'–'+f.to,'تفسير الآيات '+AD(f.from)+'–'+AD(f.to))}</p>`:''}<div class="mq-tf${t.ar?' ar':''}" ${t.ar?'lang="ar" dir="rtl"':''}>${clean(f.h)}</div><p class="mq-src">${X(t.full[0],t.full[1]||t.full[0])}</p>
   <button class="mq-off" id="mqOff"><i class="ph ph-download-simple"></i>${X('Keep all of this tafsir for offline','احفظ هذا التفسير كاملًا بلا إنترنت')}</button>`:`<p class="mq-src">${X('No tafsir text for this ayah.','لا يوجد تفسير لهذه الآية.')}</p>`;
   const off=$('mqOff');if(off)off.onclick=()=>keepOffline(t,off)}
  catch(e){B.innerHTML=`<p class="mq-src">${X("Couldn't load the tafsir. Check your internet and try again.",'تعذّر تحميل التفسير. تحقق من الإنترنت.')}</p>`}};
 $('sh').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{cur=b.dataset.t;S.rd.tf=cur;save();const B=$('mqTb');B.dataset.c=cur;draw()});$('mqTb').dataset.c=cur;draw()}
async function keepOffline(t,btn){btn.disabled=true;let n=0;for(let s=1;s<=114;s++){try{await fetch(ROOT+'data/tafsir/'+t.id+'/'+s+'.json')}catch(e){}n++;btn.textContent=X('Saving… ','جارٍ الحفظ… ')+Math.round(n/114*100)+'%'}btn.innerHTML=`<i class="ph ph-check"></i>${X('Saved for offline','محفوظ بلا إنترنت')}`;vib(12)}

/* ---------- audio follows along ---------- */
function hl(){$$('#mqV .mq-pl').forEach(x=>x.classList.remove('mq-pl'));const m=String(AU.src||'').match(/(\d{3})(\d{3})\.mp3/);if(!m||AU.paused&&AU.ended||o().vw!=='p'||!MD)return;
 const k=+m[1]+':'+ +m[2];const ws=$$(`#mqV [data-mk="${k}"]`);if(!ws.length){if(!$('s-read').classList.contains('on')||AU.paused)return;const p=AYP[k];if(p&&o().tn==='f'&&!pageSet(curPage).includes(p))renderPages(p);else if(p&&o().tn==='s'&&(p<+$('mqV').dataset.from||p>+$('mqV').dataset.to))renderPages(p);return}
 ws.forEach(x=>x.classList.add('mq-pl'));if(o().tn==='s'&&$('s-read').classList.contains('on')){const r=ws[0].getBoundingClientRect();if(r.top<topOff()||r.bottom>innerHeight-150)scrollTo({top:r.top+scrollY-innerHeight/3,behavior:'smooth'})}}
AU.addEventListener('playing',()=>setTimeout(hl,30));AU.addEventListener('ended',()=>setTimeout(hl,30));

/* the key ayah on screen, to keep the place when switching view */
function curKey(){if(o().vw==='p'){return MD?firstKey(curPage):null}const y=topOff()+30;for(const el of $$('#rdB .ra')){if(el.getBoundingClientRect().bottom>y)return RD.su+':'+el.dataset.n}return RD.su+':'+(RD.ay||1)}

/* ---------- hook into the reader ---------- */
const od=window.rdDraw;
window.rdDraw=rdDraw=async function(){const r=o();bar();applyTheme();const ob=$('rdO');if(ob&&!ob._mq){ob._mq=1;ob.onclick=()=>rsheet();ob.innerHTML='<i class="ph ph-sliders-horizontal"></i>';ob.setAttribute('aria-label',X('Reading options','خيارات القراءة'));ob.setAttribute('aria-expanded','false')}
 if(r.vw==='p'){const su=RD.su,ay=RD.ay||1;try{await load()}catch(e){}flashK=ay>1?su+':'+ay:null;const fb=$('fqpRb');if(fb)fb.hidden=true;return renderPages(MD?pgOf(su,ay):1)}
 const V=$('mqV');if(V){V.hidden=true;V.innerHTML=''}$('rdB').hidden=false;const fb=$('fqpRb');if(fb)fb.hidden=false;
 if(r.tj&&!MD){try{await load()}catch(e){}}
 const res=await od.apply(this,arguments);try{enhanceAyat();paintMarks()}catch(e){console.warn(e)}return res};
/* the list is re-drawn by other parts (word wrap); keep the marks */
new MutationObserver(()=>{if(o().vw==='a')try{enhanceAyat();paintMarks()}catch(e){}}).observe($('rdB'),{childList:true});
/* opening the Qur'an tab gets the whole mushaf ready in the background (one file, kept for offline by the site's offline store) */
{const _q=R.quran;R.quran=function(){const r=_q.apply(this,arguments);setTimeout(()=>load().catch(()=>{}),800);return r}}

/* ================= 8 Dec 2026: one settings sheet, zoom like the adhkar reader, marks on each ayah ================= */
const QA=()=>(S.qa=S.qa||{});
const HLC=[['y',X('Soft yellow','أصفر هادئ')],['g',X('Soft green','أخضر هادئ')],['b',X('Soft blue','أزرق هادئ')],['a',X('Soft peach','خوخي هادئ')]];
const sw=(id,on,lab)=>`<button class="sw ${on?'on':''}" id="${id}" role="switch" aria-checked="${!!on}" aria-label="${esc(lab)}"></button>`;
function rsheet(){const r=o(),pg=r.vw==='p',ar=L==='ar',ro=S.rd;const z=pg?(r.psz||1):(r.sz||1);
 const marks=Object.entries(QA()).filter(([k,v])=>v&&(v.b||v.n||v.h)).sort((a,b)=>{const[x1,y1]=a[0].split(':').map(Number),[x2,y2]=b[0].split(':').map(Number);return x1-x2||y1-y2});
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${X('Reading settings','إعدادات القراءة','Qindaaʼina dubbisaa','Habaynta akhriska')}</h1>${XB}</div>
 <div class="qs">
 <div class="qs-g"><div class="qs-seg" role="group">${[['a','list-dashes',X('Ayah by ayah','آية آية','Aayaa aayaan','Aayad aayad')],['p','book-open',X('Mushaf page','صفحة المصحف','Fuula Qur\'aanaa','Bogga Qur\'aanka')]].map(([v,ic,l])=>`<button data-qv="${v}" class="${r.vw===v?'on':''}" aria-pressed="${r.vw===v}"><i class="ph ph-${ic}"></i>${l}</button>`).join('')}</div></div>
 <div class="qs-g"><div class="qs-h"><span>${X('Text size','حجم الخط','Hamma barreeffamaa','Cabbirka qoraalka')}</span><b id="qsZv">${Math.round(z*100)}%</b></div>
  <div class="qs-z"><span class="s" lang="ar">ع</span><input type="range" id="qsZ" min="${pg?100:80}" max="${pg?200:250}" step="5" value="${Math.round(z*100)}" aria-label="${X('Text size','حجم الخط')}"><span class="l" lang="ar">ع</span></div>
  <div class="qs-r"><span>${X('Pinch with two fingers to zoom','التكبير بإصبعين','Quba lamaan guddisi','Labo farood ku weynee')}<small>${X('Turn off if it gets in the way','أطفئه إن كان يزعجك','Yoo si rakkise cufi','Dami haddii uu ku dhibo')}</small></span>${sw('qsPz',r.pz!==0,X('Pinch to zoom','التكبير بإصبعين'))}</div></div>
 <div class="qs-g">
  <div class="qs-r"><span>${X('Tajweed colours','ألوان التجويد','Halluu tajwiidaa','Midabada tajwiidka')}<small><button class="qs-lk" id="qsKey">${X('What do the colours mean?','ماذا تعني الألوان؟','Halluun maal jechuu?','Midabadu maxay ka dhigan yihiin?')}</button></small></span>${sw('qsTj',r.tj,X('Tajweed colours','ألوان التجويد'))}</div>
  ${ar||pg?'':`<div class="qs-r"><span>${X('Meaning under each ayah','المعنى تحت كل آية','Hiika aayaa jala','Macnaha aayad kasta hoosteeda')}</span>${sw('qsMe',ro.me,X('Meaning','المعنى'))}</div>
  <div class="qs-r"><span>${X('Tap a word to see its meaning','اضغط كلمة لترى معناها','Jecha tuqii hiika isaa ilaali','Taabo eray si aad u aragto macnihiisa')}</span>${sw('qsWm',ro.wm!==0,X('Tap a word','اضغط كلمة'))}</div>`}</div>
 <div class="qs-g"><div class="qs-h"><span>${X('Page colour','لون الصفحة','Halluu fuulaa','Midabka bogga')}</span></div><div class="mq-th">${THEMES.map(t=>`<button data-qth="${t[0]}" class="mq-t-${t[0]} ${r.th===t[0]?'on':''}" aria-pressed="${r.th===t[0]}"><i></i><small>${X(t[1],t[2],t[3],t[4])}</small></button>`).join('')}</div></div>
 ${pg?`<div class="qs-g"><div class="qs-r"><span>${X('Turn pages','تقليب الصفحات','Fuula garagalchuu','Rogidda bogagga')}</span><div class="qs-mini">${[['f',X('Swipe','سحب','Harkisi','Jiid')],['s',X('Scroll','تمرير','Gadi buusi','Hoos u dhaadhici')]].map(([v,l])=>`<button data-qtn="${v}" class="${r.tn===v?'on':''}">${l}</button>`).join('')}</div></div>
  ${wide()?`<div class="qs-r"><span>${X('Two pages side by side','صفحتان متجاورتان','Fuula lama','Laba bog')}</span>${sw('qsSp',r.sp===2,X('Two pages','صفحتان'))}</div>`:''}</div>`:''}
 <div class="qs-g"><div class="qs-h"><span>${X('My marks and notes','علاماتي وملاحظاتي','Mallattoo fi yaadannoo koo','Calaamadahayga iyo qoraalladayda')}</span><b>${marks.length?AD(marks.length):''}</b></div>
  ${marks.length?`<div class="qs-mk">${marks.slice(0,40).map(([k,v])=>{const[su,ay]=k.split(':').map(Number);return `<button data-qk="${k}"><span class="qs-mi ${v.h?'hl-'+v.h:''}">${v.n?'<i class="ph ph-note-pencil"></i>':v.b?'<i class="ph-fill ph-bookmark-simple"></i>':'<i class="ph ph-highlighter"></i>'}</span><span><b>${esc((L==='ar'?SU[su-1][1]:SU[su-1][0])+' '+AD(su)+':'+AD(ay))}</b>${v.n?`<small>${esc(v.n.slice(0,80))}</small>`:''}</span><i class="ph ph-caret-right flip"></i></button>`}).join('')}</div>`
  :`<p class="qs-e">${X('Tap any ayah number to bookmark it, highlight it or write your own reflection.','اضغط رقم أي آية لتضع علامة أو تظلّلها أو تكتب تدبّرك.','Lakkoofsa aayaa kamiyyuu tuqi.','Taabo lambarka aayad kasta.')}</p>`}</div>
 </div>`);
 const sh=$('sh'),re=()=>rsheet();
 sh.querySelectorAll('[data-qv]').forEach(b=>b.onclick=()=>{if(r.vw===b.dataset.qv)return;const k=curKey();r.vw=b.dataset.qv;save();vib(8);if(k)RD={su:+k.split(':')[0],ay:+k.split(':')[1],scroll:true};RQ.key='';bar();rdDraw();re()});
 const Z=$('qsZ');Z.oninput=()=>{const v=Z.value/100;$('qsZv').textContent=Z.value+'%';setZoom(v,false)};Z.onchange=()=>{setZoom(Z.value/100,true)};
 $('qsPz').onclick=()=>{r.pz=r.pz===0?1:0;save();vib(8);re()};
 $('qsTj').onclick=()=>{r.tj=r.tj?0:1;save();vib(8);applyTheme();if(r.vw==='p')renderPages(curPage);else{RQ.key='';rdDraw()}re()};
 $('qsKey').onclick=e=>{e.stopPropagation();tjKey()};
 const me=$('qsMe');if(me)me.onclick=()=>{ro.me=ro.me?0:1;save();vib(8);RQ.key='';rdDraw();re()};
 const wm=$('qsWm');if(wm)wm.onclick=()=>{ro.wm=ro.wm===0?1:0;save();vib(8);if(!ro.wm)$$('#rdB .fqp-wm').forEach(b=>b.remove());re()};
 sh.querySelectorAll('[data-qth]').forEach(b=>b.onclick=()=>{r.th=b.dataset.qth;save();vib(6);applyTheme();re()});
 sh.querySelectorAll('[data-qtn]').forEach(b=>b.onclick=()=>{r.tn=b.dataset.qtn;save();vib(6);renderPages(curPage);re()});
 const sp=$('qsSp');if(sp)sp.onclick=()=>{r.sp=r.sp===2?1:2;save();vib(6);renderPages(curPage);re()};
 sh.querySelectorAll('[data-qk]').forEach(b=>b.onclick=()=>{const[su,ay]=b.dataset.qk.split(':').map(Number);closeSheet();RD={su,ay,scroll:true};flashK=b.dataset.qk;RQ.key='';rdDraw()})}
let zT=0;function setZoom(v,final){const r=o();if(r.vw==='p'){r.psz=Math.max(1,Math.min(2,v));save();if(final)renderPages(curPage);else{clearTimeout(zT);zT=setTimeout(()=>renderPages(curPage),120)}}
 else{r.sz=Math.max(.8,Math.min(2.5,v));$('rdB').style.setProperty('--rz',r.sz);if(final)save()}}
/* pinch with two fingers, on both views (can be switched off) */
{let d0=0,z0=1;const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 const on=el=>{el.addEventListener('touchstart',e=>{if(e.touches.length===2&&o().pz!==0){d0=dist(e.touches);z0=o().vw==='p'?(o().psz||1):(o().sz||1)}},{passive:true});
  el.addEventListener('touchmove',e=>{if(e.touches.length===2&&d0&&o().pz!==0){e.preventDefault();const v=z0*dist(e.touches)/d0;if(o().vw==='p'){el.style.setProperty('--mqpz',Math.max(1,Math.min(2,v))/(o().psz||1));el.classList.add('mq-pinch')}else setZoom(v,false)}},{passive:false});
  el.addEventListener('touchend',e=>{if(d0&&e.touches.length<2){const sc=parseFloat(getComputedStyle(el).getPropertyValue('--mqpz'))||1;d0=0;if(o().vw==='p'){el.classList.remove('mq-pinch');el.style.removeProperty('--mqpz');setZoom((o().psz||1)*sc,true)}else save()}},{passive:true})};
 on($('rdB'));setTimeout(()=>on(pv()),0)}
/* marks: bookmark, soft highlight, private reflection (tadabbur), on any ayah */
function markRow(k){const v=QA()[k]||{};return `<div class="qm"><div class="qm-r"><button class="qm-b ${v.b?'on':''}" id="qmB" aria-pressed="${!!v.b}"><i class="${v.b?'ph-fill':'ph'} ph-bookmark-simple"></i>${v.b?X('Bookmarked','عليها علامة','Mallattoon jira','Calaamad leh'):X('Bookmark','ضع علامة','Mallattoo godhi','Calaamadee')}</button>
 <div class="qm-hl" role="group" aria-label="${X('Highlight','تظليل','Ifsi','Iftiimi')}">${HLC.map(([c,l])=>`<button data-hl="${c}" class="hl-${c} ${v.h===c?'on':''}" aria-label="${esc(l)}" aria-pressed="${v.h===c}"></button>`).join('')}<button data-hl="" class="hl-x" aria-label="${X('No highlight','بلا تظليل')}"><i class="ph ph-x"></i></button></div></div>
 <label class="qm-n"><span><i class="ph ph-note-pencil"></i>${X('My reflection (tadabbur)','تدبّري','Yaada koo (tadabbur)','Fikirkayga (tadabbur)')}<small>${X('Private, only you see it','خاص، لا يراه غيرك','Dhuunfaa, si qofaatu arga','Gaar ah, adiga keliya ayaa arka')}</small></span>
 <textarea id="qmN" rows="${v.n?3:2}" maxlength="2000" placeholder="${X('What does this ayah ask of me today?','ماذا تطلب مني هذه الآية اليوم؟','Aayaan kun har\'a maal na gaafata?','Maxay aayaddani iga rabtaa maanta?')}">${esc(v.n||'')}</textarea></label></div>`}
function setMark(k,f){const q=QA(),v=Object.assign({},q[k]||{});f(v);if(!v.b&&!v.h&&!v.n)delete q[k];else{v.t=Date.now();q[k]=v}save();paintMarks()}
function wireMarks(k){const b=$('qmB');if(!b)return;b.onclick=()=>{setMark(k,v=>{v.b=v.b?0:1});vib(10);const v=QA()[k]||{};b.classList.toggle('on',!!v.b);b.innerHTML=`<i class="${v.b?'ph-fill':'ph'} ph-bookmark-simple"></i>${v.b?X('Bookmarked','عليها علامة','Mallattoon jira','Calaamad leh'):X('Bookmark','ضع علامة','Mallattoo godhi','Calaamadee')}`};
 $$('#sh [data-hl]').forEach(x=>x.onclick=()=>{const c=x.dataset.hl;setMark(k,v=>{v.h=c||undefined});vib(8);$$('#sh [data-hl]').forEach(y=>y.classList.toggle('on',!!c&&y.dataset.hl===c))});
 const n=$('qmN');let t=0;n.oninput=()=>{clearTimeout(t);t=setTimeout(()=>setMark(k,v=>{v.n=n.value.trim()||undefined}),500)};n.onblur=()=>{clearTimeout(t);setMark(k,v=>{v.n=n.value.trim()||undefined})}}
function paintMarks(){const q=QA();
 $$('#rdB .ra').forEach(ra=>{const k=RD.su+':'+ra.dataset.n,v=q[k]||{};ra.classList.remove('hl-y','hl-g','hl-b','hl-a');if(v.h)ra.classList.add('hl-'+v.h);ra.classList.toggle('qm-bk',!!v.b);ra.classList.toggle('qm-nt',!!v.n)});
 $$('#mqV [data-mk]').forEach(w=>{const v=q[w.dataset.mk]||{};w.classList.remove('hl-y','hl-g','hl-b','hl-a');if(v.h)w.classList.add('hl-'+v.h);if(w.classList.contains('mq-e')){w.classList.toggle('qm-bk',!!v.b);w.classList.toggle('qm-nt',!!v.n)}})}
/* ayah-by-ayah: tapping the ayah number opens its sheet (bookmark, highlight, reflection, tafsir) */
$('rdB').addEventListener('click',e=>{const m=e.target.closest('.mq-e');if(!m)return;const ra=m.closest('.ra');if(!ra)return;e.stopPropagation();ayahSheet(RD.su+':'+ra.dataset.n)},true);
window.FQM={load,renderPages,pageSet,get page(){return curPage},opt:o,rsheet,paintMarks};
})();
