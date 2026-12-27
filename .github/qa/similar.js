// Similar wording in the ayah sheet. Run: ENGINE=chromium ROOT=. node .github/qa/similar.js out
const pw=require('playwright');const eng=pw[process.env.ENGINE||'chromium'];const fs=require('fs'),path=require('path');
const ROOT=process.env.ROOT||'.',BASE=process.env.BASE||'/';const MT={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.otf':'font/otf','.webmanifest':'application/json'};
const OUT=process.argv[2]||'qa-similar';fs.mkdirSync(OUT,{recursive:true});let fails=0;const ok=(n,v)=>{console.log((v?'PASS ':'FAIL ')+n);if(!v)fails++};
(async()=>{const b=await eng.launch();const c=await b.newContext({...pw.devices['iPhone 13'],deviceScaleFactor:1});
 await c.route('**/*',r=>{const u0=new URL(r.request().url());if(u0.host==='accounts.google.com')return r.fulfill({body:'',contentType:'application/javascript'});if(u0.host!=='fq.test')return r.abort();let u=u0.pathname;if(u.endsWith('/'))u+='index.html';const f=path.join(ROOT,decodeURIComponent(u));if(!fs.existsSync(f))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://fq.test'+BASE+'?nosync=1#home');await p.waitForTimeout(1200);
 await p.evaluate(()=>{RD={su:2,ay:5};go('read')});await p.waitForTimeout(1800);
 await p.evaluate(()=>FQM.ayahSheet('2:5'));await p.waitForTimeout(1200);
 ok('similar section shows',await p.isVisible('#mqSim [data-sim]'));
 const t=await p.textContent('#mqSim');console.log(t.replace(/\s+/g,' ').slice(0,200));
 ok('Luqman 31:5 listed with 8 words',/31:5|٣١:٥/.test(t)&&/8 words|٨/.test(t));
 ok('says to check each one',/check each one/.test(t));
 await p.screenshot({path:path.join(OUT,'1_similar.png')});
 const wide=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);ok('nothing wider than the screen',!wide);
 await p.click('#mqSim [data-sim]');await p.waitForTimeout(1800);ok('tap opens the other ayah',await p.isVisible('#sh .mq-as'));
 ok('no page errors',errs.length===0);if(errs.length)console.log(errs);
 await b.close();console.log(fails?'FAILED '+fails:'ALL PASSED');process.exit(fails?1:0)})();
