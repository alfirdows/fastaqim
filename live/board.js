/* Fastaqim board: small original pieces that all move at once. Pure animation, no data. */
(function(){
const host=document.getElementById('board');if(!host)return;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const PZ=[];
function piece(k,title,html,init,step,every,wide){PZ.push({k,title,html,init,step,every,wide})}
/* 1 salah timeline */
piece('home','Today',`<div class="tl" id="p-tl"></div>`,el=>{const n=['Fajr','Dhuhr','Asr','Maghrib','Isha'],tl=el.querySelector('.tl');
 tl.innerHTML=n.map((x,i)=>`<i style="left:${4+i*21}%"></i><b style="left:${4+i*21+2}%">${x}</b>`).join('')+'<u style="left:4%"></u>';el._i=0},
 el=>{const tl=el.querySelector('.tl'),d=[...tl.querySelectorAll('i')];el._i=(el._i+1)%6;d.forEach((x,i)=>x.classList.toggle('on',i<el._i));tl.querySelector('u').style.left=(4+Math.max(0,el._i-0.5)*21)+'%'},2600,true);
/* 2 stars count-up */
piece('home','Stars',`<div class="big" id="p-st">0</div><div style="color:var(--sub);font-size:12px;margin-top:6px">earned today</div>`,el=>{el._v=0},
 el=>{const t=el.querySelector('.big'),a=el._v,b=a>=60?0:a+rnd(7,15);el._v=b;const t0=performance.now();(function f(n){const p=Math.min(1,(n-t0)/900);t.textContent=Math.round(a+(b-a)*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})(t0)},2300);
/* 3 ring */
piece('quran','Qur\u2019an page',`<div class="rg"><svg viewBox="0 0 64 64"><circle class="bgc" cx="32" cy="32" r="25"/><circle class="fg" cx="32" cy="32" r="25" style="stroke-dashoffset:157"/></svg><span>0%</span></div>`,el=>{el._v=0},
 el=>{el._v=el._v>=100?0:Math.min(100,el._v+rnd(15,30));el.querySelector('.fg').style.strokeDashoffset=157*(1-el._v/100);el.querySelector('span').textContent=el._v+'%'},2100);
/* 4 switches */
piece('more','Settings',['Night mode','Reminders','Haptics'].map((x,i)=>`<div class="sw" data-i="${i}"><span>${x}</span><u></u></div>`).join(''),el=>{el.querySelector('.sw:nth-child(2)').classList.add('on')},
 el=>{const r=[...el.querySelectorAll('.sw')],f=r[rnd(0,2)];f.classList.toggle('on')},1700);
/* 5 slider */
piece('more','Text size',`<div class="sa" style="font-size:15px">Assalamu alaykum</div><div class="sl"><i style="width:30%"></i><u style="left:30%"></u></div>`,el=>{},
 el=>{const v=rnd(8,92);el.querySelector('i').style.width=v+'%';el.querySelector('u').style.left=v+'%';el.querySelector('.sa').style.fontSize=(13+v/8)+'px'},2400);
/* 6 tasbih counter */
piece('tasbih','Tasbih',`<div class="big"><span>0</span><small style="font-size:14px;font-weight:600;color:var(--sub)"> / 33</small></div><div class="bds">${Array.from({length:11},()=>'<i></i>').join('')}</div>`,el=>{el._v=0},
 el=>{el._v=el._v>=33?0:el._v+1;const b=[...el.querySelectorAll('.bds i')];el.querySelector('.big span').textContent=el._v;b.forEach((x,i)=>x.classList.toggle('on',i<Math.floor(el._v/3)))},520);
/* 7 to-do */
piece('todo','My day',['Fajr prayed','Morning adhkar','Read a page'].map(x=>`<div class="tk"><u></u><span>${x}</span></div>`).join(''),el=>{},
 el=>{const r=[...el.querySelectorAll('.tk')],f=r.find(x=>!x.classList.contains('on'));if(f)f.classList.add('on');else r.forEach(x=>x.classList.remove('on'))},1500);
/* 8 week */
piece('calendar','Week',`<div class="wk">${['S','M','T','W','T','F','S'].map((d,i)=>`<div>${d}<br>${20+i}</div>`).join('')}</div><div class="sg" style="margin-top:10px"><i></i><span class="on">Day</span><span>Week</span><span>Month</span></div>`,el=>{el._d=2;el._s=0},
 el=>{const d=[...el.querySelectorAll('.wk div')];el._d=(el._d+rnd(1,3))%7;d.forEach((x,i)=>x.classList.toggle('on',i===el._d));el._s=(el._s+1)%3;const s=[...el.querySelectorAll('.sg span')];s.forEach((x,i)=>x.classList.toggle('on',i===el._s));el.querySelector('.sg i').style.transform=`translateX(${el._s*100}%)`},1900,true);
/* 9 day line */
piece('dayline','Day line',`<div class="dlm"><i class="on"></i><i class="cur"></i><i></i><i></i><i></i><u style="left:25%"></u></div><div style="font-size:12px;color:var(--sub)">Dhuhr part</div>`,el=>{el._p=0},
 el=>{el._p=(el._p+rnd(7,18))%100;const segs=[...el.querySelectorAll('.dlm i')];const cur=Math.floor(el._p/20);segs.forEach((s,i)=>{s.className=i<cur?'on':i===cur?'cur':''});segs[cur].style.setProperty('--f',(el._p%20)*5+'%');el.querySelector('u').style.left=el._p+'%'},1800,true);
/* 10 bars */
piece('home','Salah this week',`<div class="br">${Array.from({length:7},()=>'<i style="height:10%"></i>').join('')}</div>`,el=>{},
 el=>{el.querySelectorAll('.br i').forEach(b=>b.style.height=rnd(25,100)+'%')},2700);
/* 11 qibla needle */
piece('qibla','Qibla',`<div class="nd"><u></u></div>`,el=>{},el=>{el.querySelector('u').style.transform=`rotate(${rnd(-40,60)}deg)`},2200);
/* 12 stepper */
piece('todo','Minutes',`<div class="st"><b>\u2212</b><span class="big">15</span><b class="p">+</b></div>`,el=>{el._v=15},
 el=>{const d=Math.random()<.5?-5:5;el._v=Math.max(5,Math.min(60,el._v+d));el.querySelectorAll('.st b')[d<0?0:1].classList.add('p');setTimeout(()=>el.querySelectorAll('.st b').forEach(b=>b.classList.remove('p')),180);el.querySelector('.big').textContent=el._v},1400);
host.innerHTML='<div class="bd2" id="bd2">'+PZ.map((p,i)=>`<div class="pz${p.wide?' w2':''}" data-k="${p.k}" data-i="${i}"><h5>${p.title}</h5>${p.html}</div>`).join('')+'<div class="bptr" id="bp1"><svg viewBox="0 0 24 24"><path d="M4 2l15 9-6.5 1.6L9.5 19z" fill="#fff" stroke="#24231f" stroke-width="1.6" stroke-linejoin="round"/></svg></div><div class="bptr b" id="bp2"><svg viewBox="0 0 24 24"><path d="M4 2l15 9-6.5 1.6L9.5 19z" fill="#fff" stroke="#2e6b32" stroke-width="1.6" stroke-linejoin="round"/></svg></div></div>';
const els=[...host.querySelectorAll('.pz')];els.forEach((e,i)=>PZ[i].init(e));
if(RM)return;
const act=i=>{try{PZ[i].step(els[i])}catch(e){}};
els.forEach((e,i)=>{setTimeout(()=>{act(i);setInterval(()=>{if(!document.hidden&&!host.closest('[hidden]'))act(i)},PZ[i].every)},300+i*170)});
const box=host.querySelector('#bd2');
function hop(pid,color){const p=document.getElementById(pid);if(document.hidden||host.closest('[hidden]'))return;const i=rnd(0,els.length-1),e=els[i];
 const x=e.offsetLeft+20+Math.random()*(e.offsetWidth-50),y=e.offsetTop+30+Math.random()*(e.offsetHeight-50);p.style.transform=`translate(${x}px,${y}px)`;
 setTimeout(()=>{e.classList.add('press');act(i);const r=document.createElement('div');r.className='brip';r.style.left=x+'px';r.style.top=y+'px';box.appendChild(r);setTimeout(()=>{e.classList.remove('press');r.remove()},600)},1050)}
setInterval(()=>hop('bp1'),2000);setTimeout(()=>setInterval(()=>hop('bp2'),2700),900);hop('bp1');
window.fqBoardLight=txt=>{els.forEach(e=>e.classList.remove('lit'));if(!txt)return;const m=[[/day line|dayline|plan|schedule|focus/i,'dayline'],[/qibla|location|city/i,'qibla'],[/tasbih|bead|dhikr|adhkar/i,'tasbih'],[/to-?do|task|tick|start card/i,'todo'],[/calendar|hijri|month|week/i,'calendar'],[/qur|mushaf|ayah|tajweed|reader|recite/i,'quran'],[/settings|report|shake|feedback|edit|account/i,'more'],[/home|salah|prayer|excused/i,'home']].find(x=>x[0].test(txt));if(m)els.filter(e=>e.dataset.k===m[1]).forEach(e=>e.classList.add('lit'))};
})();
