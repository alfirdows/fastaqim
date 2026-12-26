/* Fastaqim owner edit mode (c) Fastaqim, all rights reserved.
   The owner taps anything, then changes its colour, icon, place, or hides it. Changes show at once on this phone (a draft).
   "Publish for everyone" saves them in the table fastaqim_site_edits (id 'main'); every visitor then loads and applies them.
   Only the owner account can open edit mode or write (the table is guarded by is_admin(); one row in site_admins).
   Colours and hiding apply to light mode only, so night mode stays readable. Deep link: #edit */
(function(){
 var DK='fq.edits.draft',PK='fq.edits.pub',doc=document,H=doc.documentElement;
 var ICONS='house book-open star heart check-circle bell clock calendar-blank gear lightbulb sun moon leaf compass map-pin note-pencil list-checks target trophy flag bookmark-simple chat-circle sparkle timer lock-simple shield-check coins wallet graduation-cap books headphones microphone speaker-high play-circle path rocket tree plant drop fire cloud mountains pencil-simple plus-circle arrow-right lightning confetti gift hourglass-medium'.split(' ');
 var SW=['#24231f','#6e6b63','#ffffff','#fbf9f4','#f5f2ea','#e8f1e9','#2e6b32','#4f8a55','#b8955a','#86672e','#f5eedf','#b3412f'];
 var ACC=['#2e6b32','#3a7d5c','#2f6a3b','#4a6b8a','#86672e','#6b6b73'];
 function load(k){try{var v=JSON.parse(localStorage.getItem(k));return v&&v.ops?v:{ops:[],acc:''}}catch(e){return{ops:[],acc:''}}}
 function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
 var pub=load(PK),draft=null,hist=[],redo=[],on=false,browse=false,cur=null,bar,sheet;
 var style=doc.createElement('style');style.id='fqe-style';
 /* ---------- selectors ---------- */
 var BAD=/^(ph|ph-.*|flip|on|active|sel|open|show|fqe-.*|fqn-.*|dark|hide|hidden|cur|current)$/;
 function esc(s){return window.CSS&&CSS.escape?CSS.escape(s):s.replace(/[^\w-]/g,'\\$&')}
 function part(e){var p=e.parentNode,t=e.tagName.toLowerCase();if(e.id&&!/\d{3,}/.test(e.id)&&doc.querySelectorAll('#'+esc(e.id)).length===1)return {s:'#'+esc(e.id),abs:1};
  var cl=[].filter.call(e.classList,function(c){return !BAD.test(c)}).slice(0,2).map(function(c){return '.'+esc(c)}).join('');
  var i=1,n=e;while((n=n.previousElementSibling))i++;return {s:t+cl+':nth-child('+i+')'}}
 function sel(e){var out=[],n=e;while(n&&n!==doc.body&&out.length<7){var p=part(n);out.unshift(p.s);if(p.abs)break;n=n.parentElement}return out.join('>')}
 function q(s){try{return doc.querySelector(s)}catch(e){return null}}
 /* ---------- apply ---------- */
 function rgb(c){var m=/^#([0-9a-f]{6})$/i.exec(c);return m?[0,2,4].map(function(i){return parseInt(m[1].substr(i,2),16)}):null}
 function mix(c,t){var a=rgb(c);if(!a)return c;return '#'+a.map(function(v){return ('0'+Math.round(v*t+255*(1-t)).toString(16)).slice(-2)}).join('')}
 function css(d){var o=[];if(d.acc&&rgb(d.acc))o.push('html:not(.dark){--acc:'+d.acc+'!important;--accT:'+mix(d.acc,.12)+'!important}');
  d.ops.forEach(function(x){var r=[];if(x.hide)r.push('display:none!important');if(x.color)r.push('color:'+x.color+'!important');if(x.bg)r.push('background:'+x.bg+'!important');
   if(r.length)o.push('html:not(.dark) '+x.sel+'{'+r.join(';')+'}')});return o.join('\n')}
 var busy=false;
 function dom(d){busy=true;d.ops.forEach(function(x){var e=q(x.sel);if(!e)return;
  if(x.icon){var cs=[].filter.call(e.classList,function(c){return /^ph-/.test(c)&&c!=='ph-fill'&&c!=='ph-bold'&&c!=='ph-light'&&!/^ph-flip/.test(c)});
   if(cs.length!==1||cs[0]!=='ph-'+x.icon){cs.forEach(function(c){e.classList.remove(c)});e.classList.add('ph-'+x.icon)}}
  if(x.to!=null&&e.parentNode){var ch=e.parentNode.children,t=Math.max(0,Math.min(ch.length-1,x.to));if(ch[t]!==e){e.parentNode.insertBefore(e,t>[].indexOf.call(ch,e)?ch[t].nextSibling:ch[t])}}});
  busy=false}
 function paint(d){style.textContent=css(d);if(!style.parentNode)doc.head.appendChild(style);dom(d)}
 var tm=0;new MutationObserver(function(){if(busy)return;clearTimeout(tm);tm=setTimeout(function(){dom(on?draft:pub)},250)}).observe(doc.documentElement,{childList:true,subtree:true});
 /* everyone: apply the published look at once (saved copy), then refresh it from the server */
 function boot(){paint(pub);
  var go=function(){if(!window.FQA)return;FQA.sb().then(function(sb){return sb.from('fastaqim_site_edits').select('data').eq('id','main').maybeSingle()}).then(function(r){
   if(r&&r.data&&r.data.data&&r.data.data.ops){pub=r.data.data;save(PK,pub);if(!on)paint(pub)}}).catch(function(){})};
  if(doc.readyState!=='loading')setTimeout(go,600);else doc.addEventListener('DOMContentLoaded',function(){setTimeout(go,600)})}
 boot();
 /* ---------- owner check ---------- */
 var own=null;
 function isOwner(){if(own!==null)return Promise.resolve(own);if(!window.FQA||!FQA.user())return Promise.resolve(false);
  return FQA.sb().then(function(sb){return sb.rpc('is_admin')}).then(function(r){own=!r.error&&r.data===true;return own}).catch(function(){return false})}
 /* ---------- editing ---------- */
 function opFor(e,mk){var s=sel(e),x=draft.ops.filter(function(o){return o.sel===s})[0];if(!x&&mk){x={sel:s};draft.ops.push(x)}return x}
 function snap(){hist.push(JSON.stringify(draft));if(hist.length>60)hist.shift();redo=[]}
 function apply(){save(DK,draft);paint(draft);ui()}
 function change(e,f){snap();var x=opFor(e,true);f(x);var keys=Object.keys(x).length>1;if(!keys)draft.ops.splice(draft.ops.indexOf(x),1);apply();sheetFor(cur)}
 function undo(){if(!hist.length)return;redo.push(JSON.stringify(draft));draft=JSON.parse(hist.pop());apply();sheetFor(cur)}
 function redoF(){if(!redo.length)return;hist.push(JSON.stringify(draft));draft=JSON.parse(redo.pop());apply();sheetFor(cur)}
 function rest(){return JSON.stringify(draft)===JSON.stringify(pub)}
 function El(h){var d=doc.createElement('div');d.innerHTML=h;return d.firstElementChild}
 function ui(){if(!bar)return;bar.querySelector('.u').disabled=!hist.length;bar.querySelector('.r').disabled=!redo.length;bar.querySelector('.pb').disabled=rest();
  bar.querySelector('.m').classList.toggle('on',browse);bar.querySelector('.m').textContent=browse?'Browse':'Select'}
 function hexOf(c){var m=/rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c);return m?'#'+[1,2,3].map(function(i){return ('0'+(+m[i]).toString(16)).slice(-2)}).join(''):'#000000'}
 function lum(h){var a=rgb(h);if(!a)return 0;var f=a.map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*f[0]+.7152*f[1]+.0722*f[2]}
 function back(e){while(e&&e!==doc.documentElement){var c=getComputedStyle(e).backgroundColor;if(c&&!/rgba\(.*,\s*0\)$|transparent/.test(c))return hexOf(c);e=e.parentElement}return '#ffffff'}
 function swatches(cls,cur0,kind){return '<div class="fqe-sw">'+SW.map(function(c){return '<button type="button" class="fqe-c'+(cur0===c?' sel':'')+'" data-k="'+kind+'" data-v="'+c+'" style="background:'+c+'" aria-label="'+c+'"></button>'}).join('')+
  '<button type="button" class="fqe-c none" data-k="'+kind+'" data-v="" aria-label="Original"></button><input type="color" class="fqe-c" data-k="'+kind+'" value="'+(cur0||'#2e6b32')+'" aria-label="Pick any colour"></div>'}
 function sheetFor(e){if(!e){if(sheet){sheet.remove();sheet=null}return}
  var ic=e.matches&&e.matches('i.ph,[class*="ph-"]')?e:e.querySelector('i.ph,i[class*="ph-"]');
  var x=opFor(e)||{},cs=getComputedStyle(e),tc=x.color||'',bg=x.bg||'';
  var icx=ic?opFor(ic):null,curI=ic?([].filter.call(ic.classList,function(c){return /^ph-/.test(c)&&!/^ph-(fill|bold|light|flip)/.test(c)})[0]||'').slice(3):'';
  var t=(e.innerText||e.textContent||'').trim().replace(/\s+/g,' ').slice(0,28)||e.tagName.toLowerCase();
  var ratio=0;if(!x.hide){var l1=lum(hexOf(cs.color)),l2=lum(back(e));ratio=(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05)}
  var h='<div class="fqe-hd"><h3>'+t.replace(/[<>&]/g,'')+'</h3><button class="fqe-x" type="button" aria-label="Close" data-a="close">✕</button></div>'+
   '<div class="fqe-row"><button class="fqe-b" data-a="bigger">Bigger area ↑</button><button class="fqe-b" data-a="smaller">Smaller ↓</button></div>'+
   '<div class="fqe-sec">Text colour</div>'+swatches('',tc,'color')+'<div class="fqe-sec">Background colour</div>'+swatches('',bg,'bg');
  if(ratio&&ratio<3)h+='<p class="fqe-note fqe-warn">This text may be hard to read on this background.</p>';
  if(ic){h+='<div class="fqe-sec">Icon</div><div class="fqe-row">'+ICONS.map(function(n){return '<button type="button" class="fqe-ic'+(n===curI?' sel':'')+'" data-a="icon" data-v="'+n+'" aria-label="'+n+'"><i class="ph ph-'+n+'"></i></button>'}).join('')+'</div>'}
  var sib=e.parentNode?e.parentNode.children.length:1;
  h+='<div class="fqe-sec">Place</div><div class="fqe-row"><button class="fqe-b" data-a="up"'+(sib<2?' disabled':'')+'>Move earlier ↑</button><button class="fqe-b" data-a="down"'+(sib<2?' disabled':'')+'>Move later ↓</button><button class="fqe-b" data-a="hide">'+(x.hide?'Show again':'Hide')+'</button><button class="fqe-b" data-a="reset"'+((x.color||x.bg||x.icon||x.to!=null||x.hide||icx)?'':' disabled')+'>Reset this</button></div>';
  if(!sheet){sheet=El('<div class="fqe-sheet" role="dialog" aria-label="Edit"></div>');doc.body.appendChild(sheet)}
  var st=sheet.scrollTop;sheet.innerHTML=h;sheet.scrollTop=st}
 function inUI(t){return t.closest&&t.closest('.fqe-bar,.fqe-sheet,.fqe-modal')}
 function block(ev){if(!on||browse||inUI(ev.target))return;ev.stopPropagation()}
 function tap(ev){if(!on||browse||inUI(ev.target))return;ev.preventDefault();ev.stopPropagation();pick(ev.target)}
 function pick(t){if(cur)cur.classList.remove('fqe-sel');cur=t===doc.body||t===H?null:t;if(cur)cur.classList.add('fqe-sel');sheetFor(cur)}
 function sheetTap(ev){var b=ev.target.closest('[data-a],[data-k]');if(!b||!cur)return;var a=b.dataset.a,k=b.dataset.k;
  if(k){change(cur,function(x){if(b.dataset.v)x[k]=b.dataset.v;else delete x[k]});return}
  if(a==='close')return pick(cur&&null);
  if(a==='bigger'&&cur.parentElement&&cur.parentElement!==doc.body)return pick(cur.parentElement);
  if(a==='smaller'&&cur.firstElementChild)return pick(cur.firstElementChild);
  if(a==='icon'){var ic=cur.matches('i[class*="ph-"]')?cur:cur.querySelector('i[class*="ph-"]');if(ic)change(ic,function(x){x.icon=b.dataset.v});return}
  if(a==='hide')return change(cur,function(x){if(x.hide)delete x.hide;else x.hide=1});
  if(a==='up'||a==='down'){var i=[].indexOf.call(cur.parentNode.children,cur);return change(cur,function(x){x.to=Math.max(0,Math.min(cur.parentNode.children.length-1,(x.to!=null?x.to:i)+(a==='up'?-1:1)))})}
  if(a==='reset'){snap();var ic2=cur.matches('i[class*="ph-"]')?cur:cur.querySelector('i[class*="ph-"]');[cur,ic2].forEach(function(n){if(!n)return;var x=opFor(n);if(x)draft.ops.splice(draft.ops.indexOf(x),1)});apply();alert_reload();sheetFor(cur)}}
 function alert_reload(){/* icons and places return to the original after the next page load; colours and hiding return at once */}
 function modal(h){var m=El('<div class="fqe-sheet fqe-modal" role="dialog">'+h+'</div>');doc.body.appendChild(m);return m}
 function publish(){var n=draft.ops.length,m=modal('<div class="fqe-hd"><h3>Publish for everyone</h3><button class="fqe-x" data-c type="button" aria-label="Close">✕</button></div><p>'+n+' change'+(n===1?'':'s')+(draft.acc?' and a new site colour':'')+' will show for every visitor. The earlier version is kept, so you can go back.</p><div class="fqe-row"><button class="fqe-b go" data-p type="button">Publish now</button><button class="fqe-b" data-c type="button">Not yet</button></div><p class="fqe-note" id="fqeM"></p>');
  m.onclick=function(ev){var b=ev.target.closest('button');if(!b)return;if(b.hasAttribute('data-c'))return m.remove();
   if(b.hasAttribute('data-p')){b.disabled=true;m.querySelector('#fqeM').textContent='Publishing…';
    FQA.sb().then(function(sb){return sb.from('fastaqim_site_edits').select('data').eq('id','main').maybeSingle().then(function(r){var p=r&&r.data?r.data.data:null;return sb.from('fastaqim_site_edits').upsert({id:'main',data:draft,prev:p,updated_at:new Date().toISOString()})})})
    .then(function(r){if(r.error)throw r.error;pub=JSON.parse(JSON.stringify(draft));save(PK,pub);ui();m.querySelector('#fqeM').textContent='Published. Everyone sees it now.';setTimeout(function(){m.remove()},1400)})
    .catch(function(){b.disabled=false;m.querySelector('#fqeM').textContent='Could not publish. Your changes are still saved as a draft here. Check your internet and try again.'})}}}
 function menu(){var m=modal('<div class="fqe-hd"><h3>Site colour and more</h3><button class="fqe-x" data-c type="button" aria-label="Close">✕</button></div><div class="fqe-sec">Main accent colour (whole site)</div><div class="fqe-sw">'+ACC.map(function(c){return '<button type="button" class="fqe-c'+((draft.acc||'#2e6b32')===c?' sel':'')+'" data-acc="'+c+'" style="background:'+c+'"></button>'}).join('')+'<input type="color" class="fqe-c" data-acc-pick value="'+(draft.acc||'#2e6b32')+'"></div><p class="fqe-note">Light mode only. Night mode keeps its own calm colours.</p><div class="fqe-sec">Versions</div><div class="fqe-row"><button class="fqe-b" data-a="disc" type="button">Throw away my draft</button><button class="fqe-b" data-a="prev" type="button">Go back to the version before</button></div><p class="fqe-note" id="fqeM"></p>');
  function setAcc(v){snap();draft.acc=v;apply()}
  m.onclick=function(ev){var b=ev.target.closest('button');if(!b)return;if(b.hasAttribute('data-c'))return m.remove();
   if(b.dataset.acc){setAcc(b.dataset.acc);m.remove();return}
   if(b.dataset.a==='disc'){snap();draft=JSON.parse(JSON.stringify(pub));apply();m.remove();pick(null)}
   if(b.dataset.a==='prev'){FQA.sb().then(function(sb){return sb.from('fastaqim_site_edits').select('prev').eq('id','main').maybeSingle()}).then(function(r){var p=r&&r.data&&r.data.prev;if(!p){m.querySelector('#fqeM').textContent='There is no earlier version yet.';return}snap();draft=JSON.parse(JSON.stringify(p));apply();m.remove()}).catch(function(){m.querySelector('#fqeM').textContent='Could not load. Check your internet.'})}};
  var pk=m.querySelector('[data-acc-pick]');pk.onchange=function(){setAcc(pk.value);m.remove()}}
 function start(){if(on)return;on=true;draft=JSON.parse(JSON.stringify(load(DK).ops.length||load(DK).acc?load(DK):pub));hist=[];redo=[];H.classList.add('fqe-on');
  bar=El('<div class="fqe-bar"><b>Editing</b><button class="fqe-b u" type="button" aria-label="Undo">↶</button><button class="fqe-b r" type="button" aria-label="Redo">↷</button><button class="fqe-b m" type="button">Select</button><button class="fqe-b" data-menu type="button" aria-label="More">⋯</button><button class="fqe-b go pb" type="button">Publish</button><button class="fqe-b" data-done type="button">Done</button></div>');
  doc.body.appendChild(bar);
  bar.onclick=function(ev){var b=ev.target.closest('button');if(!b)return;
   if(b.classList.contains('u'))undo();else if(b.classList.contains('r'))redoF();else if(b.classList.contains('m')){browse=!browse;if(browse)pick(null);ui()}
   else if(b.hasAttribute('data-menu'))menu();else if(b.classList.contains('pb'))publish();else if(b.hasAttribute('data-done'))stop()};
  paint(draft);ui();doc.body.addEventListener('click',sheetClick,false)}
 function sheetClick(ev){if(sheet&&sheet.contains(ev.target))sheetTap(ev)}
 function stop(){on=false;browse=false;H.classList.remove('fqe-on');if(cur)cur.classList.remove('fqe-sel');cur=null;[bar,sheet].forEach(function(n){if(n)n.remove()});doc.querySelectorAll('.fqe-modal').forEach(function(n){n.remove()});bar=sheet=null;doc.body.removeEventListener('click',sheetClick,false);paint(pub)}
 ['pointerdown','touchstart','mousedown','mouseup','touchend'].forEach(function(t){doc.addEventListener(t,block,true)});
 doc.addEventListener('click',tap,true);
 /* ---------- ways in (owner only): #edit link, and a card on the Owner tools page ---------- */
 function enter(){isOwner().then(function(o){if(o)start()})}
 function hook(){if(location.hash==='#edit'||/(^|[#&?])edit($|&)/.test(location.hash)){if(window.FQA)FQA.on(function(){own=null;enter()});enter()}}
 window.addEventListener('hashchange',hook);
 new MutationObserver(function(){var b=doc.getElementById('admB');if(!b||b.querySelector('.fqe-card')||!b.children.length||b.querySelector('.rload'))return;
  isOwner().then(function(o){if(!o||b.querySelector('.fqe-card'))return;var c=El('<div class="fqe-card"><b>Edit the site yourself</b><p class="fqe-note">Tap anything to change its colour or icon, move it or hide it. You see it first, then publish.</p><button class="fqe-b go" type="button">Start editing</button></div>');
   c.querySelector('button').onclick=function(){location.hash='#home';start()};b.insertBefore(c,b.firstChild)})}).observe(doc.documentElement,{childList:true,subtree:true});
 if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',hook);else hook();
 window.FQEdit={start:enter,stop:stop};
})();
