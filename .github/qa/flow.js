const pw=require('playwright');const devices=pw.devices;const chromium=pw[process.env.ENGINE||'chromium'];const fs=require('fs'),path=require('path');
const ROOT=process.env.ROOT||'/home/user/fastaqim';const MT={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.otf':'font/otf','.mp3':'audio/mpeg','.m4a':'audio/mp4'};
const OUT=process.argv[2]||'flow';fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices[process.env.DEV||'iPhone 13'],deviceScaleFactor:+(process.env.DSF||1)});
 await c.route('**/*',r=>{const u0=new URL(r.request().url());if(u0.host!=='fq.test')return r.abort();let u=u0.pathname;if(u.endsWith('/'))u+='index.html';const f=path.join(ROOT,decodeURIComponent(u));if(fs.existsSync(f))r.fulfill({body:fs.readFileSync(f),contentType:MT[path.extname(f)]||'application/octet-stream'});else r.fulfill({status:404,body:''})});
 await c.addInitScript(()=>{if(!sessionStorage.getItem('qa')){sessionStorage.setItem('qa','1');localStorage.setItem('fq5.state',JSON.stringify({pins:['water','money','saved'],pinsV:2}))}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const L=process.env.LANGQ||'';
 await p.goto('http://fq.test'+(process.env.BASE||'/next/v6/')+L+'#home');await p.waitForTimeout(700);
 /* 8 Dec: the phone Home folds the checklist and the Everything grid; open them for this test */
 await p.evaluate(()=>{if(window.FQCALM){FQCALM.openAcc('ci',true);FQCALM.openAcc('hub',true)}});await p.waitForTimeout(300);
 const ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);const snap=async n=>p.screenshot({path:OUT+'/'+n+'.png'});
 // Today's path expand
 await p.click('#ciH');await p.waitForTimeout(300);ok('path expands',await p.$eval('#ci',e=>e.classList.contains('open')));await p.click('#ciH');
 // pin chip opens tool
 await p.click('#fhHub [data-hub="water"]');await p.waitForTimeout(400);ok('water opens',await p.isVisible('#cPlus'));
 for(let i=0;i<8;i++){await p.click('#cPlus');await p.waitForTimeout(60)}await p.waitForTimeout(500);ok('water goal celebration',await p.$eval('#cel',e=>e.classList.contains('on')));await snap('1_water_goal');await p.click('#celX');
 await p.click('[data-back]:visible');await p.waitForTimeout(300);ok('back to home',await p.isVisible('#s-home'));
 ok('water shows 8 of 8',/[8٨]/.test(await p.evaluate(()=>tSub('water'))));
 // tools
 await p.click('#fhHub [data-hub="all"]');await p.waitForTimeout(400);ok('tools opens',await p.isVisible('#tlg'));await snap('2_tools');
 await p.click('[data-pin="habits"]');await p.waitForTimeout(200);ok('4th pin blocked',/[3٣]/.test(await p.textContent('#toast')));
 await p.click('[data-pin="saved"]');await p.click('[data-pin="habits"]');await p.waitForTimeout(200);ok('pin swap',await p.$eval('[data-pin="habits"]',e=>e.classList.contains('on')));
 // new list
 await p.click('#tlNew');await p.waitForTimeout(400);await p.fill('#lsN','Gift ideas');await p.click('[data-ic="gift"]');await snap('3_new_list');await p.click('#lsOk');await p.waitForTimeout(500);
 ok('custom list opened',(await p.textContent('#toT'))==='Gift ideas');
 await p.click('#toAdd');await p.waitForTimeout(350);await p.fill('#isT','Book for Muaz');await p.fill('#isN','Tafsir as-Sadi, volume 1\nhttps://example.com');await p.click('#isOk');await p.waitForTimeout(350);
 ok('item added',(await p.textContent('#toB')).includes('Book for Muaz'));await snap('4_list_item');
 await p.click('#toB [data-i="0"]');await p.waitForTimeout(350);await p.click('#isDel');await p.waitForTimeout(300);ok('item deleted',!(await p.textContent('#toB')).includes('Book for Muaz'));
 await snap('5_undo');await p.click('#utoast button');await p.waitForTimeout(300);ok('undo restores',(await p.textContent('#toB')).includes('Book for Muaz'));
 // rename
 await p.click('#toEd');await p.waitForTimeout(350);await p.fill('#lsN','Gifts');await p.click('#lsOk');await p.waitForTimeout(300);ok('rename',(await p.textContent('#toT'))==='Gifts');
 await p.click('[data-back]:visible');await p.waitForTimeout(300);ok('back to tools',await p.isVisible('#tlg'));
 // money
 await p.click('#tlg [data-tool="money"]');await p.waitForTimeout(400);ok('money screen',await p.isVisible('#s-money'));await p.click('#mnB [data-add="in"]');await p.waitForTimeout(400);await p.fill('#maA','120');await p.click('#maGo');await p.waitForTimeout(500);
 await p.click('#mnB [data-add="out"]');await p.waitForTimeout(400);await p.fill('#maA','42.50');await p.fill('#maT','Groceries');await p.click('#maGo');await p.waitForTimeout(500);
 ok('money left 77.5',(await p.textContent('.mn-big')).includes('77.5'));await snap('6_money');
 await p.click('[data-back]:visible');await p.waitForTimeout(250);
 // habits
 // Habits opens its own screen (Life & family: build + leave)
 await p.click('#tlg [data-tool="habits"]');await p.waitForTimeout(300);await p.click('#hbAdd');await p.waitForTimeout(300);await p.fill('#hsT','Walk after Asr');await p.click('#hsOk');await p.waitForTimeout(300);
 await p.click('#hbB [data-hd]');await p.waitForTimeout(300);ok('habit ticked',await p.$eval('#hbB .hb',e=>e.classList.contains('on')));await snap('7_habits');
 await p.click('[data-back]:visible');await p.waitForTimeout(250);await p.click('[data-back]:visible');await p.waitForTimeout(250);
 // persistence: reload
 await p.goto('http://fq.test'+(process.env.BASE||'/next/v6/')+L+'#home');await p.waitForTimeout(600);ok('pins persist after reload',await p.evaluate(()=>S.pins.includes('habits')));await snap('8_home_after');
 // tasbih badge + reset undo
 await p.click('[data-tab="quran"]');await p.waitForTimeout(300);await p.click('#s-quran [data-ws="dhikr"]');await p.waitForTimeout(300);await p.click('#tsbBtn');await p.waitForTimeout(400);
 ok('tasbih page opens',await p.isVisible('#tbx'));await p.click('#tbx [data-m="tap"]');await p.waitForTimeout(200);
 for(let i=0;i<5;i++){await p.click('#tbTap');await p.waitForTimeout(40)}
 ok('no number badge on Worship tab (removed on purpose)',!(await p.$('#tab .tbd')));
 await p.click('#tbReset');await p.waitForTimeout(250);await p.click('#utoast button');await p.waitForTimeout(250);ok('reset undo',['5','٥'].includes((await p.textContent('#tbTap')).trim()));await snap('9_tasbih');
 // bead mode: swipe down twice and up once = 3 more
 await p.click('#tbx [data-m="beads"]');await p.waitForTimeout(400);const bb=await (await p.$('#tbStr')).boundingBox();const cx=bb.x+bb.width/2,cy=bb.y+bb.height/2;
 const stp=+(await p.getAttribute('#tbStr','data-step'))+4;
 for(let k=0;k<3;k++){const xs=await p.evaluate(()=>document.getElementById('tbStr')._bs());let gi=0,gb=-1;for(let i=0;i<xs.length-1;i++){const g=xs[i+1]-xs[i];if(g>gb&&Math.abs(xs[i])<bb.height/2){gb=g;gi=i}}
  const y=cy+xs[gi];await p.mouse.move(cx,y);await p.mouse.down();await p.mouse.move(cx,y+stp,{steps:12});await p.mouse.up();await p.waitForTimeout(900)/* the strand re-centres itself after a pause (260 + 420 ms); measuring it mid-move made the next drag start beside the bead */}
 ok('beads count 8',['8','٨'].includes((await p.textContent('#tbN')).trim()));await snap('10_beads');
 for(const m of ['side','ring','loop']){await p.click(`#tbx [data-m="${m}"]`);await p.waitForTimeout(450);ok('style '+m+' shows beads',(await p.$$('#tbStr .tb-bd')).length>8);await snap('10_'+m)}
 {const sb=await (await p.$('#tbStr')).boundingBox();await p.mouse.click(sb.x+sb.width/2,sb.y+sb.height-30);await p.waitForTimeout(300);ok('hanging tap counts 9',['9','٩'].includes((await p.textContent('#tbN')).trim()))}
 await p.click('#tbx [data-m="clicker"]');await p.waitForTimeout(400);await p.click('#tbCkB');await p.waitForTimeout(200);ok('counter device counts 10',['10','١٠'].includes((await p.textContent('#tbN')).trim()));await snap('10_counter');
 await p.click('#tbx [data-m="beads"]');await p.waitForTimeout(300);
 await p.click('#tbMat');await p.waitForTimeout(400);ok('bead styles',(await p.$$('#sh [data-mat]')).length>=5&&(await p.$$('#sh [data-tg]')).length===3);ok('bead style close visible',await p.isVisible('#sh [data-x]'));await p.click('#sh [data-tg="s"]');await p.waitForTimeout(200);ok('stone tab',(await p.$$('#sh [data-mat]')).length===9);await p.click('#sh [data-mat="jade"]');await p.click('#sh [data-x]');await p.waitForTimeout(300);
 await p.click('#tbSndB');ok('sound button alone',(await p.getAttribute('#tbSndB','aria-pressed'))==='false'&&(await p.getAttribute('#tbVibB','aria-pressed'))==='true'&&!(await p.$('.toast.on')));await p.click('#tbSndB');await p.click('#tbVibB');ok('vibration button alone',(await p.getAttribute('#tbVibB','aria-pressed'))==='false'&&(await p.getAttribute('#tbSndB','aria-pressed'))==='true');await p.click('#tbVibB');
 await p.click('#tbBack');await p.waitForTimeout(300);ok('tasbih closes',!(await p.isVisible('#tbx')));
 await p.click('[data-tab="more"]');await p.waitForTimeout(300);if(await p.isVisible('#fqpGoSet')){await p.click('#fqpGoSet');await p.waitForTimeout(400)}const bsr=(await p.isVisible('#fqpBeads'))?'#fqpBeads':'#mBeads';ok('bead settings row',await p.isVisible(bsr));await p.click(bsr);await p.waitForTimeout(400);ok('bead settings sheet',await p.isVisible('#tbVol')&&await p.isVisible('#tbTryV'));{const g=()=>p.evaluate(()=>{const i=document.querySelector('#tbTryV .tb-hs');return i?i.checked:null});const h0=await g();await p.click('#tbTryV');await p.waitForTimeout(60);const h1=await g();ok('iPhone haptic switch flips on a real tap',h0!==h1&&h1!==null)}await snap('12_bead_settings');await p.click('#sh [data-x]');await p.waitForTimeout(300);
 // Friday salawat card (forced with ?fri=1)
 await p.goto('http://fq.test'+(process.env.BASE||'/next/v6/')+'?fri=1'+(L?'&'+L.replace('?',''):'')+'#dhikr');await p.waitForTimeout(700);ok('friday card',await p.isVisible('#frC'));await snap('11_friday');
 await p.click('#frGo');await p.waitForTimeout(400);ok('salawat counter',await p.isVisible('#tbPh'));
 console.log('errors:',errs.join(' | ')||'none');await b.close()})()
