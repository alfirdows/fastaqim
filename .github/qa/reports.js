// Fixes and requests that came in through the report button (26 Dec): Qibla true north, adhkar counts, report marks, one salah card,
// half-page khatmah, good deeds, stars that go back, blocked words. Run: ENGINE=chromium node .github/qa/reports.js out
const pw=require('playwright'),fs=require('fs'),path=require('path');
const ROOT=process.env.ROOT||path.resolve(__dirname,'../..'),OUT=process.argv[2]||'qa-reports',BASE=process.env.BASE||'/',LQ=process.env.LANGQ||'';fs.mkdirSync(OUT,{recursive:true});
const MT={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.otf':'font/otf'};
let bad=0;const ok=(n,v,x)=>{console.log((v?'PASS ':'FAIL ')+n+(v||x===undefined?'':' · '+JSON.stringify(x)));if(!v)bad++};
(async()=>{const b=await pw[process.env.ENGINE||'webkit'].launch();const c=await b.newContext({...pw.devices[process.env.DEV||'iPhone 13'],deviceScaleFactor:2});
 await c.route('**/*',r=>{const u=new URL(r.request().url());if(u.host!=='fq.test')return r.abort();let f=path.join(ROOT,decodeURIComponent(u.pathname));if(f.endsWith('/'))f+='index.html';fs.existsSync(f)?r.fulfill({body:fs.readFileSync(f),contentType:MT[path.extname(f)]||'application/octet-stream'}):r.fulfill({status:404,body:''})});
 const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('http://fq.test'+BASE+'?nosync=1'+(LQ?'&'+LQ:''));await p.waitForTimeout(2500);
 const shot=n=>p.screenshot({path:path.join(OUT,n+'.png')}),fits=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
 // one salah card on Home
 ok('Home has one salah card',await p.evaluate(()=>!!document.getElementById('cmSal')&&!document.getElementById('dayL')));
 // qibla
 ok('magnetic difference: San Francisco 12.8 E, London 1.2 E, Toronto 10.1 W',await p.evaluate(()=>{const d=new Date('2026-12-26'),n=(a,b,v)=>Math.abs(fqDeclination(a,b,d)-v)<.1;return n(37.77,-122.42,12.81)&&n(51.5,-.13,1.24)&&n(43.65,-79.4,-10.12)}));
 await p.evaluate(()=>{S.nudge={off:1};/* its own sheet opens by the clock */S.loc={lat:37.7749,lng:-122.4194,name:'San Francisco'};go('qibla')});await p.waitForTimeout(400);
 const q=await p.evaluate(async()=>{const bear=qbBear(S.loc.lat,S.loc.lng),dec=fqDeclination(S.loc.lat,S.loc.lng);document.getElementById('qbGo').click();await new Promise(r=>setTimeout(r,200));
  const ang=0; /* the page itself ignores a wrong screen angle on an upright phone */
  const fire=h=>{const e=new Event('deviceorientation');Object.defineProperty(e,'webkitCompassHeading',{value:(h-ang+720)%360});Object.defineProperty(e,'webkitCompassAccuracy',{value:8});dispatchEvent(e)};
  fire(bear-dec);const a=document.getElementById('qbB').classList.contains('ok');fire(bear);const w=document.getElementById('qbB').classList.contains('ok');fire(bear-dec);return{bear,ang,a,w,acc:document.getElementById('qbAc').textContent}});
 ok('facing the Qibla is said at true north, not at magnetic north',q.a&&!q.w,q);await p.waitForTimeout(500);await shot('1_qibla');
 await p.click('#qbHow');await p.waitForTimeout(500);ok('How do we know: opens, fits',await p.isVisible('#sh .qbh')&&await fits());await shot('2_qibla_how');await p.evaluate(()=>closeSheet());
 // adhkar counts match their text
 const cn=await p.evaluate(async()=>{const d=await (await fetch((location.pathname.includes('/next/')?'../../':'')+'data/hisn/lib.json')).json(),o={};d.cats.forEach(c=>c.items.forEach(x=>o[x.n]=x));
  const W=[['Three',3],['Seven',7],['Ten',10],['Four',4],['One hundred',100]],miss=[];Object.values(o).forEach(x=>{const m=/\((Three|Four|Seven|Ten|One hundred) times[^)]*\)\s*$/.exec(x.en||'');if(m&&x.c!==W.find(w=>w[0]===m[1])[1])miss.push(x.n)});if(o[195].c!==100||o[243].c!==7||o[106].c!==34)miss.push('mixed');return{miss,bad:Object.values(o).filter(x=>/[§«]|Marfu1/.test(x.ref||'')).map(x=>x.n)}});
 ok('every "(Seven times.)" has that count, no broken letters',!cn.miss.length&&!cn.bad.length,cn);
 await p.evaluate(()=>{const j=ZK.mx.items.findIndex(x=>x.hn===83);zOpen('mx',j)});await p.waitForTimeout(700);ok('Hasbiyallah shows 7',/7|٧/.test(await p.textContent('#fzC')),await p.textContent('#fzC'));await shot('3_seven');
 await p.evaluate(()=>zOpen('morning',0));await p.waitForTimeout(900);await p.evaluate(()=>{const e=document.querySelector('#fzT .fz-ae');e&&e.scrollIntoView({block:'center'})});ok('ayah-end sign in the adhkar',await p.evaluate(()=>!!document.querySelector('#fzT .fz-ae')));await shot('4_ayah_end');
 await p.evaluate(()=>{document.getElementById('zr').classList.remove('on');document.body.style.overflow=''});
 // half page khatmah + good deeds
 await p.evaluate(()=>{S.kh=[];S.hs={};go('quran');khSheet()});await p.waitForTimeout(400);ok('khatmah starts from half a page',(await p.textContent('#sh .step b')).trim()==='½');await shot('5_khatmah');
 await p.click('#khGo');await p.waitForTimeout(400);await p.click('[data-khd="0"]');await p.waitForTimeout(300);
 const kh=await p.evaluate(()=>({d:S.kh[0].done,q:S.hs[dkey(NOW())].q}));ok('half a page read, its letters counted',kh.d===.5&&kh.q===69,kh);await shot('6_khatmah_on');
 ok('whole Qur\'an = 604 pages',await p.evaluate(()=>FQDEEDS.pages(0,604)===325387));
 await p.evaluate(()=>{for(let i=0;i<33;i++)dzAdd(1);go('stars')});await p.waitForTimeout(500);
 ok('good deeds today = (33 dhikr + 69 letters) x 10',/1,020|١,٠٢٠|١٬٠٢٠/.test(await p.textContent('#hsCard .hs-n b')),await p.textContent('#hsCard .hs-n b'));ok('Stars page fits',await fits());await shot('7_deeds');
 await p.click('#hsI');await p.waitForTimeout(400);await shot('8_deeds_info');await p.evaluate(()=>closeSheet());
 // report 67: a section and its "more" part are added up, games count in the whole day
 {const r=await p.evaluate(async()=>{S.zk={};S.hs={};localStorage.removeItem('fastaqim.zk');zOpen('morning',2);FQZ.TG.last=0;FQZ.tapCount();const g=()=>[...document.querySelectorAll('#fzAj b')].map(b=>b.textContent.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d))).join();
   const a=g();zOpen('mx',3);await new Promise(r=>setTimeout(r,200));FQZ.TG.last=0;FQZ.tapCount();await new Promise(r=>setTimeout(r,200));const b=g();localStorage.setItem('fastaqim.zk',JSON.stringify({d:dkey(NOW()),n:{0:5},v:2}));FQZ.TG.last=0;await new Promise(r=>setTimeout(r,700));FQZ.TG.last=0;FQZ.tapCount();await new Promise(r=>setTimeout(r,200));return[a,b,g()]});
  ok('morning and more for the morning add up',r[0]==='10,10'&&r[1]==='20,20'&&r[2]==='30,80',r);await shot('11_section');await p.evaluate(()=>{document.getElementById('zr').classList.remove('on');document.body.style.overflow=''})}
 // reports 73, 74: no morning hadith after noon (Home, coach, reminders), no bars inside the small counts
 {const r=await p.evaluate(()=>{const o=Date.prototype.getHours,m=k=>k==='morning',en=FQPL.LN.find(x=>m(x.k)).en,out={ev:0,am:0,push:0};
   for(const[k,h]of[['ev',18],['am',8]]){Date.prototype.getHours=()=>h;for(let i=0;i<30;i++)if(m(FQPL.line(null,i).k))out[k]++}Date.prototype.getHours=o;
   for(let i=0;i<30;i++)if(FQPL.pushLine(i,18).includes(en))out.push++;R.dhikr();return{...out,bars:document.querySelectorAll('.fq-cp-t').length}});
  ok('morning hadith only in the morning, no bars in the counts',r.ev===0&&r.am>0&&r.push===0&&r.bars===0,r)}
 // stars
 ok('at most 10 task stars a day',await p.evaluate(()=>{const a=S.stars;for(let i=0;i<25;i++)star('task-zz'+i,'x');return S.stars-a===10}));
 // blocked words
 const bw=await p.evaluate(()=>({y:['buy cerveza','acheter du vin rouge','शराब पीना','мы пьём пиво','jugar apuestas','minuman keras','porra caralho'].filter(x=>!blocked(x)),n:['Read Quran page 2','صلاة الفجر','بيت كل العائلة الكل','walk with bir','Call Randi about the bier','jua kali','use siwak arak','বিয়ে বাড়ি','mirath class','quit alcool'].filter(x=>blocked(x))}));
 ok('blocked words in more languages, harmless ones pass',!bw.y.length&&!bw.n.length,bw);
 // report picture: circle, oval, underline
 await p.evaluate(()=>{go('home');fqReport()});await p.waitForSelector('#fqpShM',{timeout:15000});await p.click('#fqpShM');await p.waitForTimeout(600);
 const box=await p.locator('#mkC').boundingBox(),drag=async(x1,y1,x2,y2)=>{await p.mouse.move(box.x+box.width*x1,box.y+box.height*y1);await p.mouse.down();await p.mouse.move(box.x+box.width*(x1+x2)/2,box.y+box.height*(y1+.12));await p.mouse.move(box.x+box.width*x2,box.y+box.height*y2);await p.mouse.up()};
 await drag(.1,.1,.35,.22);await p.click('[data-mk=o]');await drag(.4,.4,.9,.5);await p.click('[data-mk=u]');await drag(.1,.7,.8,.76);await p.waitForTimeout(200);await shot('9_marks');
 ok('three marks to choose from',(await p.$$('.fqp-mkt [data-mk]')).length===3&&await fits());await p.click('#mkOk');await p.waitForTimeout(400);ok('marked picture is attached',await p.evaluate(()=>!!document.querySelector('.fqp-shot img')));
 // Road Run: the realistic car loads and can be painted
 {let got=0;p.on('response',r=>{if(r.url().includes('rc_sport.glb')&&r.ok())got=1});await p.goto('http://fq.test/game-next.html?from=v6');await p.waitForSelector('#plC',{timeout:20000});for(let i=0;i<20&&!got;i++)await p.waitForTimeout(500);
  const gl=await p.evaluate(()=>!!document.getElementById('gl'));ok('realistic car model loads',got||!gl);await p.click('#plC');await p.waitForSelector('.ck.rc img');await p.click('[data-cc="2"]');await p.waitForTimeout(800);
  ok('paint is kept',await p.evaluate(()=>(ST.car||WD.car)==='k:rc_sport'&&ST.carC[0]==='#2f7bf6'&&document.querySelector('#plC img').naturalWidth>0));await shot('10_car')}
 ok('no script errors',!errs.length,errs);await b.close();console.log(bad?bad+' FAILED':'ALL PASSED');process.exit(bad?1:0)})();
