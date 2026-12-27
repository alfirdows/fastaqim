/* Good deeds tracker (26 Dec 2026)  (c) Fastaqim, all rights reserved.
   Counts only what the person marked: dhikr said (adhkar + tasbih), Qur'an pages of a khatmah, and the ayah of the day.
   The number is the MINIMUM the texts promise, never more: every good deed is written ten times (Qur'an 6:160), and every letter of the
   Qur'an is a good deed written ten times (Tirmidhi 2910). Kept per day in S.hs[day]={d:dhikr,g:dhikr in games,q:letters}.
   LT = Arabic letters on each of the 604 pages, counted from data/mushaf/all.json (written letters only, no vowel signs). */
(function(){'use strict';
const LT=[139,160,560,564,499,589,601,547,540,555,575,517,538,509,508,512,515,542,608,551,543,555,547,562,569,545,591,500,538,673,466,511,605,523,562,623,631,571,491,490,478,574,524,546,522,464,550,547,551,531,512,531,559,589,545,529,538,563,569,528,530,567,587,530,554,560,520,566,437,585,552,589,591,505,561,496,629,558,426,521,440,493,486,503,575,595,619,505,544,649,557,600,472,645,543,521,494,512,543,598,572,567,611,539,544,526,604,527,487,435,566,533,505,506,508,586,673,649,557,503,473,568,653,569,617,544,610,515,514,642,611,569,563,528,577,520,524,533,595,565,540,545,552,543,428,497,518,519,541,600,470,620,591,611,582,615,547,533,514,501,470,594,524,523,547,542,523,524,573,516,476,569,553,591,560,534,475,541,538,545,498,533,526,548,544,593,539,506,570,509,474,497,496,528,478,537,495,513,542,591,531,527,563,532,498,542,460,513,548,513,598,581,598,580,557,496,599,585,551,565,495,520,554,559,574,552,530,607,531,570,526,529,535,543,475,539,538,508,584,526,569,570,544,515,522,512,551,530,480,530,634,630,583,569,415,513,508,530,542,533,513,469,541,512,530,565,444,482,524,567,545,574,578,594,516,518,520,525,463,517,534,474,603,553,585,634,558,545,546,546,548,568,532,544,541,541,590,584,577,560,570,572,614,638,403,515,549,569,607,557,529,462,526,578,554,604,557,526,551,517,582,456,565,535,488,534,518,519,466,441,447,468,571,530,502,577,531,543,479,532,497,482,585,598,585,567,531,518,520,607,600,606,565,609,596,609,584,489,496,527,520,562,527,543,542,483,536,554,596,540,577,566,544,577,547,515,568,562,570,624,506,512,550,575,471,502,582,517,522,504,538,552,574,546,563,474,561,529,501,491,490,515,580,470,554,507,525,577,586,549,481,550,569,530,494,552,490,511,596,608,557,520,598,546,545,572,606,471,569,551,535,579,584,498,607,545,543,536,609,455,544,541,559,521,492,543,575,547,571,513,531,538,542,599,593,568,590,475,576,606,561,493,524,539,509,535,477,526,528,534,492,518,488,480,520,541,501,596,598,526,573,532,502,549,519,588,613,537,444,538,575,537,525,525,558,452,565,435,578,558,653,516,609,611,589,547,623,646,531,585,500,579,585,564,522,630,601,491,602,467,579,603,467,560,542,530,583,463,589,586,412,582,564,455,554,563,473,618,621,571,574,515,644,631,499,590,552,506,622,667,497,693,509,522,510,583,486,537,642,531,541,541,590,467,651,524,605,505,581,545,593,522,572,519,548,623,517,514,665,477,568,487,499,558,546,431,445,587,480,463,479,448,458,453,452,377,442,429,367,313,300,231,256,198];
const X=(en,ar,om,so)=>typeof LX!=='undefined'&&LX==='om'&&om?om:typeof LX!=='undefined'&&LX==='so'&&so?so:T(en,ar);
const day=()=>{S.hs=S.hs||{};const k=dkey(NOW());const o=S.hs[k]=S.hs[k]||{d:0,q:0};
 /* dhikr said in the games (game-next.html zkAdd keeps today's count in fastaqim.zk) */
 try{const z=JSON.parse(localStorage.getItem('fastaqim.zk')||'null');if(z&&z.d===k){const g=Object.values(z.n||{}).reduce((a,n)=>a+(+n||0),0);if(g>(o.g||0))o.g=g}}catch(e){}return o};
/* first run: the last 7 days of dhikr are already on this phone */
if(!S.hs){S.hs={};try{const t=store('tsbDay')||{};Object.keys(t).forEach(k=>{if(t[k]>0)S.hs[k]={d:t[k],q:0}})}catch(e){}}
const sum=o=>o?((o.d||0)+(o.g||0)+(o.q||0))*10:0;
window.fqDeedDhikr=n=>{const o=day();o.d=Math.max(0,(o.d||0)+n);save()};
/* pages a..b as "done" counts, halves allowed (0 to 0.5 is the first half of page 1) */
const pages=(a,b)=>{let n=0;for(let p=Math.floor(a);p<Math.ceil(b)&&p<604;p++)n+=LT[p]*(Math.min(b,p+1)-Math.max(a,p));return Math.floor(n)};
window.fqDeedPages=(a,b)=>{day().q+=pages(a,b);save()};
window.fqDeedAyat=ks=>{let n=0;(ks||[]).forEach(k=>{if(QD[k])n+=(QD[k].a.match(/[\u0621-\u063a\u0641-\u064a\u0671]/g)||[]).length});day().q+=n;save()};
const fmt=n=>AR(n.toLocaleString('en'));
function info(){openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${X('How good deeds are counted','كيف تُحسب الحسنات','Akkaataa lakkoofsaa','Sida loo xisaabiyo')}</h1>${XB}</div><div class="hs-i">
 <p>${X('We count only what you marked here, and only the least that is promised. Your real reward is with Allah, and He gives more to whom He wills.','نحسب فقط ما سجّلته هنا، وأقل ما وُعد به. وأجرك الحقيقي عند الله، وهو يضاعف لمن يشاء.')}</p>
 <blockquote><p lang="ar" dir="rtl">مَنْ جَاءَ بِالْحَسَنَةِ فَلَهُ عَشْرُ أَمْثَالِهَا</p><small>${X('Each dhikr is a good deed, written at least 10 times.','كل ذكر حسنة، تُكتب بعشر أمثالها على الأقل.')}</small><a href="https://quran.com/6/160" target="_blank" rel="noopener">${X("Qur'an, Surah Al-An'am 6:160",'القرآن، سورة الأنعام ٦:١٦٠')} ↗</a></blockquote>
 <blockquote><p lang="ar" dir="rtl">مَنْ قَرَأَ حَرْفًا مِنْ كِتَابِ اللَّهِ فَلَهُ بِهِ حَسَنَةٌ وَالْحَسَنَةُ بِعَشْرِ أَمْثَالِهَا</p><small>${X("Each letter of the Qur'an is a good deed, written 10 times. We count the letters on the pages you marked as read.",'كل حرف من القرآن حسنة، والحسنة بعشر أمثالها. نعدّ حروف الصفحات التي سجّلت قراءتها.')}</small><a href="https://sunnah.com/tirmidhi:2910" target="_blank" rel="noopener">${X('Tirmidhi 2910 · hasan','الترمذي ٢٩١٠ · حسن')} ↗</a></blockquote></div>`)}
function card(){const B=$('stB');if(!B)return;day();const now=NOW(),D=[];for(let i=6;i>=0;i--){const d=new Date(now);d.setDate(d.getDate()-i);D.push([d,S.hs[dkey(d)]||{d:0,q:0}])}
 const t=D[6][1],all=Object.values(S.hs).reduce((a,o)=>a+sum(o),0),wk=D.reduce((a,x)=>a+sum(x[1]),0),mx=Math.max(1,...D.map(x=>sum(x[1]))),loc=L==='ar'?'ar':(LI>=0?LX:'en');
 const old=$('hsCard');if(old)old.remove();const el=document.createElement('div');el.className='kh hs';el.id='hsCard';
 el.innerHTML=`<div class="hs-h"><h3>${X('Good deeds, at least','حسنات، على الأقل','Hojii gaarii, xiqqaate','Xasanaad, ugu yaraan')}</h3><button class="hs-ib" id="hsI" aria-label="${X('How this is counted','كيف تُحسب')}"><i class="ph ph-info"></i></button></div>
 <div class="hs-n"><b>${fmt(sum(t))}</b><small>${X('today','اليوم','harʼa','maanta')}</small></div>
 <div class="hs-s"><span><i class="ph ph-hand-tap"></i>${X('Dhikr','الذكر','Zikrii','Dikri')} <b>${fmt(((t.d||0)+(t.g||0))*10)}</b></span><span><i class="ph ph-book-open-text"></i>${X("Qur'an",'القرآن',"Qur'aana",'Quraan')} <b>${fmt((t.q||0)*10)}</b></span></div>
 <div class="hs-b">${D.map(([d,o],i)=>`<div class="${i===6?'td':''}" title="${fmt(sum(o))}"><span><i style="height:${sum(o)?Math.max(6,Math.round(sum(o)/mx*100)):0}%"></i></span><small>${d.toLocaleDateString(loc,{weekday:'short'}).slice(0,2)}</small></div>`).join('')}</div>
 <div class="hs-f"><span>${X('This week','هذا الأسبوع','Torban kana','Toddobaadkan')} <b>${fmt(wk)}</b></span><span>${X('Since you started','منذ بدأت','Erga jalqabdee','Tan iyo bilowgii')} <b>${fmt(all)}</b></span></div>
 <p class="stnote">${X('The least that is promised. Allah gives more to whom He wills.','أقل ما وُعد به، والله يضاعف لمن يشاء.')}</p>`;
 const a=B.querySelector('.stg');a?a.after(el):B.prepend(el);$('hsI').onclick=info}
const _s=R.stars;R.stars=function(){const r=_s.apply(this,arguments);try{card()}catch(e){console.warn('deeds',e)}return r};
if($('s-stars')&&$('s-stars').classList.contains('on'))R.stars();
window.FQDEEDS={pages,sum,card,today:()=>sum(day())};
})();
/* More > Watch it being built */
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#mWatch'))location.href=location.pathname.replace(/[^/]*$/,'')+'live/'});
