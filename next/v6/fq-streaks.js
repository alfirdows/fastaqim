/* Fastaqim "Streaks" (8 Dec 2026)  (c) Fastaqim, all rights reserved.
   Every streak in one place, on the Stars & streaks page (tab "Streaks"), also reachable from #streaks.
   A streak counts real days only (from what was really ticked). Today still open never breaks it.
   Days marked Excused for salah are skipped, never counted as a break. Friday ones count weeks.
   Uses the page's globals: S, T, L, LI, AR, NOW, dkey, R, go, $, store, STAR. */
(function(){'use strict';
if(typeof S!=='object'||window.FQSTK)return;
const X=(en,ar,om,so)=>L==='ar'?ar:(LI===0&&om)?om:(LI===1&&so)?so:en;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SK=['fajr','dhuhr','asr','maghrib','isha'];
const dayK=(i)=>{const d=NOW();d.setHours(12,0,0,0);d.setDate(d.getDate()-i);return dkey(d)};
const ci=(k,dk)=>!!((S.ci||{})[dk]||{})[k];
const lg=k=>!!(S.starLog||{})[k];
/* keep a record of tasbih days (the page's own list keeps only 7 days) */
const G=()=>(S.gn=S.gn||{},S.gn);
if(typeof window.dzAdd==='function'&&!window.dzAdd._sk){const o=window.dzAdd;const w=function(k){const r=o.apply(this,arguments);try{if(k>0){const d=(G().dzd=G().dzd||{});d[dkey(NOW())]=1}}catch(e){}return r};w._sk=1;window.dzAdd=w}
const tsbDay=dk=>!!((G().dzd||{})[dk]||((store('tsbDay')||{})[dk]>0));
/* each streak: [id, icon, name, test(dk) -> true / false / null (null = skip this day, e.g. excused)] */
const LIST=()=>[
 ['salah','ph-clock',X('All 5 salah prayed','الصلوات الخمس','Salaata 5 hunda','Shanta salaadood'),dk=>{const o=(S.salah||{})[dk]||{};if(SK.some(k=>o[k]==='exc'))return null;return SK.every(k=>o[k]&&o[k]!=='exc')}],
 ['ontime','ph-sun-horizon',X('All 5 in their time','الخمس في وقتها','5n yeroo isaanii keessa','Shanta waqtigooda'),dk=>{const o=(S.salah||{})[dk]||{};if(SK.some(k=>o[k]==='exc'))return null;return SK.every(k=>o[k]==='on'||o[k]==='mid')}],
 ['fajr','ph-sun-horizon',X('Fajr','الفجر','Fajrii','Fajar'),dk=>{const v=((S.salah||{})[dk]||{}).fajr;return v==='exc'?null:!!v}],
 ['morning','ph-sun',X('Morning adhkar','أذكار الصباح','Zikrii ganamaa','Adkaarta subaxa'),dk=>ci('morning',dk)||lg('zk-morning-'+dk)],
 ['evening','ph-moon-stars',X('Evening adhkar','أذكار المساء','Zikrii galgalaa','Adkaarta fiidka'),dk=>ci('evening',dk)||lg('zk-evening-'+dk)],
 ['sleep','ph-bed',X('Before-sleep adhkar','أذكار النوم','Zikrii hirribaa','Adkaarta hurdada'),dk=>ci('sleep',dk)||lg('zk-sleep-'+dk)],
 ['kursi','ph-shield-check',X('Ayat al-Kursi after salah','آية الكرسي بعد الصلاة','Aayatal Kursii','Aayatul Kursi'),dk=>ci('kursi',dk)],
 ['witr','ph-moon',X('Witr','الوتر','Witrii','Witir'),dk=>ci('witr',dk)],
 ['duha','ph-sun-dim',X('Duha','الضحى','Duhaa','Duxa'),dk=>ci('duha',dk)],
 ['quran','ph-book-open-text',X("Qur'an",'القرآن',"Qur'aana","Qur'aanka"),dk=>lg('kh-'+dk)||lg('vod-'+dk)||Object.keys(S.starLog||{}).some(k=>k.startsWith('hzq-')&&k.includes(dk))||!!((G().bq||{}).days||{})[dk]],
 ['tasbih','ph-circles-three',X('Tasbih','التسبيح','Tasbiiha','Tasbiixda'),tsbDay],
 ['any','ph-path',X('Any good step','أي خطوة خير','Tarkaanfii gaarii kamiyyuu','Tallaabo wanaagsan kasta'),dk=>Object.keys(S.starLog||{}).some(k=>k.includes(dk))||!!((S.wk||{}).act||{})[dk]]];
const WEEKLY=()=>[
 ['kahf','ph-book-bookmark',X("al-Kahf on Fridays",'الكهف كل جمعة',"al-Kahf Jum'aa hunda",'al-Kahf Jimce kasta'),dk=>!!((G().kahf||{})[dk])||lg('fri-kahf-'+dk)],
 ['sal500','ph-hand-heart',X('Friday salawat goal','هدف الصلاة على النبي ﷺ','Galma salawaata',"Hadafka salawaadka"),dk=>lg('fri-sal-'+dk)||lg('fri-sal500-'+dk)]];
function run(test,step,max){let cur=0,best=0,r=0,started=false,open=false;
 for(let i=0;i<max;i++){const dk=dayK(i*step),v=test(dk);
  if(v===null)continue;
  if(v){r++;}else{if(i===0){open=true;continue}if(!started){cur=r;started=true}best=Math.max(best,r);r=0}}
 if(!started)cur=r;best=Math.max(best,r);return{cur,best,open}}
function lastFri(){const d=NOW();d.setHours(12,0,0,0);while(d.getDay()!==5)d.setDate(d.getDate()-1);return d}
function runW(test){let cur=0,best=0,r=0,started=false;const d=lastFri();
 for(let i=0;i<60;i++){const dk=dkey(d),v=test(dk);if(v)r++;else{if(i===0&&dkey(NOW())===dk){d.setDate(d.getDate()-7);continue}if(!started){cur=r;started=true}best=Math.max(best,r);r=0}d.setDate(d.getDate()-7)}
 if(!started)cur=r;best=Math.max(best,r);return{cur,best}}
function dots(test){let h='';for(let i=6;i>=0;i--){const dk=dayK(i),v=test(dk);h+=`<i class="${v===null?'ex':v?'on':''}${i===0?' td':''}"></i>`}return h}
const num=n=>L==='ar'?AR(n):String(n);
function html(){const rows=LIST().map(([id,ic,nm,t])=>({id,ic,nm,t,r:run(t,1,400)})).sort((a,b)=>b.r.cur-a.r.cur||b.r.best-a.r.best);
 const w=WEEKLY().map(([id,ic,nm,t])=>({id,ic,nm,t,r:runW(t)}));
 const top=rows[0];
 return `<div class="sk-hero">${top&&top.r.cur?`<b>${num(top.r.cur)}</b><span>${esc(X('days in a row','يومًا متتاليًا','guyyoota walitti aansan','maalmood isku xiga'))}<small>${esc(top.nm)}</small></span>`:`<span class="sk-0">${esc(X('Tick one thing today and your first streak starts.','علّم شيئًا واحدًا اليوم لتبدأ أول سلسلة.',"Har'a waan tokko mallattoo godhi.",'Maanta hal shay calaamadee.'))}</span>`}</div>
 <h3 class="sk-h">${esc(X('Every day','كل يوم','Guyyaa guyyaan','Maalin kasta'))}</h3>
 <div class="sk-list">${rows.map(x=>`<div class="sk-row ${x.r.cur?'':'z'}"><span class="sk-ic"><i class="ph ${x.ic}"></i></span><span class="sk-nm"><b>${esc(x.nm)}</b><small>${esc(X('Best','الأفضل','Isa caalu','Ugu fiican'))} ${num(x.r.best)}${x.r.open?' · '+esc(X('today still open','اليوم ما زال مفتوحًا',"har'a ammallee banaa",'maanta weli waa furan')):''}</small><span class="sk-d">${dots(x.t)}</span></span><span class="sk-n"><b>${num(x.r.cur)}</b><small>${esc(X('days','أيام','guyyaa','maalmood'))}</small></span></div>`).join('')}</div>
 <h3 class="sk-h">${esc(X('Every Friday','كل جمعة',"Jum'aa hunda",'Jimce kasta'))}</h3>
 <div class="sk-list">${w.map(x=>`<div class="sk-row ${x.r.cur?'':'z'}"><span class="sk-ic"><i class="ph ${x.ic}"></i></span><span class="sk-nm"><b>${esc(x.nm)}</b><small>${esc(X('Best','الأفضل','Isa caalu','Ugu fiican'))} ${num(x.r.best)}</small></span><span class="sk-n"><b>${num(x.r.cur)}</b><small>${esc(X('weeks','أسابيع','torban','toddobaad'))}</small></span></div>`).join('')}</div>
 <p class="stnote">${esc(X('Excused days are skipped, never counted as a break. Today stays open until it ends.','أيام العذر لا تقطع السلسلة. واليوم يبقى مفتوحًا حتى ينتهي.',"Guyyoonni dhiifamaa hin lakkaaʼaman. Har'i hamma dhumutti banaa dha.",'Maalmaha cudurdaarka lama tiriyo. Maanta way furan tahay ilaa ay dhammaato.'))}</p>`}
let TAB='streaks';
function mount(){const b=$('stB');if(!b)return;const kids=[...b.children].filter(e=>!e.classList.contains('sk-wrap')&&!e.classList.contains('sk-seg'));
 let seg=b.querySelector('.sk-seg');if(!seg){b.insertAdjacentHTML('afterbegin',`<div class="sk-seg wk-seg" role="tablist"><button data-sk="streaks" role="tab"><i class="ph ph-flame"></i>${esc(X('Streaks','السلاسل','Walitti fufiinsa','Isku xigxig'))}</button><button data-sk="stars" role="tab"><i class="ph ph-star"></i>${esc(X('Stars','النجوم','Urjii','Xiddigo'))}</button></div><div class="sk-wrap"></div>`);seg=b.querySelector('.sk-seg')}
 seg.querySelectorAll('[data-sk]').forEach(x=>{const on=x.dataset.sk===TAB;x.classList.toggle('on',on);x.setAttribute('aria-selected',on);x.onclick=()=>{TAB=x.dataset.sk;mount()}});
 const w=b.querySelector('.sk-wrap');w.innerHTML=TAB==='streaks'?html():'';w.hidden=TAB!=='streaks';kids.forEach(e=>e.hidden=TAB==='streaks')}
if(R&&R.stars&&!R.stars._sk){const o=R.stars;R.stars=function(){const r=o.apply(this,arguments);try{mount()}catch(e){console.error(e)}return r};R.stars._sk=1}
function openStreaks(){TAB='streaks';try{go('stars')}catch(e){}}
if(location.hash==='#streaks')setTimeout(openStreaks,1200);
addEventListener('hashchange',()=>{if(location.hash==='#streaks')openStreaks()});
window.FQSTK={open:openStreaks,html,LIST};
})();
