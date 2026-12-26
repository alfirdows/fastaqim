// Keep my place: a reload (iOS/Safari) returns to the same screen and scroll, and an unsent report keeps its text; no automatic reload on return. Run: ROOT=. node .github/qa/keep.js out
const pw=require('playwright');const devices=pw.devices;const eng=pw[process.env.ENGINE||'chromium'];const fs=require('fs'),path=require('path');
const ROOT=process.env.ROOT||'.';const MT={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.otf':'font/otf','.webmanifest':'application/json'};
const OUT=process.argv[2]||'qa-keep';fs.mkdirSync(OUT,{recursive:true});let fails=0;const ok=(n,v)=>{console.log((v?'PASS ':'FAIL ')+n);if(!v)fails++};
(async()=>{const b=await eng.launch();const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1});
 await c.route('**/*',r=>{const u0=new URL(r.request().url());if(u0.host!=='fq.test')return r.abort();let u=u0.pathname;if(u.endsWith('/'))u+='index.html';const f=path.join(ROOT,decodeURIComponent(u));if(!fs.existsSync(f))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://fq.test/?nosync=1');await p.waitForTimeout(2500);
 await p.evaluate(()=>go('more'));await p.waitForTimeout(500);await p.evaluate(()=>scrollTo(0,300));await p.waitForTimeout(800);
 await p.evaluate(()=>window.__mark=1);
 // leaving and coming back must not reload by itself
 await p.evaluate(()=>{Object.defineProperty(document,'visibilityState',{get:()=>'hidden',configurable:true});document.dispatchEvent(new Event('visibilitychange'));window.__ap=1});
 await p.waitForTimeout(300);
 await p.evaluate(()=>{Object.defineProperty(document,'visibilityState',{get:()=>'visible',configurable:true});document.dispatchEvent(new Event('visibilitychange'))});await p.waitForTimeout(500);
 ok('coming back does not reload the page',await p.evaluate(()=>window.__mark===1));
 // a report with text, then iOS reloads the tab
 await p.evaluate(()=>{go('home')});await p.waitForTimeout(300);await p.evaluate(()=>go('more'));await p.waitForTimeout(300);await p.evaluate(()=>scrollTo(0,300));await p.waitForTimeout(700);
 await p.evaluate(()=>document.querySelector('#s-more .fqp-rp').click());await p.waitForSelector('#fbT');
 await p.fill('#fbT','The page refreshed itself while I was writing');await p.waitForTimeout(300);
 await p.reload();await p.waitForTimeout(3500);
 ok('back on More after a reload',await p.evaluate(()=>document.getElementById('s-more').classList.contains('on')));
 ok('scroll place comes back',await p.evaluate(()=>scrollY>150));
 await p.evaluate(()=>document.querySelector('#s-more .fqp-rp').click());await p.waitForSelector('#fbT');await p.waitForTimeout(300);
 ok('unsent report text comes back',await p.evaluate(()=>document.getElementById('fbT').value.includes('refreshed itself')));
 await p.screenshot({path:path.join(OUT,'1_back.png')});
 ok('no page errors',errs.length===0);if(errs.length)console.log(errs);
 await b.close();console.log(fails?'FAILED '+fails:'ALL PASSED');process.exit(fails?1:0)})();
