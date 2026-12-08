/* Fastaqim on Google Firebase (free Spark plan), Dec 2026.
   Firebase keeps accounts and saved data so the site keeps working for years with nobody touching it.
   The site's code talks to the database in one style everywhere; this file answers in that same style from Firebase,
   so no page had to change. Supabase stays on as a copy (backup), and still sends phone reminders and runs family PIN sign-in
   until those move too. Tables not listed in TB go to Supabase exactly as before.
   Loaded by fq-auth.js; exposes window.FQFB. */
(function(){
const CFG={apiKey:'AIzaSyBbi1U99pBHCa2NRrsB1_v65nWksUqKNIo',authDomain:'planner-site-a6f0d.firebaseapp.com',projectId:'planner-site-a6f0d',
  messagingSenderId:'118789210584',appId:'1:118789210584:web:475f9f8a40deb19c75f2ad'};
const OWNER='0b7f3775409a9340fe731c3a02d19cc372f9ca799ba3382c4a06247f80f8f7dd';
let F=null,APP=null,AUTH=null,DB=null,ready=null;
const UK='fq.fbUser';
function saved(){try{const v=JSON.parse(localStorage.getItem(UK));return v&&v.id?v:null}catch(e){return null}}
function remember(u){try{u?localStorage.setItem(UK,JSON.stringify(u)):localStorage.removeItem(UK)}catch(e){}}
const shape=u=>u?{id:u.uid,email:u.email||'',email_verified:!!u.emailVerified,fb:true}:null;
let ME=saved();const subs=[];
function init(load){if(ready)return ready;
  ready=(async()=>{if(!window.FBSDK)await load('vendor/firebase-12.19.0.js');F=window.FBSDK;
    APP=F.initializeApp(CFG);
    AUTH=F.initializeAuth(APP,{persistence:[F.indexedDBLocalPersistence,F.browserLocalPersistence]});
    try{DB=F.initializeFirestore(APP,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})})}
    catch(e){DB=F.initializeFirestore(APP,{localCache:F.memoryLocalCache()})}
    /* test switch for Claude's checks only (local emulator); never set on real phones */
    try{if(localStorage.getItem('fq.fbEmu')){F.connectAuthEmulator(AUTH,'http://127.0.0.1:9099',{disableWarnings:true});F.connectFirestoreEmulator(DB,'127.0.0.1',8080)}}catch(e){}
    await new Promise(ok=>{let first=true;F.onAuthStateChanged(AUTH,u=>{const n=shape(u);const ch=(n&&n.id)!==(ME&&ME.id);
      /* offline start: the saved sign-in stays until Firebase says otherwise */
      if(n||AUTH.currentUser===null){ME=n;remember(n)}
      if(first){first=false;ok()}else if(ch)subs.forEach(f=>{try{f(ME)}catch(e){}})})});
    return true})();
  return ready}

/* ---------- helpers ---------- */
const OFF={on:false};let markDown=()=>{};
function slow(p,ms){let t;return Promise.race([p,new Promise((_,no)=>{t=setTimeout(()=>{markDown(true);no(new TypeError('Failed to fetch (no answer)'))},ms||15000)})]).finally(()=>clearTimeout(t))}
const ok=v=>{markDown(false);return v};
const errOf=e=>({data:null,error:{message:String(e&&e.message||e),code:e&&e.code||''},count:null,status:e instanceof TypeError?0:400});
const numId=()=>Date.now()*1000+Math.floor(Math.random()*1000);
const now=()=>new Date().toISOString();
async function sha(s){const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('')}
function clean(o){if(Array.isArray(o))return o.map(clean);if(o&&typeof o==='object'&&!(o instanceof Date)){const r={};for(const k in o)if(o[k]!==undefined)r[k]=clean(o[k]);return r}return o}

/* table -> Firebase collection. key: column that names the document; num: auto number id; who: column filled with the signed-in id;
   json: columns kept as text (any shape of saved data fits) */
const TB={
  fastaqim_state:{c:'users',key:'user_id',json:['state','v6'],backup:'state'},
  fastaqim_feedback:{c:'feedback',key:'id',num:1,who:'user_id',stamp:'created_at',def:{seen:false,status:'new',hidden_by_sender:false,from_admin:false},backup:'feedback'},
  fastaqim_changelog:{c:'changelog',key:'id',num:1,stamp:'created_at'},
  fastaqim_blocklist:{c:'blocklist',key:'word'},
  fastaqim_decisions:{c:'decisions',key:'id',stamp:'at'},
  fastaqim_team_chat:{c:'teamchat',key:'id',num:1,who:'author',stamp:'created_at',def:{kind:'msg',pinned:false}},
  fastaqim_team_reads:{c:'teamreads',key:'user_id',who:'user_id',stamp:'at',def:{last_read_id:0}},
  fastaqim_team_signal:{c:'teamsignal',key:'id',num:1,who:'sender',stamp:'created_at',json:['data']},
  view_requests:{c:'viewreq',key:'user_id',def:{status:'pending',guardian:false}}
};
/* the rules check these names; the site's columns are kept too */
const RULEF={fastaqim_feedback:{user_id:'uid'}};
function enc(sp,t,row){const r=Object.assign({},row);(sp.json||[]).forEach(k=>{if(k in r&&r[k]!==null&&typeof r[k]!=='string')r[k]=JSON.stringify(r[k])});
  const rf=RULEF[t];if(rf)for(const k in rf)if(k in r)r[rf[k]]=r[k];
  if(t==='fastaqim_state'&&ME){r.email=ME.email||'';r.updated_at=now()}
  return clean(r)}
function dec(sp,t,id,d){const r=Object.assign({},d);(sp.json||[]).forEach(k=>{if(typeof r[k]==='string'){try{r[k]=JSON.parse(r[k])}catch(e){}}});
  r[sp.key]=sp.num?Number(id):id;const rf=RULEF[t];if(rf)for(const k in rf)delete r[rf[k]];if(t==='fastaqim_state'){delete r.email}return r}
const cmp=(a,op,b)=>{switch(op){case 'eq':return a==b||(a!=null&&b!=null&&String(a)===String(b));case 'neq':return !(a==b||(a!=null&&b!=null&&String(a)===String(b)));
  case 'gt':return a>b;case 'gte':return a>=b;case 'lt':return a<b;case 'lte':return a<=b;case 'in':return (b||[]).some(x=>String(x)===String(a));case 'is':return b===null?a==null:a===b}return true};
const FOP={eq:'==',neq:'!=',gt:'>',gte:'>=',lt:'<',lte:'<='};

class Q{constructor(t,sp,api){this.t=t;this.sp=sp;this.api=api;this.op='select';this.f=[];this.o=[];this.lim=null;this.one=0;this.ret=false;this.opt={}}
  select(c,opt){if(this.op==='select')this.opt=opt||{};else this.ret=true;return this}
  insert(v){this.op='insert';this.v=v;return this} upsert(v,o){this.op='upsert';this.v=v;this.uo=o||{};return this}
  update(v){this.op='update';this.v=v;return this} delete(){this.op='delete';return this}
  eq(k,v){this.f.push([k,'eq',v]);return this} neq(k,v){this.f.push([k,'neq',v]);return this}
  gt(k,v){this.f.push([k,'gt',v]);return this} gte(k,v){this.f.push([k,'gte',v]);return this}
  lt(k,v){this.f.push([k,'lt',v]);return this} lte(k,v){this.f.push([k,'lte',v]);return this}
  in(k,v){this.f.push([k,'in',v]);return this} is(k,v){this.f.push([k,'is',v]);return this}
  order(k,o){this.o.push([k,!(o&&o.ascending===false)]);return this} limit(n){this.lim=n;return this} range(a,b){this.skip=a;this.lim=b-a+1;return this}
  maybeSingle(){this.one=1;return this} single(){this.one=2;return this}
  then(a,b){return this.run().then(a,b)} catch(b){return this.run().catch(b)}
  async rows(){const sp=this.sp,col=F.collection(DB,sp.c);let docs;
    const kf=this.f.find(x=>x[0]===sp.key&&x[1]==='eq');
    if(kf){const s=await slow(F.getDoc(F.doc(DB,sp.c,String(kf[2]))));docs=s.exists()?[s]:[]}
    else{const w=this.f.find(x=>FOP[x[1]]&&x[2]!==undefined&&x[2]!==null&&!(sp.num&&x[0]===sp.key&&x[1]!=='eq')&&!(x[1]==='neq'));const parts=[];
      if(w)parts.push(F.where(RULEF[this.t]&&RULEF[this.t][w[0]]||w[0],FOP[w[1]],w[2]));
      /* one order + limit can be asked of the server only when nothing else filters */
      const srvOrd=!w&&this.o.length===1&&!this.f.length&&this.o[0][0]!==sp.key;
      if(srvOrd){parts.push(F.orderBy(this.o[0][0],this.o[0][1]?'asc':'desc'));if(this.lim&&!this.skip)parts.push(F.limit(this.lim))}
      if(this.t==='fastaqim_feedback'&&ME&&!(await this.api.isTeam()))parts.unshift(F.where('uid','==',ME.id));
      const s=await slow(F.getDocs(parts.length?F.query(col,...parts):col));docs=s.docs}
    let r=docs.map(d=>dec(sp,this.t,d.id,d.data()));
    r=r.filter(x=>this.f.every(([k,op,v])=>cmp(x[k],op,v)));
    if(this.o.length)r.sort((a,b)=>{for(const [k,asc] of this.o){const x=a[k],y=b[k];if(x==y)continue;const c=(x==null?-1:y==null?1:x<y?-1:1);return asc?c:-c}return 0});
    if(this.skip)r=r.slice(this.skip);if(this.lim!=null)r=r.slice(0,this.lim);return r}
  prep(row){const sp=this.sp,r=Object.assign({},sp.def||{},row);
    if(sp.who&&ME&&(r[sp.who]==null))r[sp.who]=ME.id;if(sp.stamp&&r[sp.stamp]==null)r[sp.stamp]=now();
    if(r[sp.key]==null)r[sp.key]=sp.num?numId():(crypto.randomUUID?crypto.randomUUID():String(numId()));return r}
  async run(){try{await this.api.ready();const sp=this.sp;
      if(this.op==='select'){const r=await this.rows();ok();
        if(this.opt.head)return {data:null,count:r.length,error:null,status:200};
        if(this.one)return r.length||this.one===1?{data:r[0]||null,error:null,status:200}:{data:null,error:{message:'not found',code:'PGRST116'},status:406};
        return {data:r,count:this.opt.count?r.length:null,error:null,status:200}}
      if(this.op==='insert'||this.op==='upsert'){const many=Array.isArray(this.v),list=(many?this.v:[this.v]).map(x=>this.prep(x)),out=[];
        for(const r of list){const ref=F.doc(DB,sp.c,String(r[sp.key]));
          if(this.op==='insert'&&!sp.num){const s=await slow(F.getDoc(ref));if(s.exists()){return {data:null,error:{message:'duplicate key value',code:'23505'},status:409}}}
          await slow(F.setDoc(ref,enc(sp,this.t,r),{merge:this.op==='upsert'}));out.push(r)}
        ok();this.api.mirror(this.t,this.op,list,this.f);
        return {data:this.ret?(this.one?out[0]||null:out):null,error:null,status:201}}
      const hit=await this.rows();const out=[];
      for(const r of hit){const ref=F.doc(DB,sp.c,String(r[sp.key]));
        if(this.op==='update'){await slow(F.setDoc(ref,enc(sp,this.t,this.v),{merge:true}));out.push(Object.assign(r,this.v))}
        else{await slow(F.deleteDoc(ref));out.push(r)}}
      ok();if(this.op==='update')this.api.mirror(this.t,'update',[this.v],this.f);
      return {data:this.ret?(this.one?out[0]||null:out):null,error:null,status:200}}
    catch(e){return errOf(e)}}}

/* site_helpers lives in config/team as a list of emails */
class Helpers extends Q{async run(){try{await this.api.ready();const ref=F.doc(DB,'config','team');const s=await slow(F.getDoc(ref));
    const d=s.exists()?s.data():{admins:[],helpers:[],at:{}};d.helpers=d.helpers||[];d.at=d.at||{};
    if(this.op==='select'){ok();let r=d.helpers.map(e=>({email:e,added_at:d.at[e]||null}));r=r.filter(x=>this.f.every(([k,op,v])=>cmp(x[k],op,v)));r.sort((a,b)=>String(a.added_at).localeCompare(String(b.added_at)));return {data:r,error:null}}
    if(this.op==='insert'||this.op==='upsert'){(Array.isArray(this.v)?this.v:[this.v]).forEach(x=>{const e=String(x.email||'').trim().toLowerCase();if(e&&!d.helpers.includes(e)){d.helpers.push(e);d.at[e]=now()}})}
    if(this.op==='delete'){d.helpers=d.helpers.filter(e=>!this.f.every(([k,op,v])=>cmp(k==='email'?e:null,op,v)))}
    await slow(F.setDoc(ref,clean({admins:d.admins||[],helpers:d.helpers,at:d.at})));ok();return {data:null,error:null}}catch(e){return errOf(e)}}}

/* receipts: pictures kept in the person's own private folder in the database (squeezed small on the phone first) */
const b64=blob=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(blob)});
function storage(api){return {from:()=>({
  async upload(path,blob){try{await api.ready();const name=path.split('/').pop(),ref=F.doc(DB,'users',ME.id,'receipts',name);
    const s=await slow(F.getDoc(ref));if(s.exists())return {data:null,error:{message:'The resource already exists'}};
    const img=await b64(blob);if(img.length>1000000)return {data:null,error:{message:'Picture too big'}};
    await slow(F.setDoc(ref,{img,created_at:now()}));ok();return {data:{path},error:null}}catch(e){return errOf(e)}},
  async download(path){try{await api.ready();const s=await slow(F.getDoc(F.doc(DB,'users',ME.id,'receipts',path.split('/').pop())));
    if(!s.exists())return {data:null,error:{message:'not found'}};const r=await fetch(s.data().img);ok();return {data:await r.blob(),error:null}}catch(e){return errOf(e)}},
  async list(){try{await api.ready();const s=await slow(F.getDocs(F.collection(DB,'users',ME.id,'receipts')));ok();
    const r=s.docs.map(d=>({name:d.id,created_at:d.data().created_at}));r.sort((a,b)=>b.name.localeCompare(a.name));return {data:r,error:null}}catch(e){return errOf(e)}}})}}

/* live call signals (replaces the Supabase live channel) */
function channel(api){const ons=[];let un=null;const ch={on(ev,filt,cb){ons.push({filt,cb});return ch},
  subscribe(){api.ready().then(()=>{const since=new Date(Date.now()-60000).toISOString();let first=true;
    un=F.onSnapshot(F.query(F.collection(DB,'teamsignal'),F.where('created_at','>',since)),s=>{
      s.docChanges().forEach(c=>{if(c.type!=='added'||first)return;const row=dec(TB.fastaqim_team_signal,'fastaqim_team_signal',c.doc.id,c.doc.data());
        ons.forEach(o=>{if(!o.filt||!o.filt.table||o.filt.table==='fastaqim_team_signal')try{o.cb({new:row,eventType:'INSERT'})}catch(e){}})});first=false},()=>{});
    /* tidy: signals older than a day are not needed */
    F.getDocs(F.query(F.collection(DB,'teamsignal'),F.where('created_at','<',new Date(Date.now()-864e5).toISOString()))).then(s=>s.docs.forEach(d=>F.deleteDoc(d.ref).catch(()=>{}))).catch(()=>{})}).catch(()=>{});return ch},
  unsubscribe(){try{un&&un()}catch(e){}return Promise.resolve('ok')}};return ch}

/* the site's server functions, answered from Firebase */
function makeApi(real){
  let teamDoc=null,teamAt=0;
  const api={ready:async()=>{await ready;if(!ME)throw new Error('not signed in')},
    async team(){if(teamDoc&&Date.now()-teamAt<60000)return teamDoc;try{const s=await slow(F.getDoc(F.doc(DB,'config','team')),8000);teamDoc=s.exists()?s.data():{};teamAt=Date.now()}catch(e){teamDoc=teamDoc||{}}return teamDoc},
    async isOwner(){if(!ME||!ME.email_verified||!ME.email)return false;return (await sha(ME.email.toLowerCase()))===OWNER},
    async isAdmin(){if(await api.isOwner())return true;if(!ME||!ME.email_verified)return false;const t=await api.team();return (t.admins||[]).includes((ME.email||'').toLowerCase())},
    async isTeam(){if(await api.isAdmin())return true;if(!ME||!ME.email_verified)return false;const t=await api.team();return (t.helpers||[]).includes((ME.email||'').toLowerCase())},
    mirror:()=>{}};
  const RPC={
    async is_admin(){return api.isAdmin()},
    async is_team(){const t=await api.isTeam();if(t)api.nameMe().catch(()=>{});return t},
    async team_members(){if(!(await api.isTeam()))throw new Error('not allowed');api.nameMe().catch(()=>{});
      const s=await slow(F.getDocs(F.collection(DB,'teamnames')));return s.docs.map(d=>({user_id:d.id,role:d.data().role||'admin',name:d.data().name||''}))},
    async admin_users(){if(!(await api.isAdmin()))throw new Error('not allowed');
      const [u,v]=await Promise.all([slow(F.getDocs(F.collection(DB,'users'))),slow(F.getDocs(F.collection(DB,'viewreq')))]);const vr={};v.docs.forEach(d=>vr[d.id]=d.data());
      /* accounts their owners deleted more than 30 days ago are removed for good here (the free plan has no timed jobs) */
      const gone=new Set();for(const d of u.docs){let st={};try{st=JSON.parse(d.data().state||'{}')||{}}catch(e){}
        if(st.deletedAt&&Date.now()-Number(st.deletedAt)>30*864e5){try{const rc=await F.getDocs(F.collection(DB,'users',d.id,'receipts'));for(const x of rc.docs)await F.deleteDoc(x.ref);await F.deleteDoc(d.ref);gone.add(d.id)}catch(e){}}}
      return u.docs.filter(d=>!gone.has(d.id)).map(d=>{const x=d.data();let st={};try{st=JSON.parse(x.state||'{}')||{}}catch(e){}const r=vr[d.id]||{};
        return {id:d.id,email:x.email||'',name:st.name||null,avatar:st.avatar||null,created_at:x.created_at||x.updated_at||null,updated_at:x.updated_at||null,status:r.status||null,guardian:!!r.guardian}})
        .sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)))}
  };
  api.nameMe=async()=>{if(!ME)return;let name='';try{const s=await F.getDoc(F.doc(DB,'users',ME.id));const st=s.exists()?JSON.parse(s.data().state||'{}'):{};name=st&&st.name||''}catch(e){}
    if(!name)name=(ME.email||'').split('@')[0];await F.setDoc(F.doc(DB,'teamnames',ME.id),{name,role:(await api.isOwner())||((await api.team()).admins||[]).includes((ME.email||'').toLowerCase())?'owner':'admin',email:(ME.email||'').toLowerCase()},{merge:true})};
  api.rpc=async(n,a)=>{if(RPC[n]){try{await api.ready();const d=await RPC[n](a||{});ok();return {data:d,error:null}}catch(e){return errOf(e)}}
    return real.rpc(n,a)};
  return api}

window.FQFB={init,user:()=>ME,on:f=>subs.push(f),setDown:f=>{markDown=f},TB,Q,Helpers,storage,channel,makeApi,sha,
  F:()=>F,auth:()=>AUTH,db:()=>DB,remember,shape,set:u=>{ME=u;remember(u)}};
})();
