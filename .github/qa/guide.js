// Fastaqim QA (8 Dec 2026): Muslim guide + Baqarah card. Run: ENGINE=webkit node .github/qa/guide.js qa-guide  (LANGQ=lang=ar)
const pw=require('playwright');const fs=require('fs'),path=require('path');
const ENGINE=process.env.ENGINE||'webkit',ROOT=path.resolve(__dirname,'../..'),OUT=process.argv[2]||'qa-guide',BASE=process.env.BASE||'/',LQ=process.env.LANGQ||'';
const MT={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.otf':'font/otf','.mp3':'audio/mpeg'};
fs.mkdirSync(OUT,{recursive:true});let bad=0;const ok=(n,v,x)=>{console.log((v?'PASS ':'FAIL ')+n+(v||x===undefined?'':' · '+x));if(!v)bad++};
(async()=>{const b=await pw[ENGINE].launch();const dev=pw.devices[process.env.DEV||'iPhone 13'];
 const c=await b.newContext({...dev,isMobile:ENGINE==='firefox'?undefined:dev.isMobile,timezoneId:'America/Los_Angeles'});
 await c.route('**/*',r=>{const u0=new URL(r.request().url());if(u0.host!=='fq.test')return r.abort();let u=u0.pathname;if(u.endsWith('/'))u+='index.html';const f=path.join(ROOT,decodeURIComponent(u));
  if(fs.existsSync(f))r.fulfill({body:fs.readFileSync(f),contentType:MT[path.extname(f)]||'application/octet-stream'});else r.fulfill({status:404,body:''})});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.clock.install({time:new Date('2026-12-08T10:00:00-08:00')});
 await p.goto('http://fq.test'+BASE+'?wz=1'+(LQ?'&'+LQ:'')+'#home');await p.waitForTimeout(2000);
 const shot=n=>p.screenshot({path:path.join(OUT,n+'.png')});
 const noSide=()=>p.evaluate(()=>{const s=document.getElementById('sh');if(document.documentElement.scrollWidth>innerWidth+1)return false;if(!s)return true;const R=s.getBoundingClientRect().right;if([...s.querySelectorAll('.gd-i,.gd-r,.gd-dh p,.gd-src,.gd-tr,.big')].some(e=>e.getBoundingClientRect().right>R+1))return false;return s.scrollWidth<=s.clientWidth+1||getComputedStyle(s).overflowX==='hidden'});
 await p.evaluate(()=>{S.pins=[];save();go('quran');go('home')});await p.waitForTimeout(500);
 ok('Guide tile on Home',!!(await p.$('#fhHub [data-hub="guide"]')));
 await p.evaluate(()=>document.querySelector('#fhHub [data-hub="guide"]').click());await p.waitForTimeout(700);
 ok('Guide opens with 12 chapters',(await p.$$('#sh [data-gd]')).length===12);ok('no sideways scroll (home)',await noSide());await shot('1_guide_home');
 const ids=await p.evaluate(()=>FQGD.CH.map(c=>c.id));
 for(const id of ids){await p.evaluate(i=>FQGD.open(i),id);await p.waitForTimeout(350);
  const r=await p.evaluate(()=>{const it=[...document.querySelectorAll('#sh .gd-i')];return {n:it.length,nosrc:it.filter(d=>!d.querySelector('.gd-src')).length,links:[...document.querySelectorAll('#sh a.gd-src')].map(a=>a.href).filter(h=>!/^https:\/\/(quran\.com|sunnah\.com)\//.test(h)).length}});
  ok(id+': every item has its proof ('+r.n+' items)',r.n>0&&r.nosrc===0&&r.links===0,JSON.stringify(r));
  const all=await p.$$('#sh .gd-i:not([open]) summary');for(const s of all){await s.click()}await p.waitForTimeout(350);
  ok(id+': all open, nothing wider than the phone',await noSide());
  if(id==='how'||id==='arkan'||id==='rakat'||id==='wudu')await shot('2_'+id);}
 await p.evaluate(()=>FQGD.open('how'));await p.waitForTimeout(300);await p.click('#gdDn');await p.waitForTimeout(250);await shot('3_read_spark');await p.waitForTimeout(500);
 ok('"I read this" saves',await p.evaluate(()=>!!(S.gd&&S.gd.how)));
 await p.click('#gdBk');await p.waitForTimeout(400);ok('Back returns to the guide with a tick',!!(await p.$('#sh [data-gd="how"] .gd-ok')));
 await p.evaluate(()=>{closeSheet()});await p.waitForTimeout(300);
 await p.evaluate(()=>{location.hash='#prayer-guide'});await p.waitForTimeout(600);ok('#prayer-guide link opens How to pray',await p.isVisible('#gdBk'));
 await p.evaluate(()=>{closeSheet();go('quran')});await p.waitForTimeout(1200);
 const bq=await p.$('#crBq');ok('Baqarah card on Qur\'an screen',!!bq);
 if(bq){ok('Baqarah card shows Muslim 804',!!(await p.$('#crBq a[href="https://sunnah.com/muslim:804"]')));await bq.scrollIntoViewIfNeeded();await p.waitForTimeout(300);await bq.screenshot({path:path.join(OUT,'4_baqarah_card.png')});
  await p.click('#crBqL2');await p.waitForTimeout(1500);ok('last two ayat opens the reader and is recorded',await p.evaluate(()=>S.gn&&S.gn.bqL2===dkey(NOW())));}
 ok('no page errors',errs.length===0,errs.join(' | '));
 console.log(bad?'FAILED '+bad:'ALL PASS');await b.close();process.exit(bad?1:0)})();
