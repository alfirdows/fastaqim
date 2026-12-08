// Tap test: direct links (#tasbih, #morning) open straight away; Lock screen & quick open page; word card for Hisn words.
// Run: ENGINE=webkit BASE=/ node quick.js out
const pw=require('playwright');const fs=require('fs'),path=require('path');
const ROOT=process.env.ROOT||path.resolve(__dirname,'../..'),BASE=process.env.BASE||'/';const MT={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.otf':'font/otf','.mp3':'audio/mpeg','.m4a':'audio/mp4'};
const OUT=process.argv[2]||'qa-quick';fs.mkdirSync(OUT,{recursive:true});let fails=0;const ok=(n,v)=>{console.log((v?'PASS ':'FAIL ')+n);if(!v)fails++};
(async()=>{const b=await pw[process.env.ENGINE||'chromium'].launch();const errs=[];
 const c=await b.newContext({...pw.devices['iPhone 13'],deviceScaleFactor:1});
 await c.route('**/*',r=>{const u0=new URL(r.request().url());if(u0.host!=='fq.test')return r.abort();let u=u0.pathname;if(u.endsWith('/'))u+='index.html';const f=path.join(ROOT,decodeURIComponent(u));
  if(fs.existsSync(f))r.fulfill({body:fs.readFileSync(f),contentType:MT[path.extname(f)]||'application/octet-stream'});else r.fulfill({status:404,body:''})});
 const LQ=process.env.LANGQ?'&'+process.env.LANGQ:'';
 const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto('https://fq.test'+BASE+'?nosync=1'+LQ+'#tasbih');await p.waitForTimeout(1800);
 ok('#tasbih opens the counter',await p.evaluate(()=>document.documentElement.classList.contains('tbx-open')));await p.screenshot({path:path.join(OUT,'1_tasbih.png')});
 const p2=await c.newPage();p2.on('pageerror',e=>errs.push(e.message));
 await p2.goto('https://fq.test'+BASE+'?nosync=1'+LQ+'#morning');await p2.waitForTimeout(1800);
 ok('#morning opens the morning adhkar',await p2.evaluate(()=>{const z=document.getElementById('zr');return !!z&&(z.classList.contains('on')||getComputedStyle(z).display!=='none')}));
 await p2.close();const p3=await c.newPage();p3.on('pageerror',e=>errs.push(e.message));await p3.goto('https://fq.test'+BASE+'?nosync=1'+LQ+'#more');await p3.waitForTimeout(1500);
 await p3.evaluate(()=>go('more'));await p3.waitForTimeout(500);ok('Lock screen row in More',await p3.isVisible('#mQuick'));
 await p3.click('#mQuick');await p3.waitForTimeout(900);ok('short lock-screen sheet with Copy link',await p3.isVisible('#fqqCp')&&(await p3.textContent('#sh')).length<1400);
 await p3.screenshot({path:path.join(OUT,'2_lock.png'),fullPage:false});
 const ov=await p3.evaluate(()=>[...document.querySelectorAll('#sh *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&e.offsetParent&&(r.right>innerWidth+1||r.left<-1)}).map(e=>e.tagName+'.'+e.className).slice(0,5));
 ok('nothing cut off '+JSON.stringify(ov),!ov.length);
 const p4=await c.newPage();p4.on('pageerror',e=>errs.push(e.message));await p4.goto('https://fq.test'+BASE+'?nosync=1'+LQ+'#dhikr');await p4.waitForTimeout(2200);
 await p4.evaluate(()=>zOpen('h9'));await p4.waitForTimeout(1500);await p4.evaluate(()=>{FQZ.st.tapw=1});
 const wb=await p4.evaluate(()=>{const r=document.querySelectorAll('#zCard .fzw')[1].getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
 await p4.mouse.click(wb[0],wb[1]);await p4.waitForTimeout(600);
 const card=await p4.evaluate(()=>{const e=document.querySelector('.fz-pop.on');return e?[(e.querySelector('.fz-wt')||{}).textContent||'',(e.querySelector('.fz-wm')||{}).textContent||'']:null});
 ok('Hisn al-Muslim word shows sound + meaning '+JSON.stringify(card),!!card&&card[0].trim().length>0&&(/lang=ar/.test(LQ)||card[1].trim().length>0));await p4.screenshot({path:path.join(OUT,'3_hisn_word.png')});
 ok('no page errors '+JSON.stringify(errs),!errs.length);await b.close();process.exit(fails?1:0)})();
