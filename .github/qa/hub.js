// Fastaqim QA (2 Dec 2026): calm Home, one-tap salah line, "Everything" hub, reward moments.
// Run: ENGINE=webkit BASE=/ node .github/qa/hub.js qa-hub   (LANGQ=lang=ar for Arabic, DEV="iPhone SE", STANDALONE=1)
const pw=require('playwright');const fs=require('fs'),path=require('path');
const ENGINE=process.env.ENGINE||'webkit',ROOT=path.resolve(__dirname,'../..'),OUT=process.argv[2]||'qa-hub',BASE=process.env.BASE||'/',LQ=process.env.LANGQ||'';
const MT={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.otf':'font/otf','.mp3':'audio/mpeg'};
fs.mkdirSync(OUT,{recursive:true});let bad=0;const ok=(n,v,x)=>{console.log((v?'PASS ':'FAIL ')+n+(v||x===undefined?'':' · '+x));if(!v)bad++};
(async()=>{const b=await pw[ENGINE].launch();const dev=pw.devices[process.env.DEV||'iPhone 13'];
 const c=await b.newContext({...dev,isMobile:ENGINE==='firefox'?undefined:dev.isMobile,timezoneId:'America/Los_Angeles'});
 await c.route('**/*',r=>{const u0=new URL(r.request().url());if(u0.host!=='fq.test')return r.abort();let u=u0.pathname;if(u.endsWith('/'))u+='index.html';const f=path.join(ROOT,decodeURIComponent(u));
  if(fs.existsSync(f))r.fulfill({body:fs.readFileSync(f),contentType:MT[path.extname(f)]||'application/octet-stream'});else r.fulfill({status:404,body:''})});
 if(process.env.STANDALONE)await c.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{get:()=>true});const m=matchMedia;window.matchMedia=q=>/standalone/.test(q)?{matches:true,media:q,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}:m(q)});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.clock.install({time:new Date('2026-12-01T18:45:00-08:00')});
 await p.goto('http://fq.test'+BASE+'?wz=1'+(LQ?'&'+LQ:'')+'#home');await p.waitForTimeout(1800);
 const shot=n=>p.screenshot({path:path.join(OUT,n+'.png')});
 ok('big salah card hidden on Home',!(await p.isVisible('#hero')));
 ok('small salah strip right under the greeting (8 Dec)',await p.evaluate(()=>{const g=document.getElementById('greet').getBoundingClientRect(),c=document.getElementById('cmSal').getBoundingClientRect();return c.height>40&&c.top>=g.bottom-1&&c.top-g.bottom<(document.getElementById('cmWeb')?100:40)+(document.getElementById('plW')?70:0)}));
 ok('one-tap Prayed button shows when a salah is due',await p.isVisible('#cmSalP'));
 ok('header: language, night, flag moved into the menu',!(await p.isVisible('#s-home .fh #hLang'))&&await p.isVisible('#fhMenu'));
 ok('no sideways scroll',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await shot('1_home');
 // one tap marks the salah
 await p.click('#cmSalP');await p.waitForTimeout(300);
 ok('one tap marks Isha as prayed in its time',await p.evaluate(()=>(S.salah[dkey(NOW())]||{}).isha==='on'));
 await p.waitForSelector('.fqa-card.on',{timeout:15000}).catch(()=>{});ok('salah card appears',await p.isVisible('.fqa-card.on'));
 ok('salah card has a Quran.com or sunnah.com source',/^https:\/\/(quran\.com|sunnah\.com)\//.test(await p.getAttribute('.fqa-card .fqa-src','href')));await shot('2_reward_salah');
 await p.click('.fqa-card .fqa-x');await p.waitForTimeout(600);ok('salah card closes',!(await p.$('.fqa-card')));
 // undo
 const ub=await p.$('#utoast.on button');if(ub){await ub.click();await p.waitForTimeout(300);ok('Undo clears the mark',await p.evaluate(()=>!(S.salah[dkey(NOW())]||{}).isha))}else ok('Undo toast shown',false);
 // sheet: every salah one tap
 await p.click('#cmSalO');await p.waitForTimeout(600);ok("Today's salah sheet opens",await p.isVisible('#fqaSS'));
 ok('each due salah has its own Prayed button',(await p.$$('#sh [data-fp]')).length===5);await shot('3_sheet');
 await p.click('#sh [data-fp="asr"]');await p.waitForTimeout(400);ok('Asr marked from the sheet',await p.evaluate(()=>(S.salah[dkey(NOW())]||{}).asr==='on'));
 ok('sheet shows Change for a marked salah',await p.isVisible('#sh [data-fch="asr"]'));
 await p.waitForSelector('.fqa-card.on',{timeout:15000}).catch(()=>{});{const h=(await p.textContent('.fqa-card.on .fqa-h').catch(()=>''))||'',u=(await p.getAttribute('.fqa-card.on .fqa-src','href').catch(()=>''))||'';ok('Asr card has its own words, from the Qur\'an or sahih, with a link',h.length>2&&/^https:\/\/(quran\.com|sunnah\.com)\//.test(u),h+' | '+u)}await p.click('.fqa-card.on .fqa-x').catch(()=>{});await p.waitForTimeout(500);
 await p.click('#sh [data-fch="asr"]');await p.waitForTimeout(600);ok('Change opens the full choice',await p.isVisible('#sh [data-v="late"]'));
 await p.evaluate(()=>closeSheet());await p.waitForTimeout(400);
 // checklist: reward line before, moment after
 await p.evaluate(()=>{FQCALM.openAcc('ci',true);CIOPEN=true;renderCI()});await p.waitForTimeout(400);
 ok('Ayat al-Kursi row shows its reward and time',/death/i.test(await p.textContent('#ci [data-ci="kursi"] .wz-t').catch(()=>''))||LQ!=='');
 await p.click('#ci [data-ci="kursi"] .ck3');await p.waitForTimeout(3300);
 ok('Ayat al-Kursi reward moment',await p.isVisible('#wz'));ok('Ayat al-Kursi source = sunnah.com/virtues:13',/virtues:13/.test((await p.getAttribute('#wz .wz-s','href'))||''));await shot('4_reward_kursi');
 await p.click('#wz .wz-ok');await p.waitForTimeout(500);
 await p.click('#ci [data-ci="kursi"] .ck3');await p.waitForTimeout(1500);ok('unticking shows no reward',!(await p.$('#wz')));
 // "5 salah" row opens the salah sheet
 await p.click('#ci .cis[data-go="home"]');await p.waitForTimeout(600);ok('"5 salah" row opens Today\'s salah',await p.isVisible('#fqaSS'));await p.evaluate(()=>closeSheet());await p.waitForTimeout(400);
 // menu
 await p.click('#fhMenu');await p.waitForTimeout(500);ok('menu has night mode, language, refresh, settings, report',(await p.$$('#sh .fhm-r')).length===5&&!!(await p.$('#cmRf')));await shot('5_menu');
 await p.click('#fhmL');await p.waitForTimeout(700);ok('language opens from the menu',await p.isVisible('#sh'));await p.evaluate(()=>closeSheet());await p.waitForTimeout(400);
 // hub
 await p.evaluate(()=>FQCALM.openAcc('hub',true));await p.waitForTimeout(300);ok('hub has 12 tiles',(await p.$$('#fhHub [data-hub]')).length===12);
 for(const [id,chk] of [['todo','#s-todo.on'],['quran','#s-quran.on'],['dhikr','#s-dhikr.on'],['cal','#s-cal.on'],['all','#s-tools.on'],['qibla','#s-qibla.on'],['money','#s-money.on,#s-tool.on'],['nasheeds','#s-tool.on'],['saved','#s-tool.on']]){
  await p.evaluate(()=>{closeSheet();go('home')});await p.waitForTimeout(400);await p.click('#fhHub [data-hub="'+id+'"]');await p.waitForTimeout(600);ok('hub opens '+id,!!(await p.$(chk)))}
 await p.evaluate(()=>{closeSheet();go('home')});await p.waitForTimeout(300);await p.click('#fhHub [data-hub="plan"]');await p.waitForTimeout(700);ok('hub opens My week',await p.isVisible('#sh')||!!(await p.$('#s-cal.on')));
 await p.evaluate(()=>{closeSheet();go('home')});await p.waitForTimeout(400);await p.evaluate(()=>scrollTo(0,99999));await p.waitForTimeout(300);await shot('6_home_bottom');
 ok('no page errors',errs.length===0,errs.join(' | '));
 console.log(bad?'FAILED '+bad:'ALL PASS');await b.close();process.exit(bad?1:0)})();
