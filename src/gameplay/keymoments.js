/* ---------- key moments: a few times a match the player picks what the man on the ball does.
   The player only chooses; the players' ratings decide whether it comes off, and better players offer more options. ---------- */
const KM_MAX=4,KM_GAP=11,KM_T=10;
function e2KmWant(E,o){const K=E.km||(E.km={n:0,lt:-99});
 if(o.side!==0||!M.sq[0].me||M.noKM||o.slot===0||E.dead||E.rep||M.over||M.km||M.el.querySelector('.htp'))return false;
 if(K.n>=KM_MAX||M.min<4||M.min-K.lt<KM_GAP||M.min>=89)return false;
 /* about one moment every 20 minutes: when one is due the next decent attack in the opposition half counts too */
 const dg=e2h(o.e.x-34,o.e.y-e2gy(0)),due=M.min>=(K.n+1)*20-4,pr=e2Press(o);
 if(due)return dg<52&&pr<.9&&Math.random()<.6;
 if(dg>36||pr>.82)return false;return Math.random()<(dg<26?.5:.12)}
function e2KmOpts(E,o){E.col=[];const best=e2Decide(E,o);const C=E.col;E.col=null;const a=e2At(o),dir=e2dir(o.side),e=o.e,A=M.sq[0],out=[],used=new Set();
 const nmq=q=>`${esc(P[q.id].last)} <small>${slotPos(M.sq[q.side],q.slot)}</small>`,top=f=>C.filter(f).sort((x,y)=>y.u-x.u)[0];
 const sh=top(c=>c.k==='shot');if(sh)out.push({l:'Shoot',c:sh});
 const tb=a.pas>=70&&top(c=>c.k==='pass'&&c.mode==='t');if(tb){out.push({l:`Through ball to ${nmq(tb.to)}`,c:tb,q:tb.to});used.add(tb.to)}
 const cr=top(c=>c.k==='pass'&&c.cross&&!used.has(c.to));if(cr){out.push({l:`Cross to ${nmq(cr.to)}`,c:cr,q:cr.to});used.add(cr.to)}
 const fw=C.filter(c=>c.k==='pass'&&!c.cross&&c.mode==='g'&&(c.ty-e.y)*dir>-1).sort((x,y)=>y.u-x.u);
 for(const c of fw){if(out.filter(x=>x.c.k==='pass').length>=3)break;if(used.has(c.to))continue;used.add(c.to);out.push({l:`Pass to ${nmq(c.to)}`,c,q:c.to})}
 const ch=a.pas>=74&&top(c=>c.k==='pass'&&c.mode==='l'&&!c.cross&&!used.has(c.to)&&(c.ty-e.y)*dir>4);if(ch){out.push({l:`Chip it to ${nmq(ch.to)}`,c:ch,q:ch.to});used.add(ch.to)}
 const sk=a.dri>=72&&top(c=>c.k==='skill');if(sk)out.push({l:`Skill move on ${nmq(sk.D)}`,c:sk});
 const dr=C.filter(c=>c.k==='drib').sort((x,y)=>y.uy*dir-x.uy*dir)[0];if(dr)out.push({l:'Run at goal',c:dr,run:1});
 const bk=C.filter(c=>c.k==='pass'&&c.mode==='g'&&(c.ty-e.y)*dir<0&&!used.has(c.to)).sort((x,y)=>y.ps-x.ps)[0];if(bk){out.push({l:`Play it back to ${nmq(bk.to)}`,c:bk,q:bk.to})}
 return{best,opts:out.slice(0,7)}}
function e2KmOpen(E,o){const{best,opts}=e2KmOpts(E,o);if(opts.length<2){e2Act(E,o,best);return}
 const K=E.km;K.n++;K.lt=M.min;M.paused=1;e2KmSpd(1);M.km={o,best,opts,t0:performance.now()};
 for(const x of opts)if(x.q)x.q.tag={t:P[x.q.id].last,c:'#ffd24a',life:6e5};o.tag={t:'Your call',c:'#7fd3ff',life:6e5};
 try{SFX.pop()}catch(_){}const el=document.createElement('div');el.className='ykm';
 el.innerHTML=`<div class="ykh"><div><b>Your call</b><small>${M.min}' · ${esc(P[o.id].last)} has the ball</small></div><i class="ykt"><i></i></i></div><div class="ykb">${opts.map((x,i)=>`<button class="ykc" data-a="km" data-v="${i}">${x.l}</button>`).join('')}</div>`;
 M.el.append(el);requestAnimationFrame(()=>el.classList.add('on'));
 const bar=el.querySelector('.ykt i');M.km.iv=setInterval(()=>{if(!M||!M.km){return}const f=(performance.now()-M.km.t0)/1000/KM_T;bar.style.transform=`scaleX(${Math.max(0,1-f)})`;if(f>=1)e2KmPick(-1)},80)}
function e2KmPick(i){const k=M&&M.km;if(!k)return;clearInterval(k.iv);M.km=null;const el=M.el.querySelector('.ykm');if(el){el.classList.remove('on');setTimeout(()=>el.remove(),200)}
 for(const p of M.pl)if(p.tag&&p.tag.life>1e5)p.tag=null;M.paused=0;const E=M.e2,o=k.o;
 if(k.def){M.kmSlow={t0:performance.now(),side:1};if(!E)return;const x=i<0?k.opts[k.dflt]:k.opts[i];if(x)x.fn(E);return}
 if(!E||E.own!==o)return;
 M.kmSlow={t0:performance.now()};if(i<0){e2Act(E,o,k.best);return}const x=k.opts[i];if(!x)return;if(x.run){o.e.kmRun=E.t+2.8;e2KmRun(E,o);return}e2Act(E,o,x.c)}
/* "Run at goal": he keeps driving at goal until a defender closes him down, he reaches shooting range or about three seconds pass */
function e2KmRun(E,o){const e=o.e,gx=34,gy=e2gy(o.side),dx=gx-e.x,dy=gy-e.y,dg=e2h(dx,dy);
 if(E.t>e.kmRun||E.own!==o||dg<15||(E.t>e.kmRun-2&&e2Press(o)>.85)){e.kmRun=0;return false}
 const ux=dx/dg,uy=dy/dg;e.dd=[ux,uy];e.tx=e.x+ux*7;e.ty=e.y+uy*7;e.run=1;e.jog=0;e.cd=.2;return true}
ACT.km=v=>e2KmPick(+v);
