// Tap test: Qur'an quiz (surah, juz, hizb, own ayat, random; 3 levels; with and without tafsir). Run: ENGINE=webkit BASE=/ node quiz.js out
const pw=require('playwright');const fs=require('fs'),path=require('path');
const ROOT=process.env.ROOT||path.resolve(__dirname,'../..'),BASE=process.env.BASE||'/next/v6/';const MT={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.otf':'font/otf','.webmanifest':'application/manifest+json'};
const OUT=process.argv[2]||'qa-quiz';fs.mkdirSync(OUT,{recursive:true});let fails=0;const ok=(n,v)=>{console.log((v?'PASS ':'FAIL ')+n);if(!v)fails++};
(async()=>{const b=await pw[process.env.ENGINE||'chromium'].launch();const c=await b.newContext({...pw.devices[process.env.DEV||'iPhone 13'],deviceScaleFactor:1});
 await c.route('**/*',r=>{const u0=new URL(r.request().url());const tk=/tafsirs\/91\/by_ayah\/(\d+):(\d+)$/.exec(u0.pathname);if(tk)/* a stand-in for Quran.com; every seventh ayah has no entry */return +tk[2]%7===0?r.fulfill({status:404,body:'{}',headers:{'access-control-allow-origin':'*'}}):r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({tafsir:{text:'<p>'+'شرح تجريبي لهذه الآية رقم '.repeat(6)+tk[1]+' '+tk[2]+'</p>'}})});if(u0.host!=='fq.test')return r.abort();let u=u0.pathname;if(u.endsWith('/'))u+='index.html';const f=path.join(ROOT,decodeURIComponent(u));
  if(fs.existsSync(f))r.fulfill({body:fs.readFileSync(f),contentType:MT[path.extname(f)]||'application/octet-stream'});else r.fulfill({status:404,body:''})});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const snap=n=>p.screenshot({path:path.join(OUT,n+'.png')});
 await p.goto('https://fq.test'+BASE+'?nosync=1'+(process.env.LANGQ?'&'+process.env.LANGQ:'')+'#home');await p.waitForTimeout(1500);await p.evaluate(()=>go('hifz',false));await p.waitForTimeout(900);
 ok('quiz card on the Hifz page',await p.isVisible('[data-game="quiz"]'));await snap('0_card');
 const seen=new Set(),tfOk=()=>p.waitForSelector('.hz-tf',{timeout:3000}).catch(()=>0);
 for(const [by,sel,val,lv,tf] of[['su','#qzS','67','e',0],['j','#qzJ','29','m',1],['h','#qzH','31','h',1],['r','#qzS1','103','h',0],['all',null,null,'m',0]]){
  await p.evaluate(()=>go('hifz',false));await p.waitForTimeout(400);await p.click('[data-game="quiz"]');await p.waitForTimeout(350);await p.click(`#sh [data-by="${by}"]`);if(sel)await p.selectOption(sel,val);
  if(by==='r'){await p.selectOption('#qzS2','105');await p.selectOption('#qzA2','5')}
  await p.click(`#sh [data-lv="${lv}"]`);await p.click(`#sh [data-tf="${tf}"]`);await snap('1_sheet_'+by);
  const wide=await p.evaluate(()=>[...document.querySelectorAll('#sh *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)}).length);ok(by+' sheet fits the screen',!wide);
  await p.click('#qzGo');await p.waitForSelector('#hzQ .hz-qc',{timeout:15000});let n=0,out=0;const rng=await p.evaluate(()=>{const s=S.qz;return s.by});
  for(let i=0;i<10;i++){const k=await p.evaluate(()=>{const e=document.querySelector('#hzQ .hz-qc');return e?(document.querySelector('#hzRev')?'carry':document.querySelector('.hz-tq')?'taf':document.querySelector('.hz-opts.surah')?'surah':document.querySelector('.hz-opts.gap')?'gap':'order'):''});if(!k)break;seen.add(k);n++;if(i<2||k==='taf')await snap('2_'+by+'_'+k);
   if(k==='carry'){await p.click('#hzRev');await p.waitForTimeout(60);if(tf&&!(await tfOk()))out++;await p.click('[data-gr="2"]')}
   else{await p.click('[data-o="0"]');await p.waitForTimeout(60);if(!(await p.$('.ri')))out++;if(k==='taf'&&!(await tfOk()))out++;if(i===1)await snap('3_'+by+'_answered');await p.click('#hzNx')}
   await p.waitForTimeout(80)}
  ok(`${by} ${lv}${tf?' with tafsir':''}: ${n} questions, answers shown`,n>=5&&!out);await p.waitForTimeout(1100);ok(by+' result page',await p.isVisible('.hz-end'));await snap('4_'+by+'_result')}
 ok('every kind of question came up '+[...seen],['carry','taf','surah','gap','order'].every(x=>seen.has(x)));
 ok('best result saved',await p.evaluate(()=>Object.keys(S.qzb||{}).length>=4));ok('no page errors '+JSON.stringify(errs),!errs.length);await b.close();process.exit(fails?1:0)})();
