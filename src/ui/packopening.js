/* ---------- pack opening & walkouts ---------- */
Object.assign(SFX,{
 thump:(v=.5)=>{tone(52,.32,{vol:v,slide:.55});noise(.18,{vol:v*.35,type:'lowpass',fq:500,f2:80})},
 whoosh:()=>noise(.55,{vol:.2,type:'bandpass',fq:300,f2:4200,q:.7,att:.3}),
 hit:()=>{tone(64,.8,{vol:.55,slide:.4});noise(.45,{vol:.3,type:'lowpass',fq:4000,f2:150});tone(1046,.5,{type:'triangle',vol:.05,at:.02});tone(1568,.6,{type:'triangle',vol:.035,at:.05})},
 tear:()=>{noise(.32,{vol:.4,type:'highpass',fq:1800,f2:7000,q:.5,att:.01});noise(.5,{vol:.25,type:'bandpass',fq:900,f2:300,q:.6,at:.05})},
 pop:()=>{noise(.18,{vol:.16,fq:1600,q:.5});for(let i=0;i<7;i++)noise(.05,{vol:.05,type:'highpass',fq:5000,at:.15+Math.random()*.5})},
 flip:i=>tone(520+i*90,.07,{type:'square',vol:.035}),
 drum:d=>{const n=Math.round(d*9);for(let i=0;i<n;i++){const t=d*(1-Math.pow(1-i/n,1.7));noise(.07,{vol:.05+.12*i/n,type:'lowpass',fq:900,at:t})}tone(90,d,{type:'sawtooth',vol:.04,slide:2.2,att:d*.9})},
 shimmer:()=>[1319,1568,1976,2637].forEach((f,i)=>tone(f,.9,{type:'sine',vol:.04,at:i*.06}))});
const PKC={bronze:'#e8995a',silver:'#dfe8f0',gold:'#ffd24a',prime:'#ff3b5c',mythic:'#b46bff',totw:'#ffd24a'};
function fxLayer(o){const c=document.createElement('canvas');c.className='pxfx';o.append(c);const F={c,x:c.getContext('2d'),ps:[],on:1,dpr:.75};
 const rs=()=>{F.w=o.clientWidth;F.h=o.clientHeight;c.width=F.w*F.dpr;c.height=F.h*F.dpr};rs();addEventListener('resize',rs);let last=performance.now();
 const loop=n=>{if(!F.on){removeEventListener('resize',rs);return}const dt=Math.min(40,n-last);last=n;const x=F.x;x.setTransform(F.dpr,0,0,F.dpr,0,0);x.clearRect(0,0,F.w,F.h);x.globalCompositeOperation='lighter';
  const nx=[];for(const p of F.ps){p.life-=dt;if(p.life<=0){if(p.boom)fwBurst(F,p.x,p.y,p.col);continue}nx.push(p);p.vx*=p.dr;p.vy=p.vy*p.dr+p.g*dt;
   if(p.pull){const dx=p.tx-p.x,dy=p.ty-p.y;p.vx+=dx*.00002*dt;p.vy+=dy*.00002*dt}p.x+=p.vx*dt;p.y+=p.vy*dt;const a=Math.min(1,p.life/p.ml*1.6);
   if(p.t==='ring'){const r=p.r+(1-p.life/p.ml)*p.R;x.strokeStyle=p.col;x.globalAlpha=a*.8;x.lineWidth=p.lw*a;x.beginPath();x.arc(p.x,p.y,r,0,7);x.stroke()}
   else if(p.t==='glow'){const r=p.r*(1+(1-a)*.5);x.globalAlpha=a*.85;x.drawImage(gsprite(p.col),p.x-r,p.y-r,r*2,r*2)}
   else if(p.t==='ember'){const r=p.r*2.2;x.globalAlpha=a;x.drawImage(gsprite(p.col),p.x-r,p.y-r,r*2,r*2)}
   else{x.globalAlpha=a;x.strokeStyle=p.col;x.lineWidth=p.r*(p.t==='ember'?1:a+.3);x.lineCap='round';x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x-p.vx*p.tr,p.y-p.vy*p.tr);x.stroke()}}
  F.ps=nx;x.globalAlpha=1;if(F.idle&&!nx.length){F.on=0;x.clearRect(0,0,F.w,F.h);removeEventListener('resize',rs);return}requestAnimationFrame(loop)};requestAnimationFrame(loop);return F}
const GSP={};function gsprite(col){if(GSP[col])return GSP[col];const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,col);g.addColorStop(.35,col);g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=.9;x.fillStyle=g;x.fillRect(0,0,128,128);return GSP[col]=c}
const fxP=(F,o)=>F.ps.push(Object.assign({vx:0,vy:0,g:0,dr:.985,r:2,tr:14,life:900,col:'#fff'},o,{ml:o.life||900}));
function fxBurst(F,x,y,n,cols,sp=.9){n=Math.round(n*(F.q||1));for(let i=0;i<n;i++){const a=Math.random()*6.283,v=sp*(.25+Math.random()*.9);fxP(F,{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:.0009,dr:.975,r:1.2+Math.random()*2.6,tr:10+Math.random()*16,life:700+Math.random()*900,col:cols[i%cols.length]})}}
function fwBurst(F,x,y,col){fxBurst(F,x,y,46,[col,'#fff',col],.42);fxP(F,{t:'glow',x,y,r:70,life:450,col});SFX.pop()}
function fwLaunch(F,col){const x=F.w*(.15+Math.random()*.7);fxP(F,{x,y:F.h+10,vx:(Math.random()-.5)*.08,vy:-(.75+Math.random()*.3),g:.0006,dr:.995,r:2.2,tr:22,life:900+Math.random()*400,col,boom:1})}
function fxImplode(F,cx,cy,col,n){n=Math.round(n*(F.q||1));for(let i=0;i<n;i++){const a=Math.random()*6.283,d=Math.max(F.w,F.h)*.6;fxP(F,{t:'ember',x:cx+Math.cos(a)*d,y:cy+Math.sin(a)*d,vx:-Math.cos(a)*.3,vy:-Math.sin(a)*.3,dr:1.004,r:2.2,tr:8,life:900+Math.random()*500,col,pull:1,tx:cx,ty:cy})}}
function waveFlag(n){return`<div class="pxflag2"><div class="fw" style="background:${flagBg(NATIONS[n])}"><i></i></div></div>`}
function dragOpen(o,el,F){return new Promise(res=>{let y0=null,x0=0,dy=0,dx=0,done=0,pid=null,lastY=0,lastT=0,vel=0,step=0,raf=0,jit=0;
 const halo=o.querySelector('.pxhalo'),leak=o.querySelector('.pxleak'),hint=o.querySelector('.pxhint'),need=()=>Math.max(220,innerHeight*.42);
 const paint=p=>{const up=dy<0?-dy:0,over=Math.max(0,up-need()),y=-(Math.min(up,need())*.72+over*.15);jit=p>.6?(p-.6)*7:0;
  const jx=jit?(Math.random()-.5)*jit:0,jy=jit?(Math.random()-.5)*jit:0;
  el.style.transform=`translate(${(dx*.18+jx).toFixed(1)}px,${(y+jy).toFixed(1)}px) rotate(${(dx*.04+jx*.4).toFixed(2)}deg) scale(${(1+p*.12).toFixed(3)})`;
  if(halo){halo.style.opacity=(.25+p*.75).toFixed(3);halo.style.transform=`scale(${(.7+p*.75).toFixed(3)})`}
  if(leak){leak.style.opacity=(p*p).toFixed(3);leak.style.transform=`scale(${(.6+p*.6).toFixed(3)})`}
  o.style.setProperty('--pull',p.toFixed(3))};
 const sparks=p=>{if(!F||p<.15)return;const r=el.getBoundingClientRect(),n=p>.8?3:p>.5?2:1;for(let i=0;i<n;i++){if(Math.random()>p)continue;const side=Math.random()<.5?0:1,x=side?r.right-6:r.left+6,y=r.top+r.height*(.15+Math.random()*.8);fxP(F,{x,y,vx:(side?1:-1)*(.04+Math.random()*.12),vy:(Math.random()-.3)*.12,g:.0004,dr:.985,r:1.4+Math.random()*1.4,tr:8,life:350+Math.random()*300,col:Math.random()<.6?'#fff':'#ffe9a8'})}};
 const loop=()=>{if(done||y0==null)return;const p=clamp(-dy/need(),0,1);paint(p);sparks(p);raf=requestAnimationFrame(loop)};
 const fin=()=>{if(done)return;done=1;cancelAnimationFrame(raf);['pointerdown','pointermove','pointerup','pointercancel'].forEach((ev,k)=>o.removeEventListener(ev,[dn,mv,up,up][k]));
  if(hint){hint.classList.remove('dim');hint.classList.add('off')}el.style.transition='transform .42s cubic-bezier(.2,.9,.25,1)';el.style.transform='';if(halo){halo.style.transition='opacity .5s,transform .5s';halo.style.opacity='';halo.style.transform=''}if(leak){leak.style.transition='opacity .5s,transform .5s';leak.style.opacity='';leak.style.transform=''}
  if(F){const r=el.getBoundingClientRect();fxBurst(F,r.left+r.width/2,r.top+r.height*.35,36,['#fff','#ffe9a8','#fff'],.7)}
  setTimeout(()=>{el.style.transition='';o.style.removeProperty('--pull');res()},380)};
 const dn=e=>{if(y0!=null||done)return;y0=e.clientY;x0=e.clientX;dy=0;dx=0;pid=e.pointerId;lastY=e.clientY;lastT=performance.now();vel=0;step=0;try{o.setPointerCapture(pid)}catch(_){}
  el.style.transition='none';el.style.animationPlayState='paused';if(halo)halo.style.transition='none';if(leak)leak.style.transition='none';if(hint)hint.classList.add('dim');loop()},
 mv=e=>{if(y0==null||e.pointerId!==pid)return;e.preventDefault();const now=performance.now(),dt=Math.max(1,now-lastT);vel=vel*.6+((e.clientY-lastY)/dt)*.4;lastY=e.clientY;lastT=now;
  dy=Math.min(0,e.clientY-y0);dx=e.clientX-x0;const p=clamp(-dy/need(),0,1),st=Math.floor(p*8);
  if(st>step){step=st;vib(4+st*2);tone(260+st*70,.05,{type:'triangle',vol:.025+st*.004})}else if(st<step)step=st;
  if(p>=1)fin()},
 up=e=>{if(y0==null||e.pointerId!==pid)return;const p=clamp(-dy/need(),0,1);y0=null;cancelAnimationFrame(raf);try{o.releasePointerCapture(pid)}catch(_){}el.style.animationPlayState='';if(hint)hint.classList.remove('dim');
  if(p>.35&&vel<-1.3)return fin();
  el.style.transition='transform .55s cubic-bezier(.2,1.7,.35,1)';el.style.transform='';if(halo){halo.style.transition='opacity .45s,transform .55s cubic-bezier(.2,1.7,.35,1)';halo.style.opacity='';halo.style.transform=''}if(leak){leak.style.transition='opacity .35s,transform .45s';leak.style.opacity='';leak.style.transform=''}
  if(p>.08){vib(10);tone(180,.06,{type:'sine',vol:.03})}};
 setTimeout(()=>{o.addEventListener('pointerdown',dn);o.addEventListener('pointermove',mv,{passive:false});o.addEventListener('pointerup',up);o.addEventListener('pointercancel',up)},150)})}
async function openPack(k,cards){if(busy)return;busy=true;inNavOff();
 const res=cards?cards.slice().sort((a,b)=>(P[b.id].tw!=null)-(P[a.id].tw!=null)||P[b.id].sp-P[a.id].sp||P[b.id].ovr-P[a.id].ovr):roll(k).map(id=>{const dup=!!S.owned[id];if(dup)S.coins+=val(P[id]);else S.owned[id]=1;return{id,dup}}),ids=res.map(x=>x.id),best=P[ids[0]];save();
 const bt=tier(best),col=PKC[bt]||'#fff',walk=best.sp||best.ovr>=83,feat=!walk&&best.ovr>=75;
 document.body.classList.add('pxon');const o=document.createElement('div');o.className='px';o.style.cssText=tkPaper(PKP[PACKS[k].art||k]||TKY);o.style.setProperty('--glow',PKC[PACKS[k].art||k]||'#9fb8ff');$('#ov').append(o);
 o.innerHTML=`<div class="pxbg">${tkEnv('foil')}${tkPrint(PACKS[k].n.replace(' Pack',''))}</div><i class="pxbeam l"></i><i class="pxbeam r"></i><i class="pxfloor"></i><div class="pxv"></div><div class="pxc"><div class="pxpk"><i class="pxhalo"></i><div class="pxlift"><div class="pkcards"><i></i><i></i><div class="pkbest">${walk?'<i class="pkhot"></i>':card(best,'')}</div></div>${packArt(k,true)}<i class="pxleak"></i></div><i class="pxshadow"></i></div><p class="pxcap">${esc(PACKS[k].n)} <span>${PACKS[k].c} player${PACKS[k].c===1?'':'s'}</span></p><p class="pxhint" data-h="tear">${pxHint('tear')}</p></div>`;
 o.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});const F=fxLayer(o),pk=o.querySelector('.pxpk'),lift=o.querySelector('.pxlift'),cx=()=>F.w/2,cy=()=>F.h*.44;
 const emb=0;if(S.fxLite)o.classList.add('lite');F.q=S.fxLite?.45:1;{let n=0,t0=performance.now();const m=t=>{n++;if(t-t0<900&&F.on)return requestAnimationFrame(m);if(n<34&&!S.fxLite){S.fxLite=1;save();o.classList.add('lite');F.q=.45}else if(n>=50&&S.fxLite&&!o._lt){o._lt=1}};requestAnimationFrame(m)}
 lift.querySelector('.pkbest').style.fontSize=(lift.querySelector('.pack').offsetWidth*.08)+'px';
 await tearOpen(o,lift,F);ac();
 o.querySelector('.pxhint').classList.add('off');pk.classList.add('charge');SFX.tear();vib(20);
 const TS=['bronze','silver','gold','prime','mythic'],seq=TS.slice(0,Math.max(1,TS.indexOf(bt==='totw'?'gold':bt)+1));
 const glow=c=>o.style.setProperty('--glow',c),deck=o.querySelector('.pkcards'),bc=o.querySelector('.pkbest'),pck=lift.querySelector('.pack');bc.style.fontSize=(pck.offsetWidth*.08)+'px';
 for(let i=0;i<2;i++){glow(PKC[seq[0]]);pk.style.setProperty('--sh',(2+i*2)+'px');deck.style.setProperty('--rise',((i+1)*.35).toFixed(2));SFX.thump(.3+i*.1);vib(15+i*8);fxImplode(F,cx(),cy(),PKC[seq[0]],12+i*6);await sleep(380)}
 /* slowly out of the pack: rating and position first, then the face, then the name. A tap hurries it */
 {const rd=walk?4200:feat?5400:3600,H=pck.offsetHeight,ch=bc.offsetHeight,out=bc.offsetTop+ch-H*.066+4,top=lift.getBoundingClientRect().top+H*.066-ch-4,sink=Math.max(0,Math.max(10,F.h*.42-ch/2)-top);
  pk.style.setProperty('--rd',rd+'ms');pk.style.setProperty('--out',(-out*(walk?.62:1)).toFixed(1)+'px');pk.style.setProperty('--sink',(sink*(walk?.45:1)).toFixed(1)+'px');deck.style.setProperty('--rise','1');pk.classList.remove('charge');pk.classList.add('rise');SFX.drum&&SFX.drum(rd/1000);
  let quick=0;const t0=performance.now(),k0=()=>Math.min(1,(performance.now()-t0)/rd);tap(o,rd).then(()=>{quick=1});let n=0;
  while(!quick){const c=PKC[seq[Math.min(seq.length-1,Math.floor(k0()*seq.length*1.05))]];glow(c);if(n%4===0){SFX.thump(.3+k0()*.4);vib(10+k0()*30|0);fxImplode(F,cx(),cy(),c,10+k0()*16|0)}n++;await sleep(110)}
  if(k0()<.98){pk.style.setProperty('--rd','260ms');await sleep(280)}else await sleep(60)}
 if(walk){await walkout2(o,F,best,col)}else{
 glow(col);SFX.boom();vib([40,30,90]);pk.classList.add('burst');o.classList.add('flash','shk');
 fxP(F,{t:'ring',x:cx(),y:cy(),r:20,R:Math.max(F.w,F.h)*.9,lw:10,life:700,col});fxP(F,{t:'glow',x:cx(),y:cy(),r:240,life:800,col});fxBurst(F,cx(),cy(),feat?110:60,[col,'#fff',col,col],1);
 await sleep(420);o.classList.remove('shk');
 await featReveal(o,F,best,col,feat)}
 clearInterval(emb);
 const ord=res.slice().sort((a,b)=>(P[b.id].sp-P[a.id].sp)||P[b.id].ovr-P[a.id].ovr);
 o.querySelector('.pxc').innerHTML=`<div class="pres pxres"><h3>${PACKS[k].n}</h3><div class="grid">${ord.map((r,i)=>{const p=P[r.id];return`<div class="cell pxfc" style="--d:${i*.16}s"><div class="pxin"><div class="pxfront">${card(p,p.sp||p.ovr>=80?'shine':'')}</div><div class="pxbk"><b></b></div></div><i class="badge ${r.dup?'dup':'new'}" style="animation-delay:${(i*.16+.45).toFixed(2)}s">${r.dup?'Sold +'+fmt(val(p)):'New'}</i></div>`}).join('')}</div><div class="pbtns"><button class="btn2" data-a="pdone" data-v="squad">Go to squad</button><button class="btn" data-a="pdone" data-v="club">Continue</button></div></div>`;
 o.classList.add('done');ord.forEach((r,i)=>setTimeout(()=>{SFX.flip(i);const p=P[r.id];if(p.ovr>=75||p.sp){const el=o.querySelectorAll('.pxfc')[i];if(el){const b=el.getBoundingClientRect();fxBurst(F,b.left+b.width/2,b.top+b.height/2,24,[PKC[tier(p)]||'#fff','#fff'],.5)}}},i*160+280));
 o._F=F;setTimeout(()=>{F.idle=1;F.ps.forEach(p=>{p.life=Math.min(p.life,500);p.boom=0})},ord.length*160+900);setCoins();busy=false}
async function featReveal(o,F,p,col,feat){o.querySelector('.pxc').innerHTML=`<div class="pxfeat"><div class="pxspin pop">${card(p,feat?'shine':'')}</div><b class="pxnm">${esc(p.last)}</b></div>`;SFX.hit();if(feat){SFX.shimmer();fxBurst(F,F.w/2,F.h*.42,70,[col,'#fff'],.8)}await tap(o,feat?2400:1300)}
