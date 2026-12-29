/* Guest-first (29 Dec 2026)  (c) Fastaqim, all rights reserved.
   Everything works with no account. A gentle card on Home recommends a free account and says plainly what is at risk
   (data lives only on this phone). It can be dismissed; it comes back after 7 days, never blocks anything.
   When a guest signs in, a copy of what was on the phone is kept (fq5.guestBak) so nothing is overwritten for good.
   Uses page globals: L, LI, $, acctSheet, FQA. */
(function(){'use strict';
if(window.FQGUEST||window.top!==window)return;window.FQGUEST=1;
const L_=()=>document.documentElement.lang||'en';
const X=(en,ar)=>L_().startsWith('ar')?ar:en;
const KD='fq5.guestHide',KW='fq5.wasGuest',KB='fq5.guestBak',DAYS=7;
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
const user=()=>{try{return window.FQA&&FQA.user()}catch(e){return null}};
const hasData=()=>{try{return ['fq5.state','fq5.tsb'].some(k=>(ls.get(k)||'').length>40)}catch(e){return false}};
function hidden(){const t=+ls.get(KD)||0;return t&&Date.now()-t<DAYS*864e5}
function css(){if(document.getElementById('fqg-css'))return;const s=document.createElement('style');s.id='fqg-css';
 s.textContent=`.fqg{order:7;margin:0 0 12px;padding:16px;border:1px solid var(--line,#ece6da);border-radius:var(--r,20px);background:var(--card,#fff);position:relative}
.fqg b{display:block;font-size:16px;margin:0 36px 4px 0;color:var(--ink,#24231f)}.fqg p{margin:0 0 12px;font-size:14.5px;line-height:1.55;color:var(--sub,#6e6b63)}
.fqg .r{display:flex;gap:10px;flex-wrap:wrap}.fqg button{min-height:44px;border:0;border-radius:13px;padding:0 16px;font:inherit;font-weight:700;font-size:15px;cursor:pointer}
.fqg .y{background:var(--acc,#2e6b32);color:#fff}.fqg .n{background:var(--card2,#f5f2ea);color:var(--ink,#24231f)}
.fqg .x{position:absolute;top:8px;right:8px;width:36px;min-height:36px;padding:0;border-radius:50%;background:var(--card2,#f5f2ea);font-size:18px}
html.fqcm #s-home>#fqGuest{order:7}
[dir=rtl] .fqg b{margin:0 0 4px 36px}[dir=rtl] .fqg .x{right:auto;left:8px}`;document.head.appendChild(s)}
function draw(){const h=$('s-home');if(!h)return;let c=$('fqGuest');
 if(user()||hidden()||!hasData()){if(c)c.remove();return}
 if(c)return;css();c=document.createElement('div');c.id='fqGuest';c.className='fqg';
 c.innerHTML=`<button class="x" aria-label="${X('Close','إغلاق')}">✕</button><b>${X('Everything works without an account','كل شيء يعمل بدون حساب')}</b>
 <p>${X('Your plan is saved only on this phone. If the phone is lost, reset or cleared, it cannot be brought back. A free account keeps a safe copy and brings it to any phone.','خطتك محفوظة على هذا الهاتف فقط. إذا ضاع الهاتف أو أُعيد ضبطه أو مُسحت بياناته فلا يمكن استرجاعها. الحساب المجاني يحفظ نسخة آمنة ويعيدها على أي هاتف.')}</p>
 <div class="r"><button class="y">${X('Keep my data safe (free)','احفظ بياناتي (مجاني)')}</button><button class="n">${X('Not now','ليس الآن')}</button></div>`;
 const hide=()=>{ls.set(KD,String(Date.now()));c.remove()};
 c.querySelector('.x').onclick=hide;c.querySelector('.n').onclick=hide;
 c.querySelector('.y').onclick=()=>{try{acctSheet()}catch(e){}};
 const a=$('greet');a&&a.parentNode===h?a.after(c):h.prepend(c)}
/* remember that this phone was a guest; when an account appears, keep a copy of the guest data first */
function track(){const u=user();
 if(!u){ls.set(KW,'1');return}
 if(ls.get(KW)==='1'){ls.del(KW);const o={at:new Date().toISOString(),d:{}};['state','tsb','tsbDay'].forEach(k=>{const v=ls.get('fq5.'+k);if(v!=null)o.d[k]=v});
  if(Object.keys(o.d).length&&!ls.get(KB))ls.set(KB,JSON.stringify(o))}}
function boot(){track();draw();
 try{window.FQA&&FQA.on(()=>{track();draw()})}catch(e){}
 /* the Home screen is redrawn often: check again when it is shown */
 new MutationObserver(()=>{clearTimeout(boot.t);boot.t=setTimeout(draw,300)}).observe($('s-home')||document.body,{attributes:true,attributeFilter:['class']})}
/* the copy must be made BEFORE the first sign-in pull overwrites local data */
if(typeof window.FQA==='object'&&FQA.on)FQA.on(u=>{if(u&&ls.get(KW)==='1')track()});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(boot,600));else setTimeout(boot,600);
})();
