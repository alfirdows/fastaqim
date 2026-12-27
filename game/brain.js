/* Fastaqim "Focus & memory": 4 short practice games, original code and drawings.
   Based on well-known research tasks: Light Path (sequence span, like the Corsi blocks task), Spot the Change
   (change detection), Keep Track (multiple object tracking) and Rule Switch (task switching).
   Honest wording: these are practice for the skill itself, never a treatment or a cure.
   Calm by design: no countdowns, no sound or music (vibration only), adaptive level (up when right, down when not),
   short sessions, plain light screen with one accent colour. Same time rules as the other games (task break every 15 min). */
(function(){if(!window.MINI||!MINI.api)return;const A=MINI.api,cur=()=>MINI.cur;
const L4=a=>a[{en:0,ar:1,om:2,so:3}[LG]]||a[0];
const BRAIN=['seq','chg','trk','sw'];
Object.assign(T,{
 m_seq:['Light Path','مسار الضوء','Karaa Ifaa','Jidka Iftiinka'],
 m_chg:['Spot the Change','اكتشف التغيير','Jijjiirama Argadhu','Hel Isbeddelka'],
 m_trk:['Keep Track','تابِع بعينك','Ija Keetiin Hordofi','Indhaha La Raac'],
 m_sw:['Rule Switch','بدّل القاعدة','Seera Jijjiiri','Beddel Xeerka'],
 m_brain:['Practice','تمرين','Shaakala','Tababar'],
 bc_play:['Games','ألعاب','Taphoota','Ciyaaro'],bc_brain:['Focus & memory','التركيز والذاكرة','Xiyyeeffannaa fi yaadannoo','Feejignaan iyo xusuus'],
 b_note:['Practice for this one skill. It is not a treatment.','تمرين لهذه المهارة فقط، وليس علاجًا.','Dandeettii kana qofaaf shaakala. Yaala miti.','Tababar xirfaddan oo keliya. Daaweyn maaha.'],
 bs_seq:['Working memory: keeping things in order','الذاكرة العاملة: حفظ الترتيب','Yaadannoo hojii: tartiiba qabachuu','Xusuusta shaqada: hayn kala horreynta'],
 bs_chg:['Visual memory: noticing details','الذاكرة البصرية: ملاحظة التفاصيل','Yaadannoo ijaa: xiyyeeffannaa bal\'inaaf','Xusuusta aragga: dareemidda faahfaahinta'],
 bs_trk:['Steady attention: staying on target','الانتباه المستمر: البقاء على الهدف','Xiyyeeffannaa dhaabbataa: galma irra turuu','Feejignaan joogto ah: ku sii jirka bartilmaameedka'],
 bs_sw:['Flexible thinking: switching calmly','المرونة الذهنية: التبديل بهدوء','Yaada jijjiiramaa: tasgabbiin jijjiiruu','Fikir dabacsan: beddelid deggan'],
 b_best:['Best','الأفضل','Isa caalu','Ugu fiican'],b_reach:['Reached','وصلت','Geesse','Gaartay'],b_lv:['Level','المستوى','Sadarkaa','Heer'],
 b_watch:['Watch','راقب','Ilaali','Daawo'],b_turn:['Your turn','دورك','Amma si\'a kee','Hadda adiga'],
 b_look:['Look closely','انظر جيدًا','Sirriitti ilaali','Si fiican u eeg'],b_find:['Tap what changed','اضغط ما تغيّر','Waan jijjiirame tuqi','Taabo waxa isbeddelay'],
 b_follow:['Remember the green ones','تذكّر الخضراء','Kan magariisa yaadadhu','Xusuuso kuwa cagaaran'],b_eyes:['Follow them with your eyes','تابعها بعينك','Ija keetiin hordofi','Indhahaaga ku raac'],
 b_pick:['Tap the {n} you followed','اضغط الـ{n} التي تابعتها','Kan {n} hordofte tuqi','Taabo {n}-da aad la socotay'],
 b_good:['Well done','أحسنت','Baay\'ee gaarii','Si fiican'],b_up:['Level up','مستوى أعلى','Sadarkaa ol','Heer kor'],b_near:['Almost. Here it was.','قريب! كان هنا.','Dhihaatte. Asitti ture.','Ku dhowaad. Halkan buu ahaa.'],
 b_done:['Practice done','انتهى التمرين','Shaakalli xumurameera','Tababarku waa dhammaaday'],b_new:['New best!','أفضل نتيجة جديدة!','Kan haaraa isa caalu!','Natiijo cusub oo ugu fiican!'],
 b_right:['correct','صحيحة','sirrii','sax'],b_week:['Last 7 days','آخر ٧ أيام','Guyyoota 7 darban','7-dii maalmood ee u dambeeyay'],b_none:['Not played yet','لم تلعب بعد','Ammallee hin taphanne','Weli lama ciyaarin'],
 sw_par:['Odd or even?','فردي أم زوجي؟','Qeenxee moo cimdii?','Kisi mise dhaban?'],sw_odd:['Odd','فردي','Qeenxee','Kisi'],sw_even:['Even','زوجي','Cimdii','Dhaban'],
 sw_mag:['Less or more than 5?','أقل أم أكثر من ٥؟','5 gadi moo 5 ol?','Ka yar mise ka badan 5?'],sw_less:['Less','أقل','Gadi','Ka yar'],sw_more:['More','أكثر','Ol','Ka badan'],
 sw_col:['Green or gold?','أخضر أم ذهبي؟','Magariisa moo warqee?','Cagaar mise dahab?'],sw_green:['Green','أخضر','Magariisa','Cagaar'],sw_gold:['Gold','ذهبي','Warqee','Dahab'],
 sw_new:['New rule','قاعدة جديدة','Seera haaraa','Xeer cusub'],h_tr:['Practises','يدرّب','Ni shaakalsiisa','Wuxuu tababaraa']});
/* how to play (do / points / what it practises) — read by the shared "i" card */
if(MINI.how)Object.assign(MINI.how,{
 seq:[['Watch the squares light up. Then tap them in the same order.','راقب المربعات وهي تضيء، ثم اضغطها بنفس الترتيب.','Iskuweerri yoo ibsatan ilaali. Achii tartiiba sanaan tuqi.','Daawo afargeesyada marka ay iftiimaan. Kadib u taabo isla kala horreyntaas.'],
  ['Right = the path gets 1 longer. A miss = 1 shorter. 10 rounds.','صحيح = يطول المسار بواحد. خطأ = يقصر بواحد. ١٠ جولات.','Sirrii = karaan 1 dheerata. Dogoggora = 1 gabaabbata. Marsaa 10.','Sax = jidku 1 ayuu dheeraadaa. Khalad = 1 ayuu gaabtaa. 10 wareeg.'],
  ['Working memory: holding steps in order.','الذاكرة العاملة: حفظ الخطوات بالترتيب.','Yaadannoo hojii: tarkaanfii tartiibaan qabachuu.','Xusuusta shaqada: haynta tallaabooyinka si kala horreysa.'],'h_tr'],
 chg:[['Look at the shapes. They hide, then come back. Tap the one that changed.','انظر إلى الأشكال. تختفي ثم تعود. اضغط الشكل الذي تغيّر.','Bocawwan ilaali. Ni dhokatu, achii ni deebi\'u. Kan jijjiirame tuqi.','Eeg qaababka. Way qarsoomaan, kadibna way soo noqdaan. Taabo kan isbeddelay.'],
  ['Right = 1 more shape next time. A miss = 1 fewer. 10 rounds.','صحيح = شكل إضافي في المرة القادمة. خطأ = شكل أقل. ١٠ جولات.','Sirrii = bocni 1 itti dabalama. Dogoggora = 1 hir\'ata. Marsaa 10.','Sax = qaab 1 ayaa la kordhiyaa. Khalad = 1 ayaa la dhimaa. 10 wareeg.'],
  ['Visual memory: noticing small details.','الذاكرة البصرية: ملاحظة التفاصيل الصغيرة.','Yaadannoo ijaa: wantoota xixiqqoo hubachuu.','Xusuusta aragga: dareemidda faahfaahinta yaryar.'],'h_tr'],
 trk:[['Remember the green circles. All of them move. Follow yours with your eyes, then tap them.','تذكّر الدوائر الخضراء. كلها تتحرك. تابع دوائرك بعينك ثم اضغطها.','Geengoo magariisa yaadadhu. Hundi ni sochoo. Kan kee ija keetiin hordofii tuqi.','Xusuuso goobooyinka cagaaran. Dhammaan way dhaqaaqaan. Kuwaaga indhahaaga ku raac, kadib taabo.'],
  ['All found = 1 more to follow next time. 8 rounds.','وجدتها كلها = واحدة إضافية في المرة القادمة. ٨ جولات.','Hunda argatte = 1 itti dabalama. Marsaa 8.','Dhammaan waad heshay = 1 ayaa la kordhiyaa. 8 wareeg.'],
  ['Steady attention: staying with what matters.','الانتباه المستمر: البقاء مع المهم.','Xiyyeeffannaa dhaabbataa: waan barbaachisu waliin turuu.','Feejignaan joogto ah: la joogga waxa muhiimka ah.'],'h_tr'],
 sw:[['Read the rule at the top, then answer about the number. The rule changes.','اقرأ القاعدة في الأعلى، ثم أجب عن الرقم. القاعدة تتغيّر.','Seera gubbaa jiru dubbisi, achii waa\'ee lakkoofsichaa deebisi. Seerri ni jijjiirama.','Akhri xeerka kore, kadib ka jawaab lambarka. Xeerku wuu isbeddelaa.'],
  ['Each right answer = 1 point. 20 cards. No clock.','كل إجابة صحيحة = نقطة. ٢٠ بطاقة. بلا وقت.','Deebii sirrii 1 = qabxii 1. Kaardii 20. Sa\'aatiin hin jiru.','Jawaab sax kasta = 1 dhibic. 20 kaar. Saacad ma jirto.'],
  ['Flexible thinking: switching tasks calmly.','المرونة الذهنية: التنقّل بين المهام بهدوء.','Yaada jijjiiramaa: hojii tasgabbiin jijjiiruu.','Fikir dabacsan: si deggan u beddel hawlaha.'],'h_tr']});
/* ---------- progress kept on this device ---------- */
const SK='fastaqim.brain';const bGet=()=>{try{return JSON.parse(localStorage.getItem(SK)||'{}')}catch(e){return {}}};const bSet=o=>{try{localStorage.setItem(SK,JSON.stringify(o))}catch(e){}};
const dk=d=>{d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const START={seq:3,chg:3,trk:2,sw:1},MINL={seq:2,chg:2,trk:1,sw:1},MAXL={seq:9,chg:12,trk:5,sw:2};
function rec(k){const o=bGet();return o[k]||{lv:START[k],best:0,d:{},n:0}}
function save(k,r){const o=bGet();const ks=Object.keys(r.d).sort();while(ks.length>40)delete r.d[ks.shift()];o[k]=r;bSet(o)}
const vb=p=>{try{vib(p)}catch(e){}};
/* ---------- look: calm light screen, one green accent ---------- */
const css=document.createElement('style');css.textContent=`
#mini.bxm{background:#f5f6f4!important;color:#0f172a}#mini.bxm .scn{display:none}html.gdk #mini.bxm{background:#111827!important;color:#e5e7eb}
#mini.bxm .mb button,#mini.bxm .mb span:not(.sp){background:#fff;color:#0f172a;border-color:rgba(15,23,42,.08);box-shadow:0 2px 8px -4px rgba(15,23,42,.25)}
html.gdk #mini.bxm .mb button,html.gdk #mini.bxm .mb span:not(.sp){background:#1f2937;color:#f1f5f9;border-color:#334155}
.bxh{display:flex;flex-direction:column;align-items:center;gap:8px;padding:4px 16px 0}
.bxd{display:flex;gap:5px}.bxd i{width:8px;height:8px;border-radius:4px;background:#dfe3df;transition:all .3s}.bxd i.ok{background:#10956b}.bxd i.no{background:#e8c66a}.bxd i.now{width:22px;background:#94a3b8}
html.gdk .bxd i{background:#374151}html.gdk .bxd i.ok{background:#34d399}
.bxs{min-height:34px;display:inline-flex;align-items:center;gap:8px;padding:0 14px;border-radius:17px;background:#fff;font:800 .95rem Inter,system-ui;color:#0f172a;box-shadow:0 2px 10px -6px rgba(15,23,42,.35);transition:transform .25s}
.bxs.pop{animation:bxpop .35s}@keyframes bxpop{40%{transform:scale(1.08)}}html.gdk .bxs{background:#1f2937;color:#f1f5f9}
.bxs svg{flex:none}.bxl{font:700 .78rem Inter,system-ui;color:#64748b}
.bxa{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:10px 16px calc(env(safe-area-inset-bottom) + 18px)}
.bxb{position:relative;width:min(100%,420px,calc(100vh - 230px));width:min(100%,420px,calc(100dvh - 230px));aspect-ratio:1}
.bxg{display:grid;gap:10px;width:100%;height:100%}
.bxt{border:0;border-radius:18px;background:#fff;box-shadow:0 1px 0 rgba(15,23,42,.06),0 6px 16px -10px rgba(15,23,42,.35);cursor:pointer;transition:transform .12s,background .2s,box-shadow .2s;-webkit-tap-highlight-color:transparent;position:relative;padding:0}
html.gdk .bxt{background:#1f2937}
.bxt.lit{background:radial-gradient(circle at 35% 30%,#4fd1a5,#10956b 70%);box-shadow:0 0 0 4px rgba(16,149,107,.18),0 10px 26px -8px rgba(16,149,107,.7);transform:scale(1.04)}
.bxt.tap{background:#d9f3e8;transform:scale(.96)}.bxt.miss{background:#fbf1d3}.bxt.bxhn{box-shadow:0 0 0 3px #e0b43c}
.bxt b{position:absolute;inset:0;display:grid;place-items:center;font:900 1.4rem Inter,system-ui;color:#0b6b4c}
.bxb.shake{animation:bxsh .4s}@keyframes bxsh{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.bxc{position:absolute;inset:0;border-radius:22px;background:#fff;box-shadow:0 1px 0 rgba(15,23,42,.05),0 12px 30px -18px rgba(15,23,42,.4)}html.gdk .bxc{background:#1f2937}
.bxi{position:absolute;width:19%;aspect-ratio:1;transform:translate(-50%,-50%);border:0;background:none;padding:0;cursor:pointer;transition:opacity .35s,transform .25s;-webkit-tap-highlight-color:transparent}
.bxi svg{width:100%;height:100%;display:block;filter:drop-shadow(0 3px 4px rgba(15,23,42,.18))}.bxi.hid{opacity:0}.bxi.ok{transform:translate(-50%,-50%) scale(1.15)}
.bxi.ok::after,.bxi.bxhn::after{content:'';position:absolute;inset:-14%;border-radius:50%;border:3px solid #e0b43c;animation:bxring 1s ease-out infinite}
@keyframes bxring{from{transform:scale(.8);opacity:1}to{transform:scale(1.25);opacity:0}}
.bxb canvas{position:relative;z-index:1;width:100%;height:100%;display:block;border-radius:22px;touch-action:none}
.bxf{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:900 1.3rem Inter,system-ui;color:#0b6b4c;background:#fff;padding:8px 16px;border-radius:16px;box-shadow:0 10px 30px -12px rgba(15,23,42,.45);pointer-events:none;animation:bxfl 1.1s forwards;white-space:nowrap;z-index:3}
html.gdk .bxf{background:#1f2937;color:#6ee7b7}@keyframes bxfl{0%{opacity:0;transform:translate(-50%,-30%) scale(.8)}20%{opacity:1;transform:translate(-50%,-50%) scale(1.05)}75%{opacity:1}100%{opacity:0;transform:translate(-50%,-80%)}}
.bxw{display:flex;flex-direction:column;align-items:center;gap:16px;width:min(100%,380px)}
.bxr{font:800 .9rem Inter,system-ui;padding:9px 16px;border-radius:14px;display:flex;gap:8px;align-items:center;transition:background .3s,color .3s}
.bxr.r0{background:#e7eefc;color:#1e3a8a}.bxr.r1{background:#efe9fb;color:#4c1d95}.bxr.r2{background:#fbf3dc;color:#7c5a06}
html.gdk .bxr.r0{background:#1e293b;color:#bfdbfe}html.gdk .bxr.r1{background:#2e1065;color:#ddd6fe}html.gdk .bxr.r2{background:#3b2f0b;color:#fde68a}
.bxr.flash{animation:bxpop .45s}.bxr em{font:800 .68rem Inter,system-ui;font-style:normal;text-transform:uppercase;letter-spacing:.05em;background:rgba(255,255,255,.7);padding:2px 7px;border-radius:8px}
.bxk{width:62%;aspect-ratio:4/5;border-radius:26px;background:#fff;display:grid;place-items:center;font:900 clamp(64px,24vw,120px) Inter,system-ui;box-shadow:0 1px 0 rgba(15,23,42,.05),0 16px 34px -18px rgba(15,23,42,.45);transition:transform .2s,opacity .2s}
html.gdk .bxk{background:#1f2937}.bxk.out{transform:translateY(-14px) scale(.94);opacity:0}.bxk.okk{box-shadow:0 0 0 4px rgba(16,149,107,.35),0 16px 34px -18px rgba(15,23,42,.45)}
.bxo{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%}.bxo button{min-height:64px;border-radius:18px;border:1.5px solid #e2e8f0;background:#fff;font:800 1.05rem Inter,system-ui;color:#0f172a;cursor:pointer;transition:transform .1s,background .2s;-webkit-tap-highlight-color:transparent}
.bxo button:active{transform:scale(.97)}.bxo button.ok{background:#d9f3e8;border-color:#10956b}.bxo button.bxhn{border-color:#e0b43c;background:#fbf3dc}
html.gdk .bxo button{background:#1f2937;border-color:#334155;color:#f1f5f9}
/* menu */
.bxtab{display:flex;gap:4px;background:#f1f5f9;border-radius:14px;padding:4px;margin-bottom:10px}.bxtab button{flex:1;border:0;background:none;border-radius:11px;min-height:38px;font:800 .82rem Inter,system-ui;color:#475569;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px}
.bxtab button.on{background:#fff;color:#0f172a;box-shadow:0 2px 6px -2px rgba(15,23,42,.25)}html.gdk .bxtab{background:#1f2937}html.gdk .bxtab button{color:#94a3b8}html.gdk .bxtab button.on{background:#374151;color:#f9fafb}
.bxinfo{border:1.5px solid #e2e8f0;border-radius:16px;padding:12px 14px;display:flex;flex-direction:column;gap:8px;text-align:start}html.gdk .bxinfo{border-color:#334155}
.bxinfo .sk{font:800 .92rem/1.3 Inter,system-ui;color:#0f172a;text-wrap:balance}html.gdk .bxinfo .sk{color:#f1f5f9}
.bxinfo .nt{font:600 .78rem/1.35 Inter,system-ui;color:#64748b}
.bxrow{display:flex;align-items:flex-end;gap:12px}.bxrow .bv{display:flex;flex-direction:column;gap:1px;min-width:64px}.bxrow .bv b{font:900 1.35rem Inter,system-ui;color:#0b6b4c}html.gdk .bxrow .bv b{color:#6ee7b7}.bxrow .bv span{font:700 .72rem Inter,system-ui;color:#64748b}
.bxwk{flex:1;display:flex;gap:4px;align-items:flex-end;height:40px}.bxwk i{flex:1;border-radius:4px 4px 2px 2px;background:#e5ebe7;min-height:4px;position:relative}.bxwk i.v{background:linear-gradient(#34c08f,#10956b)}.bxwk i.td{outline:2px solid rgba(224,180,60,.7);outline-offset:1px}
html.gdk .bxwk i{background:#374151}
/* end card */
.bxe{display:flex;flex-direction:column;align-items:center;gap:6px;position:relative}
.bxe .rg{position:relative;width:132px;height:132px}.bxe .rg svg{width:100%;height:100%;transform:rotate(-90deg)}.bxe .rg circle{fill:none;stroke-width:10}.bxe .rg .bg{stroke:#eef1ee}html.gdk .bxe .rg .bg{stroke:#374151}
.bxe .rg .fg{stroke:url(#bxgr);stroke-linecap:round;transition:stroke-dashoffset 1.2s cubic-bezier(.2,.7,.2,1)}
.bxe .rg div{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}.bxe .rg b{font:900 2.1rem Inter,system-ui;color:#0f172a}html.gdk .bxe .rg b{color:#f9fafb}.bxe .rg span{font:700 .75rem Inter,system-ui;color:#64748b}
.bxe .nb{font:900 .8rem Inter,system-ui;color:#7c5a06;background:linear-gradient(90deg,#fbf3dc,#fde7a7,#fbf3dc);background-size:200% 100%;padding:5px 12px;border-radius:12px;animation:bxsh2 1.6s linear infinite,bxpop .5s}
@keyframes bxsh2{to{background-position:-200% 0}}
.bxe .sp2{position:absolute;left:50%;top:66px;width:8px;height:8px;border-radius:50%;pointer-events:none}
.bxe .wk2{width:100%;margin-top:6px}.bxe .wk2 small{display:block;font:700 .72rem Inter,system-ui;color:#64748b;margin-bottom:4px;text-align:start}
`;document.head.appendChild(css);
/* ---------- small icons ---------- */
const IEYE='<svg viewBox="0 0 24 24" width="18" height="18"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>';
const ITAP='<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="4" fill="#10956b"/><circle cx="12" cy="12" r="8.5" fill="none" stroke="#10956b" stroke-width="2" opacity=".4"/></svg>';
const IOK='<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="10" fill="#10956b"/><path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const IHM='<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="10" fill="#e0b43c"/><path d="M12 7v6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="16.6" r="1.4" fill="#fff"/></svg>';
/* ---------- shared session frame ---------- */
function frame(kind,rounds){const m=cur(),d=A.shell('');d.classList.add('bxm');const h=document.createElement('div');h.className='bxh';
 h.innerHTML=`<div class="bxd">${Array.from({length:rounds},()=>'<i></i>').join('')}</div><div class="bxs"></div>`;d.appendChild(h);
 const a=document.createElement('div');a.className='bxa';d.appendChild(a);
 const r=rec(kind);const start=Math.max(MINL[kind],Math.min(MAXL[kind],r.lv));
 const S={m,d,a,kind,rounds,i:0,ok:0,lv:start,top:0,res:[],
  dots(){h.querySelectorAll('.bxd i').forEach((e,j)=>{e.className=j<S.res.length?(S.res[j]?'ok':'no'):(j===S.i?'now':'')})},
  say(t,ic){const s=h.querySelector('.bxs');s.innerHTML=(ic||'')+'<span>'+t+'</span>';s.classList.remove('pop');void s.offsetWidth;s.classList.add('pop')},
  float(t,box){const f=document.createElement('div');f.className='bxf';f.textContent=t;(box||a).appendChild(f);setTimeout(()=>f.remove(),1150)}};
 S.dots();
 /* time rules + "Menu" in the pause card keeps progress and goes back calmly */
 let l=performance.now();const tk=now=>{if(cur()!==m)return;const dt=Math.min(.05,(now-l)/1000);l=now;if(!m.paused){A.tick(dt);if(cur()!==m)return}m.raf=requestAnimationFrame(tk)};m.raf=requestAnimationFrame(tk);
 const mo=new MutationObserver(()=>{const b=d.querySelector('#mMn');if(b&&!b._bx){b._bx=1;b.onclick=()=>{keep(S,true);MINI.end(true);state='menu';G=null;showMenu();last=performance.now();loop()}}});mo.observe(d,{childList:true,subtree:true});
 const o=m.off;m.off=()=>{mo.disconnect();if(o)o()};return S}
/* waits that stop while paused and end quietly when the game is closed */
function wait(m,ms){return new Promise((res,rej)=>{let t=0,l=performance.now();const f=now=>{if(cur()!==m){rej('x');return}if(!m.paused)t+=Math.min(100,now-l);l=now;if(t>=ms)res();else requestAnimationFrame(f)};requestAnimationFrame(f)})}
function tapOnce(m,els,fn){/* resolves on the next tap that fn accepts */return new Promise((res,rej)=>{const h=e=>{if(cur()!==m){done();rej('x');return}if(m.paused||document.getElementById('hw'))return;const v=fn(e);if(v!==undefined){done();res(v)}};
 const done=()=>els.forEach(x=>x.removeEventListener('pointerdown',h));els.forEach(x=>x.addEventListener('pointerdown',h));const ck=()=>{if(cur()!==m){done();rej('x')}else setTimeout(ck,400)};ck()})}
function step(S,right,up){S.res.push(right);if(right)S.ok++;S.dots();if(right){S.top=Math.max(S.top,S.lv);vb([15,40,15])}else vb(35);
 const was=S.lv;if(up===undefined)up=right?1:-1;S.lv=Math.max(MINL[S.kind],Math.min(MAXL[S.kind],S.lv+up));S.i++;S.dots();
 S.m.score=(S.m.score||0)+(right?S.lv:0);A.setScore(S.m.score);return S.lv>was}
function keep(S,quit){const r=rec(S.kind),t=dk();const top=S.kind==='sw'?S.ok:S.top;const nb=top>r.best&&(S.res.length>0);
 if(S.res.length){r.best=Math.max(r.best,top);r.d[t]=Math.max(r.d[t]||0,top);r.n++;r.lv=S.kind==='sw'?S.lv:Math.max(MINL[S.kind],S.lv);save(S.kind,r)}return {r,top,nb}}
async function finish(S){const {r,top,nb}=keep(S,false);S.m.coins=S.ok*2+(nb?5:0);const k=S.kind,ok=S.ok,n=S.rounds,earned=S.m.coins;
 vb(nb?[30,50,30,50,60]:[20,40,20]);await new Promise(z=>setTimeout(z,250));MINI.end(true);state='menu';G=null;
 const C=2*Math.PI*56;menuShow(`<div class="bxe"><div class="rg"><svg viewBox="0 0 132 132"><defs><linearGradient id="bxgr" x1="0" x2="1"><stop offset="0" stop-color="#34c08f"/><stop offset="1" stop-color="#e0b43c"/></linearGradient></defs><circle class="bg" cx="66" cy="66" r="56"/><circle class="fg" cx="66" cy="66" r="56" stroke-dasharray="${C}" stroke-dashoffset="${C}"/></svg><div><b id="bxN">0</b><span><bdi dir="ltr">/ ${n}</bdi> ${tl('b_right')}</span></div></div>
  ${nb?`<div class="nb">${tl('b_new')}</div>`:''}<h1>${tl('b_done')}</h1>
  <div class="stats"><div><b>${top}</b><span>${tl(k==='sw'?'b_right':'b_reach')}</span></div><div><b>${r.best}</b><span>${tl('b_best')}</span></div><div><b dir="ltr">+${earned}</b><span>${tl('coins')}</span></div></div>
  <div class="wk2"><small>${tl('b_week')}</small>${weekBars(r)}</div><p style="font-size:.78rem;margin-top:8px">${tl('b_note')}</p></div>
  <button class="go" id="bxA">${tl('mi_again')}</button><button class="sec" id="bxM">${tl('mi_menu')}</button>`);
 const e=document.querySelector('.bxe');requestAnimationFrame(()=>requestAnimationFrame(()=>{const fg=e.querySelector('.fg');if(fg)fg.style.strokeDashoffset=C*(1-ok/n)}));
 const nE=e.querySelector('#bxN'),t0=performance.now();const cu=now=>{const p=Math.min(1,(now-t0)/1100);nE.textContent=Math.round(ok*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(cu)};requestAnimationFrame(cu);
 const cols=['#10956b','#34c08f','#e0b43c','#f5d27a','#93c5fd'];for(let i=0;i<(nb?36:22);i++){const s=document.createElement('i');s.className='sp2';s.style.background=cols[i%5];e.appendChild(s);const a=Math.random()*Math.PI*2,dd=60+Math.random()*110;
  s.animate([{transform:'translate(-50%,-50%) scale(.4)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*dd}px),calc(-50% + ${Math.sin(a)*dd}px)) scale(1)`,opacity:0}],{duration:900+Math.random()*700,delay:300+Math.random()*500,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'}).onfinish=()=>s.remove()}
 $('bxA').onclick=()=>MINI.start(k,'brain');$('bxM').onclick=()=>showMenu();last=performance.now();loop()}
function weekBars(r){const mx=Math.max(1,...Object.values(r.d||{}));let h='';const now=new Date();for(let i=6;i>=0;i--){const d=new Date(now);d.setDate(now.getDate()-i);const v=(r.d||{})[dk(d)]||0;h+=`<i class="${v?'v':''}${i===0?' td':''}" style="height:${v?Math.max(18,v/mx*100):10}%" title="${v}"></i>`}return `<div class="bxwk">${h}</div>`}
const rnd=n=>Math.floor(Math.random()*n),shuf=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const safe=fn=>function(){fn().catch(e=>{if(e!=='x')console.error(e)})};
/* ---------- 1) Light Path: watch, then tap the same order ---------- */
MINI.games.seq=safe(async function(){const S=frame('seq',10),m=S.m;
 while(S.i<S.rounds){const len=S.lv,n=len>=7?4:3,cells=n*n;S.a.innerHTML=`<div class="bxb"><div class="bxg" style="grid-template-columns:repeat(${n},1fr)">${Array.from({length:cells},(_,j)=>`<button class="bxt" data-i="${j}" aria-label="${j+1}"></button>`).join('')}</div></div>`;
  const B=S.a.querySelector('.bxb'),T0=[...S.a.querySelectorAll('.bxt')];const seq=shuf([...Array(cells).keys()]).slice(0,len);
  S.say(tl('b_watch')+' · '+len,IEYE);await wait(m,700);
  for(const j of seq){T0[j].classList.add('lit');vb(8);await wait(m,620);T0[j].classList.remove('lit');await wait(m,240)}
  S.say(tl('b_turn'),ITAP);let k=0,right=true;
  while(k<len){const j=await tapOnce(m,T0,e=>+e.currentTarget.dataset.i);const t=T0[j];
   if(j===seq[k]){t.classList.add('tap');vb(10);setTimeout(()=>t.classList.remove('tap'),220);k++}
   else{right=false;t.classList.add('miss');B.classList.add('shake');vb(35);await wait(m,450);t.classList.remove('miss');B.classList.remove('shake');
    S.say(tl('b_near'),IHM);for(let q=0;q<len;q++){const u=T0[seq[q]];u.classList.add('lit');u.innerHTML='<b>'+(q+1)+'</b>';await wait(m,330);u.classList.remove('lit')}await wait(m,900);break}}
  const up=step(S,right);if(right){S.say(tl('b_good'),IOK);S.float(up?tl('b_up')+' · '+S.lv:tl('b_good'),B);T0.forEach((t,q)=>setTimeout(()=>{t.classList.add('lit');setTimeout(()=>t.classList.remove('lit'),180)},q*35))}
  await wait(m,right?1000:300)}
 finish(S)});
/* ---------- 2) Spot the Change ---------- */
const COL=['#10956b','#e0a81c','#3b82f6','#ef7a5f','#8b5cf6','#475569'];
const SHP=[c=>`<circle cx="24" cy="24" r="18" fill="${c}"/>`,c=>`<rect x="7" y="7" width="34" height="34" rx="8" fill="${c}"/>`,c=>`<path d="M24 5l20 36H4z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`,
 c=>`<path d="M24 3l20 21-20 21L4 24z" fill="${c}" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`,c=>`<path d="M14 6h20l10 18-10 18H14L4 24z" fill="${c}" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`];
const shp=(s,c)=>`<svg viewBox="0 0 48 48">${SHP[s](COL[c])}</svg>`;
MINI.games.chg=safe(async function(){const S=frame('chg',10),m=S.m;
 while(S.i<S.rounds){const N=S.lv,G4=N>9?5:4;const slots=shuf([...Array(G4*G4).keys()]).slice(0,N);
  const it=slots.map(p=>({p,s:rnd(5),c:rnd(6),x:(p%G4+.5)/G4*100+(Math.random()-.5)*(30/G4),y:(Math.floor(p/G4)+.5)/G4*100+(Math.random()-.5)*(30/G4)}));
  S.a.innerHTML=`<div class="bxb"><div class="bxc"></div>${it.map((o,j)=>`<button class="bxi hid" data-i="${j}" style="left:${o.x}%;top:${o.y}%;width:${G4>4?15:19}%">${shp(o.s,o.c)}</button>`).join('')}</div>`;
  const B=S.a.querySelector('.bxb'),E=[...B.querySelectorAll('.bxi')];S.say(tl('b_look')+' · '+N,IEYE);await wait(m,350);E.forEach(e=>e.classList.remove('hid'));
  await wait(m,1300+N*220);E.forEach(e=>e.classList.add('hid'));await wait(m,900);
  const w=rnd(N),o=it[w];if(Math.random()<.5){let c;do c=rnd(6);while(c===o.c);o.c=c}else{let s;do s=rnd(5);while(s===o.s);o.s=s}E[w].innerHTML=shp(o.s,o.c);
  E.forEach(e=>e.classList.remove('hid'));S.say(tl('b_find'),ITAP);
  const j=await tapOnce(m,E,e=>+e.currentTarget.dataset.i);const right=j===w;
  if(right){E[w].classList.add('ok');vb(10)}else{B.classList.add('shake');E[w].classList.add('bxhn');S.say(tl('b_near'),IHM);await wait(m,1400);B.classList.remove('shake')}
  const up=step(S,right);if(right){S.say(tl('b_good'),IOK);S.float(up?tl('b_up')+' · '+S.lv:tl('b_good'),B)}await wait(m,right?1000:300)}
 finish(S)});
/* ---------- 3) Keep Track: follow the green circles while all move ---------- */
MINI.games.trk=safe(async function(){const S=frame('trk',8),m=S.m;
 while(S.i<S.rounds){const nt=S.lv,N=Math.min(10,nt+4+(nt>2?1:0));S.a.innerHTML='<div class="bxb"><div class="bxc"></div><canvas></canvas></div>';const B=S.a.querySelector('.bxb'),cv=B.querySelector('canvas'),x=cv.getContext('2d');
  const DPR=Math.min(2,devicePixelRatio||1);let W=0;const rs=()=>{W=cv.getBoundingClientRect().width;cv.width=cv.height=W*DPR;x.setTransform(DPR,0,0,DPR,0,0)};rs();
  const R=()=>W*.055;let D=[];for(let i=0;i<N;i++){let p,tries=0;do{p={x:.12+Math.random()*.76,y:.12+Math.random()*.76};tries++}while(tries<200&&D.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<.16));const a=Math.random()*Math.PI*2;D.push({...p,vx:Math.cos(a),vy:Math.sin(a),t:i<nt,sel:false,show:0})}
  MINI.__trk=D;const dark=document.documentElement.classList.contains('gdk');let phase='show',glow=1;
  const draw=()=>{x.clearRect(0,0,W,W);const r=R();for(const o of D){const X=o.x*W,Y=o.y*W;x.beginPath();x.arc(X,Y+2,r,0,7);x.fillStyle='rgba(15,23,42,.08)';x.fill();
    const g=x.createRadialGradient(X-r*.35,Y-r*.4,r*.1,X,Y,r);const on=(o.t&&phase==='show')||o.show===1||o.sel;
    if(on&&o.show!==2){g.addColorStop(0,'#5fdcb0');g.addColorStop(1,'#10956b')}else if(o.show===2){g.addColorStop(0,'#f5d27a');g.addColorStop(1,'#e0a81c')}else{g.addColorStop(0,dark?'#9ca3af':'#ffffff');g.addColorStop(1,dark?'#6b7280':'#cbd5e1')}
    x.fillStyle=g;x.beginPath();x.arc(X,Y,r,0,7);x.fill();if(o.t&&phase==='show'){x.strokeStyle=`rgba(16,149,107,${.25+.25*Math.sin(glow*6)})`;x.lineWidth=5;x.beginPath();x.arc(X,Y,r+6,0,7);x.stroke()}
    if(o.show===2||(o.show===1&&o.t)){x.strokeStyle='#e0b43c';x.lineWidth=3;x.beginPath();x.arc(X,Y,r+5,0,7);x.stroke()}}};
  let anim=true;const spd=.20+S.lv*.025;let l=performance.now();const loop2=now=>{if(cur()!==m||!anim)return;const dt=Math.min(.05,(now-l)/1000);l=now;glow+=dt;
   if(phase==='move'&&!m.paused){const r=R()/W;for(const o of D){o.x+=o.vx*spd*dt;o.y+=o.vy*spd*dt;if(o.x<r+.01){o.x=r+.01;o.vx=Math.abs(o.vx)}if(o.x>1-r-.01){o.x=1-r-.01;o.vx=-Math.abs(o.vx)}if(o.y<r+.01){o.y=r+.01;o.vy=Math.abs(o.vy)}if(o.y>1-r-.01){o.y=1-r-.01;o.vy=-Math.abs(o.vy)}
     if(Math.random()<dt*.6){const a=Math.atan2(o.vy,o.vx)+(Math.random()-.5)*1.2;o.vx=Math.cos(a);o.vy=Math.sin(a)}}
    for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const a=D[i],b=D[j],dx=b.x-a.x,dy=b.y-a.y,dd=Math.hypot(dx,dy);if(dd<2*r&&dd>0){const nx=dx/dd,ny=dy/dd;[a.vx,b.vx]=[b.vx,a.vx];[a.vy,b.vy]=[b.vy,a.vy];const p=(2*r-dd)/2;a.x-=nx*p;a.y-=ny*p;b.x+=nx*p;b.y+=ny*p}}}
   draw();requestAnimationFrame(loop2)};requestAnimationFrame(loop2);
  S.say(tl('b_follow')+' · '+nt,IEYE);await wait(m,2300);phase='move';S.say(tl('b_eyes'),IEYE);await wait(m,4200+S.lv*400);phase='pick';
  S.say(tl('b_pick').replace('{n}',nt),ITAP);let picked=0,hits=0;
  while(picked<nt){const o=await tapOnce(m,[cv],e=>{const rc=cv.getBoundingClientRect(),px=(e.clientX-rc.left)/rc.width,py=(e.clientY-rc.top)/rc.height;let best=null,bd=1e9;for(const q of D){if(q.sel)continue;const dd=Math.hypot(q.x-px,q.y-py);if(dd<bd){bd=dd;best=q}}return bd<R()/W*1.9?best:undefined});
   o.sel=true;picked++;if(o.t)hits++;vb(10)}
  D.forEach(o=>{if(o.t)o.show=1;if(o.sel&&!o.t)o.show=0});await wait(m,150);D.forEach(o=>{if(o.t&&!o.sel)o.show=2;if(o.sel&&o.t)o.show=1;if(o.sel&&!o.t)o.sel=false});
  const right=hits===nt;const up=step(S,right,right?1:(hits>=nt-1&&nt>1?0:-1));if(right){S.say(tl('b_good'),IOK);S.float(up?tl('b_up')+' · '+S.lv:tl('b_good'),B)}else{S.say(tl('b_near'),IHM);B.classList.add('shake')}
  await wait(m,right?1200:1700);anim=false}
 finish(S)});
/* ---------- 4) Rule Switch: same number, the question changes ---------- */
MINI.games.sw=safe(async function(){const S=frame('sw',20),m=S.m;const rules=S.lv>=2?[0,1,2]:[0,1];
 const RL=[['sw_par','sw_odd','sw_even',n=>n%2===1],['sw_mag','sw_less','sw_more',n=>n<5],['sw_col','sw_green','sw_gold',(n,c)=>c===0]];let rule=rules[rnd(rules.length)],prev=-1,run=0,ok=0;
 S.a.innerHTML=`<div class="bxw"><div class="bxr"></div><div class="bxk"></div><div class="bxo"><button data-a="0"></button><button data-a="1"></button></div></div>`;
 const RE=S.a.querySelector('.bxr'),K=S.a.querySelector('.bxk'),BT=[...S.a.querySelectorAll('.bxo button')];S.say(tl('b_turn'),ITAP);
 for(;S.i<S.rounds;){if(run>=1&&Math.random()<.4){const o=rules.filter(r=>r!==rule);rule=o[rnd(o.length)];run=0}run++;
  const ch=rule!==prev;prev=rule;const [q,a0,a1,f]=RL[rule];RE.className='bxr r'+rule+(ch?' flash':'');RE.innerHTML=(ch&&S.i>0?`<em>${tl('sw_new')}</em>`:'')+'<span>'+tl(q)+'</span>';BT[0].textContent=tl(a0);BT[1].textContent=tl(a1);
  let n;do n=1+rnd(9);while(n===5);const c=rnd(2);K.textContent=n;K.style.color=c?'#c8930f':'#10956b';K.classList.remove('out','okk');
  const ans=f(n,c)?0:1;const pick=await tapOnce(m,BT,e=>+e.currentTarget.dataset.a);const right=pick===ans;
  if(right){BT[pick].classList.add('ok');K.classList.add('okk');vb(10)}else{BT[ans].classList.add('bxhn');vb(35);S.say(tl('b_near'),IHM)}
  S.res.push(right);if(right)S.ok++;S.i++;S.m.score=S.ok;A.setScore(S.ok);S.dots();
  if(right&&S.ok%5===0){S.float(S.ok+' ✓',S.a.querySelector('.bxw'))}
  await wait(m,right?380:1100);BT.forEach(b=>b.classList.remove('ok','bxhn'));K.classList.add('out');if(!right)S.say(tl('b_turn'),ITAP);await wait(m,180)}
 /* level: 3 rules unlock at 17+ of 20; back to 2 rules under 10 */
 if(S.ok>=17)S.lv=Math.min(2,S.lv+1);else if(S.ok<10)S.lv=1;S.top=S.ok;finish(S)});
/* ---------- menu: Games | Focus & memory, info card with best + last 7 days ---------- */
BRAIN.forEach(k=>{if(!GAMES.some(q=>q[0]===k))GAMES.push([k,'m_'+k]);GMODES[k]=['brain']});MIC.brain='';
Object.assign(GIC,{seq:'<svg viewBox="0 0 48 48"><g fill="#dfe5e1"><rect x="5" y="5" width="11" height="11" rx="3"/><rect x="18.5" y="5" width="11" height="11" rx="3"/><rect x="5" y="18.5" width="11" height="11" rx="3"/><rect x="32" y="18.5" width="11" height="11" rx="3"/><rect x="18.5" y="32" width="11" height="11" rx="3"/><rect x="32" y="32" width="11" height="11" rx="3"/></g><path d="M37.5 10.5L24 24 10.5 37.5" stroke="#10956b" stroke-width="2" stroke-dasharray="2 3" stroke-linecap="round" fill="none"/><rect x="32" y="5" width="11" height="11" rx="3" fill="#10956b"/><rect x="18.5" y="18.5" width="11" height="11" rx="3" fill="#34c08f"/><rect x="5" y="32" width="11" height="11" rx="3" fill="#e0b43c"/></svg>',
 chg:'<svg viewBox="0 0 48 48"><circle cx="13" cy="14" r="7" fill="#3b82f6"/><rect x="28" y="7" width="13" height="13" rx="3" fill="#475569"/><path d="M13 28l8 14H5z" fill="#ef7a5f"/><path d="M34.5 27l8 8.5-8 8.5-8-8.5z" fill="#e0a81c"/><circle cx="34.5" cy="35.5" r="11" fill="none" stroke="#10956b" stroke-width="2.4"/></svg>',
 trk:'<svg viewBox="0 0 48 48"><path d="M6 38q8-4 12-12" stroke="#10956b" stroke-width="2" fill="none" stroke-linecap="round" opacity=".35"/><path d="M42 12q-8 2-12 10" stroke="#10956b" stroke-width="2" fill="none" stroke-linecap="round" opacity=".35"/><circle cx="19" cy="24" r="6" fill="#10956b"/><circle cx="29" cy="23" r="6" fill="#34c08f"/><circle cx="12" cy="10" r="5" fill="#cbd5e1"/><circle cx="36" cy="37" r="5" fill="#cbd5e1"/><circle cx="40" cy="25" r="4" fill="#cbd5e1"/></svg>',
 sw:'<svg viewBox="0 0 48 48"><rect x="12" y="6" width="24" height="30" rx="6" fill="#fff" stroke="#cbd5e1" stroke-width="2"/><text x="24" y="28" text-anchor="middle" font-family="Inter,system-ui" font-weight="900" font-size="17" fill="#10956b">7</text><path d="M8 41h14M26 41h14" stroke="#e0b43c" stroke-width="3" stroke-linecap="round"/><path d="M19 38l3 3-3 3M29 38l-3 3 3 3" stroke="#e0b43c" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'});
const IBR='<svg viewBox="0 0 24 24" width="16" height="16"><circle cx="12" cy="12" r="3.2" fill="currentColor"/><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3.2"/></svg>';
const IPL='<svg viewBox="0 0 24 24" width="16" height="16"><rect x="3" y="7" width="18" height="11" rx="5.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 10.5v4M6 12.5h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="11.5" r="1.3" fill="currentColor"/><circle cx="17.5" cy="14" r="1.3" fill="currentColor"/></svg>';
{const _sm=showMenu;showMenu=function(){const r=_sm.apply(this,arguments);try{const gs=document.querySelector('#menuS .gms');if(!gs)return r;const gk=ST.game,br=BRAIN.includes(gk);if(br)ST.gB=gk;else ST.gP=gk;
  const tb=document.createElement('div');tb.className='bxtab';tb.innerHTML=`<button data-c="p" class="${br?'':'on'}">${IPL}<span>${tl('bc_play')}</span></button><button data-c="b" class="${br?'on':''}">${IBR}<span>${tl('bc_brain')}</span></button>`;gs.before(tb);
  gs.querySelectorAll('[data-g]').forEach(b=>{b.hidden=BRAIN.includes(b.dataset.g)!==br});
  tb.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const toB=b.dataset.c==='b';if(toB===br)return;ST.game=toB?(BRAIN.includes(ST.gB)?ST.gB:'seq'):(ST.gP&&!BRAIN.includes(ST.gP)?ST.gP:'run');stSave();showMenu()});
  if(br){const sg=document.querySelector('#menuS .seg');if(sg)sg.hidden=true;const rc=rec(gk);const o=$('opt');
   if(o)o.innerHTML=`<div class="bxinfo"><div class="sk">${tl('bs_'+gk)}</div><div class="bxrow"><div class="bv"><b>${rc.best||'–'}</b><span>${tl('b_best')}</span></div><div class="bv"><b>${rc.lv}</b><span>${tl('b_lv')}</span></div>${weekBars(rc)}</div><div class="nt">${tl('b_note')}</div></div>`;
   const P=$('pills');if(P)[...P.children].forEach(c=>{if(c.querySelector('i[style*="background"]')||c.id==='plT')c.remove()})}}catch(e){console.error(e)}return r}}
/* calm look for these 4 games (no theme scenery) */
{const _os=MINI.onStart;MINI.onStart=function(k){const r=_os&&_os.apply(this,arguments);if(BRAIN.includes(k))setTimeout(()=>{const d=$('mini');if(!d)return;d.classList.add('bxm');const s=d.querySelector('.scn');if(s)s.remove()},5);return r}}
try{if(state==='menu')showMenu()}catch(e){}
})();
