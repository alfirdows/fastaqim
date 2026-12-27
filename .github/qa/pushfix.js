// Reminders-off card: shows when this phone has no reminder subscription; hides once on. Run: ROOT=. node .github/qa/pushfix.js out
const pw=require('playwright');const devices=pw.devices;const eng=pw[process.env.ENGINE||'chromium'];const fs=require('fs'),path=require('path');
const ROOT=process.env.ROOT||'.';const MT={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.otf':'font/otf','.webmanifest':'application/json'};
const OUT=process.argv[2]||'qa-pushfix';fs.mkdirSync(OUT,{recursive:true});let fails=0;const ok=(n,v)=>{console.log((v?'PASS ':'FAIL ')+n);if(!v)fails++};
(async()=>{const b=await eng.launch();const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1});
 await c.route('**/*',r=>{const u0=new URL(r.request().url());if(u0.host!=='localhost:8080')return r.abort();let u=u0.pathname;if(u.endsWith('/'))u+='index.html';const f=path.join(ROOT,decodeURIComponent(u));if(!fs.existsSync(f))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
 await c.addInitScript(()=>{try{Object.defineProperty(navigator,'standalone',{get:()=>true,configurable:true})}catch(e){try{Object.defineProperty(Navigator.prototype,'standalone',{get:()=>true,configurable:true})}catch(e2){}}window.PushManager=window.PushManager||function(){};if(!('Notification' in window)){window.Notification=function(){};Notification.permission='default';Notification.requestPermission=()=>Promise.resolve('default')}try{Object.defineProperty(Notification,'permission',{get:()=>'default'})}catch(e){}});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8080/?nosync=1');await p.waitForTimeout(2500);
 await p.evaluate(()=>{FQA.user=()=>({id:'u1'});go('home')});
 await p.evaluate(()=>FQPFX.check(true));await p.waitForTimeout(500);
 console.log('diag',await p.evaluate(()=>JSON.stringify({sw:'serviceWorker' in navigator,pm:'PushManager' in window,n:'Notification' in window,perm:window.Notification&&Notification.permission,ios:isIOS,sa:isSA,user:!!FQA.user(),sal:!!document.getElementById('cmSal'),greet:!!document.getElementById('greet')})));
 ok('card appears when reminders were never allowed',await p.evaluate(()=>!!document.getElementById('fqPushFix')&&document.getElementById('fqPushFix').textContent.includes('off on this phone')));
 console.log(await p.evaluate(()=>{const c=document.getElementById('fqPushFix');const r=c.getBoundingClientRect();return JSON.stringify([r.x,r.y,r.width,r.height,c.parentNode.id||c.parentNode.className,getComputedStyle(c).display,c.previousElementSibling&&c.previousElementSibling.id])}));await p.screenshot({path:path.join(OUT,'1_card.png')});
 ok('no errors',errs.length===0);if(errs.length)console.log(errs);
 await b.close();console.log(fails?'FAILED '+fails:'ALL PASSED');process.exit(fails?1:0)})();
