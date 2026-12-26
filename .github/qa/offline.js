// Tap test: offline saving + sync between two phones (fake account in this script), "waiting to sync" count,
// "New version ready" card and the Offline & downloads page. Run: ENGINE=webkit BASE=/ node offline.js out
const pw=require('playwright');const fs=require('fs'),path=require('path');
const ROOT=process.env.ROOT||path.resolve(__dirname,'../..'),BASE=process.env.BASE||'/';const MT={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.otf':'font/otf','.mp3':'audio/mpeg','.m4a':'audio/mp4'};
const OUT=process.argv[2]||'qa-offline';fs.mkdirSync(OUT,{recursive:true});let fails=0;const ok=(n,v)=>{console.log((v?'PASS ':'FAIL ')+n);if(!v)fails++};
let ROW=null;
(async()=>{const b=await pw[process.env.ENGINE||'chromium'].launch();const errs=[];
 async function phone(name){const c=await b.newContext({...pw.devices['iPhone 13'],deviceScaleFactor:1});
  await c.route('**/*',r=>{const u0=new URL(r.request().url());if(u0.host!=='fq.test')return r.abort();let u=u0.pathname;if(u.endsWith('/'))u+='index.html';const f=path.join(ROOT,decodeURIComponent(u));
   if(fs.existsSync(f))r.fulfill({body:fs.readFileSync(f),contentType:MT[path.extname(f)]||'application/octet-stream'});else r.fulfill({status:404,body:''})});
  await c.exposeFunction('__db',(op,arg)=>{if(op==='get')return ROW;ROW=Object.assign(ROW||{},arg);return 1});
  await c.addInitScript(()=>{const mk=()=>{const q={_v:null,select(){return q},eq(){return q},maybeSingle(){return __db('get').then(d=>({data:d,error:null}))},
    update(v){q._v=v;return q},insert(v){return __db('put',v).then(()=>({error:null}))},
    then(ok,no){return __db('get').then(d=>{if(!d)return ok({data:[],error:null});return __db('put',q._v).then(()=>ok({data:[{user_id:'u1'}],error:null}))},no)}};return q};
   const fake={user:()=>({id:'u1',email:'test@fq.test'}),sb:async()=>({from:()=>mk()}),on(){},mount(){},signOut(){}};
   Object.defineProperty(window,'FQA',{get:()=>fake,set:()=>{},configurable:false})});
  const p=await c.newPage();p.on('pageerror',e=>errs.push(name+': '+e.message));
  await p.goto('https://fq.test'+BASE+'?nosync=1'+(process.env.LANGQ?'&'+process.env.LANGQ:'')+'#todo');await p.waitForTimeout(1500);return p}
 const add=async(p,t)=>{await p.evaluate(t=>{S.tasks.unshift({id:Date.now()+Math.random(),t,due:'',p:'m',sz:'m'});save()},t);await p.waitForTimeout(60)};
 const list=p=>p.evaluate(()=>S.tasks.map(t=>t.t).sort().join(','));
 const sync=async p=>{await p.waitForTimeout(1700);await p.evaluate(async()=>{for(let i=0;i<50&&SY.busy;i++)await new Promise(r=>setTimeout(r,100));await FQOFF.syncNow();for(let i=0;i<50&&SY.busy;i++)await new Promise(r=>setTimeout(r,100))});await p.waitForTimeout(300)};
 const A=await phone('A');ok('offline module loaded',await A.evaluate(()=>!!window.FQOFF));
 await add(A,'A1');await sync(A);
 const B=await phone('B');await sync(B);ok('new phone gets the account copy (A1)',(await list(B))==='A1');
 // A offline: 2 new + 1 edit
 await A.evaluate(()=>{Object.defineProperty(navigator,'onLine',{get:()=>false,configurable:true});dispatchEvent(new Event('offline'))});
 await add(A,'A2');await add(A,'A3');await A.evaluate(()=>{S.tasks.find(t=>t.t==='A1').t='A1 edited';save()});await A.waitForTimeout(1800);
 const pn=await A.evaluate(()=>FQOFF.pendingN());ok('3 waiting to sync ('+pn+')',pn===3);
 /* 8 Dec: no count any more; offline it calmly says the changes are saved on this phone */
 ok('offline: chip says Saved on this phone',/Saved on this phone|محفوظ على هذا الهاتف/.test(await A.evaluate(()=>(document.querySelector('#s-todo .fqo-chip.on')||{}).textContent||'')));await A.screenshot({path:path.join(OUT,'1_waiting.png')});
 ok('nothing sent while offline',!(ROW.v6.state.tasks||[]).some(t=>t.t==='A2'));
 await A.reload();await A.waitForTimeout(1500);ok('offline changes survive a restart',(await list(A))==='A1 edited,A2,A3');
 await add(B,'B1');await sync(B);
 await A.evaluate(()=>{Object.defineProperty(navigator,'onLine',{get:()=>true,configurable:true})});await sync(A);await A.waitForTimeout(600);
 ok('back online: both phones\' changes kept '+await list(A),(await list(A))==='A1 edited,A2,A3,B1');
 ok('count back to 0',await A.evaluate(()=>FQOFF.pendingN())===0);
 await sync(B);ok('other phone gets everything',(await list(B))==='A1 edited,A2,A3,B1');
 await B.evaluate(()=>{S.tasks=S.tasks.filter(t=>t.t!=='A2');save()});await sync(B);await sync(A);ok('a delete does not come back',(await list(A))==='A1 edited,A3,B1');
 // update card + downloads page
 await A.evaluate(()=>{go('home');FQOFF.updReady=true});await A.waitForTimeout(300);ok('New version card',await A.isVisible('.fqo-upd .go'));await A.screenshot({path:path.join(OUT,'2_update.png')});
 await A.click('.fqo-upd .x');ok('card closes',!(await A.isVisible('.fqo-upd')));
 await A.evaluate(()=>go('more'));await A.waitForTimeout(400);ok('Offline & downloads row in More',await A.isVisible('#mOff'));
 await A.click('#mOff');await A.waitForTimeout(1200);ok('downloads page lists Essentials and Hisn',await A.isVisible('.fqo-row[data-pk="hisn"] .act'));await A.screenshot({path:path.join(OUT,'3_downloads.png')});
 const ov=await A.evaluate(()=>[...document.querySelectorAll('#sh *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&e.offsetParent&&(r.right>innerWidth+1||r.left<-1)}).map(e=>e.tagName+'.'+e.className).slice(0,5));
 ok('nothing cut off on the downloads page '+JSON.stringify(ov),!ov.length);
 ok('no page errors '+JSON.stringify(errs),!errs.length);await b.close();process.exit(fails?1:0)})();
