// Dec 26 asks: calendar button on To-do, one quiet sourced line on Home that changes only after a real break, dhikr recordings have sound data. Run: ENGINE=webkit BASE=/ node asks.js out
const pw=require('playwright');const fs=require('fs'),path=require('path');
const ROOT=process.env.ROOT||path.resolve(__dirname,'../..'),BASE=process.env.BASE||'/';const MT={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.otf':'font/otf','.png':'image/png'};
const OUT=process.argv[2]||'qa-asks';fs.mkdirSync(OUT,{recursive:true});let fails=0;const ok=(n,v)=>{console.log((v?'PASS ':'FAIL ')+n);if(!v)fails++};
(async()=>{const b=await pw[process.env.ENGINE||'chromium'].launch();const c=await b.newContext({...pw.devices[process.env.DEV||'iPhone 13'],deviceScaleFactor:1});
 await c.route('**/*',r=>{const u=new URL(r.request().url());if(u.host!=='fq.test')return r.abort();let f=path.join(ROOT,decodeURIComponent(u.pathname));if(f.endsWith('/'))f+='index.html';fs.existsSync(f)?r.fulfill({body:fs.readFileSync(f),contentType:MT[path.extname(f)]||'application/octet-stream'}):r.fulfill({status:404,body:''})});
 const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));const url='https://fq.test'+BASE+'?nosync=1'+(process.env.LANGQ?'&'+process.env.LANGQ:'')+'#home';
 await p.goto(url);await p.waitForTimeout(1800);const line=()=>p.evaluate(()=>{const e=document.getElementById('plW');return e&&e.offsetHeight?e.textContent+'|'+e.href:''});const a=await line();
 ok('one quiet line on Home with its source: '+a.slice(0,90),/quran\.com|sunnah\.com/.test(a));await p.screenshot({path:path.join(OUT,'home.png')});
 await p.goto(url);await p.reload();await p.waitForTimeout(1500);ok('opening again right away keeps the same line',await line()===a);
 await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('fq5.wline'));o.t-=4*36e5;localStorage.setItem('fq5.wline',JSON.stringify(o))});await p.reload();await p.waitForTimeout(1500);ok('back after 4 hours: a new line',(await line())!==a);
 await p.evaluate(()=>go('todo'));await p.waitForTimeout(500);ok('calendar button on To-do',await p.isVisible('#tdCal'));await p.screenshot({path:path.join(OUT,'todo.png')});
 ok('nothing wider than the screen',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await p.click('#tdCal');await p.waitForTimeout(400);ok('it opens the calendar',await p.evaluate(()=>document.getElementById('s-cal').classList.contains('on')));
 // report 71: the phone's back, or the button back to Fastaqim, keeps the game; opening it again carries on
 await p.evaluate(()=>{go('home');gameOpen()});await p.waitForTimeout(2500);const gf=()=>p.frames().find(f=>/game/.test(f.url())),open=()=>p.evaluate(()=>document.getElementById('gmO').classList.contains('on'));
 await gf().evaluate(()=>{const k=Object.keys(MINI.games)[0];MINI.start(k,'dhikr',true);window.__same=1});await p.waitForTimeout(700);const had=await gf().evaluate(()=>!!MINI.cur);
 await p.goBack().catch(()=>{});await p.waitForTimeout(400);ok("the phone's back closes the game and stays in Fastaqim",!(await open())&&await p.isVisible('#s-home'));
 await p.evaluate(()=>gameOpen());await p.waitForTimeout(500);ok('opened again: the same game, paused, ready to carry on',had&&await open()&&await gf().evaluate(()=>window.__same===1&&!!MINI.cur&&MINI.cur.paused));await p.screenshot({path:path.join(OUT,'game.png')});
 await gf().evaluate(()=>document.getElementById('back').click());await p.waitForTimeout(400);ok('the button back to Fastaqim closes it too',!(await open()));
 const lib=JSON.parse(fs.readFileSync(path.join(ROOT,'data/hisn/lib.json')));const miss=[];lib.cats.forEach(k=>k.items.forEach(i=>{if(i.qk||i.na)return;const f=i.clip?'hisn/clips/'+i.clip+'.m4a':'hisn/a/'+(i.a||i.n)+'.m4a';const n=path.join(ROOT,f);if(!fs.existsSync(n)||fs.statSync(n).size<4000)miss.push(f)}));
 ok('every dhikr has a recording with sound in it '+miss,!miss.length);
 ok('no page errors '+JSON.stringify(errs),!errs.length);await b.close();process.exit(fails?1:0)})();
