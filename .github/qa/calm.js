// Fastaqim QA (8 Dec 2026): calm Home (salah strip, next 3, pinned, folded rows), One small thing, To-do "Done today",
// Edit sheet More options, no sideways scroll, pull/menu refresh, game page Refresh + Report.
// Run: ENGINE=webkit BASE=/ node .github/qa/calm.js qa-calm   (LANGQ=lang=ar, DEV="iPhone SE", STANDALONE=1)
const pw=require('playwright');const fs=require('fs'),path=require('path');
const ENGINE=process.env.ENGINE||'webkit',ROOT=path.resolve(__dirname,'../..'),OUT=process.argv[2]||'qa-calm',BASE=process.env.BASE||'/',LQ=process.env.LANGQ||'';
const MT={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.otf':'font/otf','.mp3':'audio/mpeg','.glb':'model/gltf-binary','.webp':'image/webp'};
fs.mkdirSync(OUT,{recursive:true});let bad=0;const ok=(n,v,x)=>{console.log((v?'PASS ':'FAIL ')+n+(v||x===undefined?'':' · '+x));if(!v)bad++};
(async()=>{const b=await pw[ENGINE].launch();const dev=pw.devices[process.env.DEV||'iPhone 13'];
 const c=await b.newContext({...dev,isMobile:ENGINE==='firefox'?undefined:dev.isMobile,timezoneId:'America/Los_Angeles'});
 await c.route('**/*',r=>{const u0=new URL(r.request().url());if(u0.host!=='fq.test')return r.abort();let u=u0.pathname;if(u.endsWith('/'))u+='index.html';const f=path.join(ROOT,decodeURIComponent(u));
  if(fs.existsSync(f))r.fulfill({body:fs.readFileSync(f),contentType:MT[path.extname(f)]||'application/octet-stream'});else r.fulfill({status:404,body:''})});
 if(process.env.STANDALONE)await c.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{get:()=>true})});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.clock.install({time:new Date('2026-12-08T10:00:00-08:00')});
 await p.goto('http://fq.test'+BASE+'?nosync=1'+(LQ?'&'+LQ:'')+'#home');await p.waitForTimeout(1800);
 const shot=n=>p.screenshot({path:path.join(OUT,n+'.png')});
 const wide=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&innerWidth<500);
 await p.evaluate(()=>{const k=dkey(NOW());S.tasks=[{id:1,t:'Cook',due:'Today',p:'m',s:620,e:680,dt:k,st:[{id:'a',t:'Pick the recipe'}]},{id:2,t:'Call the bank',due:'Today',p:'m',s:720,dt:k},{id:3,t:'Workout',due:'Today',p:'m'},{id:4,t:'Read 1 page',due:'Today',p:'m'}];
  S.done=[{id:9,t:'Old message',p:'m'},{id:8,t:'Old message',p:'m'}];save();R.home()});await p.waitForTimeout(600);
 ok('salah strip with 5 times',(await p.$$('#cmSal .cms-names span')).length===5);
 ok('strip shows a countdown or a Prayed button',await p.isVisible('#cmSal .cms-cd')||await p.isVisible('#cmSalP'));
 ok('Next up shows 3 things',(await p.$$('#cmNx .dp-r')).length===3);
 ok('Pinned places shown',(await p.$$('#cmPin [data-cmp]')).length>=4);
 ok('full plan and checklist folded away',!(await p.isVisible('#dayP'))&&!(await p.isVisible('#ci'))&&await p.isVisible('#cmA-plan')&&await p.isVisible('#cmA-ci'));
 ok('Home: no sideways scroll',await wide());await shot('1_home');
 await p.click('#cmA-ci');await p.waitForTimeout(300);ok('tap opens the checklist',await p.isVisible('#ci'));await p.click('#cmA-ci');await p.waitForTimeout(200);
 await p.click('#cmPinE');await p.waitForTimeout(400);ok('Edit pins sheet',(await p.$$('#sh [data-cpe]')).length>=8);
 await p.click('#sh [data-cpe="qibla"]');await p.waitForTimeout(300);ok('pin added',await p.evaluate(()=>S.hpin.includes('qibla')));await p.evaluate(()=>closeSheet());await p.waitForTimeout(300);
 await p.click('#cmTired');await p.waitForTimeout(500);ok('One small thing opens',await p.isVisible('#cmtC'));await shot('2_small');
 const t1=await p.textContent('#cmtC b');await p.click('#cmtAn');await p.waitForTimeout(400);ok('Something else shows a new step',(await p.textContent('#cmtC b'))!==t1);
 await p.click('#cmtOk');await p.waitForTimeout(900);ok('I did it moves on, gently counted',await p.isVisible('.cmt-dots i'));
 ok('sheet title row stays visible',await p.evaluate(()=>getComputedStyle(document.querySelector('#sh>.hd')).position==='sticky'));
 ok('page behind is locked while a sheet is open',await p.evaluate(()=>document.documentElement.classList.contains('cm-lock')));
 await p.evaluate(()=>closeSheet());await p.waitForTimeout(300);
 // To-do
 await p.evaluate(()=>go('todo'));await p.waitForTimeout(500);
 ok('energy row gone',!(await p.isVisible('#en [data-en]')));ok('tired row on To-do',await p.isVisible('#cmTd'));
 await p.click('#tList [data-tk="4"]');await p.waitForTimeout(800);
 ok('task ticked now is in Done today',await p.evaluate(()=>[...document.querySelectorAll('#tDone > .tr')].some(r=>/Read 1 page/.test(r.textContent))));
 ok('older ones fold into Done earlier',await p.evaluate(()=>![...document.querySelectorAll('#tDone > .tr')].some(r=>/Old message/.test(r.textContent))&&!!document.getElementById('cmdOld')));
 ok('To-do: no sideways scroll',await wide());await shot('3_todo');
 // Edit sheet
 await p.evaluate(()=>{S.life=S.life||{};S.life.sch=S.life.sch||[];S.life.sch.push({id:'qa1',t:'Cook',s:'08:00',e:'09:00',d:[0,6],k:'fix',st:[]});save();FQWK.blockSheet('qa1')});await p.waitForTimeout(600);
 ok('Edit: extras behind More options',!(await p.isVisible('#sh .wk-kind'))&&await p.isVisible('#wbMore'));
 ok('Edit: time boxes inside the screen',await p.evaluate(()=>[...document.querySelectorAll('#sh .wk-two input')].every(i=>i.getBoundingClientRect().right<=innerWidth+1)));
 await p.click('#wbMore');await p.waitForTimeout(300);ok('More options opens',await p.isVisible('#sh .wk-kind'));await shot('4_edit');await p.evaluate(()=>closeSheet());
 // other screens stay phone width
 for(const s of ['quran','dhikr','cal','more']){await p.evaluate(x=>go(x),s);await p.waitForTimeout(400);ok(s+': no sideways scroll',await wide())}
 // menu refresh
 await p.evaluate(()=>go('home'));await p.waitForTimeout(300);await p.click('#fhMenu');await p.waitForTimeout(400);ok('Menu has Refresh',await p.isVisible('#cmRf'));await p.evaluate(()=>closeSheet());
 ok('Home Screen app: Open in Safari on Home',process.env.STANDALONE?await p.isVisible('#cmWeb'):!(await p.isVisible('#cmWeb')));
 ok('no page errors',errs.length===0,errs.join(' | '));
 // game page: Refresh + Report
 if(!LQ){const g=await c.newPage();await g.goto('http://fq.test'+BASE+'game-next.html?from=v6');await g.waitForTimeout(3500);
  ok('game: Refresh and Report buttons',await g.isVisible('#grf')&&await g.isVisible('#grp'));
  await g.click('#grp');await g.waitForURL(/#home/,{timeout:20000}).catch(()=>{});await g.waitForTimeout(3500);
  ok('game: Report opens Report a problem on the main page',await g.evaluate(()=>document.getElementById('sh').classList.contains('on')&&!!document.getElementById('fbT')));await g.screenshot({path:path.join(OUT,'5_game_report.png')})}
 console.log(bad?'FAILED '+bad:'ALL PASS');await b.close();process.exit(bad?1:0)})();
