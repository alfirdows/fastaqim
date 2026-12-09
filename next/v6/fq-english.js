/* Fastaqim -> Daily English link (9 Dec 2026)  (c) Fastaqim, all rights reserved.
   - Home card under "Everything": opens the separate Daily English site (english/), same tab.
   - Shows English progress saved on THIS phone (localStorage 'daily-english-v1'): "Lesson 2 done today" or the next lesson.
   - "Plan it": adds a daily "English lesson" block at a chosen time to the planner (S.life.sch), so the coach reminds at that time.
   Progress from another phone needs an account (comes with the Firebase move). No images of beings, no music. */
(function(){'use strict';
if(typeof S!=='object'||typeof R!=='object'||window.FQEN)return;
const X=(en,ar,om)=>L==='ar'?ar:(LI===0&&om)?om:en;
const E=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const ID='english-lesson';
function prog(){try{return JSON.parse(localStorage.getItem('daily-english-v1')||'null')}catch(e){return null}}
function dk(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function status(){const p=prog();if(!p||!p.placed)return X('Find your level in 5 minutes','حدّد مستواك في ٥ دقائق','Sadarkaa kee daqiiqaa 5 keessatti argadhu');
 const today=p.days&&p.days[dk()];const l=p.last;
 if(today&&l)return X('Done today: Level '+l.lv+(l.ls<4?', lesson '+l.ls:', test passed'),'أُنجز اليوم: المستوى '+l.lv,'Har\'a xumurame: Sadarkaa '+l.lv+(l.ls<4?', barnoota '+l.ls:''));
 let ls=1;while(ls<=3&&p.done&&p.done[p.level+'-'+ls])ls++;
 return X('Next: Level '+p.level+(ls<4?', lesson '+ls:', test'),'التالي: المستوى '+p.level,'Itti aanu: Sadarkaa '+p.level+(ls<4?', barnoota '+ls:', qormaata'))}
const blocks=()=>(S.life=S.life||{},S.life.sch=S.life.sch||[],S.life.sch);
const block=()=>blocks().find(b=>b.id===ID);
const f12_=t=>typeof f12==='function'?f12(t):t;
function plan(){const b=block(),cur=b?b.s:'15:00';
 const html=`<div class="hd sub"><span style="width:44px"></span><h1>${X('English lesson','درس الإنجليزية','Barnoota Ingiliffaa')}</h1>${typeof XB==='string'?XB:''}</div>
 <div class="fm" style="padding:8px 18px 24px"><label>${X('Every day at','كل يوم الساعة','Guyyaa guyyaatti sa\'aa')}<input type="time" id="fqenT" value="${cur}" style="font-size:22px"></label>
 <button class="fqen-b" id="fqenOk">${X('Save','حفظ','Olkaa\'i')}</button>${b?`<button class="danger" id="fqenDel">${X('Remove from my plan','إزالة من خطتي','Karoora koo keessaa baasi')}</button>`:''}</div>`;
 openSheet(html);
 document.getElementById('fqenOk').onclick=()=>{const v=document.getElementById('fqenT').value||'15:00';const[h,m]=v.split(':').map(Number);const e=h*60+m+20;
  const end=String(Math.floor(e/60)%24).padStart(2,'0')+':'+String(e%60).padStart(2,'0');
  const x=block()||{id:ID,who:['me'],k:'flex',st:[]};Object.assign(x,{t:X('English lesson (Daily English)','درس الإنجليزية','Barnoota Ingiliffaa'),s:v,e:end,d:[0,1,2,3,4,5,6],sec:h<12?'am':'eve'});
  if(!block())blocks().push(x);save();closeSheet();try{window.FQWK&&FQWK.rer()}catch(e){}draw();
  if(typeof toast==='function')toast(X('Added to your plan: '+f12_(v),'أضيف إلى خطتك: '+f12_(v),'Karoora keessatti dabalame: '+f12_(v)))};
 const d=document.getElementById('fqenDel');if(d)d.onclick=()=>{const i=blocks().indexOf(block());if(i>=0)blocks().splice(i,1);save();closeSheet();try{window.FQWK&&FQWK.rer()}catch(e){}draw()}}
function draw(){const home=document.getElementById('s-home');if(!home)return;let c=document.getElementById('fqEn');
 if(!c){c=document.createElement('section');c.id='fqEn';c.className='fqen'}
 /* after the Ramadan card when it shows, so the countdown stays right under the essentials */const anchor=document.getElementById('fqmQ')||document.getElementById('fqmH')||document.getElementById('fhHub');if(anchor){if(anchor.nextElementSibling!==c)anchor.insertAdjacentElement('afterend',c)}else if(!c.parentNode)home.appendChild(c);
 const b=block();
 c.innerHTML=`<button type="button" class="fqen-m" id="fqenGo"><span class="fqen-i" aria-hidden="true">Aa</span><span class="fqen-t"><b>Daily English</b><small>${E(status())}</small></span><i class="ph ph-caret-right" aria-hidden="true"></i></button>
 <button type="button" class="fqen-p" id="fqenPl"><i class="ph ph-clock" aria-hidden="true"></i>${b?X('Every day at '+f12_(b.s),'يوميًا '+f12_(b.s),'Guyyaa guyyaan '+f12_(b.s)):X('Plan a time','حدّد وقتًا','Yeroo murteessi')}</button>`;
 document.getElementById('fqenGo').onclick=()=>{location.href='english/'};
 document.getElementById('fqenPl').onclick=plan}
if(R.home){const _h=R.home;R.home=function(){const r=_h.apply(this,arguments);try{draw()}catch(e){console.error(e)}return r}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')try{draw()}catch(e){}});
try{draw()}catch(e){console.error(e)}
window.FQEN={draw,plan};
})();
