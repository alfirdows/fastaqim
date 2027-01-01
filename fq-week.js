/* Fastaqim "My week" (1 Dec 2026)  (c) Fastaqim, all rights reserved.
   - A personal weekly schedule made of blocks: Fixed (work, classes, halaqat), Can move (rest, prep, free) and On top
     (things done while waiting inside another block, e.g. listening to a lecture during a halaqa).
   - Calendar › Day: press and hold a block, then drag it like a sticker; blocks that can move slide out of the way,
     blocks on top move with their parent. Pull the small handle to make it longer. Undo after every change.
   - Steps: any block or to-do opens its steps (suggested automatically, editable). Tick them in any order;
     a thin line shows how far you got, even half way.
   - Days off: weekday-only blocks hide and weekend blocks show.
   - The owner's own week is filled in once, only in the owner's account. Everyone else gets the same sections, empty.
   Data: S.life.sch (shared with the family schedule and the voice planner) + S.wk {seeded, ov, sd, off}.
   Uses the page's globals: $, $$, T, L, LI, S, save, R, openSheet, closeSheet, XB, toast, undoToast, vib, esc, AR, f12, dkey, NOW, FQA. */
(function(){'use strict';
const X=(en,ar,om,so)=>L==='ar'?ar:(LI===0&&om)?om:(LI===1&&so)?so:(LI>=0&&typeof DICT==='object'&&DICT[en])?DICT[en][LI]:en;
const pad=n=>String(n).padStart(2,'0'),hm=m=>pad(Math.floor(((m%1440)+1440)%1440/60))+':'+pad(((m%60)+60)%60),toM=s=>{const[h,m]=String(s).split(':').map(Number);return h*60+m};
const fm=m=>f12(hm(Math.min(m,1439))),dOf=k=>new Date(k+'T12:00:00'),today=()=>dkey(NOW());
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const IC=(n,s)=>`<i class="ph ph-${n}"${s?` style="font-size:${s}px"`:''}></i>`;
const loc=()=>L==='ar'?'ar':(typeof LX==='string'&&LX!=='en'?LX:'en-US');
const DN=i=>new Date(2026,10,15+i).toLocaleDateString(loc(),{weekday:'short'});
const LFs=()=>(S.life=S.life||{},S.life.sch=S.life.sch||[],S.life.fam=S.life.fam||[],S.life.sch);
const WK=()=>(S.wk=S.wk||{},S.wk.ov=S.wk.ov||{},S.wk.sd=S.wk.sd||{},S.wk.off=S.wk.off||{},S.wk);
const cat=t=>window.FQV&&FQV.catOf?FQV.catOf(t):'other';

/* ---------------- which blocks are on a day ---------------- */
const isOff=k=>{const o=WK().off[k];if(o!=null)return !!o;const g=dOf(k).getDay();return g===0||g===6};
const uidNow=()=>{try{const u=window.FQA&&FQA.user&&FQA.user();return u?u.id:null}catch(e){return null}};
/* her blocks ('me') show only on her own account: hidden whenever a different account is signed in on this device */
const meOK=()=>{const o=WK().uid,u=uidNow();return !o||!u||o===u};
const mine=x=>x.who.includes('me')?meOK():x.who.includes('all')||(S.vp&&S.vp.me&&x.who.includes(S.vp.me))||!S.life.fam.length;
const HZ=[['2026-12-01',"al-Hadid","الحديد"],['2026-12-02',"al-Mujadila","المجادلة"],['2026-12-03',"al-Hashr","الحشر"],['2026-12-04',"al-Mumtahanah","الممتحنة"],['2026-12-05',"as-Saff","الصف"],['2026-12-06',"al-Jumu'ah","الجمعة"],['2026-12-07',"al-Munafiqun","المنافقون"],['2026-12-08',"at-Taghabun","التغابن"],['2026-12-09',"at-Talaq","الطلاق"],['2026-12-10',"at-Tahrim","التحريم"]];
function titleOn(x,k){if(x.key!=='hifz')return x.t;const h=HZ.find(z=>z[0]===k);if(h)return X('Hifz: Surah '+h[1],'حفظ: سورة '+h[2]);if(k>HZ[HZ.length-1][0])return X('Hifz: ½ page','حفظ: نصف صفحة');return x.t}
function onDay(x,k){const g=dOf(k).getDay();if(!mine(x))return false;
 if(x.wk==='work'){if(isOff(k))return false;if(x.d.length>=5&&!x.d.includes(g))return true}
 else if(x.wk==='off'){if(!isOff(k))return false;if(x.d.length>=2&&!x.d.includes(g))return true}
 return x.d.includes(g)}
function blocksOn(k){const ov=WK().ov[k]||{},out=[];
 LFs().forEach(x=>{if(x.any||!onDay(x,k))return;const o=ov[x.id];if(o==='x')return;let bs=toM(x.s),be=toM(x.e);
  if(x.an&&window.FQV&&FQV.salFor){const t=FQV.salFor(k)[x.an];if(t!=null){const du=((be-bs)%1440+1440)%1440||30;bs=(t+(x.off||0))%1440;be=bs+du}}
  const s=o?o.s:bs,e=o?o.e:be;
  out.push({a:s,b:e<=s?e+1440:e,t:titleOn(x,k),sch:1,sid:x.id,lay:x.k==='lay',par:x.par,k:x.k||'fix'})});
 return out}
const blk=id=>LFs().find(x=>x.id===id);
const SALN=s=>({fajr:X('Fajr','الفجر'),dhuhr:X('Dhuhr','الظهر'),asr:X('Asr','العصر'),maghrib:X('Maghrib','المغرب'),isha:X('Isha','العشاء')})[s]||s;

/* ---------------- steps: suggested automatically, editable ---------------- */
const SUG=[[/prep for work|get ready for work|ready for work/i,[['Shower','الاستحمام'],['Get dressed','ارتداء الملابس'],['Hair and face','الشعر والوجه'],['Pack lunch and water','تجهيز الغداء والماء'],['Bag: keys, badge, phone, charger','الحقيبة: المفاتيح، البطاقة، الهاتف، الشاحن'],['Look at today\'s plan','نظرة على خطة اليوم']]],
 [/workout|exercise|stretch|gym|routine|تمرين|رياضة/i,[['Water and comfy clothes','ماء وملابس مريحة'],['Warm up: march in place, swing arms (2 min)','إحماء: مشي في المكان مع تحريك الذراعين (دقيقتان)'],['Wall push-ups ×8','ضغط على الحائط ×٨'],['Sit-to-stand from a chair ×8','الجلوس والقيام من كرسي ×٨'],['Glute bridge on the floor ×8','رفع الحوض على الأرض ×٨'],['Calf raises, hold the wall ×10','رفع الكعبين مع الاستناد للحائط ×١٠'],['Rest 30 sec, then round 2 if you feel okay','راحة ٣٠ ثانية، ثم جولة ثانية إن شعرت بخير'],['Stretch: arms, legs, back (2 min)','تمدد: الذراعان والساقان والظهر (دقيقتان)'],['Drink water','اشرب ماء']]],
 [/make food|cook|meal prep|bake|dinner|lunch|breakfast/i,[['Pick the recipe','اختيار الوصفة'],['Check the ingredients','تفقد المكونات'],['Prep: wash and chop','التحضير: الغسل والتقطيع'],['Cook','الطبخ'],['Pack leftovers','حفظ الباقي'],['Clean the kitchen','تنظيف المطبخ']]],
 [/clean|tidy|room/i,[['Clothes to the basket','الملابس إلى السلة'],['Trash out','إخراج القمامة'],['Clear the surfaces','ترتيب الأسطح'],['Make the bed','ترتيب السرير'],['Sweep or vacuum','الكنس'],['Put things back','إرجاع الأشياء لمكانها']]],
 [/laundry/i,[['Sort','الفرز'],['Wash','الغسيل'],['Dry','التجفيف'],['Fold','الطي'],['Put away','الترتيب في الخزانة']]],
 [/grocer|shop|market/i,[['Check the fridge and pantry','تفقد الثلاجة والمخزن'],['Write the list','كتابة القائمة'],['Bring bags','أخذ الأكياس'],['Shop','التسوق'],['Put things away','ترتيب المشتريات']]],
 [/study|homework|revise|exam|essay/i,[['Clear the desk','ترتيب المكتب'],['Phone away','إبعاد الهاتف'],['Open the material','فتح المادة'],['Work 25 min','عمل ٢٥ دقيقة'],['Short break','استراحة قصيرة'],['Note what you finished','تدوين ما أنجزت']]],
 [/muraja|مراجعة/i,[['Choose today\'s hizb','اختيار حزب اليوم'],['Read it looking once','قراءته نظرًا مرة'],['Recite without looking','التسميع غيبًا'],['Mark the weak spots','تحديد المواضع الضعيفة'],['Fix the weak spots','إصلاحها']]],
 [/hifz|حفظ|memori/i,[['Listen to the portion 3 times','الاستماع للمقطع ٣ مرات'],['Read it looking 5 times','القراءة نظرًا ٥ مرات'],['Recite without looking','التسميع غيبًا'],['Link it with yesterday\'s portion','ربطه بمقطع الأمس'],['Recite it to someone or record it','التسميع لأحد أو تسجيله']]],
 [/tasmee|تسميع|halaqa prep|prep: /i,[['Student list','قائمة الطالبات'],['Today\'s portions','مقاطع اليوم'],['Mushaf and notes','المصحف والملاحظات'],['Water','ماء'],['Join link ready','رابط الدخول جاهز']]],
 [/email|messages/i,[['Open the inbox','فتح البريد'],['Reply to quick ones (under 2 min)','الرد على السريع (أقل من دقيقتين)'],['Star the bigger ones','تمييز الأكبر'],['Group messages','رسائل المجموعات'],['Close the app','إغلاق التطبيق']]],
 [/news|gaza|غزة/i,[['Set a 10-min timer','مؤقت ١٠ دقائق'],['World news from a trusted source','أخبار العالم من مصدر موثوق'],['Gaza update','آخر أخبار غزة'],['Make du\'a for them','الدعاء لهم'],['Close the app','إغلاق التطبيق']]],
 [/fajr|adhkar/i,[['Wudu','الوضوء'],['Pray Fajr','صلاة الفجر'],['Morning adhkar','أذكار الصباح']]],
 [/qur'?an|قرآن/i,[['Open the mushaf','فتح المصحف'],['Read','القراءة'],['Mark where you stopped','تحديد موضع التوقف']]],
 [/sleep/i,[['Phone charging, away from bed','الهاتف يشحن بعيدًا عن السرير'],['Wudu','الوضوء'],['Adhkar before sleep','أذكار النوم'],['Alarm for Fajr','منبّه الفجر']]],
 [/call|phone/i,[['Find the number','إيجاد الرقم'],['Note what to say','تدوين ما ستقوله'],['Call','الاتصال'],['Write the next step','تدوين الخطوة التالية']]],
 [/admin/i,[['Messages from the halaqa','رسائل الحلقة'],['Attendance and records','الحضور والسجلات'],['Plan next week','خطة الأسبوع القادم'],['Reply to parents','الرد على الأهالي']]],
 [/edit|website|pictures/i,[['Pick the photos','اختيار الصور'],['Edit','التعديل'],['Export','التصدير'],['Update the website','تحديث الموقع'],['Check it on the phone','التأكد على الهاتف']]],
 [/work|shift/i,[['Arrive and settle','الوصول والاستقرار'],['Today\'s sessions','جلسات اليوم'],['Notes and data','الملاحظات والبيانات'],['Lunch break','استراحة الغداء'],['Wrap up','الإنهاء']]],
 [/rest|free/i,[['Water','ماء'],['Something calm you enjoy','شيء هادئ تستمتع به']]]];
function suggest(t){const pp=(window.FQPOP||[]).find(p=>p&&p.t&&String(p.t).trim().toLowerCase()===String(t||'').trim().toLowerCase()&&Array.isArray(p.steps)&&p.steps.length);if(pp)return pp.steps.slice(0,12).map(x=>({id:uid(),t:String(x)}));const s=SUG.find(x=>x[0].test(t||''));const l=s?s[1]:[['Get ready','التجهيز'],['Do the main part','الجزء الأساسي'],['Finish and tidy up','الإنهاء والترتيب']];return l.map(p=>({id:uid(),t:L==='ar'?p[1]:p[0]}))}

/* ---------------- the owner's own week (seeded once, owner account only) ---------------- */
const WD=[1,2,3,4,5],WE=[0,6],ALL=[0,1,2,3,4,5,6],NOTHU=[0,1,2,3,5,6],NOTHUFRI=[0,1,2,3,6];
function seedList(){const b=(t,s,e,d,k,o)=>Object.assign({id:'my-'+uid(),t,s,e,d,who:['me'],k},o||{});const L1=[];
 /* v2 (Dec 2026): small blocks, Fajr-anchored hifz while fresh, one rest block, buffers, muraja'a split in two, evening wind-down */
 const fajr=b(X('Fajr + morning adhkar','الفجر وأذكار الصباح'),'05:50','06:00',ALL,'fix',{sec:'am',an:'fajr',off:0});
 const hz=b(X('Hifz: today’s new portion','الحفظ: مقدار اليوم الجديد'),'06:00','06:30',ALL,'fix',{sec:'am',key:'hifz',an:'fajr',off:10});
 const wo=b(X('Gentle workout (10 min)','تمرين خفيف (١٠ دقائق)'),'06:30','06:40',WD,'flex',{sec:'am',wk:'work'});
 const prep=b(X('Get ready for work','التجهّز للعمل'),'06:40','07:00',WD,'flex',{sec:'am',wk:'work'});
 const wo2=b(X('Gentle workout (20 min)','تمرين خفيف (٢٠ دقيقة)'),'06:30','06:50',WE,'flex',{sec:'am',wk:'off'});
 const work=b(X('Work','العمل'),'07:00','16:00',WD,'fix',{sec:'work',wk:'work'});
 const lunch=b(X('Dhuhr + lunch: step away from the screen','الظهر والغداء: ابتعد عن الشاشة'),'12:30','12:50',WD,'lay',{sec:'work',wk:'work',par:work.id,an:'dhuhr',off:0});
 const way=b(X('Way home','طريق العودة'),'16:00','17:00',WD,'flex',{sec:'work',wk:'work'});
 const lis=b(X('Muraja’a: listen to half a hizb (audio, on the drive)','المراجعة: استماع لنصف حزب (صوتًا، أثناء القيادة)'),'16:00','16:30',WD,'lay',{sec:'work',wk:'work',par:way.id});
 const adm=b(X("Admin + editing (only if you're not driving)",'إدارة وتعديل (إن لم تكن تقود)'),'16:30','16:55',WD,'lay',{sec:'work',wk:'work',par:way.id});
 const rest=b(X('Home: rest and a snack','البيت: راحة ووجبة خفيفة'),'17:00','17:30',WD,'flex',{sec:'eve',wk:'work'});
 const news=b(X('News + Gaza (10 min)','الأخبار وغزة (١٠ دقائق)'),'17:00','17:10',WD,'lay',{sec:'eve',wk:'work',par:rest.id});
 const zik=b(X("Zikra Qur'an class",'درس ذكرى للقرآن'),'17:30','18:30',WD,'fix',{sec:'cls',wk:'work'});
 const din=b(X('Dinner (eat properly)','العشاء (كُل جيدًا)'),'18:30','18:50',WD,'flex',{sec:'cls',wk:'work'});
 const tp=b(X("Prep: tasmee' halaqa",'تحضير حلقة التسميع'),'18:50','19:00',NOTHU,'flex',{sec:'cls'});
 const tas=b('حلقة تسميع أسماء الله','19:00','21:00',NOTHU,'fix',{sec:'cls'});
 const bad=b(X('Shaykh Abdurrazzaq al-Badr: listen while waiting','الشيخ عبد الرزاق البدر: استماع أثناء الانتظار'),'19:00','19:45',NOTHU,'lay',{sec:'cls',par:tas.id});
 const wait=b(X('Waiting for students: prep hifz or a lecture','انتظار الطالبات: تحضير الحفظ أو درس'),'20:00','20:30',NOTHU,'lay',{sec:'cls',par:tas.id});
 const em=b(X('Emails + group messages','البريد ورسائل المجموعات'),'20:30','21:00',ALL,'lay',{sec:'eve',par:tas.id});
 const hh=b('حلقة الحفظ: أقرأ ثم أغادر','20:30','23:30',NOTHUFRI,'flex',{sec:'hz'});
 const rec=b(X('Say today’s hifz from memory (10 min)','سرد مقدار اليوم من الحفظ (١٠ دقائق)'),'21:00','21:10',ALL,'fix',{sec:'hz',key:'hifz'});
 const mr=b(X("Muraja'a: the other half of the hizb",'المراجعة: النصف الآخر من الحزب'),'21:10','21:40',ALL,'fix',{sec:'hz'});
 const wd=b(X('Wind down: wudu, phone away, sleep adhkar','الاستعداد للنوم: وضوء، إبعاد الهاتف، أذكار النوم'),'22:30','23:00',ALL,'fix',{sec:'eve'});
 wd.st=[X('Wudu','الوضوء'),X('Phone away','إبعاد الهاتف'),X('Sleep adhkar','أذكار النوم')].map(t=>({id:uid(),t}));
 const sl=b(X('Sleep','النوم'),'23:00','23:30',ALL,'fix',{sec:'eve'});
 const cook=b(X('Breakfast + cook','الفطور والطبخ'),'07:00','08:30',WE,'flex',{sec:'we',wk:'off'});
 const rs=b(X('Rest','راحة'),'08:30','09:30',WE,'flex',{sec:'we',wk:'off'});
 const q2=b(X("Muraja'a: a full hizb",'المراجعة: حزب كامل'),'09:30','10:30',WE,'fix',{sec:'we',wk:'off'});
 const fr=b(X('Free','وقت حر'),'10:30','11:30',WE,'flex',{sec:'we',wk:'off'});
 const nw2=b(X('News + Gaza (10 min)','الأخبار وغزة (١٠ دقائق)'),'10:30','10:40',WE,'lay',{sec:'we',wk:'off',par:fr.id});
 const one=b(X('One thing that matters (45 min focus)','شيء واحد مهم (٤٥ دقيقة تركيز)'),'11:30','12:15',WE,'flex',{sec:'we',wk:'off'});
 const lu2=b(X('Dhuhr + lunch','الظهر والغداء'),'12:15','13:00',WE,'flex',{sec:'we',wk:'off',an:'dhuhr',off:0});
 const ad=b(X('Admin work for the halaqa','أعمال إدارة الحلقة'),'13:00','16:00',[6],'fix',{sec:'x'});
 const ed=b(X('Editing pictures + website','تعديل الصور والموقع'),'13:00','16:00',[0],'flex',{sec:'x'});
 const fam=b(X('Family + a free evening','العائلة وأمسية حرة'),'17:00','19:00',WE,'flex',{sec:'we',wk:'off'});
 const sup=b('إشراف حلقة تصحيح','23:00','23:59',[3],'fix',{sec:'x'});
 const tuh=b('حلقة تحفة الأطفال','00:00','01:00',[0],'fix',{sec:'x'});
 L1.push(fajr,hz,wo,prep,wo2,work,lunch,way,lis,adm,rest,news,zik,din,tp,tas,bad,wait,em,hh,rec,mr,wd,sl,cook,rs,q2,fr,nw2,one,lu2,ad,ed,fam,sup,tuh);
 L1.forEach(x=>{if(!x.st)x.st=suggest(x.key==='hifz'?'hifz':x.t);x.seed=1;x.sv=2});return L1}
async function seedOwner(){const w=WK();const u=window.FQA&&FQA.user&&FQA.user();if(!u)return;
 if(w.seeded&&(w.seedV||0)>=2)return;if(w.seeded&&w.uid&&w.uid!==u.id)return;
 try{const sb=await FQA.sb();const r=await sb.rpc('is_admin');if(r.error||r.data!==true)return}catch(e){return}
 if(WK().seeded&&(WK().seedV||0)>=2)return;
 const first=!WK().seeded,before=JSON.stringify(LFs()),old=LFs().filter(x=>x.seed&&x.sv!==2).map(x=>x.id);
 S.life.sch=LFs().filter(x=>!(x.seed&&x.sv!==2));old.forEach(id=>{Object.keys(WK().ov).forEach(k=>{if(WK().ov[k])delete WK().ov[k][id]})});
 LFs().push(...seedList());WK().seeded=WK().seeded||Date.now();WK().seedV=2;WK().uid=u.id;save();rer();
 if(first)toast(X('Your week is in the Calendar','أسبوعك الآن في التقويم'));
 else undoToast(X('Your new daily schedule is ready','جدولك اليومي الجديد جاهز'),()=>{S.life.sch=JSON.parse(before);WK().seedV=2;save();rer()})}
/* ---------------- block sheet: edit, steps, kind, days, link ---------------- */
const KN=()=>[['fix',X('Fixed','ثابت'),'lock-simple'],['flex',X('Can move','قابل للتحريك'),'arrows-out-line-vertical'],['lay',X('On top','فوق غيره'),'stack']];
const SECS=()=>[['am',X('Morning','الصباح')],['work',X('Work / school','العمل / الدراسة')],['cls',X('Classes & halaqat','الدروس والحلقات')],['eve',X('Evening','المساء')],['hz',X("Qur'an & hifz",'القرآن والحفظ',"Qur'aana fi hifzii","Qur'aanka iyo xifdiga")],['free',X('When I’m free','عندما أتفرغ','Yeroon bilisa ta’u','Markaan firaaqo helo')],['we',X('Weekend','نهاية الأسبوع')],['x',X('Weekly extras','إضافات أسبوعية')]];
function stepsHTML(list,done,pre){const n=list.length,d=list.filter(s=>done.includes(s.id)).length;
 return `<div class="wk-sp"><div class="wk-sph"><b>${X('Steps','الخطوات')}</b><span class="wk-bar" aria-label="${d} / ${n}"><i style="width:${n?d/n*100:0}%"></i></span></div>
 <p class="wk-spn">${X('Tap a step to change its words. Drag ⋮⋮ to move it.','اضغط على الخطوة لتعديلها، واسحب ⋮⋮ لتغيير ترتيبها.','Jecha jijjiiruuf tuqi. Sochoosuuf ⋮⋮ harkisi.','Taabo si aad u beddesho. ⋮⋮ jiid si aad u dhaqaajiso.')}</p>
 <div class="wk-sl">${list.map(s=>`<div class="wk-st${done.includes(s.id)?' on':''}" data-${pre}row="${s.id}">${n>1?`<button class="wk-grip" data-${pre}m="${s.id}" aria-label="${X('Hold and drag to move','اسحب لتغيير الترتيب','Harkisi','Jiid')}">${IC('dots-six-vertical',18)}</button>`:''}<button class="cb${done.includes(s.id)?' on':''}" data-${pre}k="${s.id}" aria-label="${X('Done','تم')}">✓</button><textarea rows="1" data-${pre}e="${s.id}" dir="auto" maxlength="120" enterkeyhint="done">${esc(s.t)}</textarea><button class="wk-x" data-${pre}r="${s.id}" aria-label="${X('Remove','إزالة')}">${IC('x',15)}</button></div>`).join('')}</div>
 <div class="wk-sa"><button data-${pre}a>${IC('plus',16)}${X('Add a step','أضف خطوة')}</button>${n?'':`<button data-${pre}g>${IC('magic-wand',16)}${X('Suggest steps','اقترح خطوات')}</button>`}</div></div>`}
function bindSteps(box,list,getDone,setDone,pre,redraw){
 $$(`[data-${pre}k]`,box).forEach(b=>b.onclick=()=>{const id=b.dataset[pre+'k'],d=getDone(),i=d.indexOf(id);if(i>=0)d.splice(i,1);else{d.push(id);vib(12)}setDone(d);redraw();const all=list.length&&list.every(s=>d.includes(s.id));if(all&&i<0){vib([18,40,18]);try{const nb=box.querySelector(`[data-${pre}k="${id}"]`);if(window.ciBurst&&nb)ciBurst(nb)}catch(e){}toast(X('All steps done. MashaAllah!','أنجزت كل الخطوات. ما شاء الله!'))}});
 $$(`[data-${pre}e]`,box).forEach(b=>{const fit=()=>{b.style.height='auto';b.style.height=b.scrollHeight+'px'};fit();requestAnimationFrame(fit);b.addEventListener('input',fit);b.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();b.blur()}})});
 $$(`[data-${pre}e]`,box).forEach(b=>b.onchange=()=>{const s=list.find(x=>x.id===b.dataset[pre+'e']);const v=b.value.trim();if(s&&v){s.t=v;save()}});
 $$(`[data-${pre}r]`,box).forEach(b=>b.onclick=()=>{const i=list.findIndex(x=>x.id===b.dataset[pre+'r']);if(i>=0){const s=list.splice(i,1)[0];save();redraw();undoToast(X('Step removed','حُذفت الخطوة'),()=>{list.splice(i,0,s);save();redraw()})}});
 const a=box.querySelector(`[data-${pre}a]`);if(a)a.onclick=()=>{list.push({id:uid(),t:''});save();redraw();const ins=$$(`[data-${pre}e]`,box);const last=ins[ins.length-1];if(last)last.focus()};
 const g=box.querySelector(`[data-${pre}g]`);if(g)g.onclick=()=>{list.push(...suggest(g.dataset.t||''));save();redraw()}
 /* drag to reorder (8 Dec): hold the grip, move, let go */
 $$(`[data-${pre}m]`,box).forEach(h=>{h.style.touchAction='none';h.onpointerdown=e=>{e.preventDefault();const row=h.closest('.wk-st'),wrap=row.parentNode;const rows=[...wrap.children];const r0=row.getBoundingClientRect(),y0=e.clientY;let to=rows.indexOf(row);const from=to;
  row.classList.add('drag');vib(10);try{h.setPointerCapture(e.pointerId)}catch(_){}
  const mids=rows.map(r=>{const b=r.getBoundingClientRect();return b.top+b.height/2});
  h.onpointermove=ev=>{const dy=ev.clientY-y0;row.style.transform=`translateY(${dy}px)`;const c=r0.top+r0.height/2+dy;let t=0;mids.forEach((m,i)=>{if(i!==from&&c>m)t++});if(t!==to){to=t;let k=0;rows.forEach((r,i)=>{if(i===from)return;const shift=(i>from&&i<=to)?-r0.height:(i<from&&i>=to)?r0.height:0;r.style.transform=shift?`translateY(${shift}px)`:'';k++});vib(6)}};
  h.onpointerup=h.onpointercancel=()=>{h.onpointermove=h.onpointerup=h.onpointercancel=null;rows.forEach(r=>{r.style.transform=''});row.classList.remove('drag');if(to!==from){const it=list.splice(from,1)[0];list.splice(to,0,it);save();redraw()}}}})}
function blockSheet(id,k,fw){const x=blk(id);if(!x)return;let MORE=false; /* 8 Dec: days, kind, link and delete sit under More options, so the sheet shows one clear thing */k=k||today();x.st=x.st||[];const w=WK();
 let d=[...x.d],kind=x.k||'fix';const ov=(w.ov[k]||{})[x.id];const cur0=x.an?blocksOn(k).find(q=>q.sid===x.id):null,S0=cur0?hm(cur0.a):x.s,E0=cur0?hm(cur0.b%1440):x.e;
 const draw=()=>{const done=((w.sd[k]||{})[x.id])||[];
  openSheet(`<div class="hd sub"><button class="tlk" id="wbC">${X('Cancel','إلغاء')}</button><h1>${X('Edit','تعديل')}</h1><button class="tlk b" id="wbOk">${X('Save','حفظ')}</button></div>
  <div class="wk-sh">
   <input class="wk-tt" id="wbT" value="${esc(x.t)}" dir="auto" maxlength="80" aria-label="${X('Title','العنوان')}">
   <p class="wk-when">${IC('calendar-blank',15)}${esc(dOf(k).toLocaleDateString(loc(),{weekday:'long',day:'numeric',month:'short'}))}${ov&&ov!=='x'?` · <b>${X('changed for this day only','تغيّر لهذا اليوم فقط')}</b> <button class="wk-lnk" id="wbRs">${X('Undo change','تراجع')}</button>`:''}</p>
   ${stepsHTML(x.st,done,'s')}
   <div class="wk-two"><label>${X('From','من')}<input type="time" id="wbS" value="${S0}"></label><label>${X('To','إلى')}<input type="time" id="wbE" value="${E0}"></label></div>
   ${x.an?`<p class="wk-hint">${IC('sun-horizon',14)} ${X('Moves with '+SALN(x.an)+' time each day. Change the time to keep it fixed.','يتبع وقت '+SALN(x.an)+' كل يوم. غيّر الوقت لتثبيته.','Guyyaa guyyaan yeroo '+SALN(x.an)+' waliin socha’a. Akka hin sochoone yeroo jijjiiri.','Maalin kasta wuxuu la socdaa waqtiga '+SALN(x.an)+'. Beddel waqtiga si uu u go’naado.')}</p>`:x.any?`<p class="wk-hint">${IC('shuffle',14)} ${X('When you’re free, no set time. Change the time to give it a place in your day.','عندما تكون متفرغًا، بلا وقت محدد. غيّر الوقت لتضعه في يومك.','Yeroo bilisaa taatu, yeroo murtaa’e malee. Guyyaa kee keessatti bakka akka qabaatuuf yeroo jijjiiri.','Markaad firaaqo hesho, waqti go’an ma leh. Beddel waqtiga si aad maalintaada meel ugu yeelato.')}</p>`:''}
   <button type="button" class="wk-more${MORE?' open':''}" id="wbMore" aria-expanded="${MORE}">${IC('sliders-horizontal',16)}<span>${X('More options','خيارات أخرى','Filannoo dabalataa','Doorashooyin kale')}</span><small>${esc(d.map(DN).join(', '))}</small>${IC('caret-down',15)}</button>
   <div class="wk-mo"${MORE?'':' hidden'}>
   <p class="fl2">${X('Every week','كل أسبوع')}</p>
   <div class="vp-days">${[0,1,2,3,4,5,6].map(i=>`<button data-wd="${i}" class="${d.includes(i)?'on':''}">${esc(DN(i))}</button>`).join('')}</div>
   <p class="fl2">${X('Kind','النوع')}</p>
   <div class="wk-kind">${KN().map(([v,n,ic])=>`<button data-wkn="${v}" class="${kind===v?'on':''}">${IC(ic,16)}${n}</button>`).join('')}</div>
   <p class="wk-hint">${kind==='fix'?X('Stays where it is. Others move around it.','يبقى في مكانه، وغيره يتحرك حوله.'):kind==='flex'?X('Slides later when something lands on it.','يتأخر تلقائيًا عندما يوضع شيء فوقه.'):X('Done while waiting inside another block. Moves with it.','يُنجز أثناء الانتظار داخل وقت آخر، ويتحرك معه.')}</p>
   <label class="wk-lk">${X('Video or link (optional)','فيديو أو رابط (اختياري)')}<input type="url" id="wbL" value="${esc(x.url||'')}" placeholder="https://"></label>
   ${x.url?`<a class="wk-open" href="${esc(x.url)}" target="_blank" rel="noopener">${IC('play-circle',18)}${X('Open the link','افتح الرابط')}</a>`:''}
   <div class="wk-acts"><button id="wbSk">${IC('calendar-x',16)}${X('Skip only this day','تخطَّ هذا اليوم فقط')}</button><button class="danger" id="wbDel">${IC('trash',16)}${X('Delete every week','احذف من كل أسبوع')}</button></div>
   </div>
  </div>`);
  $('wbMore').onclick=()=>{MORE=!MORE;vib(6);const o=$('sh').querySelector('.wk-mo');o.hidden=!MORE;$('wbMore').classList.toggle('open',MORE);$('wbMore').setAttribute('aria-expanded',MORE)};
  const sh=$('sh');
  bindSteps(sh,x.st,()=>(((w.sd[k]=w.sd[k]||{})[x.id])=((w.sd[k]||{})[x.id]||[])),v=>{(w.sd[k]=w.sd[k]||{})[x.id]=v;save();rer()},'s',keep);
  const g=sh.querySelector('[data-sg]');if(g)g.dataset.t=x.key==='hifz'?'hifz':x.t;
  $$('#sh [data-wd]').forEach(b=>b.onclick=()=>{const i=+b.dataset.wd,j=d.indexOf(i);if(j>=0){if(d.length>1)d.splice(j,1)}else d.push(i);b.classList.toggle('on',d.includes(i))});
  $$('#sh [data-wkn]').forEach(b=>b.onclick=()=>{kind=b.dataset.wkn;keep()});
  $('wbC').onclick=()=>fw?weekSheet():closeSheet();
  if($('wbRs'))$('wbRs').onclick=()=>{delete w.ov[k][x.id];save();rer();draw()};
  $('wbOk').onclick=()=>{const t=$('wbT').value.trim(),s=$('wbS').value,e=$('wbE').value;if(!t){$('wbT').focus();return}if(!s||!e||(toM(e)<=toM(s)&&toM(e)>180)){toast(X('End must be after start','النهاية بعد البداية'));return}
   if(window.blocked&&blocked(t)){blkWarn(t);return}
   const before=JSON.stringify(x);const dS=toM(s)-toM(S0);if(s!==S0||e!==E0){delete x.an;delete x.off;delete x.any}Object.assign(x,{t,s,e,d:d.sort(),k:kind});const u=$('wbL').value.trim();if(/^https?:\/\//i.test(u))x.url=u;else delete x.url;
   if(dS)LFs().forEach(c=>{if(c.par===x.id){c.s=hm(toM(c.s)+dS);c.e=hm(toM(c.e)+dS)}});save();fw?(rer(),weekSheet()):(closeSheet(),rer());
   undoToast(X('Saved','حُفظ'),()=>{Object.assign(x,JSON.parse(before));if(dS)LFs().forEach(c=>{if(c.par===x.id){c.s=hm(toM(c.s)-dS);c.e=hm(toM(c.e)-dS)}});save();rer()})};
  $('wbSk').onclick=()=>{(w.ov[k]=w.ov[k]||{})[x.id]='x';save();fw?(rer(),weekSheet()):(closeSheet(),rer());undoToast(X('Skipped for this day','تُخطّي لهذا اليوم'),()=>{delete w.ov[k][x.id];save();rer()})};
  $('wbDel').onclick=()=>{const all=LFs(),i=all.indexOf(x),kids=all.filter(c=>c.par===x.id);all.splice(i,1);kids.forEach(c=>delete c.par);save();fw?(rer(),weekSheet()):(closeSheet(),rer());
   undoToast(X('Deleted','حُذف'),()=>{all.splice(i,0,x);kids.forEach(c=>c.par=x.id);save();rer()})}};
 /* redraw keeps typed values */
 const keep=()=>{const v={t:$('wbT')&&$('wbT').value,s:$('wbS')&&$('wbS').value,e:$('wbE')&&$('wbE').value,u:$('wbL')&&$('wbL').value},sc=$('sh').scrollTop;draw();if(v.t!=null){$('wbT').value=v.t;$('wbS').value=v.s;$('wbE').value=v.e;$('wbL').value=v.u}$('sh').scrollTop=sc};
 draw()}

/* ---------------- steps for a to-do ---------------- */
/* 9 Dec: day + time for a to-do, always visible at the top of its sheet (a time = a reminder at that time) */
function whenHTML(t){const k=t.dt||today(),tm=(()=>{const d=new Date(NOW());d.setDate(d.getDate()+1);return dkey(d)})(),dl=k===today()?X('Today','اليوم','Har\'a','Maanta'):k===tm?X('Tomorrow','غدًا','Boru','Berri'):dOf(k).toLocaleDateString(loc(),{weekday:'short',day:'numeric',month:'short'});
 return `<div class="qaw tsw"><label class="qaw-f${k!==today()?' set':''}">${IC('calendar-blank',20)}<span>${esc(dl)}</span><input type="date" id="tsD" value="${k}" aria-label="${X('Day','اليوم')}"></label><label class="qaw-f${t.s!=null?' set':''}">${IC('alarm',20)}<span>${t.s!=null?fm(t.s):X('Add time','أضف وقتًا','Yeroo dabali','Ku dar waqti')}</span><input type="time" id="tsT" value="${t.s!=null?hm(t.s):''}" aria-label="${X('Time','الوقت')}"></label>${t.s!=null?`<button type="button" class="qaw-x" id="tsX" aria-label="${X('Remove time','احذف الوقت')}">${IC('x',18)}</button>`:''}</div>`}
function bindWhen(t,draw){const up=()=>{const d=$('tsD').value||today(),v=$('tsT').value;t.dt=d;if(v)t.s=toM(v);else delete t.s;delete t.flex;
  t.due=window.FQV&&FQV.due?FQV.due(d,t.s!=null?t.s:null,t.s!=null&&t.du?t.du:null):t.due;save();try{rer()}catch(e){}try{R.todo()}catch(e){}draw()};
 $('tsD').onchange=up;$('tsT').onchange=up;const x=$('tsX');if(x)x.onclick=()=>{$('tsT').value='';up()}}
function taskSteps(id){const t=(S.tasks||[]).find(x=>x.id===id)||(S.done||[]).find(x=>x.id===id);if(!t)return;t.st=t.st||[];const done=()=>t.st.filter(s=>s.d).map(s=>s.id);
 const draw=()=>{const sc=$('sh').scrollTop;openSheet(`<div class="hd sub"><span style="width:44px"></span><h1 dir="auto">${esc(t.t)}</h1>${XB}</div><div class="wk-sh">${whenHTML(t)}${stepsHTML(t.st,done(),'s')}</div>`);$('sh').scrollTop=sc;bindWhen(t,draw);
  const sh=$('sh');const g=sh.querySelector('[data-sg]');if(g)g.dataset.t=t.t;
  bindSteps(sh,t.st,done,v=>{t.st.forEach(s=>s.d=v.includes(s.id)?1:0);save();rer()},'s',draw)};
 if(!t.st.length){t.st.push(...suggest(t.t));save()}draw()}

/* ---------------- drag like a sticker (Calendar › Day) ---------------- */
let DR=null;
function snapshot(){return JSON.stringify({sch:LFs(),ov:WK().ov,tasks:(S.tasks||[]).map(t=>[t.id,t.s,t.due])})}
function restore(sn){const o=JSON.parse(sn);S.life.sch=o.sch;S.wk.ov=o.ov;o.tasks.forEach(([id,s,due])=>{const t=S.tasks.find(x=>x.id===id);if(t){if(s==null)delete t.s;else t.s=s;t.due=due}});save();rer()}
function place(k,x,ns,ne,scope){/* x = block; returns notes */const w=WK(),os=toM(x.s),dS=ns-(((w.ov[k]||{})[x.id]||{}).s??os);
 const set=(b,s,e)=>{if(scope==='day'){(w.ov[k]=w.ov[k]||{})[b.id]={s,e}}else{b.s=hm(s);b.e=hm(e);delete b.an;delete b.off}};
 set(x,ns,ne);
 LFs().forEach(c=>{if(c.par===x.id&&onDay(c,k)){const cur=blocksOn(k).find(q=>q.sid===c.id);if(cur)set(c,cur.a+dS,cur.b+dS)}});
 /* blocks that can move slide later, one after another */
 let end=ne;const flex=blocksOn(k).filter(q=>q.k==='flex'&&q.sid!==x.id&&blk(q.sid).par!==x.id&&q.a>=ns&&q.a<ne).sort((p,q)=>p.a-q.a);
 const moved=[];flex.forEach(q=>{const len=q.b-q.a,b=blk(q.sid);set(b,end,end+len);moved.push(q.t);end+=len});
 const hit=blocksOn(k).filter(q=>!q.lay&&q.sid!==x.id&&blk(q.sid).par!==x.id&&!moved.includes(q.t)&&q.a<ne&&ns<q.b);return{moved,hit}}
function startDrag(el,e,mode){const tl=$('kcTl');if(!tl)return;const r=el.getBoundingClientRect();
 DR={el,mode,y0:e.clientY??e.y,top0:parseFloat(el.style.top),h0:parseFloat(el.style.height),sid:el.dataset.sid,kt:el.dataset.kt?+el.dataset.kt:null,d:0};
 el.classList.add('wk-drag');vib(14);const lab=document.createElement('span');lab.className='wk-lab';el.appendChild(lab);DR.lab=lab;showLab()}
function itemTimes(){const k=window.KCSEL||today();if(DR.sid){const q=blocksOn(k).find(z=>z.sid===DR.sid);return q?[q.a,q.b]:null}const t=S.tasks.find(x=>x.id===DR.kt);return t&&t.s!=null?[t.s,t.s+(t.du||30)]:null}
function showLab(){const tm=itemTimes();if(!tm)return;const dm=Math.round(DR.d/5)*5;const a=DR.mode==='move'?tm[0]+dm:tm[0],b=DR.mode==='move'?tm[1]+dm:Math.max(tm[0]+10,tm[1]+dm);DR.na=a;DR.nb=b;DR.lab.textContent=fm(a)+' – '+fm(b)}
function moveDrag(e){if(!DR)return;const dy=e.clientY-DR.y0,dm=Math.round(dy/5)*5;if(dm!==Math.round(DR.d/5)*5)vib(4);DR.d=dy;
 if(DR.mode==='move')DR.el.style.top=(DR.top0+Math.round(dy/5)*5)+'px';else DR.el.style.height=Math.max(20,DR.h0+Math.round(dy/5)*5)+'px';showLab()}
function endDrag(){if(!DR)return;const D=DR;DR=null;D.el.classList.remove('wk-drag');if(D.lab)D.lab.remove();const tm=itemTimes.call(null,DR=D);DR=null;
 if(!tm||Math.abs(D.d)<5){rer();return}const k=window.KCSEL||today(),ns=Math.max(0,D.na),ne=Math.min(1440,D.nb);const sn=snapshot();
 if(D.kt!=null){const t=S.tasks.find(x=>x.id===D.kt);if(!t)return;t.s=ns;t.du=ne-ns;if(window.FQV&&FQV.due)t.due=FQV.due(t.dt||k,ns,t.du);save();rer();undoToast(X('Moved to ','نُقل إلى ')+fm(ns),()=>restore(sn));return}
 const x=blk(D.sid);if(!x)return;
 const fin=scope=>{const r=place(k,x,ns,ne,scope);save();rer();let msg=X('Moved to ','نُقل إلى ')+fm(ns);if(r.moved.length)msg+=' · '+X('slid later: ','تأخّر: ')+r.moved.join(', ');if(r.hit.length)msg+=' · '+X('overlaps ','يتداخل مع ')+r.hit.map(h=>h.t).join(', ');undoToast(msg,()=>restore(sn))};
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${fm(ns)} – ${fm(ne)}</h1>${XB}</div><p class="note" dir="auto">${esc(titleOn(x,k))}</p>
  <div class="wk-sc"><button id="wsD">${IC('calendar-blank',19)}<span><b>${X('Only this day','هذا اليوم فقط')}</b><small>${esc(dOf(k).toLocaleDateString(loc(),{weekday:'long',day:'numeric',month:'short'}))}</small></span></button>
  <button id="wsW">${IC('repeat',19)}<span><b>${X('Every week','كل أسبوع')}</b><small>${x.d.map(DN).join(', ')}</small></span></button></div>`);
 $('wsD').onclick=()=>{closeSheet();fin('day')};$('wsW').onclick=()=>{closeSheet();fin('week')};$$('#sh [data-x]').forEach(b=>b.addEventListener('click',()=>rer()))}
{let t=null,pd=null,lp=false;
 document.addEventListener('pointerdown',e=>{const el=e.target.closest&&e.target.closest('#kcTl .kc-bk');if(!el||!(el.dataset.sid||el.dataset.kt))return;
  const rs=e.target.closest('.wk-rs');pd={x:e.clientX,y:e.clientY,el};lp=false;clearTimeout(t);
  t=setTimeout(()=>{if(!pd)return;lp=true;startDrag(el,pd,rs?'size':'move')},rs?120:380)},true);
 document.addEventListener('pointermove',e=>{if(DR){moveDrag(e);return}if(pd&&Math.hypot(e.clientX-pd.x,e.clientY-pd.y)>8){clearTimeout(t);pd=null}},true);
 const up=e=>{clearTimeout(t);if(lp)setTimeout(()=>{lp=false},400);if(DR){endDrag();e.preventDefault();e.stopPropagation()}pd=null};
 document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',()=>{clearTimeout(t);if(DR){const D=DR;DR=null;D.el.classList.remove('wk-drag');rer()}pd=null},true);
 /* while dragging, the page must not scroll (iOS needs a non-passive touchmove) */
 document.addEventListener('touchmove',e=>{if(DR)e.preventDefault()},{passive:false});
 document.addEventListener('click',e=>{if(lp){lp=false;e.preventDefault();e.stopImmediatePropagation();return}
  const b=e.target.closest&&e.target.closest('#s-cal [data-sid]');if(b){e.preventDefault();e.stopImmediatePropagation();blockSheet(b.dataset.sid,window.KCSEL||b.closest('[id^="kw-"]')&&b.closest('[id^="kw-"]').id.slice(3)||today());return}
  const s=e.target.closest&&e.target.closest('[data-wst]');if(s){e.preventDefault();e.stopImmediatePropagation();taskSteps(+s.dataset.wst)}},true);
 document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('#kcTl .kc-bk'))e.preventDefault()},true)}

/* ---------------- My week: sections for everyone ---------------- */
function weekSheet(){const k=window.KCSEL||today(),l=LFs().filter(mine),secs=SECS();
 const grp=s=>l.filter(x=>(x.sec||guessSec(x))===s).sort((a,b)=>toM(a.s)-toM(b.s));
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${X('My week','أسبوعي')}</h1>${XB}</div>
 <button class="wk-off${isOff(k)?' on':''}" id="wkOff"><span>${IC(isOff(k)?'sun':'briefcase',18)}<b>${esc(dOf(k).toLocaleDateString(loc(),{weekday:'long',day:'numeric',month:'short'}))}</b></span><em>${isOff(k)?X('Day off','يوم إجازة'):X('Work day','يوم عمل')}</em></button>
 ${(l.length?secs:[]).map(([s,n])=>{const g=grp(s);return `<p class="glh">${n}</p><div class="wk-gl">${g.map(x=>`<button data-sid="${x.id}" class="c-${cat(x.t)}${x.k==='lay'?' lay':''}">${gt(x,k)}<b dir="auto">${esc(x.key==='hifz'?titleOn(x,k):x.t)}</b><em>${esc(dayTx(x.d))}</em></button>`).join('')}<button class="wk-add" data-wadd="${s}">${IC('plus',16)}${X('Add','إضافة')}</button></div>`}).join('')}
 ${l.length?'':`<div class="wk-gl"><button class="wk-add" data-wadd="am">${IC('plus',16)}${X('Or add a block myself','أو أضف وقتًا بنفسي','Ykn mataa kootiin dabaluu','Ama anigu ku dar')}</button></div>`}
 ${!l.length||l.some(x=>/workout|تمرين/i.test(x.t))?'':`<p class="glh">${X('Suggested','مقترح')}</p><div class="wk-gl"><button class="wk-add" id="wkWo">${IC('footprints',16)}${X('Gentle 10-min workout after Fajr','تمرين خفيف ١٠ دقائق بعد الفجر')}</button></div>`}`);
 $('wkOff').onclick=()=>{WK().off[k]=!isOff(k);save();rer();weekSheet()};
 $$('#sh [data-sid]').forEach(b=>b.onclick=e=>{e.stopPropagation();blockSheet(b.dataset.sid,k,true)});
 $$('#sh [data-wadd]').forEach(b=>b.onclick=()=>{const s=b.dataset.wadd,st={am:'07:00',work:'09:00',cls:'17:00',eve:'19:00',hz:'21:00',we:'10:00',x:'13:00'}[s];
  const x={id:'my-'+uid(),t:X('New block','وقت جديد'),s:st,e:hm(toM(st)+60),d:s==='we'?[0,6]:s==='x'?[dOf(k).getDay()]:[1,2,3,4,5],who:['me'],k:'flex',sec:s,st:[]};LFs().push(x);save();rer();blockSheet(x.id,k,true);setTimeout(()=>{const i=$('wbT');if(i){i.select();i.focus()}},250)});
 if($('wkWo'))$('wkWo').onclick=()=>{const x={id:'my-'+uid(),t:'Gentle workout (10 min)',s:'06:30',e:'06:40',d:[0,1,2,3,4,5,6],who:['me'],k:'flex',sec:'am'};x.st=suggest('workout');LFs().push(x);save();rer();weekSheet()}}
function gt(x,k){if(x.any)return `<span class="wk-gt">${IC('shuffle',15)}<small>${X('free time','وقت الفراغ','yeroo bilisaa','waqti firaaqo')}</small></span>`;const q=blocksOn(k).find(z=>z.sid===x.id),a=q?q.a:toM(x.s),b=q?q.b:toM(x.e);return `<span class="wk-gt">${fm(a%1440)}<small>${fm(b%1440)}</small></span>`}
function dayTx(d){const s=[...d].sort().join('');if(d.length===7)return X('Daily','يوميًا','Guyyaa guyyaan','Maalin kasta');if(s==='12345')return X('Mon–Fri','الإثنين–الجمعة');if(s==='06')return X('Weekend','نهاية الأسبوع','Dhuma torbanii','Dhammaadka toddobaadka');if(d.length>=5){const m=[0,1,2,3,4,5,6].filter(i=>!d.includes(i));return X('Not ','عدا ','Malee ','Marka laga reebo ')+m.map(DN).join(L==='ar'?'، ':', ')}return d.map(DN).join(' ')}
function guessSec(x){const s=toM(x.s);if(x.any)return 'free';if(x.d.length<=2&&!(x.d.includes(0)&&x.d.includes(6)))return 'x';if(x.d.every(d=>d===0||d===6))return 'we';const c=cat(x.t);if(/hifz|muraja|حفظ|مراجعة/i.test(x.t))return 'hz';if(c==='work')return 'work';if(c==='learn')return 'cls';return s<12*60?'am':'eve'}

/* ---------------- hooks into Calendar and To-do ---------------- */
function rer(){try{R.cal&&$('s-cal')&&$('s-cal').classList.contains('on')&&R.cal()}catch(e){}try{R.todo&&$('s-todo')&&$('s-todo').classList.contains('on')&&R.todo()}catch(e){}}
function decorate(){const k=window.KCSEL||today(),w=WK();
 /* blocks: steps line, resize handle, on-top look */
 $$('#s-cal .kc-bk[data-sid],#s-cal .kc-it[data-sid]').forEach(b=>{const x=blk(b.dataset.sid);if(!x)return;if(x.k==='lay')b.classList.add('wk-lay');
  const st=x.st||[],d=((w.sd[k]||{})[x.id]||[]).filter(id=>st.some(s=>s.id===id)).length;
  if(st.length&&!b.querySelector('.wk-bl'))b.insertAdjacentHTML('beforeend',`<span class="wk-bl"><i style="width:${d/st.length*100}%"></i></span>`);
  if(b.classList.contains('kc-bk')&&!b.querySelector('.wk-rs'))b.insertAdjacentHTML('beforeend','<span class="wk-rs" aria-hidden="true"></span>')});
 $$('#s-cal .kc-bk[data-kt]').forEach(b=>{if(!b.querySelector('.wk-rs'))b.insertAdjacentHTML('beforeend','<span class="wk-rs" aria-hidden="true"></span>')});
 /* header: My week */
 const hd=$('s-cal')&&$('s-cal').querySelector('.kc-hd');if(hd&&!$('wkBtn')){const a=$('kcAdd');a.insertAdjacentHTML('beforebegin',`<button class="ib wk-btn" id="wkBtn" aria-label="${X('My week','أسبوعي')}">${IC('calendar-check',21)}</button>`);$('wkBtn').onclick=()=>(window.FQWK&&FQWK.weekSheet||weekSheet)()}
 /* first-time hint on the day view */
 const tl=$('kcTl');if(tl&&!w.hint&&tl.querySelector('.kc-bk[data-sid]')&&!$('wkHint')){tl.insertAdjacentHTML('beforebegin',`<p class="wk-hint2" id="wkHint">${IC('arrows-out-cardinal',16)}${X('Press and hold a block to move it. Pull its bottom edge to change the length.','اضغط مطولًا على أي وقت لتحريكه، واسحب حافته السفلى لتغيير مدته.')}<button id="wkHx" aria-label="${X('Close','إغلاق')}">${IC('x',14)}</button></p>`);$('wkHx').onclick=()=>{w.hint=1;save();$('wkHint').remove()}}}
function todoSteps(){$$('#tList .tr,#tDone .tr').forEach(r=>{const cb=r.querySelector('[data-tk]');if(!cb||r.querySelector('[data-wst]'))return;const id=+cb.dataset.tk,t=(S.tasks||[]).find(x=>x.id===id)||(S.done||[]).find(x=>x.id===id);if(!t)return;
 const st=t.st||[],d=st.filter(s=>s.d).length;const tx=r.querySelector('.tx');if(!tx)return;
 tx.insertAdjacentHTML('beforeend',`<button class="wk-tst" data-wst="${id}">${IC('list-checks',14)}${st.length?`<span class="wk-bar sm"><i style="width:${d/st.length*100}%"></i></span>`:X('Steps','خطوات')}</button>`)})}
if(typeof R!=='undefined'){
 if(R.cal){const _c=R.cal;R.cal=function(){const r=_c.apply(this,arguments);try{decorate()}catch(e){console.error(e)}return r}}
 if(R.todo){const _t=R.todo;R.todo=function(){const r=_t.apply(this,arguments);try{todoSteps()}catch(e){console.error(e)}return r}}}
/* which day the calendar is showing (fq-cal keeps it private) */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-kd],[data-kday]');if(b)window.KCSEL=b.dataset.kd||b.dataset.kday;if(e.target.closest&&e.target.closest('#kcToday'))window.KCSEL=today()},true);
if(window.FQA&&FQA.on)FQA.on(()=>setTimeout(seedOwner,800));setTimeout(seedOwner,1500);
try{todoSteps()}catch(e){}

/* ---------------- Small steps add up (hadith: the most beloved deeds are the steady ones, even if few) ---------------- */
const HAD={ar:'وَأَنَّ أَحَبَّ الأَعْمَالِ أَدْوَمُهَا<br>إِلَى اللَّهِ، وَإِنْ قَلَّ',url:'https://sunnah.com/bukhari:6464',
 m:()=>X('“…and that the most beloved deed to Allah is the most regular and constant, even if it were little.”','',
  '“…hojiin Rabbiin biratti caalaatti jaallatamu kan itti fufiinsaan hojjetamu, yoo xiqqaatellee.”',
  '“…camalka Alle ugu jecel yahay waa kan joogtada ah, xitaa haddii uu yar yahay.”'),
 src:()=>X('Sahih al-Bukhari 6464','صحيح البخاري ٦٤٦٤','Sahih al-Bukhari 6464','Saxiix al-Bukhaari 6464')};
/* real days only: a day counts when something was ticked (salah, check-in, task, step) */
{const _s=window.star;if(typeof _s==='function'){window.star=function(key){const r=_s.apply(this,arguments);if(r){const a=(WK().act=WK().act||{}),k=today();a[k]=(a[k]||0)+1;save()}return r}}}
function activeDays(){const set=new Set(Object.keys(WK().act||{}).filter(k=>S.wk.act[k]>0));
 Object.keys(S.starLog||{}).forEach(k=>{const m=k.match(/\d{4}-\d{2}-\d{2}/);if(m)set.add(m[0])});
 Object.keys(WK().sd).forEach(k=>{if(Object.values(S.wk.sd[k]).some(l=>l&&l.length))set.add(k)});return set}
function steadyCard(){const set=activeDays(),N=14,days=[...Array(N)].map((_,i)=>{const d=dOf(today());d.setDate(d.getDate()-(N-1-i));return dkey(d)}),on=days.filter(k=>set.has(k)).length;
 const W=300,H=44,pts=days.map((k,i)=>{const x=8+i*(W-16)/(N-1);let lv=0;days.slice(0,i+1).forEach(z=>{if(set.has(z))lv++});return[x,H-8-lv/N*(H-16),set.has(k)]});
 const path=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
 return `<div class="wk-sty" id="wkSty"><div class="wk-syh"><span><b>${X('Small steps add up','الخطوات الصغيرة تتراكم','Tarkaanfiin xixiqqoon walitti dabalamu','Tallaabooyinka yaryar way isku darsamaan')}</b><small>${on?X(on+' of the last '+N+' days moved forward','تقدّمت في '+AR(on)+' من آخر '+AR(N)+' يومًا',"Guyyoota "+N+" darban keessaa "+on+" fuulduratti deemte",on+' ka mid ah '+N+'kii maalmood ee la soo dhaafay ayaad hore u socotay'):X('One tick today starts the line','علامة واحدة اليوم تبدأ الخط',"Mallattoon tokko har'a sarara jalqaba",'Hal calaamad maanta ayaa bilaabaysa xariiqa')}</small></span><button class="wk-play" id="wkPlay" aria-label="${X('Watch','شاهد')}">${IC('play',15)}${X('Watch','شاهد','Ilaali','Daawo')}</button></div>
 <svg viewBox="0 0 ${W} ${H}" class="wk-syl" aria-hidden="true"><line x1="0" y1="${H-8}" x2="${W}" y2="${H-8}"/><path d="${path}" pathLength="1"/>${pts.map((p,i)=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${p[2]?3.6:2.2}" class="${p[2]?'on':''}" style="animation-delay:${(i*55)}ms"/>`).join('')}</svg>
 <a class="wk-syq" href="${HAD.url}"><span class="ar" lang="ar">${HAD.ar}</span><small>${HAD.src()} ${IC('arrow-up-right',12)}</small></a></div>`}
function mountSteady(){const td=$('s-todo');if(!td)return;let box=$('wkSty');const html=steadyCard();
 if(box)box.outerHTML=html;else{const v=$('vpBox');if(v)v.insertAdjacentHTML('beforebegin',html);else{const a=$('qa');if(!a)return;a.insertAdjacentHTML('afterend',html)}}$('wkPlay').onclick=steadyFilm}
/* the short film: one bead, a week, a month, a year, then the hadith. No sound; light ticks only. */
function steadyFilm(){const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
 openSheet(`<div class="hd sub"><span style="width:44px"></span><h1>${X('Small steps add up','الخطوات الصغيرة تتراكم','Tarkaanfiin xixiqqoon walitti dabalamu','Tallaabooyinka yaryar way isku darsamaan')}</h1>${XB}</div>
 <div class="wk-film" id="wkFilm"><div class="wk-fs"><p class="wk-fk" id="wfK"></p><b class="wk-fn" id="wfN">0</b><p class="wk-fu" id="wfU"></p></div><div class="wk-fg" id="wfG"></div><svg class="wk-fl" viewBox="0 0 300 70" aria-hidden="true"><line x1="0" y1="62" x2="300" y2="62" class="z"/><path id="wfP" d=""/></svg>
 <div class="wk-fh" id="wfH"><span class="ar" lang="ar">${HAD.ar}</span>${L==='ar'?'':`<p>${HAD.m()}</p>`}<a href="${HAD.url}">${HAD.src()} · sunnah.com ${IC('arrow-up-right',12)}</a></div></div>
 <div class="wk-fb"><button class="kc-big" id="wfR">${IC('arrow-counter-clockwise',17)}${X('Watch again','أعد المشاهدة','Irra deebi’ii ilaali','Dib u daawo')}</button></div>`);
 const run=++FILM,alive=()=>run===FILM&&$('wkFilm')&&$('sh').classList.contains('on');
 const G=$('wfG'),K=$('wfK'),Nn=$('wfN'),U=$('wfU'),P=$('wfP'),Hh=$('wfH');
 /* 8 Dec 2026: she said the old film (1, 7, 30, 365 "steps") made no sense. Now one real, checkable example:
    2 pages of the mushaf a day. 604 pages in the Madinah mushaf, so 302 days = a whole khatm. */
 const scenes=[[2,X('Just 2 pages of Qur\'an a day','صفحتان فقط من القرآن كل يوم','Guyyaatti fuula Qur\'aanaa 2 qofa','Maalintii 2 bog oo Qur\'aan ah oo keliya'),X('pages today, about 5 minutes','صفحتان اليوم، نحو ٥ دقائق','fuula har\'a, daqiiqaa 5 naannoo','bog maanta, qiyaastii 5 daqiiqo')],
  [14,X('After one week','بعد أسبوع','Torban tokko booda','Toddobaad kadib'),X('pages','صفحة','fuula','bog')],
  [60,X('After one month','بعد شهر','Ji\'a tokko booda','Bil kadib'),X('pages: 3 juz','صفحة: ٣ أجزاء','fuula: juz 3','bog: 3 juz')],
  [604,X('After 302 days','بعد ٣٠٢ يومًا','Guyyaa 302 booda','302 maalmood kadib'),X('pages: the whole Qur\'an','صفحة: القرآن كاملًا','fuula: Qur\'aana guutuu','bog: Qur\'aanka oo dhan')]];
 const num=n=>L==='ar'?AR(n):String(n);
 function beads(n,cls){let h='';for(let i=0;i<n;i++)h+=`<i style="animation-delay:${RM?0:Math.min(i*(n>40?4:n>8?45:120),1500)}ms"></i>`;G.className='wk-fg '+cls;G.innerHTML=h}
 function count(to,ms){if(RM){Nn.textContent=num(to);return}const t0=performance.now(),from=+Nn.dataset.v||0;(function f(t){if(!alive())return;const p=Math.min(1,(t-t0)/ms),v=Math.round(from+(to-from)*(1-Math.pow(1-p,3)));Nn.textContent=num(v);Nn.dataset.v=v;if(p<1)requestAnimationFrame(f)})(t0)}
 function rise(n){const pts=[];for(let i=0;i<=24;i++){const x=i/24*300,y=62-Math.pow(i/24,1.4)*(n<=2?2:n<=14?14:n<=60?30:52);pts.push((i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1))}P.setAttribute('d',pts.join(' '))}
 const step=i=>{if(!alive())return;if(i>=scenes.length){$('wkFilm').classList.add('end');vib([10,40,10]);return}const[n,k,u]=scenes[i];
  $('wkFilm').classList.remove('wk-go');void G.offsetWidth;$('wkFilm').classList.add('wk-go');K.textContent=k;U.textContent=u;count(n,n<=2?300:n>=604?2200:1200);beads(n,n>=604?'yr':n>=60?'mo':'wk');rise(n);vib(8);
  setTimeout(()=>step(i+1),RM?900:(n>=604?3600:n>=60?2800:2300))};
 $('wfR').onclick=()=>steadyFilm();Hh.classList.remove('on');step(0)}
let FILM=0;
if(typeof R!=='undefined'&&R.todo){const _t2=R.todo;R.todo=function(){const r=_t2.apply(this,arguments);try{mountSteady()}catch(e){console.error(e)}try{mountNext()}catch(e){console.error(e)}return r}}

/* typed requests like "can you help me make a workout routine" become a clean task that opens its steps right away */
const ASK=/^\s*(?:(?:can|could|would|will)\s+you\s+(?:please\s+)?|please\s+)?(?:help\s+me\s+(?:to\s+)?|give\s+me\s+|i\s+(?:want|need)\s+(?:to\s+)?|ممكن\s+|ساعدني\s+(?:في\s+|على\s+)?)/i;
function cleanAsk(v){const m=v.match(ASK);if(!m||!m[0].trim())return null;let t=v.slice(m[0].length).replace(/\b(please|for me)\b/gi,'').replace(/[?؟]+\s*$/,'').replace(/\s{2,}/g,' ').trim();if(!t)return null;return t[0].toUpperCase()+t.slice(1)}
{const f=$('qa');if(f&&f.onsubmit){const _s=f.onsubmit;f.onsubmit=function(e){const v=($('qaIn').value||'').trim(),c=v&&cleanAsk(v);const r=_s.apply(this,arguments);
 if(c&&S.tasks[0]&&S.tasks[0].t.trim()===v){const t=S.tasks[0];t.t=c;t.st=suggest(c);save();R.todo();setTimeout(()=>taskSteps(t.id),120)}return r}}}


/* ---------------- Home: today as a plan, in salah parts (Morning from Fajr, Midday from Dhuhr, Evening from Maghrib) ---------------- */
const PT=()=>[['am','fajr',X('Morning','الصباح','Ganama','Subax')],['mid','dhuhr',X('Midday','الظهيرة','Guyyaa walakkaa','Duhur')],['eve','maghrib',X('Evening','المساء','Galgala','Fiid')]];
const CIP={morning:'am',duha:'am',kursi:'mid',evening:'mid',witr:'eve',sleep:'eve'};
let DPOPEN=null;
function tickTask(id){const i=S.tasks.findIndex(t=>t.id===id);if(i>=0){const t=S.tasks.splice(i,1)[0];S.done.unshift(t);if(window.star)star('task-'+id,T('Task done','أنجزت مهمة'));vib(15)}
 else{const j=S.done.findIndex(t=>t.id===id);if(j<0)return;const t=S.done.splice(j,1)[0];S.tasks.unshift(t);if(S.starLog&&S.starLog['task-'+id]){delete S.starLog['task-'+id];S.stars=Math.max(0,S.stars-1)}}
 save();try{renderStars()}catch(e){}}
function tickCI(k,el){const dk=today();S.ci=S.ci||{};S.ci[dk]=S.ci[dk]||{};const on=!S.ci[dk][k];S.ci[dk][k]=on;const c=(typeof CI!=='undefined'?CI:[]).find(x=>x[0]===k);
 if(on){if(c&&window.star)star('ci-'+k+'-'+dk,c[1]);vib([12,30,12]);try{ciBurst(el)}catch(e){}}else if(S.starLog['ci-'+k+'-'+dk]){delete S.starLog['ci-'+k+'-'+dk];S.stars=Math.max(0,S.stars-1)}
 save();try{renderCI()}catch(e){}}
function dayModel(){const k=today(),n=NOW(),nm=n.getHours()*60+n.getMinutes(),all=(window.FQV&&FQV.busy?FQV.busy(k):[]),sal=all.filter(x=>x.sal),ss=Object.fromEntries(sal.map(x=>[x.sal,x.a]));
 const ps=PT().map(([id,sk,name])=>({id,sk,name,at:ss[sk],rows:[]}));const pOf=m=>m>=(ss.maghrib??1020)?2:m>=(ss.dhuhr??720)?1:0;
 const sd=(WK().sd[k]||{}),ci=((S.ci||{})[k]||{}),sl=((S.salah||{})[k]||{});
 /* salah of each part */
 [['fajr',0],['dhuhr',1],['asr',1],['maghrib',2],['isha',2]].forEach(([s,i])=>{if(ss[s]!=null)ps[i].rows.push({kind:'sal',sk:s,a:ss[s],b:ss[s]+20,t:(sal.find(x=>x.sal===s)||{}).t,done:!!sl[s]})});
 all.filter(x=>!x.sal).forEach(x=>{const r={a:x.a,b:x.b,t:x.t};if(x.sid){const b=blk(x.sid);const st=(b&&b.st)||[];r.kind='blk';r.sid=x.sid;r.lay=x.lay;r.c=cat(x.t);r.st=st.length;r.sd=(sd[x.sid]||[]).filter(id=>st.some(s=>s.id===id)).length;r.done=st.length?r.sd===st.length:(sd[x.sid]||[]).includes('_d')}
  else if(x.id!=null){r.kind='task';r.id=x.id;r.c=cat(x.t);r.done=false}else return;ps[pOf(x.a%1440)].rows.push(r)});
 (S.done||[]).filter(t=>t.dt===k&&t.s!=null).forEach(t=>ps[pOf(t.s)].rows.push({kind:'task',id:t.id,a:t.s,t:t.t,c:cat(t.t),done:true}));
 (typeof CI!=='undefined'?CI:[]).forEach(([key,l])=>{const p=CIP[key];if(!p)return;const i=['am','mid','eve'].indexOf(p);const a=key==='morning'?(ss.fajr??330)+10:key==='duha'?(ss.dhuhr??720)-60:key==='kursi'?(ss.dhuhr??720)+5:key==='evening'?(ss.asr??900)+10:key==='witr'?(ss.isha??1110)+20:1380;ps[i].rows.push({kind:'ci',key,a,t:l,done:!!ci[key]})});
 const any=LFs().filter(x=>x.any&&onDay(x,k)&&(WK().ov[k]||{})[x.id]!=='x').map(x=>{const st=x.st||[],dn=(sd[x.id]||[]);return{kind:'blk',sid:x.id,t:x.t,c:cat(x.t),any:1,st:st.length,sd:dn.filter(id=>st.some(z=>z.id===id)).length,done:st.length?dn.filter(id=>st.some(z=>z.id===id)).length===st.length:dn.includes('_d')}})
  .concat((S.tasks||[]).filter(t=>t.s==null&&(!t.dt||t.dt===k)).slice(0,4).map(t=>({kind:'task',id:t.id,t:t.t,c:cat(t.t),any:1,done:false})));
 ps.forEach(p=>p.rows.sort((a,b)=>a.a-b.a));const cur=pOf(nm);
 const count=r=>r.kind!=='sal'||true;let tot=0,dn=0;ps.forEach(p=>{p.tot=p.rows.filter(r=>!r.lay).length;p.dn=p.rows.filter(r=>!r.lay&&r.done).length;tot+=p.tot;dn+=p.dn});
 return {ps,cur,any,tot,dn,nm}}
const tickAttr=r=>r.kind==='ci'?`data-dci="${r.key}"`:r.kind==='task'?`data-dtk="${r.id}"`:r.kind==='sal'?`data-dsl="${r.sk}"`:r.st?`data-dsb="${esc(r.sid)}"`:`data-dbt="${esc(r.sid)}"`;
function rowHTML(r,nm){const tm=r.any?X('any time','أي وقت','yeroo kamiyyuu','wakhti kasta'):r.kind==='ci'?'':fm(r.a%1440);
 if(r.kind==='sal')return `<button class="dp-sal${r.done?' on':''}" data-dsl="${r.sk}"><span>${esc(r.t)}</span><em>${tm}</em>${r.done?IC('check',13):`<small>${X('Mark','سجّل','Mallatteessi','Calaamadee')}</small>`}</button>`;
 const box=`<button class="dp-cb${r.done?' on':''}" ${tickAttr(r)} aria-label="${X('Done','تم')}">${r.done?'✓':''}</button>`;
 const open=r.kind==='blk'?`data-dbk="${esc(r.sid)}"`:r.kind==='task'?`data-dts="${r.id}"`:`data-dco="${r.key}"`;
 const prog=r.kind==='blk'&&r.st?`<span class="wk-bar sm"><i style="width:${r.sd/r.st*100}%"></i></span>`:'';
 const now=r.b&&r.a<=nm&&nm<r.b?' now':'';
 return `<div class="dp-r${r.done?' dn':''}${r.lay?' lay':''}${now}">${box}<button class="dp-t" ${open}><b dir="auto">${esc(r.t)}</b>${prog}<em>${tm}</em></button></div>`}
function dayPlan(){const host=$('s-home');if(!host)return;const g=$('greet');if(!g)return;let box=$('dayP');if(!box){g.insertAdjacentHTML('afterend','<div id="dayP" class="dp"></div>');box=$('dayP')}
 const m=dayModel();if(DPOPEN==null)DPOPEN=m.cur;const pc=m.tot?m.dn/m.tot*100:0;
 box.innerHTML=`<div class="dp-hd"><b>${X('Today’s plan','خطة اليوم','Karoora har\'aa','Qorshaha maanta')}</b><small>${L==='ar'?'تم '+AR(m.dn)+' من '+AR(m.tot):X(m.dn+' of '+m.tot+' done','',m.dn+' / '+m.tot+' xumurame',m.dn+' / '+m.tot+' la dhammeeyey')}</small><button class="dp-wk" id="dpWk">${IC('calendar-check',16)}${X('My week','أسبوعي','Torban koo','Toddobaadkayga')}</button></div>
 <div class="dp-bar"><i style="width:${pc}%"></i></div>
 ${nextHTML(m)}${coachCard()}
 ${m.ps.map((p,i)=>{const open=i===DPOPEN,past=i<m.cur;return `<section class="dp-p${open?' open':''}${past?' past':''}${i===m.cur?' cur':''}">
  <button class="dp-ph" data-dpp="${i}" aria-expanded="${open}"><span class="dp-sk">${p.at!=null?fm(p.at):''}</span><b>${p.name}</b>${i===m.cur?`<i class="dp-now">${X('Now','الآن','Amma','Hadda')}</i>`:''}<span class="dp-n">${p.tot&&p.dn===p.tot?IC('check-circle',16):''}<span dir="ltr" class="dp-fr"><span>${L==='ar'?AR(p.dn):p.dn}</span> / <span>${L==='ar'?AR(p.tot):p.tot}</span></span></span>${IC('caret-down',15)}</button>
  ${open?`<div class="dp-l">${p.rows.map(r=>rowHTML(r,m.nm)).join('')||`<p class="dp-e">${X('Nothing planned here.','لا شيء هنا.','Asitti homaa hin karoorfamne.','Halkan waxba looma qorsheyn.')}</p>`}
   ${i===m.cur&&m.any.length?`<p class="dp-sub">${X('Any time today','في أي وقت اليوم','Har\'a yeroo kamiyyuu','Maanta wakhti kasta')}</p>${m.any.map(r=>rowHTML(r,m.nm)).join('')}`:''}</div>`:''}</section>`}).join('')}`;
 $$('#dayP [data-dpp]').forEach(b=>b.onclick=()=>{const i=+b.dataset.dpp;DPOPEN=DPOPEN===i?-1:i;vib(6);dayPlan()});
 bindPlan('#dayP',()=>dayPlan());
 $('dpWk').onclick=()=>(window.FQWK&&FQWK.weekSheet||weekSheet)()}
/* one set of taps for Today's plan and the Up next card (Home and To-do) */
function bindPlan(root,redraw){const q=sel=>$$(root+' '+sel);const after=b=>{redraw();rer2();celeb(b)};
 q('[data-dci]').forEach(b=>b.onclick=()=>{tickCI(b.dataset.dci,b);after(b)});
 q('[data-dtk]').forEach(b=>b.onclick=()=>{tickTask(+b.dataset.dtk);after(b)});
 q('[data-dbt]').forEach(b=>b.onclick=()=>{const id=b.dataset.dbt,k=today(),w=WK(),sd=(w.sd[k]=w.sd[k]||{}),l=(sd[id]=sd[id]||[]),i=l.indexOf('_d');
  if(i>=0){l.splice(i,1);const sk='blk-'+id+'-'+k;if(S.starLog[sk]){delete S.starLog[sk];S.stars=Math.max(0,S.stars-1);try{renderStars()}catch(e){}}}else{l.push('_d');const x=blk(id);if(window.star)star('blk-'+id+'-'+k,x?x.t:'');vib([12,30,12]);try{ciBurst(b)}catch(e){}}save();after(b)});
 q('[data-dsl]').forEach(b=>b.onclick=()=>{if(typeof salSheet==='function')salSheet(b.dataset.dsl)});
 q('[data-dsb],[data-dbk]').forEach(b=>b.onclick=()=>blockSheet(b.dataset.dsb||b.dataset.dbk,today()));
 q('[data-dts]').forEach(b=>b.onclick=()=>taskSteps(+b.dataset.dts));
 q('[data-dco]').forEach(b=>b.onclick=()=>{const c=$('ci');if(c)c.scrollIntoView({behavior:'smooth',block:'center'})});
 q('[data-coach]').forEach(b=>b.onclick=()=>{if(window.FQCO)FQCO.open()})}
function rer2(){try{if($('wkNx'))mountNext()}catch(e){}}
/* what's next: the item happening now, or the next one not done yet, then the one after */
function nextOf(m){const rows=[].concat(...m.ps.map(p=>p.rows)).filter(r=>!r.done&&r.a!=null).sort((a,b)=>a.a-b.a),nm=m.nm;
 const now=rows.find(r=>r.kind!=='ci'&&r.b&&r.a<=nm&&nm<r.b&&!r.lay),nx=rows.filter(r=>r.a>nm&&r!==now);
 /* a salah whose time has come and is not marked yet comes first (29 Dec) */
 const dueSal=now?null:rows.filter(r=>r.kind==='sal'&&r.a<=nm).pop();
 const first=now||dueSal||nx[0]||m.any.find(r=>!r.done),then=(now||dueSal)?nx[0]:nx[1];return{first,then,isNow:!!now||!!dueSal,sal:!!dueSal,nm}}
const inTx=d=>d<60?X('in '+d+' min','بعد '+AR(d)+' دقيقة','daqiiqaa '+d+' keessatti',d+' daqiiqo kadib'):X('in '+Math.floor(d/60)+' h'+(d%60?' '+d%60+' min':''),'بعد '+AR(Math.floor(d/60))+' س'+(d%60?' و'+AR(d%60)+' د':''),"sa'aatii "+Math.floor(d/60)+(d%60?' fi daqiiqaa '+d%60:'')+' keessatti',Math.floor(d/60)+' saac'+(d%60?' iyo '+d%60+' daqiiqo':'')+' kadib');
function nextHTML(m){const n=nextOf(m),r=n.first;
 if(!r)return `<div class="dp-nx done"><span class="dp-nxl">${IC('check-circle',15)}${X('All done for today','انتهى يومك',"Har'aaf xumurameera",'Maanta waa la dhammeeyey')}</span><p class="dp-nxs">${X('Rest well. Tomorrow starts with Fajr.','ارتح جيدًا، يبدأ الغد بالفجر.','Gaariitti boqodhu. Boru Fajriin jalqaba.','Si fiican u naso. Berri waxay ku bilaabmaysaa Fajarka.')}</p></div>`;
 const when=r.any?X('when you’re free','عندما تتفرغ','yeroo bilisaa taatu','markaad firaaqo hesho'):n.sal?X('its time is now · tap to mark','حان وقتها · اضغط للتسجيل','yeroon isaa amma · mallatteessuuf tuqi','waqtigeedii waa hadda · taabo si aad u calaamadiso'):n.isNow?X('now · until ','الآن · حتى ','amma · hanga ','hadda · ilaa ')+fm(r.b%1440):r.kind==='ci'?X('next on your checklist','التالي في قائمتك','itti aanu','xiga'):fm(r.a%1440)+' · '+inTx(r.a-n.nm);
 const open=r.kind==='blk'?`data-dbk="${esc(r.sid)}"`:r.kind==='task'?`data-dts="${r.id}"`:r.kind==='sal'?`data-dsl="${r.sk}"`:`data-dco="${r.key}"`;
 return `<div class="dp-nx${n.isNow?' live':''}"><span class="dp-nxl">${n.isNow?`<i class="dp-pulse"></i>${X('Now','الآن','Amma','Hadda')}`:`${IC('arrow-right',14)}${X('Up next','التالي','Itti aanu','Xiga')}`}</span>
  <div class="dp-nxr"><button class="dp-cb big" ${tickAttr(r)} aria-label="${X('Done','تم')}"></button><button class="dp-nxt" ${open}><b dir="auto">${esc(r.t)}</b><em>${when}</em></button>${r.kind==='blk'&&r.st?`<button class="dp-nxs2" data-dbk="${esc(r.sid)}">${IC('list-checks',15)}${X('Steps','الخطوات','Tarkaanfii','Tallaabooyin')}</button>`:''}</div>
  ${n.then?`<p class="dp-nxs">${X('Then','ثم','Itti aansee','Kadib')} <b dir="auto">${esc(n.then.t)}</b>${n.then.kind!=='ci'?' · '+fm(n.then.a%1440):''}</p>`:''}</div>`}
/* first visit: offer to build the week together (only when the person has no blocks of their own yet) */
function coachCard(){if(!window.FQCO||LFs().some(x=>mine(x)))return '';
 return `<button class="dp-co" data-coach>${IC('sparkle',20)}<span><b>${X('Let’s plan your week together','لنخطط أسبوعك معًا','Torban kee waliin haa karoorfannu','Aan wada qorsheyno toddobaadkaaga')}</b><small>${X('Easy questions, one at a time. About 3 minutes.','أسئلة سهلة، واحدًا تلو الآخر. نحو ٣ دقائق.','Gaaffilee salphaa, tokko tokkoon. Daqiiqaa 3 qofa.','Su’aalo fudud, mid mid. Qiyaastii 3 daqiiqo.')}</small></span>${IC('caret-right',16)}</button>`}
/* To-do: the same Up next card above the list */
function mountNext(){const td=$('s-todo');if(!td)return;const html=`<div id="wkNx" class="dp wk-nx">${nextHTML(dayModel())}</div>`;let box=$('wkNx');
 if(box)box.outerHTML=html;else{const a=$('qa');if(!a)return;a.insertAdjacentHTML('afterend',html)}bindPlan('#wkNx',()=>{try{R.todo()}catch(e){}})}
function celeb(b){const m=dayModel(),p=m.ps[DPOPEN];if(p&&p.tot&&p.dn===p.tot){vib([18,40,18]);const s=document.querySelector(`#dayP [data-dpp="${DPOPEN}"]`);try{if(s&&window.ciBurst)ciBurst(s)}catch(e){}toast(X(p.name+' done. MashaAllah!',p.name+': تمّ. ما شاء الله!',p.name+' xumurame. MashaAllah!',p.name+' waa dhammaatay. MashaAllah!'))}}
if(typeof R!=='undefined'&&R.home){const _hm=R.home;R.home=function(){const r=_hm.apply(this,arguments);try{dayPlan()}catch(e){console.error(e)}return r}}
{const _r=rer;rer=function(){_r();try{$('s-home')&&$('s-home').classList.contains('on')&&dayPlan()}catch(e){}}}
setInterval(()=>{try{if(document.visibilityState==='visible'&&$('s-home')&&$('s-home').classList.contains('on')&&!$('sh').classList.contains('on'))dayPlan()}catch(e){}},60000);
try{mountSteady()}catch(e){}
try{if($('s-home')&&$('s-home').classList.contains('on'))dayPlan()}catch(e){}
window.FQWK={rer:()=>{rer();try{if($('s-home').classList.contains('on'))dayPlan()}catch(e){}},mine,dayPlan,blk,LFs,suggest,blocksOn,blockSheet,taskSteps,weekSheet,suggest,seedList,isOff,titleOn,steadyFilm,activeDays,dayModel,nextOf,rowHTML,bindPlan};
})();
