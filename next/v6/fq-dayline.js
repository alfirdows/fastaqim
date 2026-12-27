/* Day line (OFF since 26 Dec, see draw): the day in salah parts as one thin bar. Still carries the 'Watch it being built' tap. */
(function(){
const NM=['Fajr','Dhuhr','Asr','Maghrib','Isha'],KS=['fajr','dhuhr','asr','maghrib','isha'];
const t12=m=>{m=((m%1440)+1440)%1440;const h=Math.floor(m/60),mm=m%60;return((h+11)%12+1)+':'+String(mm).padStart(2,'0')+(h<12?' AM':' PM')};
const dur=m=>m>=60?Math.floor(m/60)+' h '+(m%60?m%60+' min':''):m+' min';
function model(){
 let s;try{s=FQV.salFor(dkey(NOW()))}catch(e){return null}
 if(!s||s.fajr==null)return null;
 const d=NOW(),n=d.getHours()*60+d.getMinutes();
 const a=KS.map(k=>s[k]);a.push(1440);               /* part i runs a[i] to a[i+1]; last part ends at midnight */
 const T=1440-a[0];let cur=-1;for(let i=0;i<5;i++)if(n>=a[i]&&n<a[i+1])cur=i;
 return{a,T,n,cur}}
function draw(){
 /* 26 Dec: she asked why there is another Salah card at the bottom of Home. The salah strip at the top already shows it, so this one stays off. */
 {const e=document.getElementById('dayL');if(e)e.remove();return}
 const h=document.getElementById('dayP');if(!h)return;
 let box=document.getElementById('dayL');
 if(!box){h.insertAdjacentHTML('afterend','<div id="dayL" class="dl" aria-label="Your day in prayer parts"></div>');box=document.getElementById('dayL')}
 const m=model();if(!m){box.hidden=true;return}box.hidden=false;
 const pos=m.cur<0?0:(m.cur+(m.n-m.a[m.cur])/(m.a[m.cur+1]-m.a[m.cur]))*20;
 const title=m.cur<0?'<b>Before Fajr</b><span>Fajr at '+t12(m.a[0])+'</span>':
  '<b>'+NM[m.cur]+' part</b><span>'+dur(m.a[m.cur+1]-m.n)+' to '+(m.cur<4?NM[m.cur+1]:'midnight')+'</span>';
 const seg=NM.map((_,i)=>{const w=1,c=i===m.cur?'cur':(m.cur<0?'':i<m.cur?'past':'');
  const f=i===m.cur?((m.n-m.a[i])/(m.a[i+1]-m.a[i])*100).toFixed(1)+'%':'0%';return`<i class="${c}" style="--w:${w};--f:${f}"></i>`}).join('');
 const lab=NM.map((x,i)=>`<span class="${i===m.cur?'cur':''}" style="--w:1">${x}</span>`).join('');
 box.innerHTML=`<div class="dl-t">${title}</div><div class="dl-bar">${seg}<u class="dl-mk" style="left:${pos}%"></u></div><div class="dl-l">${lab}</div>`;
}
let q;const go=()=>{clearTimeout(q);q=setTimeout(draw,60)};
const host=document.getElementById('s-home');
if(host)new MutationObserver(m=>{if(m.some(x=>[...x.addedNodes,...x.removedNodes].some(n=>n.id==='dayP'||(n.querySelector&&n.querySelector('#dayP')))))go()}).observe(host,{childList:true,subtree:true});
document.addEventListener('DOMContentLoaded',go);window.addEventListener('load',go);setInterval(draw,60000);go();
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#mWatch'))location.href=location.pathname.replace(/[^/]*$/,'')+'live/'});
})();
