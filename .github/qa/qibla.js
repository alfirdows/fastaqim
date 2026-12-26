// Qibla: bearing, compass correction for magnetic declination (San Jose ~ +12.6), and the "How sure is this?" explainer. Run: ROOT=. node .github/qa/qibla.js out
const pw=require('playwright');const devices=pw.devices;const eng=pw[process.env.ENGINE||'chromium'];const fs=require('fs'),path=require('path');
const ROOT=process.env.ROOT||'.';const MT={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.otf':'font/otf','.webmanifest':'application/json'};
const OUT=process.argv[2]||'qa-qibla';fs.mkdirSync(OUT,{recursive:true});let fails=0;const ok=(n,v)=>{console.log((v?'PASS ':'FAIL ')+n);if(!v)fails++};
(async()=>{const b=await eng.launch();const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1});
 await c.route('**/*',r=>{const u0=new URL(r.request().url());if(u0.host!=='fq.test')return r.abort();let u=u0.pathname;if(u.endsWith('/'))u+='index.html';const f=path.join(ROOT,decodeURIComponent(u));if(!fs.existsSync(f))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await c.addInitScript(()=>{try{window.DeviceOrientationEvent=window.DeviceOrientationEvent||function(){};window.DeviceOrientationEvent.requestPermission=()=>Promise.resolve('granted')}catch(e){}});
 await p.goto('http://fq.test/?nosync=1');await p.waitForTimeout(2500);
 ok('declination file loaded',await p.evaluate(()=>typeof fqDecl==='function'));
 const d=await p.evaluate(()=>[fqDecl(37.34,-121.89,new Date('2026-12-26')),fqDecl(40.71,-74.0,new Date('2026-12-26')),fqDecl(21.42,39.83,new Date('2026-12-26'))]);console.log('declinations',d);
 ok('San Jose about +12.6',Math.abs(d[0]-12.64)<.1);ok('New York about -12.5',Math.abs(d[1]+12.46)<.15);ok('Makkah about +3.5',Math.abs(d[2]-3.5)<.1);
 await p.evaluate(()=>{S.loc={lat:37.34,lng:-121.89,name:'San Jose'};save();go('qibla')});await p.waitForTimeout(600);
 ok('explainer is there',await p.evaluate(()=>!!document.querySelector('#qbB .qbx')));
 await p.evaluate(()=>document.querySelector('#qbB .qbx').open=true);await p.screenshot({path:path.join(OUT,'1_qibla.png')});
 await p.evaluate(()=>document.getElementById('qbGo').click());await p.waitForTimeout(200);
 // true Qibla from San Jose is about 18.6 deg; an iPhone facing it shows MAGNETIC heading 19.5-12.6 = 6.8 deg
 const r=await p.evaluate(async()=>{const e=new Event('deviceorientation');e.webkitCompassHeading=6.8;dispatchEvent(e);await new Promise(r=>setTimeout(r,100));return {ok:document.getElementById('qbB').classList.contains('ok'),msg:document.getElementById('qbM').textContent,bear:qbBear(37.34,-121.89)}});
 console.log(r);ok('bearing from San Jose ~19.5',Math.abs(r.bear-19.46)<.3);ok('facing the Qibla when magnetic heading is 6.8',r.ok);
 const r2=await p.evaluate(async()=>{const e=new Event('deviceorientation');e.webkitCompassHeading=19.5;dispatchEvent(e);await new Promise(r=>setTimeout(r,100));return document.getElementById('qbB').classList.contains('ok')});
 ok('NOT facing when the uncorrected heading equals the true bearing',!r2);
 ok('no page errors',errs.length===0);if(errs.length)console.log(errs);
 await b.close();console.log(fails?'FAILED '+fails:'ALL PASSED');process.exit(fails?1:0)})();
