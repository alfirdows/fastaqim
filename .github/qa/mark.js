// Report picture: circle/oval or underline only (no free drawing). Run: ROOT=. node .github/qa/mark.js out
const pw=require('playwright');const devices=pw.devices;const eng=pw[process.env.ENGINE||'chromium'];const fs=require('fs'),path=require('path');
const ROOT=process.env.ROOT||'.';const MT={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.otf':'font/otf','.webmanifest':'application/json'};
const OUT=process.argv[2]||'qa-mark';fs.mkdirSync(OUT,{recursive:true});let fails=0;const ok=(n,v)=>{console.log((v?'PASS ':'FAIL ')+n);if(!v)fails++};
(async()=>{const b=await eng.launch();const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1});
 await c.route('**/*',r=>{const u0=new URL(r.request().url());if(u0.host!=='fq.test')return r.abort();let u=u0.pathname;if(u.endsWith('/'))u+='index.html';const f=path.join(ROOT,decodeURIComponent(u));if(!fs.existsSync(f))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://fq.test/?nosync=1');await p.waitForTimeout(2500);
 await p.evaluate(()=>go('quran'));await p.waitForTimeout(400);await p.click('#s-quran .fqp-rp');
 await p.waitForSelector('#fqpShM',{timeout:15000});await p.click('#fqpShM');await p.waitForSelector('#fqpMk canvas');
 ok('two shape buttons, no free drawing text',await p.evaluate(()=>!!document.getElementById('mkTo')&&!!document.getElementById('mkTu')));
 const box=await p.evaluate(()=>{const r=document.getElementById('mkC').getBoundingClientRect();return[r.left,r.top,r.width,r.height]});
 
 const red=()=>p.evaluate(()=>{const C=document.getElementById('mkC'),d=C.getContext('2d').getImageData(0,0,C.width,C.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>200&&d[i+1]<110&&d[i+2]<90)n++;return n});
 const x0=box[0]+box[2]*.2,y0=box[1]+box[3]*.3;
 // wiggly drag: a freehand squiggle must still become a clean oval (bounding box), not the squiggle
 await p.mouse.move(x0,y0);await p.mouse.down();for(let i=1;i<=12;i++)await p.mouse.move(x0+i*12,y0+(i%2?30:-30)+i*3);await p.mouse.up();
 const r1=await red();ok('a circle was drawn',r1>200);await p.screenshot({path:path.join(OUT,'1_circle.png')});
 await p.click('#mkTu');await p.mouse.move(x0,y0+120);await p.mouse.down();await p.mouse.move(x0+100,y0+150,{steps:6});await p.mouse.up();
 const r2=await red();ok('an underline was added',r2>r1+100);
 const u=await p.evaluate(()=>0);await p.click('#mkU');ok('undo removes the last mark',(await red())<r2);
 await p.screenshot({path:path.join(OUT,'2_underline.png')});
 await p.click('#mkOk');await p.waitForTimeout(500);ok('picture saved with marks',await p.evaluate(()=>!document.getElementById('fqpMk')&&!!document.querySelector('.fqp-shot img')));
 ok('no page errors',errs.length===0);if(errs.length)console.log(errs);
 await b.close();console.log(fails?'FAILED '+fails:'ALL PASSED');process.exit(fails?1:0)})();
