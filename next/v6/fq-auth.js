/* Fastaqim sign-in, shared by the v6 preview and the compare view.
   Same Supabase project and the same saved session as the full app, so signing in once on this site covers all pages.
   Google uses Google's own button (shows alfirdows.github.io); email + password is the backup. */
(function(){
const SUPA={url:'https://xnxqibdjjrgjqpszvdbe.supabase.co',key:'sb_publishable_FEdG6lWjiGjEhwXEpUw77Q_YxFohEId'};
const GCID='877677669475-c5q3mmae9mekj60oj6igittia1gohjeu.apps.googleusercontent.com';
const REMST={getItem:k=>{try{return localStorage.getItem(k)??sessionStorage.getItem(k)}catch(e){return null}},
  setItem:(k,v)=>{try{const rem=localStorage.getItem('fastaqim.rem')!=='0';(rem?localStorage:sessionStorage).setItem(k,v);(rem?sessionStorage:localStorage).removeItem(k)}catch(e){}},
  removeItem:k=>{try{localStorage.removeItem(k);sessionStorage.removeItem(k)}catch(e){}}};
const load=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
let SB=null,USER=null;const subs=[];
/* Works even when the free account server is asleep or unreachable (2 Dec 2026):
   - the sign-in library is kept inside the site (vendor/), pinned to one tested version, so it never changes by itself;
   - a server that does not answer, or answers "paused" (540/544) or any 5xx, is treated like "no internet":
     the saved sign-in is kept (never signed out), everything keeps working from this phone, and saving resumes by itself;
   - a request that hangs is stopped after 15 s, so nothing waits forever. */
const DOWN={on:false,at:0};
function mark(d){if(DOWN.on===d)return;DOWN.on=d;DOWN.at=Date.now();try{dispatchEvent(new CustomEvent('fq-server',{detail:{down:d}}))}catch(e){}}
function sbFetch(u,o){const url=String(u&&u.url||u);o=Object.assign({},o||{});let t=0;
  if(!o.signal&&!/\/(storage|functions)\/v1\//.test(url)&&typeof AbortController==='function'){const ac=new AbortController();o.signal=ac.signal;t=setTimeout(()=>ac.abort(),15000)}
  return fetch(u,o).then(r=>{clearTimeout(t);if(r.status>=500){mark(true);throw new TypeError('Account server unreachable ('+r.status+')')}mark(false);return r},
    e=>{clearTimeout(t);if(navigator.onLine!==false)mark(true);throw e})}
/* Firebase (Dec 2026): the main home for accounts and data. Supabase = copy + reminders + family PIN sign-in for now. */
const loadFB=()=>new Promise((ok,no)=>{if(window.FQFB)return ok();load('fq-fb.js'+(window.FQ_FBV||'')).then(ok,no)});
let FBR=null;function fb(){if(!FBR)FBR=loadFB().then(()=>{FQFB.setDown(mark);FQFB.on(()=>fire());return FQFB.init(load)}).then(()=>FQFB);return FBR}
const fbUser=()=>window.FQFB?FQFB.user():(()=>{try{const v=JSON.parse(localStorage.getItem('fq.fbUser'));return v&&v.id?v:null}catch(e){return null}})();
function fire(){subs.forEach(f=>{try{f(cur())}catch(e){}})}
function cur(){return fbUser()||USER}
const SKEY='sb-'+SUPA.url.split('//')[1].split('.')[0]+'-auth-token';
function savedUser(){try{const v=JSON.parse(REMST.getItem(SKEY));return v&&v.user&&v.refresh_token?v.user:null}catch(e){return null}}
async function sbReal(){if(SB)return SB;
  if(!window.supabase){try{await load('vendor/supabase-2.120.0.js')}catch(e){await load('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js')}}
  SB=window.supabase.createClient(SUPA.url,SUPA.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storage:REMST},global:{fetch:sbFetch}});
  /* signed in at once from the saved sign-in (no waiting on the server); if the server is asleep and the short-lived key
     expired, this phone stays signed in and the key refreshes by itself once the server answers */
  USER=savedUser();
  try{const {data}=await SB.auth.getSession();USER=data&&data.session?data.session.user:savedUser()}catch(e){USER=savedUser()}
  SB.auth.onAuthStateChange((ev,ses)=>{const u=ses?ses.user:(ev==='SIGNED_OUT'?null:USER);const changed=(u&&u.id)!==(USER&&USER.id);USER=u;if(changed&&!fbUser())fire()});
  return SB}
async function nonce(){const a=new Uint8Array(16);crypto.getRandomValues(a);const raw=[...a].map(b=>b.toString(16).padStart(2,'0')).join('');
  const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw));return{raw,hashed:[...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('')}}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* t: {key:text} labels in the page's language */
async function mount(box,t,done){t=Object.assign({google:'Continue with Google',or:'or with email',email:'Email',pw:'Password',in:'Sign in',up:'Create account',forgot:'Forgot password?',
  wrong:'Email or password is wrong.',inUse:'This email already has an account. Tap Sign in.',weak:'Use at least 6 characters.',net:'Could not connect. Check your internet.',check:'Check your email to finish.',typeEmail:'Type your email first.',busy:'One moment…',noG:'Google sign-in could not load. Use email, or check your internet.'},t||{});
  box.innerHTML=`<div class="fqa"><div class="fqa-g"></div><p class="fqa-or"><span>${esc(t.or)}</span></p>
  <label class="fqa-l">${esc(t.email)}<input type="email" autocomplete="email" inputmode="email" class="fqa-e"></label>
  <label class="fqa-l">${esc(t.pw)}<input type="password" autocomplete="current-password" class="fqa-p"></label>
  <div class="fqa-b"><button type="button" class="fqa-in">${esc(t.in)}</button><button type="button" class="fqa-up">${esc(t.up)}</button></div>
  <button type="button" class="fqa-f">${esc(t.forgot)}</button><p class="fqa-m" aria-live="polite"></p></div>`;
  const q=s=>box.querySelector(s),say=m=>{q('.fqa-m').textContent=m||''};
  const c=await sbReal();const fin=()=>{if(done)done(cur())};
  const creds=()=>{const email=q('.fqa-e').value.trim(),password=q('.fqa-p').value;if(!email||!password){say(t.typeEmail);return null}return{email,password}};
  const fbErr=e=>{const c=String(e&&e.code||'');return /invalid-credential|wrong-password|user-not-found|invalid-email/.test(c)?t.wrong:/email-already-in-use/.test(c)?t.inUse:/weak-password/.test(c)?t.weak:/network/.test(c)?t.net:(e&&e.message||t.net)};
  /* 27 Dec: reminders, family circles and family profiles still live on Supabase and need a Supabase session. Every email account gets the same account there, quietly (sign in; if it does not exist yet, create it). */
  const sbMirror=async(c,cr)=>{try{let x=await c.auth.signInWithPassword(cr);if(!(x&&x.data&&x.data.user)){x=await c.auth.signUp(cr)}if(x&&x.data&&x.data.user){USER=x.data.user;fire()}}catch(e){}};
  const fbIn=async u=>{FQFB.set(FQFB.shape(u));SH=null;USER=USER||null;fire();fin()};
  /* email: Firebase is the account; Supabase signs in quietly too when that account exists there (reminders, family) */
  q('.fqa-in').onclick=async()=>{const cr=creds();if(!cr)return;say(t.busy);let F;try{F=(await fb()).F()}catch(e){say(t.net);return}
    try{const r=await F.signInWithEmailAndPassword(FQFB.auth(),cr.email,cr.password);sbMirror(c,cr);say('');fbIn(r.user)}
    catch(e){/* an older account that only exists on Supabase: sign in there, then make the same account on Firebase */
      const o=await c.auth.signInWithPassword(cr).catch(()=>null);if(o&&o.data&&o.data.user){USER=o.data.user;
        try{const r=await F.createUserWithEmailAndPassword(FQFB.auth(),cr.email,cr.password);say('');fbIn(r.user);return}catch(e2){say('');fire();fin();return}}
      say(fbErr(e))}};
  q('.fqa-up').onclick=async()=>{const cr=creds();if(!cr)return;say(t.busy);let F;try{F=(await fb()).F()}catch(e){say(t.net);return}
    try{const r=await F.createUserWithEmailAndPassword(FQFB.auth(),cr.email,cr.password);F.sendEmailVerification(r.user).catch(()=>{});sbMirror(c,cr);say('');fbIn(r.user)}catch(e){say(fbErr(e))}};
  q('.fqa-f').onclick=async()=>{const email=q('.fqa-e').value.trim();if(!email){say(t.typeEmail);return}say(t.busy);
    try{const F=(await fb()).F();await F.sendPasswordResetEmail(FQFB.auth(),email);say(t.check)}catch(e){say(/user-not-found/.test(e&&e.code)?t.check:fbErr(e))}};
  try{if(!(window.google&&google.accounts&&google.accounts.id))await load('https://accounts.google.com/gsi/client');const n=await nonce();
    google.accounts.id.initialize({client_id:GCID,nonce:n.hashed,ux_mode:'popup',itp_support:true,context:'signin',callback:async r=>{say(t.busy);
      const sp=c.auth.signInWithIdToken({provider:'google',token:r.credential,nonce:n.raw}).then(x=>{if(x&&x.data&&x.data.user)USER=x.data.user;return x},e=>({error:e}));
      const fp=fb().then(m=>{const F=m.F();return F.signInWithCredential(FQFB.auth(),new F.OAuthProvider('google.com').credential({idToken:r.credential,rawNonce:n.raw}))});
      let fu=null;try{fu=(await fp).user}catch(e){}const sr=await sp;
      if(fu){say('');fbIn(fu);return}
      if(sr&&sr.data&&sr.data.user){say('');fire();fin();return} /* Firebase not reachable: works as before */
      say((sr&&sr.error&&sr.error.message)||t.net)}});
    const g=q('.fqa-g');google.accounts.id.renderButton(g,{type:'standard',theme:'outline',size:'large',text:'continue_with',shape:'pill',logo_alignment:'center',width:Math.min(360,Math.max(220,(g.offsetWidth||300))),locale:document.documentElement.lang||'en'})}
  catch(e){q('.fqa-g').innerHTML=`<p class="fqa-m">${esc(t.noG)}</p>`}}
async function signOut(){const c=await sbReal();let r=null;try{r=await c.auth.signOut()}catch(e){r={error:e}}if(r&&r.error)try{await c.auth.signOut({scope:'local'})}catch(e){}
  try{const m=await fb();await m.F().signOut(m.auth())}catch(e){}try{window.FQFB&&FQFB.set(null);localStorage.removeItem('fq.fbUser')}catch(e){}SH=null;USER=null;fire()}
/* the client the site uses: Firebase for the tables it keeps, Supabase (with the person's Supabase id) for the rest */
let SH=null,API=null;
function sbId(){return USER&&!USER.fb?USER.id:null}
function swapIn(v){const f=fbUser(),s=sbId();if(!f||!s||f.id===s)return v;
  if(v===f.id)return s;if(Array.isArray(v))return v.map(swapIn);if(v&&typeof v==='object'&&v.constructor===Object){const r={};for(const k in v)r[k]=swapIn(v[k]);return r}return v}
function swapOut(v){const f=fbUser(),s=sbId();if(!f||!s||f.id===s)return v;
  if(v===s)return f.id;if(Array.isArray(v))return v.map(swapOut);if(v&&typeof v==='object'&&v.constructor===Object){const r={};for(const k in v)r[k]=swapOut(v[k]);return r}return v}
function wrapB(b){return new Proxy(b,{get(t,p){const v=t[p];
  if(p==='then')return (a,c)=>t.then(r=>a?a(r&&r.data!==undefined?Object.assign({},r,{data:swapOut(r.data)}):r):r,c);
  if(typeof v==='function')return (...a)=>{const r=v.apply(t,a.map(swapIn));return r&&typeof r==='object'&&typeof r.then==='function'?wrapB(r):r};return v}})}
async function sb(){const real=await sbReal();await fb().catch(()=>null);
  if(!fbUser()||!window.FQFB){if(USER&&!USER.fb)setTimeout(upgrade,4000);return real} /* not on Firebase yet: exactly as before */
  if(SH)return SH;API=FQFB.makeApi(real);
  API.mirror=(t,op,rows)=>{/* keep the Supabase copy up to date (backup); never waits, never shows errors */
    const s=sbId();if(!s)return;try{
    if(t==='fastaqim_state'){const r=Object.assign({},rows[0]);delete r.user_id;delete r.email;r.updated_at=new Date().toISOString();
      real.from('fastaqim_state').update(r).eq('user_id',s).select('user_id').then(q=>{if(q&&!q.error&&q.data&&!q.data.length)real.from('fastaqim_state').insert(Object.assign({state:{}},r,{user_id:s})).then(()=>{},()=>{})},()=>{})}
    if(t==='fastaqim_feedback'&&op==='insert')rows.forEach(r=>{const x=Object.assign({},r);delete x.id;x.user_id=s;real.from('fastaqim_feedback').insert(x).then(()=>{},()=>{})})}catch(e){}};
  SH={from(t){if(t==='site_helpers')return new FQFB.Helpers(t,{},API);const sp=FQFB.TB[t];if(sp)return new FQFB.Q(t,sp,API);return wrapB(real.from(t))},
    rpc(n,a){return API.rpc(n,a?swapIn(a):a).then(r=>r&&r.data!==undefined?Object.assign({},r,{data:swapOut(r.data)}):r)},
    channel(n){return n==='fq-team-signal'?FQFB.channel(API):real.channel(n)},removeChannel(c){try{return c&&c.unsubscribe?c.unsubscribe():real.removeChannel(c)}catch(e){}},
    storage:FQFB.storage(API),auth:real.auth,real};
  bridge(real).catch(()=>{});return SH}
/* first time on Firebase: bring this person's saved data over from Supabase (and, for the owner, reports and settings) */
async function bridge(real){const f=fbUser(),s=sbId();if(!f)return;const F=FQFB.F(),DB=FQFB.db(),k='fq.fbBridge.'+f.id;
  if(localStorage.getItem(k))return;
  const me=await F.getDoc(F.doc(DB,'users',f.id));
  if(!me.exists()&&s){const q=await real.from('fastaqim_state').select('state,v6,v6_at,updated_at').eq('user_id',s).maybeSingle();
    if(q.error)return;if(q.data){const d=q.data;await F.setDoc(F.doc(DB,'users',f.id),{state:JSON.stringify(d.state||{}),v6:d.v6?JSON.stringify(d.v6):null,v6_at:d.v6_at||null,updated_at:d.updated_at||new Date().toISOString(),created_at:d.updated_at||null,email:f.email||'',from_sb:s},{merge:true})}}
  else if(!me.exists())await F.setDoc(F.doc(DB,'users',f.id),{state:'{}',created_at:new Date().toISOString(),email:f.email||''},{merge:true});
  if(s&&await API.isOwner()){const done=await F.getDoc(F.doc(DB,'config','moved'));if(!done.exists()){
    const put=async(c,rows,key,fix)=>{for(const r of rows||[]){const x=fix?fix(r):r;await F.setDoc(F.doc(DB,c,String(x[key])),JSON.parse(JSON.stringify(x)))}};
    const fbk=await real.from('fastaqim_feedback').select('*').order('id');if(fbk.error)return;await put('feedback',fbk.data,'id',r=>Object.assign({},r,{uid:r.user_id}));
    const cl=await real.from('fastaqim_changelog').select('*');if(!cl.error)await put('changelog',cl.data,'id');
    const dc=await real.from('fastaqim_decisions').select('*');if(!dc.error)await put('decisions',dc.data,'id');
    const bl=await real.from('fastaqim_blocklist').select('word');if(!bl.error)await put('blocklist',bl.data,'word');
    const hp=await real.from('site_helpers').select('email,added_at');
    if(!hp.error){const at={};(hp.data||[]).forEach(h=>at[h.email.toLowerCase()]=h.added_at);await F.setDoc(F.doc(DB,'config','team'),{admins:[],helpers:Object.keys(at),at},{merge:true})}
    await F.setDoc(F.doc(DB,'config','moved'),{at:new Date().toISOString(),feedback:(fbk.data||[]).length})}}
  localStorage.setItem(k,'1')}
/* people signed in before the move: one tap with Google moves them over (shown once a day until done) */
let UPG=false;async function upgrade(){if(UPG||fbUser()||!USER||USER.fb)return;UPG=true;
  /* only once the new home is fully set up (its rules answer) */
  try{const m=await fb(),F=m.F();await Promise.race([F.getDoc(F.doc(m.db(),'config','team')),new Promise((_,n)=>setTimeout(()=>n(0),8000))])}catch(e){return}
  try{const k='fq.fbAsk',d=new Date().toDateString();if(localStorage.getItem(k)===d)return;localStorage.setItem(k,d)}catch(e){}
  const ar=(document.documentElement.lang||'').startsWith('ar'),X=(e,a)=>ar?a:e;
  if(!document.getElementById('fqupg-css')){const st=document.createElement('style');st.id='fqupg-css';st.textContent=`.fqupg-bg{position:fixed;inset:0;background:rgba(20,24,20,.28);z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;animation:fqupgF .2s ease}
.fqupg{position:relative;background:#fff;color:#1f2a22;width:100%;max-width:520px;border-radius:22px 22px 0 0;padding:22px 20px calc(22px + env(safe-area-inset-bottom));box-shadow:0 -8px 30px rgba(0,0,0,.12);animation:fqupgU .28s cubic-bezier(.2,.8,.2,1);font:16px/1.5 -apple-system,system-ui,sans-serif}
.fqupg h2{font-size:19px;margin:4px 44px 6px 0;font-weight:650}.fqupg p{margin:0 0 16px;color:#5b655d}
.fqupg .x{position:absolute;top:14px;right:14px;width:36px;height:36px;border-radius:50%;border:0;background:#f1f3f1;color:#333;font-size:20px;line-height:36px;cursor:pointer}
[dir=rtl] .fqupg h2{margin:4px 0 6px 44px}[dir=rtl] .fqupg .x{right:auto;left:14px}
.fqupg .fqa-or,.fqupg .fqa-l,.fqupg .fqa-b,.fqupg .fqa-f{display:none!important}.fqupg .fqa-g{display:flex;justify-content:center;min-height:44px}
@keyframes fqupgF{from{opacity:0}}@keyframes fqupgU{from{transform:translateY(100%)}}`;document.head.appendChild(st)}
  const bg=document.createElement('div');bg.className='fqupg-bg';bg.innerHTML=`<div class="fqupg" role="dialog" aria-modal="true"><button class="x" aria-label="${X('Close','إغلاق')}">✕</button>
  <h2>${X('One tap to keep your account safe','لمسة واحدة لحفظ حسابك')}</h2><p>${X('Your account is moving to a new free home that keeps it working for years. Tap Continue with Google once. Nothing is lost.','ينتقل حسابك إلى مكان مجاني جديد يحفظه لسنوات. اضغط «المتابعة مع Google» مرة واحدة، ولن يضيع شيء.')}</p><div class="box"></div></div>`;
  const close=()=>bg.remove();bg.querySelector('.x').onclick=close;bg.onclick=e=>{if(e.target===bg)close()};document.body.appendChild(bg);
  mount(bg.querySelector('.box'),{},()=>{if(fbUser())close()})}
window.FQA={sb,mount,signOut,user:cur,upgrade,on:f=>subs.push(f),down:()=>DOWN.on,downSince:()=>DOWN.on?DOWN.at:0};
})();
