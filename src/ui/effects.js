/* ---------- juice helpers ---------- */
const vib=p=>{if(S&&S.vib===0)return;if(IN.dev==='gp'){try{const a=IN.gp&&IN.gp.vibrationActuator;a&&a.playEffect('dual-rumble',{duration:Array.isArray(p)?120:Math.max(60,p*4),strongMagnitude:.5,weakMagnitude:.7}).catch(()=>{})}catch(e){}return}try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
const confetti=()=>`<div class="cft">${Array.from({length:70},()=>`<i style="left:${(R()*100).toFixed(1)}%;background:${pick(['#21f0b3','#ffcc4d','#fff','#c58bff','#ff4466','#7fb2ff'])};animation-delay:${(R()*1.2).toFixed(2)}s;animation-duration:${(2.4+R()*2).toFixed(2)}s;--r:${Math.floor(R()*720-360)}deg;--x:${Math.floor(R()*120-60)}px"></i>`).join('')}</div>`;
function fanfare({col,kicker,title,html='',sub=''}){const o=document.createElement('div');o.className='po ffo';o.style.setProperty('--glow',col);
 o.innerHTML=`<div class="rays" style="opacity:.35"></div><div class="ffx"><small>${kicker}</small><b>${title}</b>${html}<span>${sub}</span><button class="btn" data-a="ffClose">Continue</button></div>${confetti()}`;$('#ov').append(o);SFX.reveal();setTimeout(SFX.win,350);vib([50,40,90])}
ACT.ffClose=()=>{const o=[...document.querySelectorAll('#ov .po.ffo')].pop();if(o)o.remove()};
function coinFly(n){const t=$('#cv');if(!t)return;const r=t.getBoundingClientRect();
 for(let i=0;i<n;i++){const c=document.createElement('i'),x=innerWidth/2-11+(R()-.5)*140,y=innerHeight*.55+(R()-.5)*140;c.className='cn cfly';c.style.left=x+'px';c.style.top=y+'px';c.style.setProperty('--tx',(r.left-x)+'px');c.style.setProperty('--ty',(r.top-y)+'px');c.style.animationDelay=(i*.05)+'s';document.body.append(c);setTimeout(()=>c.remove(),1300+i*50)}
 const cp=$('.coins');cp.classList.remove('bump');void cp.offsetWidth;cp.classList.add('bump')}
const tiltMove=e=>{const t=e.target.closest&&e.target.closest('.tilt');if(!t)return;const r=t.getBoundingClientRect(),x=clamp((e.clientX-r.left)/r.width,0,1)-.5,y=clamp((e.clientY-r.top)/r.height,0,1)-.5;
 t.classList.add('mv');t.style.transform=`perspective(700px) rotateY(${(x*26).toFixed(1)}deg) rotateX(${(-y*26).toFixed(1)}deg) scale(1.03)`;t.style.setProperty('--mx',((x+.5)*100).toFixed(0)+'%');t.style.setProperty('--my',((y+.5)*100).toFixed(0)+'%')};
const tiltEnd=()=>document.querySelectorAll('.tilt.mv').forEach(t=>{t.classList.remove('mv');t.style.transform=''});
document.addEventListener('pointermove',tiltMove);document.addEventListener('pointerdown',tiltMove);document.addEventListener('pointerup',tiltEnd);document.addEventListener('pointercancel',tiltEnd);
document.addEventListener('pointerout',e=>{const t=e.target.closest&&e.target.closest('.tilt');if(t&&!t.contains(e.relatedTarget)){t.classList.remove('mv');t.style.transform=''}});
