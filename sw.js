/* Fastaqim offline support (c) Fastaqim, all rights reserved.
   - The main page is fetched fresh when online, so updates reach everyone, and kept for offline use.
   - Every script and style has a version stamp (?v=...) added by tools/golive.py, and the whole set of one version is
     saved together before it takes over, so a Home Screen icon never mixes old and new files.
   - CACHE and SHELL below are written by tools/golive.py on every go-live (do not edit them by hand).
   - Audio (adhkar, Hisn, Qur'an) and Qur'an text are kept in their own stores, so an update never deletes them.
   - Your to-dos, calendar and check-ins live on your phone, so they open without internet and sync when you are back online. */
const CACHE="fastaqim-aafe6fc35a";
const SHELL=["./","index.html","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png","fonts/UthmanicHafs.otf","q/meta.json","data/adhkar/words.json","vendor/supabase-2.120.0.js","ph/ph-regular/style.css?v=9feab57e5c","ph/ph-fill/style.css?v=afb44a713f","life.css?v=fe80c077c1","dhikr-plus.css?v=6fba4e53fc","dhikr-plus.js?v=6f8002d55b","fq-auth.js?v=493398b9a6","life-data.js?v=b8eba8df47","life.js?v=9e627fe290","fq-plus.css?v=49ed9b0a54","fq-plus.js?v=063b5a8c3d","fq-own.css?v=78ca8c5297","fq-own.js?v=0530e1efab","fq-months.css?v=d7eb3303fc","fq-months.js?v=8940728ce8","fq-voice.css?v=c8bff2a0b7","fq-voice.js?v=9b722b7275","fq-night.css?v=73849f62ac","fq-night.js?v=72a378b8e5","fq-why.css?v=42b7aa58a6","fq-why.js?v=fa7c450ccd","fq-salinfo.css?v=5fd9be7e67","fq-salinfo.js?v=1e0d654160","fq-salhist.css?v=b05215dbba","fq-salhist.js?v=dfa05e3d3e","fq-excuse.css?v=ad3c4a82f0","fq-excuse.js?v=03628f290e","fq-adhkar.css?v=2afcb1d2a7","fq-adhkar.js?v=e1c2de3f9b","fq-recite.css?v=d455dcc841","fq-recite.js?v=fcd58aeb7e","fq-cal.css?v=f5a914a4f1","fq-cal.js?v=f976264536","fq-money.css?v=820b830940","fq-money.js?v=7af18891f7","fq-nudge.css?v=2d2a824f0e","fq-nudge.js?v=ccc5a11e0e","fq-polish.css?v=a939da160b","fq-polish.js?v=2414b4422b","fq-edit.css?v=637dc6653d","fq-edit.js?v=e64ba4c1d6","haptic.js?v=2051d66880","fq-cup.css?v=2db1729da5","fq-cup.js?v=52a9cde12a","fq-mushaf.css?v=a73cf30ea0","fq-mushaf.js?v=e40bbea9bd","fq-hifz.css?v=6430f0ffaa","fq-hifz.js?v=16c5f2daa3","fq-depth.css?v=87e917299d","fq-depth.js?v=9bcf907e57","fq-offline.css?v=4b455f3f9a","fq-offline.js?v=b49523d388","fq-week.css?v=826e9f2974","fq-week.js?v=5dbb7795af","fq-portal.css?v=bffa705cc0","fq-portal.js?v=a59e782e9d","fq-coach.css?v=30b34b8df9","fq-coach.js?v=f57859c2f6","fq-deeds.css?v=6b29b5b345","fq-plan.css?v=40dda11935","fq-north.js?v=01e18e2ed7","fq-deeds.js?v=34a8117652","fq-plan.js?v=2901c775a6","fq-quick.css?v=c5dd3e6905","fq-quick.js?v=ee838f0450","fq-hub.css?v=681199f4ae","fq-hub.js?v=a2b61ed87f","fq-worth.css?v=898a5d50b5","fq-worth.js?v=53b17d4db1","fq-calm.css?v=21cf992620","fq-calm.js?v=10daea1084","fq-focus.css?v=a4951c1f0f","fq-focus.js?v=5a1ffe17b9","fq-english.css?v=1057c5ae2c","fq-english.js?v=a3c4f99d64","ph/fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2","ph/fonts/ibm-plex-sans-arabic-arabic-600-normal.woff2","ph/fonts/ibm-plex-sans-arabic-arabic-700-normal.woff2","ph/fonts/inter-latin-ext-wght-normal.woff2","ph/fonts/inter-latin-wght-normal.woff2","ph/fonts/inter-tight-latin-wght-normal.woff2","ph/fonts/readex-pro-arabic-400-normal.woff2","ph/fonts/readex-pro-arabic-500-normal.woff2","ph/fonts/readex-pro-arabic-600-normal.woff2","ph/fonts/readex-pro-arabic-700-normal.woff2","ph/fonts/readex-pro-latin-400-normal.woff2","ph/fonts/readex-pro-latin-600-normal.woff2","ph/ph-fill/Phosphor-Fill.woff2","ph/ph-regular/Phosphor.woff2"];
const KEEP=["fq-rem","fq-audio2","fq-data"]; /* never deleted by an update */
const LIBS=["fonts.googleapis.com","fonts.gstatic.com","cdn.jsdelivr.net","unpkg.com"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&!KEEP.includes(k)).map(k=>caches.delete(k)))).then(fixAud).then(()=>self.clients.claim()))});
/* 26 Dec 2026: some Hisn recordings were saved with a silent ending. Drop the old copies once, so the repaired ones are fetched. */
async function fixAud(){try{const c=await caches.open("fq-audio2");if(await c.match("fix-hisn-1"))return;for(const r of await c.keys())if(r.url.includes("/hisn/a/"))await c.delete(r);await c.put("fix-hisn-1",new Response("1"))}catch(e){}}
async function rangeFrom(cached,req){const buf=await cached.arrayBuffer();const m=/bytes=(\d*)-(\d*)/.exec(req.headers.get("range")||"");let a=m&&m[1]?+m[1]:0,b=m&&m[2]?+m[2]:buf.byteLength-1;b=Math.min(b,buf.byteLength-1);
 return new Response(buf.slice(a,b+1),{status:206,headers:{"Content-Type":cached.headers.get("Content-Type")||"audio/mp4","Content-Range":`bytes ${a}-${b}/${buf.byteLength}`,"Content-Length":String(b-a+1),"Accept-Ranges":"bytes"}})}
self.addEventListener("fetch",e=>{const req=e.request;if(req.method!=="GET")return;const url=new URL(req.url);
 if(url.pathname.endsWith(".ics"))return;
 if(url.pathname.includes("/next/"))return; /* the new-design preview is never cached as the main page */
 const same=url.origin===self.location.origin;
 const AUD=url.hostname==="everyayah.com"&&/\.mp3$/.test(url.pathname); /* Saad al-Ghamdi per-ayah audio: kept once played or downloaded */
 if(!same&&!LIBS.includes(url.hostname)&&!AUD)return; /* account data, translation, Quran.com: always live */
 if(req.mode==="navigate"||(same&&(url.pathname.endsWith("/index.html")||url.pathname.endsWith("/")))){
  e.respondWith(fetch(req,{cache:"no-cache"}).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put("index.html",cp))}return r}).catch(()=>caches.match("index.html",{ignoreSearch:true}).then(h=>h||caches.match("./"))));return}
 if(/\.(m4a|mp3|wav)$/.test(url.pathname)){e.respondWith((async()=>{const c=await caches.open("fq-audio2");const hit=await c.match(req.url,{ignoreSearch:true})||await caches.match(req.url,{ignoreSearch:true});
  if(hit&&hit.type!=="opaque")return req.headers.get("range")?rangeFrom(hit,req):hit;
  try{const full=await fetch(req.url);if(full.ok){await c.put(req.url,full.clone());return req.headers.get("range")?rangeFrom(full,req):full}}catch(err){}return fetch(req)})());return}
 if(url.pathname.endsWith(".pdf")||url.pathname.endsWith("/sw.js"))return;
 /* a stamped file (?v=...) never changes: saved copy first */
 if(same&&url.searchParams.has("v")){e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp))}return r})));return}
 /* Qur'an text and adhkar data: kept across updates, refreshed in the background */
 const DATA=same&&(/\/q\/[^/]+\.json$/.test(url.pathname)||/\/data\//.test(url.pathname));
 e.respondWith(caches.match(req).then(hit=>{const net=fetch(req).then(r=>{if(r&&(r.ok||r.type==="opaque")){const cp=r.clone();caches.open(DATA?"fq-data":CACHE).then(c=>c.put(req,cp))}return r}).catch(()=>hit);if(hit)e.waitUntil(net.catch(()=>{}));return hit||net}))});
/* reminders sent by the server (when set up) */
self.addEventListener("push",e=>{let d={};try{d=e.data.json()}catch(err){d={title:"Fastaqim",body:e.data?e.data.text():""}}
 e.waitUntil(self.registration.showNotification(d.title||"Fastaqim",{body:d.body||"",icon:"icon-192.png",badge:"icon-192.png",tag:d.tag||"fq",renotify:true,data:{url:d.url||"./",tag:d.tag||"",ref:d.ref||""}}))});
/* tapping a reminder opens Fastaqim with a small Done / Snooze card */
self.addEventListener("notificationclick",e=>{const n=e.notification,d=n.data||{};n.close();const info={title:n.title||"",body:n.body||"",tag:d.tag||n.tag||"",ref:d.ref||""};
 e.waitUntil(caches.open("fq-rem").then(c=>c.put("rem",new Response(JSON.stringify(Object.assign({at:Date.now()},info)),{headers:{"Content-Type":"application/json"}}))).catch(()=>{}));
 e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(ws=>{for(const w of ws){if("focus" in w){try{w.postMessage({fqRem:info})}catch(err){}return w.focus()}}return clients.openWindow((d.url||"./").split("#")[0]+"#rem="+encodeURIComponent(JSON.stringify(info)))}))});
/* older pages may still ask the worker to keep adhkar audio */
self.addEventListener("message",e=>{const L=e.data&&e.data.fqPre;if(!Array.isArray(L))return;e.waitUntil(caches.open("fq-audio2").then(async c=>{for(const u of L){try{if(await c.match(u))continue;const r=await fetch(u);if(r.ok)await c.put(u,r)}catch(err){}}}))});
