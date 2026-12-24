// Tap test, 1 Dec additions: arrows, counter button, tap guard, undo after done, word card on tap with exact word audio
// for du'as, slow word, repeat word, ayah-end numbers, said/good-deeds row and its sources, evening wording, required
// adhkar, "2 more", the tahlil note, the Hisn al-Muslim book inside the site. Run: ENGINE=webkit node adhkar2.js out
const pw=require('playwright');const devices=pw.devices;const eng=pw[process.env.ENGINE||'chromium'];const fs=require('fs'),path=require('path');
const ROOT=process.env.ROOT||'/home/user/fastaqim',BASE=process.env.BASE||'/';const MT={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.otf':'font/otf','.mp3':'audio/mpeg','.m4a':'audio/mp4','.webmanifest':'application/manifest+json'};
const OUT=process.argv[2]||'qa-adhkar2';fs.mkdirSync(OUT,{recursive:true});let fails=0;
// EveryAyah.com and Quran.com are played by stand-ins here: 3 s of silence, and words named w1, w2 ...
const WAV=(()=>{const n=24000,b=Buffer.alloc(44+n,128);b.write('RIFF',0);b.writeUInt32LE(36+n,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(8000,24);b.writeUInt32LE(8000,28);b.writeUInt16LE(1,32);b.writeUInt16LE(8,34);b.write('data',36);b.writeUInt32LE(n,40);return b})();
const QW=JSON.parse(fs.readFileSync(path.join(ROOT,'data/adhkar/words.json'))).q;const QC=k=>({verse:{words:QW[k].w.map((w,i)=>({char_type_name:'word',transliteration:{text:'say'+(i+1)},translation:{text:'meaning '+(i+1)}}))}});
const num=t=>t.replace(/\s/g,'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const ok=(n,v)=>{console.log((v?'PASS ':'FAIL ')+n);if(!v)fails++};
(async()=>{const b=await eng.launch();const c=await b.newContext({...devices[process.env.DEV||'iPhone 13'],deviceScaleFactor:1});
 await c.route('**/*',r=>{const u0=new URL(r.request().url());if(u0.host==='everyayah.com')return r.fulfill({body:WAV,contentType:'audio/wav',headers:{'Access-Control-Allow-Origin':'*'}});if(u0.host==='api.quran.com')return r.fulfill({json:QC(u0.pathname.split('/').pop()),headers:{'Access-Control-Allow-Origin':'*'}});if(u0.host!=='fq.test')return r.abort();let u=u0.pathname;if(u.endsWith('/'))u+='index.html';const f=path.join(ROOT,decodeURIComponent(u));
  if(!fs.existsSync(f))return r.fulfill({status:404,body:''});const body=fs.readFileSync(f);const rg=r.request().headers()['range'];
  if(rg){const m=/bytes=(\d*)-(\d*)/.exec(rg);const a=+m[1]||0,e=m[2]?+m[2]:body.length-1;return r.fulfill({status:206,body:body.slice(a,e+1),headers:{'Content-Type':MT[path.extname(f)]||'application/octet-stream','Content-Range':`bytes ${a}-${e}/${body.length}`,'Accept-Ranges':'bytes'}})}
  r.fulfill({body,contentType:MT[path.extname(f)]||'application/octet-stream',headers:{'Accept-Ranges':'bytes'}})});
 if(process.env.STANDALONE)await c.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{get:()=>true});const mm=window.matchMedia.bind(window);window.matchMedia=q=>/standalone/.test(q)?{matches:true,media:q,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}:mm(q)});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const snap=n=>p.screenshot({path:path.join(OUT,n+'.png')});
 await p.goto('http://fq.test'+BASE+'?nosync=1&z=morning'+(process.env.LANGQ||'').replace('?','&')+'#dhikr');await p.waitForTimeout(2000);
 const ms=await p.evaluate(()=>FQZ.steps('morning').map(s=>s.q?s.keys[0]:(s.ar||'').split(' ').slice(0,4).join(' ')));
 ok('morning has al-afwa wal-afiyah and radeetu',ms.some(x=>/الْعَفْوَ/.test(x))&&ms.some(x=>/رَضِيتُ/.test(x)));
 const es=await p.evaluate(()=>FQZ.steps('evening').map(s=>s.q?s.keys[0]:(s.ar||'')));
 ok('evening has al-afwa, radeetu, bismillah and the perfect words',es.some(x=>/الْعَفْوَ/.test(x))&&es.some(x=>/رَضِيتُ/.test(x))&&es.some(x=>/لَا يَضُرُّ/.test(x))&&es.some(x=>/التَّامَّاتِ/.test(x)));
 ok('only Qur\'an items have a recording (no hadith recordings stored here)',await p.evaluate(()=>['morning','evening'].every(k=>FQZ.steps(k).every(s=>!s.au&&!s.clip))));
 // Ayat al-Kursi: ayah-end number
 await p.evaluate(()=>FQZ.go(0,false));await p.waitForTimeout(400);
 ok('ayah ends with its number',await p.evaluate(()=>{const e=document.querySelector('.fz-ae');return !!e&&/255|٢٥٥/.test(e.textContent)}));
 ok('isti\'adha shown before Ayat al-Kursi',await p.evaluate(()=>!!document.querySelector('.fz-pre')));
 await snap('a1_kursi');
 // arrows
 await p.click('#fzNx');await p.waitForTimeout(300);ok('next arrow moves on',await p.evaluate(()=>ZS.i===1));
 ok('isti\'adha before the first Qul',await p.evaluate(()=>!!document.querySelector('.fz-pre')));
 await p.click('#fzPv');await p.waitForTimeout(300);ok('back arrow goes back',await p.evaluate(()=>ZS.i===0));
 const arw=await p.evaluate(()=>{const r=document.getElementById('fzNx').getBoundingClientRect();return [r.width,r.height]});ok('arrows are big (44px)',arw[0]>=44&&arw[1]>=44);
 const bar=await p.evaluate(()=>document.querySelector('.fz-path button').getBoundingClientRect().height);ok('progress is tall enough to tap',bar>=40);
 // counting: counter button, tap button, double tap, said/good-deeds row
 const ia=await p.evaluate(()=>FQZ.steps('morning').findIndex(s=>/رَضِيتُ/.test(s.ar||'')));
 await p.evaluate(i=>FQZ.go(i,false),ia);await p.waitForTimeout(400);
 await p.click('#fzCB');await p.waitForTimeout(150);ok('tapping the counter counts',num(await p.textContent('.fz-num')).startsWith('1/'));
 await p.evaluate(()=>{const b=document.getElementById('fzTap');b.click();b.click()});await p.waitForTimeout(150);ok('a double tap counts once',num(await p.textContent('.fz-num')).startsWith('2/'));
 ok('said today next to good deeds',await p.evaluate(()=>{const t=document.getElementById('fzAj').textContent.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));return /2/.test(t)&&/20\+/.test(t)}));
 await snap('a2_count');
 await p.click('#fzAi');await p.waitForTimeout(400);ok('info shows the Qur\'an sources',await p.evaluate(()=>['6/160','bukhari:6491','2/261','98/5'].every(u=>document.querySelector(`#sh a[href*="${u}"]`))));await snap('a3_ajr_info');
 await p.evaluate(()=>closeSheet());await p.waitForTimeout(300);
 // finishing: extra taps while moving on are ignored; undo stays and cancels the move
 await p.waitForTimeout(150);await p.click('#fzTap');await p.waitForTimeout(150);
 await p.evaluate(()=>{FQZ.TG.last=0;FQZ.tapCount()});await p.waitForTimeout(100);
 ok('a tap right after finishing does not skip ahead',await p.evaluate(i=>ZS.i===i,ia));
 ok('undo is there after Done',await p.isVisible('#fzU'));await p.click('#fzU');await p.waitForTimeout(1400);
 ok('undo after Done stays on the same dhikr',await p.evaluate(i=>ZS.i===i&&!FQZ.TG.mv,ia));
 // word card on one tap, exact word audio for a du'a, slow, repeat
 const iafw=await p.evaluate(()=>FQZ.steps('morning').findIndex(s=>/الْعَفْوَ/.test(s.ar||'')));
 await p.evaluate(i=>FQZ.go(i,false),iafw);await p.waitForTimeout(600);
 const c0=num(await p.textContent('.fz-num'));
 await p.click('#zCard .fzw[data-i="1"]');await p.waitForTimeout(500);
 ok('one tap on a word opens its card',await p.isVisible('.fz-pop'));ok('tapping a word does not count',num(await p.textContent('.fz-num'))===c0);
 ok('a du\'a word has a meaning and no sound button',await p.evaluate(()=>{const e=document.querySelector('.fz-pop');return !e.querySelector('[data-sl]')&&(L==='ar'||e.querySelector('.fz-wm').textContent.length>0)}));
 await snap('a4_word');await p.mouse.click(195,120);await p.waitForTimeout(500);
 await p.evaluate(()=>FQZ.go(1,false));await p.waitForTimeout(400);await p.click('#zCard .fzw[data-s="1"][data-i="1"]');await p.waitForTimeout(500);
 ok('a Qur\'an word has its own audio',await p.isVisible('.fz-pop [data-sl="0"]'));
 await p.click('.fz-pop [data-sl="1"]');await p.waitForTimeout(1500);ok('slow word plays without errors',errs.length===0);
 await p.click('.fz-pop .fz-wr');await p.waitForTimeout(200);ok('repeat a word ×3',await p.evaluate(()=>FQZ.st.wr===3&&/3|٣/.test(document.querySelector('.fz-wr').textContent)));
 await p.evaluate(()=>{FQZ.st.wr=1});await p.mouse.click(195,120);await p.waitForTimeout(300);
 // evening extras: evening wording, morning-only du'as left out, tahlil note, 2 more
 const L=await p.evaluate(()=>{const z=ZK.ex;return z?z.items.map(x=>x.hn):[]});
 ok('evening extras leave out the knowledge du\'a (morning only)',L.length>5&&!L.includes(95));
 await p.evaluate(()=>{const z=ZK.mx;const j=z.items.findIndex(x=>x.hn===93);const d=dkey(NOW());S.zk[d]=S.zk[d]||{};S.zk[d].mx=S.zk[d].mx||{};S.zk[d].mx[j]=100});
 await p.evaluate(()=>zOpen('ex'));await p.waitForTimeout(800);
 const i80=await p.evaluate(()=>FQZ.steps('ex').findIndex(s=>s.it.hn===80));
 await p.evaluate(i=>FQZ.go(i,false),i80);await p.waitForTimeout(400);
 ok('evening wording shown (amsaytu) with a note',await p.evaluate(()=>!!document.querySelector('.fzw.ev')&&/أَمْسَيْتُ/.test(document.querySelector('.fzw.ev').textContent)&&!!document.querySelector('.fz-eve')));await snap('a5_evening_words');
 const i93=await p.evaluate(()=>FQZ.steps('ex').findIndex(s=>s.it.hn===93));
 await p.evaluate(i=>FQZ.go(i,false),i93);await p.waitForTimeout(400);
 ok('tahlil remembers the morning, with Bukhari 3293',await p.evaluate(()=>!!document.querySelector('.fz-note a[href*="bukhari:3293"]')));await snap('a6_tahlil');
 await p.evaluate(()=>{ZS.goal=2;ZS.got=0});
 for(let k=0;k<2;k++){const st=await p.evaluate(()=>{const s=FQZ.cur();return [s.n,ZS.i]});for(let t=0;t<st[0];t++){await p.evaluate(()=>{FQZ.TG.last=0;FQZ.tapCount()});}await p.waitForTimeout(1500)}
 ok('after 2 extras it offers 2 more or all',await p.evaluate(()=>document.getElementById('sh').classList.contains('on')&&!!document.querySelector('#sh [data-m="2"]')));await snap('a7_two_more');
 await p.evaluate(()=>closeSheet());await p.waitForTimeout(300);
 // evening amsayna uses the Hisn recording, its differing words have no word audio
 await p.evaluate(()=>zOpen('evening',4));await p.waitForTimeout(800);
 ok('evening note about the wording',await p.evaluate(()=>!!document.querySelector('.fz-eve')||!!document.querySelector('#fzT .fz-h')));
 await p.evaluate(()=>zOpen('h1',0));await p.waitForTimeout(700);
 ok('Hisn library: how to say it, and the full English on sunnah.com',await p.evaluate(()=>document.querySelector('.fz-tr').textContent.length>10&&(L==='ar'||/sunnah\.com\/hisn:/.test((document.querySelector('.fz-ml2 a')||{}).href))));await snap('a7b_hisn');
 // the book inside the site
 await p.click('#fzTi');await p.waitForTimeout(300);await p.evaluate(()=>{[...document.querySelectorAll('#fzM .fz-mg')].pop().classList.add('open')});await p.click('#fzM [data-book]');await p.waitForTimeout(900);
 ok('the book opens inside the site with all 163 pages',await p.evaluate(()=>document.querySelectorAll('.fz-book img').length===163&&location.hostname==='fq.test'));
 await snap('a8_book');
 const bw=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);ok('nothing wider than the screen',bw[0]<=bw[1]+1);
 await p.click('.fz-book [data-bx]');await p.waitForTimeout(400);ok('back from the book returns to the reader',await p.evaluate(()=>!document.querySelector('.fz-book')&&document.getElementById('zr').classList.contains('on')));
 await p.evaluate(()=>{zClose();zOpen('kursi')});await p.waitForTimeout(800);
 ok('Ayat al-Kursi after salah opens in the reader, not the Qur\'an tab',await p.evaluate(()=>ZS.set==='kursi'&&document.getElementById('zr').classList.contains('on')&&FQZ.cur().keys[0]==='2:255'&&!!document.querySelector('.fz-src a[href*="hisn:71"]')));
 await p.click('#fzTap');await p.waitForTimeout(2000);ok('finishing it ticks the Daily checklist',await p.evaluate(()=>!!(S.ci[dkey(NOW())]||{}).kursi));await snap('a9_kursi_salah');
 await p.evaluate(()=>{const c=document.getElementById('cel');if(c)c.classList.remove('on');zClose();zOpen('kursi')});await p.waitForTimeout(500);ok('after the next salah it can be read again',await p.evaluate(()=>/^0/.test(document.querySelector('.fz-num').textContent.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)))));
 ok('no page errors',errs.length===0);if(errs.length)console.log(errs.join('\n'));
 await b.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
