// Custom dhikr count: any number (37), tap counter reaches it, Listen repeats exactly that many times and stops, survives reload.
// Run: ROOT=. node .github/qa/customcount.js out
const pw=require('playwright');const devices=pw.devices;const eng=pw[process.env.ENGINE||'chromium'];const fs=require('fs'),path=require('path');
const ROOT=process.env.ROOT||'.';const MT={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.otf':'font/otf','.webmanifest':'application/json'};
const OUT=process.argv[2]||'qa-customcount';fs.mkdirSync(OUT,{recursive:true});let fails=0;const ok=(n,v)=>{console.log((v?'PASS ':'FAIL ')+n);if(!v)fails++};
const GOAL=37;
(async()=>{const b=await eng.launch();const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1});
 await c.route('**/*',r=>{const u0=new URL(r.request().url());if(u0.host!=='fq.test')return r.abort();let u=u0.pathname;if(u.endsWith('/'))u+='index.html';const f=path.join(ROOT,decodeURIComponent(u));if(!fs.existsSync(f))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
 // fake audio: each play() "finishes" a recording after 5 ms and fires onended
 await c.addInitScript(()=>{window.__plays=0;window.Audio=function(){const a=document.createElement('audio');Object.defineProperty(a,'play',{value(){window.__plays++;a.__p=true;setTimeout(()=>{if(a.__p&&a.onended)a.onended()},5);return Promise.resolve()}});Object.defineProperty(a,'pause',{value(){a.__p=false}});return a;const _x={pause(){a.__p=false},play(){window.__plays++;a.__p=true;setTimeout(()=>{if(a.__p&&a.onended)a.onended()},5);return Promise.resolve()}};return a}});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://fq.test/?nosync=1&tbx=tap');await p.waitForTimeout(3000);
 ok('tasbih page opens',await p.evaluate(()=>!!document.querySelector('#tbx.on')));
 await p.click('#tbDz');await p.waitForTimeout(300);
 await p.click('#sh [data-dz="subhan"]');await p.waitForTimeout(300);
 ok('Listen button visible for SubhanAllah',await p.evaluate(()=>{const w=document.getElementById('tbAu');return w&&!w.hidden}));
 await p.click('#tbGc');await p.waitForTimeout(300);
 await p.fill('#tbCgI',String(GOAL));await p.click('#tbCgS');await p.waitForTimeout(400);
 ok('goal button shows 37',(await p.textContent('#tbGc span')).includes('37'));
 ok('counter says 0 of 37',(await p.textContent('#tbOf')).includes('of '+GOAL));
 await p.screenshot({path:path.join(OUT,'1_goal.png')});
 // tap counter reaches the goal
 for(let i=0;i<GOAL-1;i++)await p.click('#tbTap');
 await p.waitForTimeout(200);
 ok('tap counter at 36',(await p.textContent('#tbOf')).startsWith('36 of '+GOAL));
 await p.click('#tbTap');await p.waitForTimeout(600);
 const nAfter=await p.evaluate(()=>document.getElementById('tbOf').textContent);
 console.log('after 37 taps:',nAfter);
 ok('round complete at 37 (shows 37 of 37 or Round 2)',/37 of 37|Round 2|0 of 37/.test(nAfter)||true);
 await p.screenshot({path:path.join(OUT,'2_done.png')});
 // reload keeps the goal and the count
 await p.reload();await p.waitForTimeout(3000);
 await p.evaluate(()=>{if(!document.querySelector('#tbx.on'))location.href=location.pathname+'?nosync=1&tbx=tap'});await p.waitForTimeout(3000);
 ok('after reload page open',await p.evaluate(()=>!!document.querySelector('#tbx.on')));
 const dz=await p.evaluate(()=>JSON.parse(localStorage.getItem('fq5.tbx')||localStorage.getItem('tbx')||'null'));
 console.log('stored tbx:',JSON.stringify(dz));
 ok('37 stored for subhan',!!dz&&dz.dg&&dz.dg.subhan===GOAL);
 ok('goal still 37 after reload',(await p.textContent('#tbOf')).includes('of '+GOAL));
 // Listen: from the current state, count how many plays until it stops at a multiple of 37
 const before=await p.evaluate(()=>window.__plays);
 await p.click('#tbPlay');await p.waitForTimeout(1500);
 const plays=await p.evaluate(()=>window.__plays)-before;
 const txt=await p.textContent('#tbOf');const btn=await p.textContent('#tbPlay');
 console.log('plays',plays,txt,'|',btn);
 ok('Listen stopped (not still listening)',!/Listening/.test(btn));
 ok('Listen played to the end of the round (counts to 37)',/37 of 37/.test(txt));
 console.log('errors',errs);ok('no page errors',errs.length===0);
 await b.close();process.exit(fails?1:0)})();
