// Tap test: salah reminders keep working (7 Dec 2026). A phone that already allowed reminders re-links itself when the app
// opens, even if the synced data lost the "reminders on" flag, and writes 30 days of reminders. Run: ENGINE=webkit BASE=/ node push.js out
const pw=require('playwright');const fs=require('fs'),path=require('path');
const ROOT=process.env.ROOT||path.resolve(__dirname,'../..'),BASE=process.env.BASE||'/';const MT={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.otf':'font/otf'};
const OUT=process.argv[2]||'qa-push';fs.mkdirSync(OUT,{recursive:true});let fails=0;const ok=(n,v)=>{console.log((v?'PASS ':'FAIL ')+n);if(!v)fails++};
(async()=>{const b=await pw[process.env.ENGINE||'chromium'].launch();const errs=[];
 async function phone(hasSub,pre){const c=await b.newContext({...pw.devices['iPhone 13'],deviceScaleFactor:1});const OPS=[];
  await c.route('**/*',r=>{const u0=new URL(r.request().url());if(u0.host!=='fq.test')return r.abort();let u=u0.pathname;if(u.endsWith('/'))u+='index.html';const f=path.join(ROOT,decodeURIComponent(u));
   if(fs.existsSync(f))r.fulfill({body:fs.readFileSync(f),contentType:MT[path.extname(f)]||'application/octet-stream'});else r.fulfill({status:404,body:''})});
  await c.exposeFunction('__op',(o)=>{OPS.push(JSON.parse(o));return 1});
  await c.addInitScript(([hasSub,pre])=>{
   for(const k in pre)localStorage.setItem(k,pre[k]);
   Object.defineProperty(navigator,'standalone',{get:()=>true});
   window.Notification=function(){};Notification.permission='granted';Notification.requestPermission=async()=>'granted';
   window.PushManager=function(){};
   const sub={endpoint:'https://web.push.apple.com/TEST',toJSON(){return{endpoint:this.endpoint,keys:{p256dh:'P',auth:'A'}}}};
   const reg={pushManager:{getSubscription:async()=>hasSub?sub:null,subscribe:async()=>sub},showNotification(){}};
   Object.defineProperty(navigator,'serviceWorker',{get:()=>({register:async()=>reg,ready:Promise.resolve(reg),addEventListener(){},controller:null,getRegistration:async()=>reg})});
   const mk=t=>{const q={t,op:'select',v:null,f:[],select(){return q},eq(k,v){q.f.push([k,v]);return q},maybeSingle(){return Promise.resolve({data:null,error:null})},order(){return q},limit(){return q},
     update(v){q.op='update';q.v=v;return q},upsert(v){q.op='upsert';q.v=v;return q},delete(){q.op='delete';return q},insert(v){q.op='insert';q.v=v;return q},
     then(ok,no){if(q.op!=='select')__op(JSON.stringify({t:q.t,op:q.op,v:q.v,f:q.f}));return Promise.resolve({data:q.op==='select'?[]:[{user_id:'u1'}],error:null}).then(ok,no)}};return q};
   const fake={user:()=>({id:'u1',email:'test@fq.test'}),sb:async()=>({from:t=>mk(t)}),on(){},mount(){},signOut(){},down:()=>false};
   Object.defineProperty(window,'FQA',{get:()=>fake,set:()=>{},configurable:false})},[hasSub,pre]);
  const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.goto('https://fq.test'+BASE+'?nosync=1#home');await p.waitForTimeout(1200);
  await p.evaluate(()=>{S.loc={lat:37.269,lng:-121.821,meth:'isna',hanafi:false,name:'',cc:''};delete S.pushOn;save()});
  await p.waitForTimeout(6500);return {p,OPS}}
 // 1. synced data lost "reminders on", but this phone still allows them: heals by itself
 let {p,OPS}=await phone(true,{});
 ok('reminders show as on for this phone',await p.evaluate(()=>pushState())==='on');
 ok('phone re-linked to the account (with language)',OPS.some(o=>o.t==='push_subs'&&o.op==='upsert'&&o.v.endpoint.includes('TEST')&&o.v.lang));
 const ins=OPS.filter(o=>o.t==='push_queue'&&o.op==='insert').flatMap(o=>o.v);
 ok('reminders written ('+ins.length+')',ins.length>200);
 const days=ins.length?(Date.parse(ins[ins.length-1].at)-Date.now())/864e5:0;ok('list reaches about 30 days ahead ('+days.toFixed(1)+')',days>28);
 ok('salah reminders included',ins.some(x=>x.tag==='sal-maghrib')&&ins.some(x=>x.tag==='sal-fajr'));
 ok('server told until when the list reaches',OPS.some(o=>o.t==='push_subs'&&o.op==='update'&&o.v.plan_until));
 ok('old list cleared before writing (no doubles)',OPS.findIndex(o=>o.t==='push_queue'&&o.op==='delete')<OPS.findIndex(o=>o.t==='push_queue'&&o.op==='insert'));
 ok('flag kept on this phone only',await p.evaluate(()=>localStorage.getItem('fq5.pushDev'))==='1');
 await p.evaluate(()=>go('notif'));await p.waitForTimeout(500);await p.screenshot({path:path.join(OUT,'1_on.png')});
 ok('Reminders page says on',await p.isVisible('#npC .npc.on'));
 // 2. a phone that never allowed reminders is left alone
 ({p,OPS}=await phone(false,{}));
 ok('no subscription: nothing written',!OPS.some(o=>o.t==='push_queue'||o.t==='push_subs'));
 ok('shows Turn on',await p.evaluate(()=>pushState())==='off');
 ok('no page errors '+JSON.stringify(errs),!errs.length);await b.close();process.exit(fails?1:0)})();
