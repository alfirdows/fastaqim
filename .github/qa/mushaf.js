// Tap test: mushaf reader (tajweed, ayah signs, page colours, 15-line pages, 1/2 pages, swipe/tap, header, tafsir).
// Run: ENGINE=webkit BASE=/next/v6/ node mushaf.js out   (DEV='iPhone 13' | 'iPad Pro 11' | desktop via W=1280)
const pw=require('playwright');const devices=pw.devices;const fs=require('fs'),path=require('path');
const eng=pw[process.env.ENGINE||'chromium'];
const ROOT=process.env.ROOT||'/home/user/fastaqim',BASE=process.env.BASE||'/next/v6/';const MT={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.otf':'font/otf','.ttf':'font/ttf','.webmanifest':'application/manifest+json'};
const OUT=process.argv[2]||'qa-mushaf';fs.mkdirSync(OUT,{recursive:true});let fails=0;
const ok=(n,v)=>{console.log((v?'PASS ':'FAIL ')+n);if(!v)fails++};
(async()=>{const b=await eng.launch();
 const W=+process.env.W||0;const ctx=W?{viewport:{width:W,height:+process.env.H||860},deviceScaleFactor:1}:{...devices[process.env.DEV||'iPhone 13'],deviceScaleFactor:Number(process.env.DSF||1)};
 const c=await b.newContext(ctx);
 await c.route('**/*',r=>{const u0=new URL(r.request().url());if(u0.host!=='fq.test')return r.abort();let u=u0.pathname;if(u.endsWith('/'))u+='index.html';const f=path.join(ROOT,decodeURIComponent(u));
  if(fs.existsSync(f))r.fulfill({body:fs.readFileSync(f),contentType:MT[path.extname(f)]||'application/octet-stream'});else r.fulfill({status:404,body:''})});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const tag=(process.env.TAG||'')+(process.env.LANGQ?process.env.LANGQ.replace(/\W/g,''):'');const snap=n=>p.screenshot({path:path.join(OUT,tag+n+'.png')});
 await p.goto('https://fq.test'+BASE+'?nosync=1'+(process.env.LANGQ?'&'+process.env.LANGQ:'')+'#home');await p.waitForTimeout(1200);
 await p.evaluate(()=>{S.rd={sz:1,me:1};save()});
 await p.evaluate(()=>qOpen('112:1'));await p.waitForTimeout(1500);
 ok('settings button visible',await p.isVisible('#rdO'));ok('tajweed on by default',await p.evaluate(()=>S.rd.tj===1&&document.querySelector('#s-read').classList.contains('mq-tjon')));
 ok('tajweed colours in ayah view',await p.evaluate(()=>document.querySelectorAll('#rdB .rar b[class^=qt]').length>3));
 ok('every ayah has an end sign',await p.evaluate(()=>[...document.querySelectorAll('#rdB .ra')].every(r=>r.querySelector('.mq-e'))));
 ok('ayah text unchanged',await p.evaluate(async()=>{const d=await qJ(112);return [...document.querySelectorAll('#rdB .ra')].every((r,i)=>{const t=r.querySelector('.rar').textContent.replace(/[\s ـ]/g,'');return t===(d.v[i][0]+(i+1).toString().replace(/\d/g,x=>'٠١٢٣٤٥٦٧٨٩'[x])).replace(/[\sـ]/g,'')})}));
 await snap('1_ayat_tajweed');
 await p.click('#rdO');await p.waitForTimeout(400);await p.click('#qsTj');await p.waitForTimeout(500);ok('tajweed switch turns colours off',await p.evaluate(()=>!document.querySelector('#s-read').classList.contains('mq-tjon')));
 await p.click('#qsTj');await p.waitForTimeout(400);
 ok('one settings sheet',await p.isVisible('#sh [data-qth]'));
 await p.click('#sh [data-qth="b"]');await p.waitForTimeout(300);ok('light brown page colour',await p.evaluate(()=>getComputedStyle(document.querySelector('#rdB')).backgroundColor==='rgb(243, 231, 205)'));
 await snap('2_options_brown');
 await p.click('#sh [data-qv="p"]');await p.waitForTimeout(300);await p.evaluate(()=>closeSheet());await p.waitForTimeout(1500);
 ok('mushaf page shown',await p.isVisible('#mqV .mq-pg'));ok('page 604 for Al-Ikhlas',await p.evaluate(()=>FQM.page===604));
 ok('page number on page',await p.evaluate(()=>/٦٠٤/.test(document.querySelector('#mqV .mq-pn').textContent)));
 ok('header has surah and juz',await p.evaluate(()=>{const h=document.querySelector('#mqV .mq-ph');return !!h&&h.querySelector('.mq-hs').textContent.length>2&&/30|٣٠/.test(h.querySelector('.mq-hj').textContent)}));
 ok('15 lines',await p.evaluate(()=>document.querySelectorAll('#mqV .mq-pg .mq-l').length===15));
 ok('no line wider than the page',await p.evaluate(()=>[...document.querySelectorAll('#mqV .mq-l')].every(l=>l.scrollWidth<=l.clientWidth+2)));
 await snap('3_page_604');
 await p.evaluate(()=>FQM.renderPages(50));await p.waitForTimeout(700);
 ok('no line wider than page 50',await p.evaluate(()=>[...document.querySelectorAll('#mqV .mq-l')].every(l=>l.scrollWidth<=l.clientWidth+2)));await snap('4_page_50');
 await p.click('#mqV .mq-nav [data-mgo]');await p.waitForTimeout(700);ok('next page button',await p.evaluate(()=>FQM.pageSet(FQM.page)[0]>50));
 const before=await p.evaluate(()=>FQM.page);
 await p.evaluate(()=>{const V=document.getElementById('mqV');const mk=(t,x)=>{const e=new Event(t,{bubbles:true});e.touches=[{clientX:x,clientY:300}];e.changedTouches=[{clientX:x,clientY:300}];return e};V.dispatchEvent(mk('touchstart',60));V.dispatchEvent(mk('touchmove',200));V.dispatchEvent(mk('touchend',260))});
 await p.waitForTimeout(700);ok('swipe right turns to the next page',await p.evaluate(b=>FQM.page>b,before));
 await p.evaluate(()=>FQM.renderPages(42));await p.waitForTimeout(600);
 await p.evaluate(()=>document.querySelector('#mqV .mq-x[data-mk="2:255"]').click());await p.waitForTimeout(900);
 ok('ayah sheet opens',await p.isVisible('#sh .mq-as'));ok('meaning shown',await p.evaluate(()=>L==='ar'||/Allah/.test(document.querySelector('#mqTb').textContent)));
 await snap('5_ayah_sheet');
 const tabs=await p.$$('#sh .mq-tabs [data-t]');
 if(tabs.length>1){await tabs[1].click();await p.waitForTimeout(1200);ok('tafsir text shown',await p.evaluate(()=>!!document.querySelector('#mqTb .mq-tf')&&document.querySelector('#mqTb .mq-tf').textContent.length>100));await snap('6_tafsir')}
 if(tabs.length>2){await tabs[2].click();await p.waitForTimeout(1200);ok('second tafsir shown',await p.evaluate(()=>!!document.querySelector('#mqTb .mq-tf')&&document.querySelector('#mqTb .mq-tf').textContent.length>100));await snap('6b_tafsir')}
 await p.evaluate(()=>closeSheet());await p.waitForTimeout(300);
 await p.evaluate(()=>{FQM.opt().tn='s';save();FQM.renderPages(1)});await p.waitForTimeout(900);ok('scroll mode shows several pages',await p.evaluate(()=>document.querySelectorAll('#mqV .mq-pg').length>=4));await snap('7_scroll_p1');
 await p.evaluate(()=>{FQM.opt().tn='f';FQM.opt().psz=1.45;save();FQM.renderPages(3)});await p.waitForTimeout(700);ok('bigger text wraps, no sideways scroll',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await snap('8_page_bigger');
 await p.evaluate(()=>{FQM.opt().psz=1;FQM.opt().sp=2;save();FQM.renderPages(3)});await p.waitForTimeout(800);
 if(await p.evaluate(()=>innerWidth>=760))ok('two pages side by side, odd on the right',await p.evaluate(()=>{const a=[...document.querySelectorAll('#mqV .mq-pg')];return a.length===2&&a[0].getBoundingClientRect().left>a[1].getBoundingClientRect().left&&+a[0].dataset.p===3}));
 await snap('9_spread');
 for(const t of ['w','c','b','g','s']){await p.evaluate(t=>{FQM.opt().th=t;FQM.opt().sp=1;save();rdDraw()},t);await p.waitForTimeout(500);await snap('theme_'+t)}
 ok('page does not scroll sideways',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await p.evaluate(()=>{FQM.renderPages(50)});await p.waitForTimeout(500);await p.evaluate(()=>FQM.rsheet());await p.waitForTimeout(400);await p.click('#sh [data-qv="a"]');await p.evaluate(()=>closeSheet());await p.waitForTimeout(1500);ok('ayah view opens at the same place',await p.evaluate(()=>RD.su===3&&!!document.querySelector('#rdB .ra')));
 await snap('10_back_to_ayat');
 // 26 Dec: reading options must show where you are reading, not far up at the top of the surah
 await p.evaluate(()=>{const n=document.getElementById('mqPan');if(!n.hidden)document.getElementById('rdO').click();scrollTo(0,1500)});await p.waitForTimeout(500);await p.click('#rdO');await p.waitForTimeout(400);
 ok('options stay on screen in the middle of a surah',await p.evaluate(()=>{const n=document.getElementById('mqPan').getBoundingClientRect(),h=document.querySelector('#s-read .rdh').getBoundingClientRect();return scrollY>500&&n.top>=h.bottom-2&&n.bottom<innerHeight&&n.left>=0&&n.right<=innerWidth}));await snap('11_options_mid_surah');
 ok('no script errors',errs.length===0);if(errs.length)console.log(errs.slice(0,5));
 await b.close();console.log(fails?fails+' FAILED':'ALL PASSED');process.exit(fails?1:0)})();
