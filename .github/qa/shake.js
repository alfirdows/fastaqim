// Shake to report: a gentle shake opens Report a problem with a picture of the screen; on iPhone the motion permission is
// asked on the first tap of each visit until motion arrives. Run: ENGINE=webkit node shake.js out
const pw=require('playwright');const devices=pw.devices;const eng=pw[process.env.ENGINE||'chromium'];const fs=require('fs'),path=require('path');
const ROOT=process.env.ROOT||'/home/user/fastaqim';const MT={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.otf':'font/otf','.webmanifest':'application/manifest+json'};
const OUT=process.argv[2]||'qa-shake';fs.mkdirSync(OUT,{recursive:true});let fails=0;const ok=(n,v)=>{console.log((v?'PASS ':'FAIL ')+n);if(!v)fails++};
async function ctx(b,init){const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1});
 await c.route('**/*',r=>{const u0=new URL(r.request().url());if(u0.host!=='fq.test')return r.abort();let u=u0.pathname;if(u.endsWith('/'))u+='index.html';const f=path.join(ROOT,decodeURIComponent(u));if(!fs.existsSync(f))return r.fulfill({status:404,body:''});r.fulfill({body:fs.readFileSync(f),contentType:MT[path.extname(f)]||'application/octet-stream'})});
 await c.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{get:()=>true})});if(init)await c.addInitScript(init);return c}
const shake=p=>p.evaluate(async()=>{const m=a=>{const e=new Event('devicemotion');Object.defineProperty(e,'acceleration',{value:{x:a,y:0,z:0}});dispatchEvent(e)};m(7);await new Promise(r=>setTimeout(r,250));m(-7)});
(async()=>{const b=await eng.launch();
 // 1) motion allowed: a gentle shake (two moves of about 0.7 g) opens the report with a text box
 let c=await ctx(b);let p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://fq.test/?nosync=1');await p.waitForTimeout(2500);
 const soft=await p.evaluate(async()=>{const e=new Event('devicemotion');Object.defineProperty(e,'acceleration',{value:{x:3,y:0,z:0}});dispatchEvent(e);await new Promise(r=>setTimeout(r,250));dispatchEvent(e);await new Promise(r=>setTimeout(r,300));return document.getElementById('sh').classList.contains('on')});
 ok('walking-size movement does not open it',!soft);
 await shake(p);await p.waitForTimeout(150);
 ok('a gentle shake opens Report a problem',await p.evaluate(()=>document.getElementById('sh').classList.contains('on')&&!!document.getElementById('fbT')));
 await p.screenshot({path:path.join(OUT,'1_report.png')});
 ok('a picture of the screen is being added',await p.evaluate(()=>!!document.querySelector('#fqpShB')));
 await p.evaluate(()=>closeSheet());await p.waitForTimeout(3000);
 ok('closing it keeps it closed, even if the picture finishes later',await p.evaluate(()=>!document.getElementById('sh').classList.contains('on')));
 await p.evaluate(()=>{closeSheet()});await p.waitForTimeout(400);
 for(const [i,scr] of ['home','quran','dhikr','todo','more','notif'].entries()){await p.evaluate(s=>go(s),scr);await p.waitForTimeout(500);
  const r=await p.evaluate(s=>{const b=s==='home'?document.getElementById('fhMenu'):document.querySelector('#s-'+s+' .fqp-rp');/* 2 Dec: on Home it sits in the one menu */if(!b)return null;const x=b.getBoundingClientRect();return [x.left,x.right,innerWidth,document.documentElement.scrollWidth,x.width]},scr);
  ok('Report a problem in the title row: '+scr,!!r&&r[0]>=0&&r[1]<=r[2]+1&&r[3]<=r[2]+1&&r[4]>=36);await p.screenshot({path:path.join(OUT,'2_'+i+'_'+scr+'.png')})}
 await p.evaluate(()=>go('quran'));await p.waitForTimeout(400);await p.click('#s-quran .fqp-rp');await p.waitForTimeout(2500);
 ok('one tap on the flag opens the report with a picture of the screen',await p.evaluate(()=>document.getElementById('sh').classList.contains('on')&&!!document.getElementById('fbT')&&!!document.querySelector('#fqpShB')));
 await p.screenshot({path:path.join(OUT,'3_flag_report.png')});
 // 26 Dec: the picture must be as dark as the real screen, not caught half faded-in
 await p.waitForFunction(()=>document.querySelector('.fqp-shot img'),null,{timeout:12000}).catch(()=>{});
 const ink=await p.evaluate(async()=>{const i=document.querySelector('.fqp-shot img');if(!i)return null;await i.decode();const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const g=c.getContext('2d');g.drawImage(i,0,0);
  const y=Math.round(c.height*.78),d=g.getImageData(0,0,c.width,y).data;let m=255;for(let k=0;k<d.length;k+=4)m=Math.min(m,(d[k]+d[k+1]+d[k+2])/3);return m});
 ok('the picture is not faded (darkest ink '+ink+')',ink!==null&&ink<60);
 // 25 Dec: shake must work over the adhkar reader, over another open sheet, and sit on top of them
 await p.evaluate(()=>{closeSheet();window.zOpen('morning')});await p.waitForTimeout(700);
 await shake(p);await p.waitForTimeout(300);
 ok('shake opens the report over the adhkar reader, on top',await p.evaluate(()=>{const sh=document.getElementById('sh');const r=sh.getBoundingClientRect();const e=document.elementFromPoint(innerWidth/2,Math.min(innerHeight-8,r.bottom-8));return sh.classList.contains('on')&&!!document.getElementById('fbT')&&!!e&&!!e.closest('#sh')}));
 await p.screenshot({path:path.join(OUT,'5_over_adhkar.png')});
 await p.evaluate(()=>{closeSheet();document.getElementById('zr').classList.remove('on');go('home');openSheet('<h1 id="other">Other sheet</h1>')});await p.waitForTimeout(300);
 await p.waitForTimeout(4300);await shake(p);await p.waitForTimeout(300);
 ok('shake opens the report even when another sheet is open',await p.evaluate(()=>!!document.getElementById('fbT')&&!document.getElementById('other')));
 await p.evaluate(()=>closeSheet());await p.waitForTimeout(400);
 ok('top layer class is removed after closing',await p.evaluate(()=>!document.body.classList.contains('fqp-rp-on')));
 ok('no page errors',errs.length===0);if(errs.length)console.log(errs.join('\n'));await c.close();
 // 2) iPhone: permission asked from the first tap of a visit, only once per visit, and not when motion already arrives
 c=await ctx(b,()=>{localStorage.setItem('fq5.shakeOk','1');window.__ask=0;window.DeviceMotionEvent=window.DeviceMotionEvent||function(){};DeviceMotionEvent.requestPermission=()=>{window.__ask++;return Promise.resolve('granted')}});
 p=await c.newPage();await p.goto('http://fq.test/?nosync=1');await p.waitForTimeout(2000);
 await p.mouse.click(200,400);await p.waitForTimeout(300);await p.mouse.click(200,420);await p.waitForTimeout(300);
 ok('iPhone: motion permission asked on the first tap',await p.evaluate(()=>window.__ask===1));
 await p.reload();await p.waitForTimeout(2000);await p.evaluate(()=>{const e=new Event('devicemotion');Object.defineProperty(e,'acceleration',{value:{x:0,y:0,z:0}});dispatchEvent(e)});
 await p.mouse.click(200,400);await p.waitForTimeout(300);
 ok('iPhone: not asked again once motion is arriving',await p.evaluate(()=>window.__ask===0));
 // 3) first touch is a scroll (iPhone says no): it must try again on the next tap
 c=await ctx(b,()=>{localStorage.setItem('fq5.shakeOk','1');window.__ask=0;window.DeviceMotionEvent=window.DeviceMotionEvent||function(){};DeviceMotionEvent.requestPermission=()=>{window.__ask++;return window.__ask===1?Promise.reject(new Error('NotAllowedError')):Promise.resolve('granted')}});
 p=await c.newPage();await p.goto('http://fq.test/?nosync=1');await p.waitForTimeout(2000);
 await p.mouse.click(200,400);await p.waitForTimeout(300);await p.mouse.click(200,420);await p.waitForTimeout(300);await p.mouse.click(200,440);await p.waitForTimeout(300);
 ok('iPhone: a failed first ask is tried again on the next tap, then stops',await p.evaluate(()=>window.__ask===2&&FQSHAKE.shk.armed));
 await c.close();
 // 4) first visit on iPhone: a short friendly sheet with its own Turn on button, shown once
 c=await ctx(b,()=>{window.__ask=0;window.DeviceMotionEvent=window.DeviceMotionEvent||function(){};DeviceMotionEvent.requestPermission=()=>{window.__ask++;return Promise.resolve('granted')}});
 p=await c.newPage();await p.goto('http://fq.test/?nosync=1');await p.waitForTimeout(1500);
 /* tap a checklist row: it opens its reader (a fixed spot on screen moves whenever Home changes) */
 await p.evaluate(()=>{if(window.FQCALM)FQCALM.openAcc('ci',true);const r=document.querySelector('#ci [data-ci="morning"]');if(r)r.scrollIntoView({block:'center'})});await p.waitForTimeout(300);await p.locator('#ci [data-ci="morning"]').first().click();await p.waitForTimeout(300);
 ok('first visit: no surprise iPhone prompt on a random tap',await p.evaluate(()=>window.__ask===0));
 await p.evaluate(()=>{try{closeSheet()}catch(e){}try{qOpen('1:1')}catch(e){}});await p.waitForTimeout(5000);
 ok('first visit: waits while a reader is open',await p.evaluate(()=>!document.getElementById('fqpShOn')));
 await p.evaluate(()=>{document.querySelector('#zr [data-x], #zr .x, #zr button')&&0;document.getElementById('zr').classList.remove('on');go('home')});await p.waitForTimeout(8500);
 ok('first visit: Shake to report sheet shows with Turn on and a visible close',await p.evaluate(()=>document.getElementById('sh').classList.contains('on')&&!!document.getElementById('fqpShOn')&&!!document.querySelector('#sh [data-x]')));
 await p.screenshot({path:path.join(OUT,'4_turn_on.png')});
 await p.click('#fqpShOn');await p.waitForTimeout(500);
 ok('Turn on asks iPhone, closes, remembers',await p.evaluate(()=>window.__ask===1&&!document.getElementById('sh').classList.contains('on')&&localStorage.getItem('fq5.shakeOk')==='1'));
 await shake(p);await p.waitForTimeout(200);
 ok('after Turn on, a shake opens the report',await p.evaluate(()=>document.getElementById('sh').classList.contains('on')&&!!document.getElementById('fbT')));
 await p.evaluate(()=>closeSheet());await p.reload();await p.waitForTimeout(7000);
 ok('the sheet is not shown again',await p.evaluate(()=>!document.getElementById('fqpShOn')));
 await c.close();
 await b.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
