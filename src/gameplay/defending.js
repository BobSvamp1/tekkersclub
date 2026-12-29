/* ---------- defensive moments: a couple of times a match, when they run at your back line, you choose how he defends.
   You only choose; his defending, pace and strength against the attacker decide how it goes. ---------- */
const KD_MAX=3;
function e2KdWant(E,o){const K=E.km||(E.km={n:0,lt:-99});K.dn=K.dn||0;
 if(!M.sq[0].me||M.noKM||E.dead||E.rep||M.over||M.km||M.el.querySelector('.htp'))return false;
 if(K.dn>=KD_MAX||M.min<6||M.min-K.lt<8||M.min>=89||M.min<(K.dn+1)*27-12)return false;
 const dg=e2h(o.e.x-34,o.e.y-e2oy(0));if(dg>40||dg<9)return false;
 const q=e2KdMan(o);if(!q)return false;const d=e2h(q.e.x-o.e.x,q.e.y-o.e.y);
 return d<7&&d>2.2&&Math.random()<.35}
/* the defender facing the ball: our nearest outfield player who is goal-side or level */
function e2KdMan(o){const oy=e2oy(0);let best=null,bd=9;for(const q of e2Team(0)){if(q.slot===0||q.gone||e2Locked(q))continue;const d=e2h(q.e.x-o.e.x,q.e.y-o.e.y);if(d<bd&&Math.abs(q.e.y-oy)<=Math.abs(o.e.y-oy)+1.5){bd=d;best=q}}return best}
function e2KdOpen(E,o){const q=e2KdMan(o);if(!q)return;const K=E.km;K.dn++;K.lt=M.min;
 const nm2=p=>`${esc(P[p.id].last)} <small>${slotPos(M.sq[p.side],p.slot)}</small>`;
 const help=e2Team(0).filter(r=>r!==q&&r.slot>0&&!r.gone&&!e2Locked(r)).map(r=>[r,e2h(r.e.x-o.e.x,r.e.y-o.e.y)]).filter(([r,d])=>d<11).sort((a,b)=>a[1]-b[1])[0];
 const go=(p,k)=>{p.e.kmT=k;p.e.kmTo=E.t+2.2;p.e.tk=0;p.e.beat=0};
 const opts=[{l:`Slide tackle`,q:o,fn:E=>{go(q,'slide');feed(M,`${nm(M,0,q.slot)} goes to ground!`,'fl')}},
  {l:`Stand up and tackle`,q:o,fn:E=>go(q,'lunge')},
  {l:`Hold him up`,q:o,fn:E=>{q.e.kmHold=E.t+2.4;q.e.kmT=null}}];
 if(help){const r=help[0];opts.push({l:`Double up with ${nm2(r)}`,q:r,fn:E=>{go(q,'lunge');go(r,'lunge');r.e.kmTo=E.t+2.6}})}
 M.paused=1;e2KmSpd(1);M.km={o:q,def:1,dflt:2,best:null,opts,t0:performance.now()};
 o.tag={t:P[o.id].last,c:'#ff8a8a',life:6e5};q.tag={t:'Your call',c:'#7fd3ff',life:6e5};if(help)help[0].tag={t:P[help[0].id].last,c:'#ffd24a',life:6e5};
 try{SFX.pop()}catch(_){}const el=document.createElement('div');el.className='ykm def';
 el.innerHTML=`<div class="ykh"><div><b>Your call</b><small>${M.min}' · ${esc(P[o.id].last)} runs at ${esc(P[q.id].last)}</small></div><i class="ykt"><i></i></i></div><div class="ykb">${opts.map((x,i)=>`<button class="ykc" data-a="km" data-v="${i}">${x.l}</button>`).join('')}</div>`;
 M.el.append(el);requestAnimationFrame(()=>el.classList.add('on'));
 const bar=el.querySelector('.ykt i');M.km.iv=setInterval(()=>{if(!M||!M.km){return}const f=(performance.now()-M.km.t0)/1000/KM_T;bar.style.transform=`scaleX(${Math.max(0,1-f)})`;if(f>=1)e2KmPick(-1)},80)}
/* carry out the instruction: close him down to tackle, or stay goal-side and shepherd him */
function e2KdSteer(E,o){for(const q of e2Team(1-o.side)){const e=q.e;if(!e)continue;
 if(e.kmT&&E.t<e.kmTo&&E.own===o){e.tx=o.e.x+o.e.vx*.25;e.ty=o.e.y+o.e.vy*.25;e.run=1;e.jog=0;e.dd=null}
 else if(e.kmT&&(E.t>=e.kmTo||E.own!==o))e.kmT=null;
 if(e.kmHold>E.t&&E.own===o){const oy=e2oy(q.side),dx=34-o.e.x,dy=oy-o.e.y,dl=e2h(dx,dy)||1;e.tx=o.e.x+dx/dl*2.6;e.ty=o.e.y+dy/dl*2.6;e.run=e2h(e.tx-e.x,e.ty-e.y)>2?1:0;e.jog=1-e.run}
 else if(e.kmHold&&(e.kmHold<=E.t||E.own!==o))e.kmHold=0}}

/* the moment and the play after it run at normal speed, then the chosen match speed comes back */
function e2KmSpd(v){if(v===1&&M.speed!==1&&M.kmSp==null)M.kmSp=M.speed;M.speed=v;}
function e2KmSlow(E){const t=performance.now()-M.kmSlow.t0,live=E.kick||(E.shot&&!E.shot.done)||(E.pass&&E.pass.live)||E.own&&E.own.side===(M.kmSlow.side||0);
 if(t>9000||(t>2500&&!live)||(t>2500&&E.dead&&E.dead.k!=='goal')){M.kmSlow=null;if(M.kmSp!=null){const v=M.kmSp;M.kmSp=null;e2KmSpd(v)}}}

function e2Later(E,t,f){(E.later=E.later||[]).push({t,f})}

/* a dead ball gives the taker time: he takes a pass that is likely to arrive, the best of those, and never just lumps it to nobody */
function e2SetPass(E,tk){E.col=[];e2Decide(E,tk,'pass');let C=(E.col||[]).filter(c=>c.k==='pass');E.col=null;if(E.rsK==='throw'){/* only somebody he can reach */const R=e2ThrowR(tk);C=C.filter(c=>e2h(c.tx-tk.e.x,c.ty-tk.e.y)<=R)}if(!C.length)return null;
 /* crosses into the box stay on the table: they are judged on the chance they make, not on keeping the ball */
 const a=e2At(tk),need=.62+(a.pas-60)/400,pool=C.filter(c=>c.cross||c.ps>=need);if(pool.length)return pool.sort((x,y)=>y.u-x.u)[0];return C.sort((x,y)=>(y.ps||0)-(x.ps||0))[0]}

/*<E2*/
function flavour(a,b){const p=P[a.id],q=P[b.id],n=esc(p.last),m=esc(q.last),L=psOf(p).map(x=>x[0]),o=[`${n} finds ${m} with a neat pass.`,`Patient build-up, ${n} to ${m}.`,`${n} looks up and picks out ${m}.`];
 if(L.includes('tech'))o.push(`${n} dances past his marker. Lovely footwork.`);if(L.includes('lng'))o.push(`${n} switches play with a raking ball to ${m}.`);if(L.includes('rap'))o.push(`${n} bursts forward at pace.`);if(L.includes('inc'))o.push(`${n} threads it through to ${m}.`);if(L.includes('int'))o.push(`${n} reads it and cuts out the pass.`);if(L.includes('bru'))o.push(`${n} wins the ball back with a crunching challenge.`);
 feed(M,pick(o),'fl')}
