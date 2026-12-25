// Tap test: Hifz plan + practice games. Run: ENGINE=webkit BASE=/next/v6/ node hifz.js out
const pw=require('playwright');const fs=require('fs'),path=require('path');
const ROOT=process.env.ROOT||path.resolve(__dirname,'../..'),BASE=process.env.BASE||'/next/v6/';const MT={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.otf':'font/otf','.mp3':'audio/mpeg','.webmanifest':'application/manifest+json'};
const OUT=process.argv[2]||'qa-hifz';fs.mkdirSync(OUT,{recursive:true});let fails=0;const ok=(n,v)=>{console.log((v?'PASS ':'FAIL ')+n);if(!v)fails++};
(async()=>{const b=await pw[process.env.ENGINE||'chromium'].launch();const c=await b.newContext({...pw.devices['iPhone 13'],deviceScaleFactor:1});
 await c.route('**/*',r=>{const u0=new URL(r.request().url());if(u0.host!=='fq.test')return r.abort();let u=u0.pathname;if(u.endsWith('/'))u+='index.html';const f=path.join(ROOT,decodeURIComponent(u));
  if(fs.existsSync(f))r.fulfill({body:fs.readFileSync(f),contentType:MT[path.extname(f)]||'application/octet-stream'});else r.fulfill({status:404,body:''})});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const snap=n=>p.screenshot({path:path.join(OUT,n+'.png')});const ev=f=>p.evaluate(f);
 await p.clock.install({time:new Date('2026-12-01T10:00:00')});/* pin a weekday: the plan has a rest day, so the real date made this test fail on Fridays */
 await p.goto('https://fq.test'+BASE+'?nosync=1'+(process.env.LANGQ?'&'+process.env.LANGQ:'')+'#home');await p.waitForTimeout(1500);
 await ev(()=>go('quran'));await p.waitForTimeout(400);ok('Hifz switch on the Worship tab',await p.isVisible('#s-quran [data-ws="hifz"]'));
 await p.click('#s-quran [data-ws="hifz"]');await p.waitForTimeout(900);ok('welcome card',await p.isVisible('#hzStart'));await snap('1_welcome');
 await p.click('#hzStart');await p.waitForTimeout(400);await p.click('#hzSM');await p.waitForTimeout(300);await p.click('#sh [data-j="30"]');await p.waitForTimeout(200);await p.click('#hzMd');await p.waitForTimeout(300);
 await p.click('#sh [data-u="ay"][data-n="5"]');await snap('2_setup');await p.click('#hzOk');await p.waitForTimeout(1200);
 const t=await ev(()=>[...document.querySelectorAll('.hz-it .hz-tx>b')].map(x=>x.textContent));ok('today has a lesson after Juz 30 '+JSON.stringify(t),/67|Mulk|الملك/.test(t[0]));await snap('3_today');
 const s0=await ev(()=>S.stars);await p.click('[data-tick="n"]');await p.waitForTimeout(400);ok('tick gives a star',await ev(()=>S.stars)===s0+1);
 await p.click('[data-tick="n"]');await p.waitForTimeout(400);ok('untick takes it back',await p.evaluate(s=>S.stars===s&&S.hz.log.length===0,s0));
 for(const g of ['carry','next','surah','gap']){await ev(()=>go('hifz',false));await p.waitForTimeout(500);await p.click(`[data-game="${g}"]`);await p.waitForTimeout(300);await p.click('#hzGo');await p.waitForTimeout(1500);
  ok(g+' question shows',await p.isVisible('#hzQ .hz-qc'));await snap('4_'+g);
  if(g==='carry'){for(let i=0;i<10;i++){const r=await p.$('#hzRev');if(r){await r.click();await p.waitForTimeout(80)}const gr=await p.$('[data-gr="2"]');if(!gr)break;await gr.click();await p.waitForTimeout(80)}await p.waitForTimeout(1000);ok('round result',await p.isVisible('.hz-end'));await snap('5_result')}
  else{await p.click('[data-o="0"]');await p.waitForTimeout(300);ok(g+' answer feedback',await p.isVisible('.hz-fb'))}}
 const ov=await ev(()=>[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&e.offsetParent&&!e.closest('[aria-hidden="true"]')&&(r.right>innerWidth+1||r.left<-1)}).map(e=>e.tagName+'#'+e.id+'.'+e.className+' '+(e.type||'')+' in '+e.parentElement.outerHTML.slice(0,200)+' '+Math.round(e.getBoundingClientRect().left)+','+Math.round(e.getBoundingClientRect().right)).slice(0,5));ok('nothing wider than the screen '+JSON.stringify(ov),!ov.length);
 ok('no page errors '+JSON.stringify(errs),!errs.length);await b.close();process.exit(fails?1:0)})();
